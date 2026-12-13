/*! Open Historia — influence: whose hand is felt where © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "make map changes take effect ... when we have influence or control of an area" (HazePURPLEx, 2026-12-13; the map
// redesign, docs/map-redesign.md stage 3). A country's INFLUENCE somewhere it does not rule: how far its embassies,
// bases, trade, aid, media and agents bend the place its way. 0 to 100.
//
// world.influence = {
//   countries: { [target country]: { [influencer]: n } }   influence over a whole country (every region of it)
//   regions:   { [region id]: { [influencer]: n } }           influence over one region
//   notes:     [{ date, influencer, target, change, why }]    what moved it, most recent last
// }
//
// Two things move it. What the story says (the Advisor's [INFLUENCE] lines, a time skip's "influence" lines) raises or
// lowers it by the amount it gives; and what is BUILT holds it up: each structure a country has in a region it does
// not hold (runtime/markerFamily.js: an embassy, a base, a factory...) gives it a floor there (STRUCTURE_FLOOR), which
// the skip's fading never takes it below. Each time skip what the story did not renew fades by FADE_A_SKIP toward
// that floor, so influence is kept up or it slips.
//
// Pure, and loads in plain Node.
import { lineBody, taggedLine, wordLine } from "./recordLine.js";

export const INFLUENCE_MOST = Object.freeze({ countries: 400, regions: 1500, notes: 60, perPlace: 6 });
// The influence a structure of a country's gives it in a region it does not hold, by the structure's family.
export const STRUCTURE_FLOOR = Object.freeze({ diplomatic: 20, military: 30, "industry-science": 15, resource: 15, infrastructure: 10, space: 10, settlement: 25, landmark: 0 });
export const FADE_A_SKIP = 0.1;
// Influence drawn on the map from this much (below it, it is too slight to see).
export const SHOWN_FROM = 15;
export const INFLUENCE_WORDS = Object.freeze([[80, "dominant"], [60, "strong"], [40, "considerable"], [20, "some"], [1, "slight"]]);
export const influenceWord = (n) => (INFLUENCE_WORDS.find(([from]) => n >= from)?.[1] ?? "none");

const record = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
const clean = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
const clamp = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

const normalizeTable = (raw, mostPlaces) => {
  const out = {};
  for (const [place, row] of Object.entries(record(raw)).slice(0, mostPlaces)) {
    const key = clean(place, 80);
    if (!key) continue;
    const entries = Object.entries(record(row)).map(([who, n]) => [clean(who, 80), clamp(n)]).filter(([who, n]) => who && n > 0 && fold(who) !== fold(key));
    entries.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    if (entries.length) out[key] = Object.fromEntries(entries.slice(0, INFLUENCE_MOST.perPlace));
  }
  return out;
};
export const normalizeInfluence = (raw) => {
  const source = record(raw);
  return {
    countries: normalizeTable(source.countries, INFLUENCE_MOST.countries),
    regions: normalizeTable(source.regions, INFLUENCE_MOST.regions),
    notes: (Array.isArray(source.notes) ? source.notes : []).map((n) => ({ date: clean(n?.date, 20), influencer: clean(n?.influencer, 80), target: clean(n?.target, 120), change: Math.round(Number(n?.change) || 0), why: clean(n?.why, 200) })).filter((n) => n.influencer && n.target).slice(-INFLUENCE_MOST.notes),
  };
};
export const keepsInfluence = (world) => {
  const i = normalizeInfluence(world?.influence);
  return Object.keys(i.countries).length > 0 || Object.keys(i.regions).length > 0;
};

// The influence structures give: { [region id]: { [country]: floor } }. `markers` are world.markers ({ owner, regionId,
// family }); `controllerOf(region)` who holds a region now.
export const structureFloors = (markers, controllerOf) => {
  const floors = {};
  for (const marker of Array.isArray(markers) ? markers : []) {
    const owner = clean(marker?.ownerCode ?? marker?.owner ?? marker?.country, 80);
    const region = clean(marker?.regionId ?? marker?.region, 80);
    const floor = STRUCTURE_FLOOR[clean(marker?.family, 30)] ?? 0;
    if (!owner || !region || !floor) continue;
    if (fold(controllerOf(region)) === fold(owner)) continue;
    floors[region] = floors[region] ?? {};
    floors[region][owner] = Math.min(100, (floors[region][owner] ?? 0) + floor);
  }
  return floors;
};

// Which region a point is in: { id, geometry } regions, [lng, lat]. "" for none. (Even-odd ring test, with each
// region's bounding box tried first.)
const boxOf = (geometry) => {
  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  const rings = geometry?.type === "Polygon" ? geometry.coordinates : geometry?.type === "MultiPolygon" ? geometry.coordinates.flat() : [];
  for (const ring of rings) for (const [x, y] of ring) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  return [minX, minY, maxX, maxY];
};
const insideRing = (ring, x, y) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
export const regionFinder = (regions) => {
  const list = (Array.isArray(regions) ? regions : []).filter((r) => r?.id && r.geometry).map((r) => ({ id: r.id, geometry: r.geometry, box: boxOf(r.geometry) }));
  return (lng, lat) => {
    const x = Number(lng);
    const y = Number(lat);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return "";
    for (const region of list) {
      const [minX, minY, maxX, maxY] = region.box;
      if (x < minX || x > maxX || y < minY || y > maxY) continue;
      const polygons = region.geometry.type === "Polygon" ? [region.geometry.coordinates] : region.geometry.coordinates;
      // In a polygon's outer ring and none of its holes.
      if (polygons.some((polygon) => insideRing(polygon[0], x, y) && !polygon.slice(1).some((hole) => insideRing(hole, x, y)))) return region.id;
    }
    return "";
  };
};

// Each region's strongest foreign influence: { [region]: { by, n } } from the countries' and the regions' tables and the
// structures' floors. `regionsOf(country)` gives a country's regions; `controllerOf(region)` its holder now.
export const influenceByRegion = (raw, { regionsOf = () => [], controllerOf = () => "", floors = {} } = {}) => {
  const i = normalizeInfluence(raw);
  const best = {};
  const offer = (region, by, n) => {
    if (!by || n <= 0 || fold(controllerOf(region)) === fold(by)) return;
    if (!best[region] || n > best[region].n) best[region] = { by, n };
  };
  for (const [target, row] of Object.entries(i.countries)) for (const region of regionsOf(target)) for (const [by, n] of Object.entries(row)) offer(region, by, n);
  for (const [region, row] of Object.entries(i.regions)) for (const [by, n] of Object.entries(row)) offer(region, by, n);
  for (const [region, row] of Object.entries(floors)) for (const [by, n] of Object.entries(row)) offer(region, by, n);
  return best;
};

// --- Lines -------------------------------------------------------------------------------------------------------
//   [INFLUENCE] United States | in: Iraq | +15 | why: a new embassy and an aid package
//   [INFLUENCE] China | in: region Kashgar | -10 | why: ...
// A time skip writes them untagged, starting "influence". "in" names a country, or "region <name or id>".
const TAGGED = taggedLine("INFLUENCE");
const SKIP_LINE = wordLine("influence");
export const readInfluenceLines = (text, { tagged = true } = {}) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    const match = line.match(tagged ? TAGGED : SKIP_LINE);
    if (!match) continue;
    const parts = lineBody(match[1]).replace(/^\|\s*/, "").split("|").map((part) => part.trim());
    const influencer = clean(parts.shift(), 80);
    const fields = {};
    const loose = [];
    for (const part of parts) {
      const colon = part.indexOf(":");
      if (colon > 0) fields[fold(part.slice(0, colon))] = part.slice(colon + 1).trim();
      else loose.push(part);
    }
    const said = clean(fields.in ?? fields.over ?? fields.target, 120);
    const amount = String(fields.change ?? loose.find((p) => /^[+-]?\d+$/.test(p)) ?? "").trim();
    const region = said.match(/^region\s+(.+)$/i);
    if (!influencer || !said || !/^[+-]?\d+$/.test(amount)) continue;
    ops.push({ influencer, target: region ? region[1].trim() : said, region: Boolean(region), change: /^[+-]/.test(amount) ? Number(amount) : null, set: /^[+-]/.test(amount) ? null : Number(amount), why: clean(fields.why, 200) });
  }
  return ops;
};
export const withoutInfluenceLines = (reply) => String(reply ?? "").replace(/\r/g, "").split("\n").filter((line) => !TAGGED.test(line)).join("\n").replace(/\n{3,}/g, "\n\n").trim();

// The lines applied. `regionIdOf(name)` gives a region's id by its exact name or id, "" for none; `countryOf(name)` the
// country's own name for a name the game knows, "" for none. { influence, changed, notes }
export const applyInfluenceOps = (raw, ops, { date = "", regionIdOf = (n) => n, countryOf = (n) => n } = {}) => {
  let i = normalizeInfluence(raw);
  const notes = [];
  for (const op of Array.isArray(ops) ? ops : []) {
    const by = countryOf(op.influencer);
    const place = op.region ? regionIdOf(op.target) : countryOf(op.target);
    if (!by || !place || fold(by) === fold(place)) continue;
    const table = op.region ? "regions" : "countries";
    const was = i[table][place]?.[by] ?? 0;
    const now = clamp(op.set !== null ? op.set : was + op.change);
    if (now === was) continue;
    const row = { ...(i[table][place] ?? {}), [by]: now };
    if (!now) delete row[by];
    i = normalizeInfluence({ ...i, [table]: { ...i[table], [place]: row }, notes: [...i.notes, { date, influencer: by, target: op.region ? `region ${op.target}` : place, change: now - was, why: op.why }] });
    notes.push(`${by}'s influence in ${op.region ? op.target : place}: ${was} → ${now}`);
  }
  return { influence: i, changed: notes.length > 0, notes };
};

// The fade of a time skip: what was not renewed slips FADE_A_SKIP of the way toward nothing. `renewed` is a Set of
// "table|place|influencer" keys the skip's own lines touched.
export const fadedInfluence = (raw, renewed = new Set()) => {
  const i = normalizeInfluence(raw);
  const fade = (table) => Object.fromEntries(Object.entries(i[table]).map(([place, row]) => [place, Object.fromEntries(Object.entries(row).map(([by, n]) => [by, renewed.has(`${table}|${place}|${by}`) ? n : Math.floor(n * (1 - FADE_A_SKIP))]))]));
  return normalizeInfluence({ ...i, countries: fade("countries"), regions: fade("regions") });
};

// --- What the AI is told ----------------------------------------------------------------------------------------

const GRAMMAR = "Influence is a country's sway over a country or region it does not rule (0 to 100), from embassies, bases, trade, aid, media, agents and allies in power. When the story gives one country more or less of it somewhere, write a line:";

export const advisorInfluenceBlock = (raw, { player = "" } = {}) => {
  const i = normalizeInfluence(raw);
  const mine = Object.entries(i.countries).filter(([, row]) => row[player]).map(([place, row]) => `${place} ${row[player]} (${influenceWord(row[player])})`);
  const onMe = Object.entries(i.countries[player] ?? {}).map(([by, n]) => `${by} ${n}`);
  return [
    "[Influence, Kept by the Game]",
    mine.length ? `${player}'s influence abroad: ${mine.join("; ")}.` : `${player || "The player"} has no influence abroad recorded yet.`,
    onMe.length ? `Influence over ${player}: ${onMe.join("; ")}.` : "",
    `${GRAMMAR} [INFLUENCE] <country> | in: <country, or region <name>> | <+N or -N> | why: <what did it>. Only for what the player does or what happens to him, and modest: +5 to +15 for a real step (an embassy, an aid deal, a base), more only for something decisive. Never set influence the story did not earn.`,
  ].filter(Boolean).join("\n");
};

export const skipInfluenceBlock = (raw) => {
  const i = normalizeInfluence(raw);
  const top = Object.entries(i.countries).flatMap(([place, row]) => Object.entries(row).map(([by, n]) => ({ by, place, n }))).sort((a, b) => b.n - a.n).slice(0, 24);
  return [
    "[Influence This Period]",
    top.length ? `Influence as it stands (each fades a little each period unless kept up): ${top.map((t) => `${t.by} in ${t.place} ${t.n}`).join("; ")}.` : "No country's influence abroad is recorded yet.",
    `${GRAMMAR} put it among characterUpdates as: influence | <country> | in: <country, or region <name>> | <+N or -N> | why: <what did it>. For what changed this period only: new embassies, bases, deals, aid, coups, scandals, expulsions. Keep the moves modest (+5 to +15) unless something decisive happened.`,
  ].join("\n");
};
