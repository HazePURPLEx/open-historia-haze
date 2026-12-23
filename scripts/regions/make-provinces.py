#!/usr/bin/env python3
"""The provinces of the world, from a scenario's own map (docs/integration/the-map/README.md, "What is true", step 1).

  python3 scripts/regions/make-provinces.py <regions.geojson> <cities.geojson> <geonames.json> <named.json>

writes src/runtime/regions/provinceTable.js. Needs shapely and numpy. Run again only for a map with other areas: a province is a
list of the map's areas and a name, so nothing else has to change with it.

  geonames.json  [[name, country code, feature code, people, lng, lat], ...]: the places of over 1,000 people (GeoNames, CC BY 4.0),
                 read from the npm package all-the-cities 3.1.0
  named.json     {"<country>": {"<province>": "<area>,<area>", ...}}: a country whose provinces are given by name

and beside it, read by themselves: english-names.json (the map's own spelling in English) and known-places.json (names a story uses that
the map has not: "Catalonia", "Raqqa").

THE RULE (Claude A's, source/group.py on plan/rise-to-power; the owner has seen its map). A country of 18 areas or fewer: each is a
province. A larger one: its biggest cities, kept apart, each take the land nearest to them; named after the biggest city in it.

PEOPLE. A country's people in 2016 (the World Bank: warForces.js) over its areas: those of its towns, where they stand, and the
rest by how many towns there are (four fifths) and by land (one fifth). Against the twelve regions of Britain by the ONS it is
within a tenth for ten of them. Real figures by region take its place where the game has them (britain.js).
"""
import collections, heapq, json, math, os, re, sys, unicodedata
import numpy as np
from shapely.geometry import Point, shape
from shapely.strtree import STRtree

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..")
regions, cities, geonames, named = (json.load(open(path)) for path in sys.argv[1:5])
F = regions["features"]; S = [shape(f["geometry"]).buffer(0) for f in F]; T = STRtree(S)
props = [f["properties"] for f in F]
centre = [(s.representative_point().x, s.representative_point().y) for s in S]
land = [s.area * math.cos(math.radians(s.centroid.y)) for s in S]
owned = collections.defaultdict(list)
for i, p in enumerate(props):
    if p["owner"]: owned[p["owner"]].append(i)

def apart(a, b):
    k = math.cos(math.radians((a[1] + b[1]) / 2)); x = abs(a[0] - b[0]); x = min(x, 360 - x)
    return math.hypot(x * k, a[1] - b[1])

# --- Which areas make a province ---
here, spots = collections.defaultdict(list), {}
for c in cities["features"]:
    p = Point(c["geometry"]["coordinates"]); hit = [i for i in T.query(p) if S[i].contains(p)] or [int(T.nearest(p))]
    here[int(hit[0])].append((c["properties"]["population"] or 0, c["properties"]["city"]))
    spots[(c["properties"]["city"], int(hit[0]))] = c["geometry"]["coordinates"]
# The map writes some names in their own language, or with a slip or a mark ("Áth Cliath", "Geona", "Vancouver CA"): in English here, as of
# 2016, from english-names.json. The map's own spelling still finds the place (TOWN_AREAS).
spelled = json.load(open(os.path.join(HERE, "english-names.json")))
# (An area and a town keep their mark in the table, so that "Newcastle" is not "Newcastle AU"; citiesIn leaves it out.)
def english(country, name): return spelled.get(country, {}).get(name) or re.sub(r" (\([^)]+\)|CA|AR|AU|UK|FR)$", "", name)
part = {}
for country, ids in owned.items():
    if country in named:
        by = {area.strip(): name for name, areas in named[country].items() for area in areas.split(",")}
        for i in ids: part[i] = by.get(props[i]["name"], props[i]["name"])
        continue
    if len(ids) <= 18:
        for i in ids: part[i] = props[i]["name"]
        continue
    many = max(10, min(34, round(len(ids) ** .5 * 1.9)))
    room = .62 * math.sqrt(max(1e-6, sum(S[i].area * math.cos(math.radians(centre[i][1])) for i in ids)) / many)
    seeds = []
    for i in sorted(ids, key=lambda i: -(sum(p for p, _ in here[i]) + 1e4 * S[i].area * .02)):
        if len(seeds) >= many: break
        if all(apart(centre[i], centre[j]) > room for j in seeds): seeds.append(i)
    mine = set(ids)
    beside = {i: [j for j in T.query(S[i].buffer(.02)) if j in mine and j != i and S[i].distance(S[j]) < .02] for i in ids}
    to, heap = {}, [(0, s, s) for s in seeds]; heapq.heapify(heap)
    while heap:
        far, i, s = heapq.heappop(heap)
        if i in to: continue
        to[i] = s
        for j in beside[i]:
            if j not in to: heapq.heappush(heap, (far + apart(centre[i], centre[j]), int(j), s))
    for i in ids:
        if i not in to: to[i] = min(seeds, key=lambda s: apart(centre[i], centre[s]))
    names = {}
    for s in seeds:
        found = sorted((c for i in ids if to[i] == s for c in here[i]), reverse=True)
        names[s] = found[0][1] if found else props[s]["name"]
    seen = collections.Counter()
    for s in seeds:
        n = names[s]
        if seen[n]: names[s] = props[s]["name"] if props[s]["name"] != n else n + " 2"
        seen[n] += 1
    for i in ids: part[i] = names[to[i]]
for i in part:
    if props[i]["owner"] not in named: part[i] = english(props[i]["owner"], part[i])

# --- How many live in each area ---
source = open(os.path.join(ROOT, "src/runtime/warForces.js")).read()
counted = {row[0].strip(): int(row[1]) * 1000 for row in re.findall(r'([^;"|]+)\|[^|;]*\|(\d+)\|\d+\|\d+', source)}
places = [g for g in geonames if g[2] != "PPLX" and g[3] > 0]
# (A great city's figure has its boroughs in it: those close round its middle are not counted again.)
great = [(g[4], g[5], 5 * math.sqrt(g[3] / 1e6) / 111.32, g[3]) for g in places if g[3] >= 1e6]
grid = collections.defaultdict(list)
for g in great:
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1): grid[(round(g[0]) + dx, round(g[1]) + dy)].append(g)
places = [g for g in places if not any(g[3] < b[3] and apart((g[4], g[5]), b) < b[2] for b in grid[(round(g[4]), round(g[5]))])]
points = np.array([Point(g[4], g[5]) for g in places]); at = {}
for a, b in zip(*T.query(points, predicate="within")): at[int(a)] = int(b)
off = [i for i in range(len(places)) if i not in at]
(first, second), far = T.query_nearest(points[off], return_distance=True, all_matches=False)
for a, b, d in zip(first, second, far):
    if d < 1: at[off[int(a)]] = int(b)
towns, count = collections.Counter(), collections.Counter()
for g, i in at.items(): towns[i] += places[g][3]; count[i] += 1
people = {}
for country, ids in owned.items():
    everybody = counted.get(country) or sum(towns[i] for i in ids) or 1000 * len(ids)
    urban = sum(towns[i] for i in ids); size = sum(land[i] for i in ids); many = sum(count[i] for i in ids)
    scale = everybody * .95 / urban if urban >= everybody * .95 else 1
    rest = everybody - urban * scale
    for i in ids: people[i] = towns[i] * scale + rest * ((count[i] / many) * .8 + (land[i] / size) * .2 if many else land[i] / size)

# --- What touches what ---
provinces = {}
for i in sorted(part): provinces.setdefault((props[i]["owner"], part[i]), []).append(i)
order = sorted(provinces, key=lambda k: (k[0], -sum(people[i] for i in provinces[k]), k[1])); number = {k: n for n, k in enumerate(order)}
home = {i: number[(props[i]["owner"], part[i])] for i in part}; near = collections.defaultdict(set)
for i in part:
    for j in T.query(S[i].buffer(.02)):
        j = int(j)
        if j in home and home[j] != home[i] and S[i].distance(S[j]) < .02: near[home[i]].add(home[j])

thousands = lambda n: f"{n / 1000:.1f}".rstrip("0").rstrip(".") or "0"
rows = collections.OrderedDict()
for n, (country, name) in enumerate(order):
    ids = provinces[(country, name)]
    for text in (country, name): assert not set("~;,\\\"\n") & set(text), text
    km2 = sum(land[i] for i in ids) * 111.32 ** 2
    rows.setdefault(country, []).append("~".join([name, ",".join(str(props[i]["id"]) for i in ids), ",".join(thousands(people[i]) for i in ids), ",".join(map(str, sorted(near[n]))), str(max(1, round(km2))), ",".join(str(max(20, round(math.sqrt(land[i]) * 111.32))) for i in ids)]))
# Each city the map draws: where it stands, and how many live there by GeoNames (the map's own figures are a round number for its
# size); 0 where GeoNames has none of its name within 30 km.
plain = lambda text: re.sub(r"[^a-z]", "", unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower())
close = collections.defaultdict(list)
for g in geonames:
    if g[2] != "PPLX": close[(round(g[4]), round(g[5]))].append(g)
def living(name, lng, lat):
    near = [(apart((g[4], g[5]), (lng, lat)), g) for dx in (-1, 0, 1) for dy in (-1, 0, 1) for g in close[(round(lng) + dx, round(lat) + dy)]]
    same = [g for d, g in near if d * 111.32 < 30 and (plain(g[0]) == plain(name) or plain(name).startswith(plain(g[0])) and len(plain(g[0])) > 3)]
    big = [g for d, g in near if d * 111.32 < 8]
    return max((g[3] for g in same), default=max((g[3] for g in big), default=0))
towns_at = []
for i in sorted(part):
    found = [(living(name, *spots[(name, i)]), name) for _, name in here[i]]
    for p, name in sorted(found, reverse=True): towns_at.append((spelled.get(props[i]["owner"], {}).get(name, name), str(props[i]["id"]), spots[(name, i)], p))
# Other towns a story may name, that the map does not draw: of 150,000 people and over; of 30,000, and parts of cities, where the
# provinces are given by name.
drawn = {name.lower() for name, *_ in towns_at} | {props[i]["name"].lower() for i in part}
others, bare = {}, [g for g in geonames if g[3] >= 30000]
for a, b in zip(*T.query(np.array([Point(g[4], g[5]) for g in bare]), predicate="within")):
    g, i = bare[int(a)], int(b)
    if i not in part or g[0].lower() in drawn or (g[3] < 150000 or g[2] == "PPLX") and props[i]["owner"] not in named: continue
    if g[3] > others.get(g[0], (0,))[0]: others[g[0]] = (g[3], str(props[i]["id"]))
for i in part:
    for name in {props[i]["name"], *(n for _, n in here[i])}:
        if english(props[i]["owner"], name) != name: others[name] = (0, str(props[i]["id"]))
# Names a story uses for a place that the map spells or cuts another way ("Raqqa", "Catalonia", "Kashmir"): a point in it, or its chief
# city for one larger than a province.
for name, at in json.load(open(os.path.join(HERE, "known-places.json"))).items():
    p = Point(at); hit = [int(i) for i in T.query(p) if S[i].contains(p)] or [int(T.nearest(p))]
    if hit[0] in part and S[hit[0]].distance(p) < .5: others[name] = (0, str(props[hit[0]]["id"]))
    else: print("no such place on this map:", name)

out = ["/*! Open Historia — the provinces of the world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */",
  "// MADE BY scripts/regions/make-provinces.py from the map of 6.6; not to be edited by hand. Areas are the map's own and never change: a",
  "// province is a list of them (docs/integration/the-map/README.md). People in 2016: the World Bank's by country, by where its towns stand",
  "// (GeoNames, geonames.org, CC BY 4.0).",
  "//",
  "//   PROVINCE_TABLE  { country: \"name~area ids~people in each, thousands~provinces next to it, by number~km2~how many km across each area is; ...\" }, numbered in this order",
  "//   AREA_NAMES      \"id~name; ...\", the areas' own, and CITY_AREAS \"city~area id~lng~lat~people, thousands; ...\"; TOWN_AREAS\n//                   \"town~area id; ...\", those the map does not draw",
  "export const PROVINCE_TABLE = Object.freeze({"]
for country, list_ in rows.items(): out.append(f"  {json.dumps(country, ensure_ascii=False)}: {json.dumps(';'.join(list_), ensure_ascii=False)},")
out.append("});")
clean = lambda text: re.sub(r"[~;]", " ", text)
out.append("export const AREA_NAMES = " + json.dumps(";".join(f"{props[i]['id']}~{clean(spelled.get(props[i]['owner'], {}).get(props[i]['name'], props[i]['name']))}" for i in sorted(part)), ensure_ascii=False) + ";")
out.append("export const CITY_AREAS = " + json.dumps(";".join(f"{clean(n)}~{i}~{x:.2f}~{y:.2f}~{round(p / 1000)}" for n, i, (x, y), p in towns_at), ensure_ascii=False) + ";")
out.append("export const TOWN_AREAS = " + json.dumps(";".join(f"{clean(n)}~{i}" for n, (_, i) in sorted(others.items())), ensure_ascii=False) + ";")
path = os.path.join(ROOT, "src/runtime/regions/provinceTable.js"); open(path, "w").write("\n".join(out) + "\n")
print(len(order), "provinces of", len(rows), "countries,", len(part), "areas,", round(os.path.getsize(path) / 1024), "KB")
