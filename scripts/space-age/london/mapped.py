# Open Historia — London: the real town out of the open map (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python mapped.py <folder>      fetches the tiles of OpenFreeMap (data: OpenStreetMap contributors, ODbL; scheme: OpenMapTiles, CC BY) and writes map.json: houses, shops, streets and water in metres east and north of the middle of London Bridge.
import gzip
import json
import math
import os
import subprocess
import sys

MID = (51.5080, -0.0877); EAST = 111320 * math.cos(math.radians(MID[0])); NORTH = 111250
AREAS = [((51.545, -.100), (51.4995, -.060)), ((51.5215, -.125), (51.4965, -.060))]   # Hackney to the river; the river from the Eye to Tower Bridge
metres = lambda lat, lon: (round((lon - MID[1]) * EAST, 2), round((lat - MID[0]) * NORTH, 2))
# What wasn't there yet on the last night of 2015 (where it stands, and how far round that).
LATER = [((322, 716), 62), ((440, 862), 38), ((470, 582), 34), ((379, 655), 34), ((622, 1570), 30), ((287, 650), 40)]


def fetch(folder):
    import mapbox_vector_tile as tile
    n = 2 ** 14; to = lambda lat, lon: ((lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n); back = lambda x, y: (math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n)))), x / n * 360 - 180); out, seen = {}, set(); url = json.loads(subprocess.run(["curl", "-sS", "https://tiles.openfreemap.org/planet"], capture_output=True, check=True).stdout)["tiles"][0]
    for a, b in AREAS:
        (x0, y0), (x1, y1) = to(*a), to(*b)
        for x in range(int(x0), int(x1) + 1):
            for y in range(int(y0), int(y1) + 1):
                if (x, y) in seen: continue
                seen.add((x, y)); raw = subprocess.run(["curl", "-sS", "--compressed", url.format(z=14, x=x, y=y)], capture_output=True, check=True).stdout; raw = gzip.decompress(raw) if raw[:2] == b"\x1f\x8b" else raw
                for name, layer in tile.decode(raw, default_options={"y_coord_down": True}).items():
                    if name not in ("building", "poi", "transportation", "water", "housenumber"): continue
                    e = layer["extent"]; con = lambda c: metres(*back(x + c[0] / e, y + c[1] / e)) if isinstance(c[0], (int, float)) else [con(q) for q in c]
                    for q in layer["features"]: out.setdefault(name, []).append(dict(t=q["geometry"]["type"], c=con(q["geometry"]["coordinates"]), p=q["properties"]))
    json.dump(out, open(os.path.join(folder, "map.json"), "w")); print({k: len(v) for k, v in out.items()})


def polygons(rows): return [(p, q["p"]) for q in rows for p in ([q["c"]] if q["t"] == "Polygon" else q["c"] if q["t"] == "MultiPolygon" else [])]


def houses(data):
    """Outline, foot and height of every house that stood there then. The map puts 5 metres where nobody has written a height down."""
    done = set()
    for rings, p in polygons(data["building"]):
        r = rings[0]; x, y = (sum(q[i] for q in r) / len(r) for i in (0, 1)); key = (round(x), round(y), p.get("render_height"))
        if key in done or any(math.hypot(x - a, y - b) < far for (a, b), far in LATER): continue
        done.add(key); yield r, (x, y), p.get("render_min_height") or 0, p.get("render_height") or 5


if __name__ == "__main__": os.makedirs(sys.argv[1], exist_ok=True); fetch(sys.argv[1])
