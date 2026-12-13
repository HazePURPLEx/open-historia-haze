/*! Open Historia — provinces: each region's own details © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "keeping the current regions as they are but doing 1" (HazePURPLEx, 2026-12-13; the map redesign,
// docs/map-redesign.md): every region of the map a PROVINCE with details of its own, as a strategy game keeps them.
//
// world.provinces = { [region id]: { development, terrain, resources: [..], unrest, note, updated } }
//   Sparse: a region has a row only once something about it was said (by the story, a time skip or the player).
//
// What is not kept is worked out by the game (provinceView): its population (its country's population shared over the
// country's regions by their size, an estimate until the story gives it), the structures that stand in it
// (world.markers by where they are), who holds it and whose it is by right, and the strongest foreign influence on
// it (runtime/influence.js).
//
// The Advisor's [PROVINCE] lines and a time skip's "province" lines change it, by the region's exact id or name (a name
// shared by regions of more than one country is given as "Name (Country)").
//
// Pure, and loads in plain Node.
import { lineBody, taggedLine, wordLine } from "./recordLine.js";

export const TERRAINS = Object.freeze(["plains", "forest", "hills", "mountains", "desert", "marsh", "jungle", "arctic", "urban"]);
export const TERRAIN_WORDS = Object.freeze({ plains: "Plains", forest: "Forest", hills: "Hills", mountains: "Mountains", desert: "Desert", marsh: "Marsh", jungle: "Jungle", arctic: "Arctic", urban: "Urban" });
export const DEVELOPMENT_DEFAULT = 5;
export const UNREST_WORDS = Object.freeze([[80, "In revolt"], [60, "Rioting"], [40, "Restless"], [20, "Uneasy"], [0, "Calm"]]);
export const unrestWord = (n) => UNREST_WORDS.find(([from]) => n >= from)?.[1] ?? "Calm";
// From this much unrest a province is marked on the map as contested ground.
export const CONTESTED_FROM = 60;
export const PROVINCES_MOST = 2000;
export const RESOURCES_MOST = 6;

const record = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
const clean = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
const within = (n, low, high) => Math.max(low, Math.min(high, Math.round(Number(n))));

const normalizeProvince = (raw) => {
  const r = record(raw);
  const out = {};
  if (Number.isFinite(Number(r.development)) && r.development !== "" && r.development !== null) out.development = within(r.development, 1, 10);
  if (TERRAINS.includes(fold(r.terrain))) out.terrain = fold(r.terrain);
  const resources = [...new Set((Array.isArray(r.resources) ? r.resources : []).map((x) => fold(x).slice(0, 40)).filter(Boolean))].slice(0, RESOURCES_MOST);
  if (resources.length) out.resources = resources;
  if (Number.isFinite(Number(r.unrest)) && Number(r.unrest) > 0) out.unrest = within(r.unrest, 0, 100);
  if (clean(r.note, 300)) out.note = clean(r.note, 300);
  if (clean(r.updated, 20)) out.updated = clean(r.updated, 20);
  return out;
};
export const normalizeProvinces = (raw) => {
  const out = {};
  for (const [id, row] of Object.entries(record(raw)).slice(0, PROVINCES_MOST)) {
    const key = clean(id, 80);
    const made = normalizeProvince(row);
    if (key && Object.keys(made).some((k) => k !== "updated")) out[key] = made;
  }
  return out;
};

// --- What the game works out -------------------------------------------------------------------------------------

// A region's size from its catalog box ([[west, south], [east, north]]): the box's area on the globe, enough to share a
// country's population out by. 0 without one.
export const boxArea = (bounds) => {
  if (!Array.isArray(bounds) || bounds.length !== 2) return 0;
  const [[w, s], [e, n]] = bounds;
  if (![w, s, e, n].every(Number.isFinite)) return 0;
  const middle = ((s + n) / 2) * (Math.PI / 180);
  return Math.max(0, e - w) * Math.max(0, n - s) * Math.cos(middle);
};

// The catalog row a structure stands in: in its box, and nearest the middle of those whose boxes hold it.
export const regionOfPoint = (catalog, lng, lat) => {
  const x = Number(lng);
  const y = Number(lat);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return "";
  let best = "";
  let bestDistance = Infinity;
  for (const row of Array.isArray(catalog) ? catalog : []) {
    const b = row?.bounds;
    if (!Array.isArray(b) || b.length !== 2) continue;
    const [[w, s], [e, n]] = b;
    if (x < w || x > e || y < s || y > n) continue;
    const cx = Number.isFinite(row.lng) ? row.lng : (w + e) / 2;
    const cy = Number.isFinite(row.lat) ? row.lat : (s + n) / 2;
    const d = Math.hypot(x - cx, y - cy);
    if (d < bestDistance) { bestDistance = d; best = clean(row.id, 80); }
  }
  return best;
};

// The cities in each region ({ name, population, capital, lng, lat } rows, placed by regionOfPoint): Map region id ->
// rows. Worked out once for a catalog and a city list (the card asks often).
const placed = new WeakMap();
export const citiesByRegion = (catalog, cities) => {
  if (!Array.isArray(catalog) || !Array.isArray(cities)) return new Map();
  let forCatalog = placed.get(catalog);
  if (!forCatalog) { forCatalog = new WeakMap(); placed.set(catalog, forCatalog); }
  if (forCatalog.has(cities)) return forCatalog.get(cities);
  const out = new Map();
  for (const city of cities) {
    const id = regionOfPoint(catalog, city?.lng, city?.lat);
    if (id) out.set(id, [...(out.get(id) ?? []), city]);
  }
  forCatalog.set(cities, out);
  return out;
};

// A province's population where the story gave none: its own cities, and a share of the rest of its country's people
// (the countryside). The countryside is shared half evenly over the country's regions and half by the square root of
// their size, so a vast empty region does not take millions and a crowded small one is its cities and a little more.
// If the cities listed add up to more than the country, they are scaled down so that the countryside keeps 15%.
export const estimatePopulation = ({ regionId, regions, people, citiesIn, areaOf }) => {
  const urban = (id) => (citiesIn.get(id) ?? []).reduce((sum, city) => sum + (Number(city?.population) || 0), 0);
  const allUrban = regions.reduce((sum, id) => sum + urban(id), 0);
  const rural = Math.max(people - allUrban, people * 0.15);
  const scale = allUrban > 0 ? Math.min(1, (people - rural) / allUrban) : 0;
  const roots = regions.reduce((sum, id) => sum + Math.sqrt(areaOf(id)), 0);
  const share = 0.5 / Math.max(1, regions.length) + (roots > 0 ? (0.5 * Math.sqrt(areaOf(regionId))) / roots : 0.5 / Math.max(1, regions.length));
  return Math.round(urban(regionId) * scale + rural * share);
};

// Development where the story set none: 4, more for a big city (a million +3, a quarter million +2, fifty thousand +1)
// and one more for the country's capital; at most 9 (a 10 is the story's to give).
export const estimateDevelopment = (cities) => {
  const list = Array.isArray(cities) ? cities : [];
  const biggest = list.reduce((most, city) => Math.max(most, Number(city?.population) || 0), 0);
  const capital = list.some((city) => city?.capital);
  return Math.min(9, 4 + (biggest >= 1e6 ? 3 : biggest >= 2.5e5 ? 2 : biggest >= 5e4 ? 1 : 0) + (capital ? 1 : 0));
};

// A province as the region card shows it. `catalog` is the map's region catalog (assets.js), `holderOf(id)` who holds a
// region now, `populationOf(country)` a country's people (a number or null).
export const provinceView = (world, regionId, { catalog = [], cities = [], holderOf = () => "", populationOf = () => null, influenceOf = () => null } = {}) => {
  const id = clean(regionId, 80);
  const rows = Array.isArray(catalog) ? catalog : [];
  const row = rows.find((entry) => clean(entry?.id) === id);
  if (!row) return null;
  const kept = normalizeProvinces(world?.provinces)[id] ?? {};
  const holder = holderOf(id);
  // Its population: its cities and a share of its country's countryside (estimatePopulation).
  const citiesIn = citiesByRegion(rows, cities);
  let population = null;
  const people = Number(populationOf(holder));
  if (holder && Number.isFinite(people) && people > 0) {
    const mine = rows.filter((entry) => holderOf(clean(entry.id)) === holder).map((entry) => clean(entry.id));
    const areas = new Map(rows.map((entry) => [clean(entry.id), boxArea(entry.bounds)]));
    population = estimatePopulation({ regionId: id, regions: mine, people, citiesIn, areaOf: (rid) => areas.get(rid) ?? 0 });
  } else if ((citiesIn.get(id) ?? []).length) {
    population = (citiesIn.get(id) ?? []).reduce((sum, city) => sum + (Number(city?.population) || 0), 0) || null;
  }
  const structures = (Array.isArray(world?.markers) ? world.markers : [])
    .filter((marker) => regionOfPoint(rows, marker?.lng, marker?.lat) === id)
    .map((marker) => ({ name: clean(marker.name, 80), kind: clean(marker.kind, 40), owner: clean(marker.ownerCode, 80), status: clean(marker.status, 30) || "active" }));
  return {
    id,
    name: clean(row.name, 80) || id,
    holder,
    population,
    populationEstimated: true,
    development: kept.development ?? estimateDevelopment(citiesIn.get(id)),
    developmentSet: kept.development !== undefined,
    terrain: kept.terrain ?? "",
    resources: kept.resources ?? [],
    unrest: kept.unrest ?? 0,
    unrestWord: unrestWord(kept.unrest ?? 0),
    note: kept.note ?? "",
    structures,
    influence: influenceOf(id),
  };
};

// --- Lines ---------------------------------------------------------------------------------------------------------
//   [PROVINCE] Bavaria | unrest: +15 | development: 7 | terrain: mountains | resource: +oil | resource: -coal | note: …
// A time skip writes them untagged, starting "province". Numbers with a sign move it, without set it.
const TAGGED = taggedLine("PROVINCE");
const SKIP_LINE = wordLine("province");
export const readProvinceLines = (text, { tagged = true } = {}) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    const match = line.match(tagged ? TAGGED : SKIP_LINE);
    if (!match) continue;
    const parts = lineBody(match[1]).replace(/^\|\s*/, "").split("|").map((part) => part.trim());
    const region = clean(parts.shift(), 120);
    if (!region) continue;
    const op = { region, changes: [] };
    for (const part of parts) {
      const colon = part.indexOf(":");
      if (colon < 1) continue;
      op.changes.push({ key: fold(part.slice(0, colon)), value: part.slice(colon + 1).trim() });
    }
    if (op.changes.length) ops.push(op);
  }
  return ops;
};
export const withoutProvinceLines = (reply) => String(reply ?? "").replace(/\r/g, "").split("\n").filter((line) => !TAGGED.test(line)).join("\n").replace(/\n{3,}/g, "\n\n").trim();

const moved = (was, said, low, high) => {
  const text = String(said).trim();
  if (!/^[+-]?\d+$/.test(text)) return null;
  return within(/^[+-]/.test(text) ? was + Number(text) : Number(text), low, high);
};

// The lines applied. `regionIdOf(text)` gives a region's id for an exact id, name, or "Name (Country)"; "" for none.
// { provinces, changed, notes }
export const applyProvinceOps = (raw, ops, { date = "", regionIdOf = () => "" } = {}) => {
  let provinces = normalizeProvinces(raw);
  const notes = [];
  for (const op of Array.isArray(ops) ? ops : []) {
    const id = regionIdOf(op.region);
    if (!id) continue;
    const was = provinces[id] ?? {};
    const next = { ...was };
    for (const { key, value } of op.changes) {
      if (key === "unrest") { const n = moved(was.unrest ?? 0, value, 0, 100); if (n !== null) next.unrest = n; }
      else if (key === "development") { const n = moved(was.development ?? DEVELOPMENT_DEFAULT, value, 1, 10); if (n !== null) next.development = n; }
      else if (key === "terrain" && TERRAINS.includes(fold(value))) next.terrain = fold(value);
      else if (key === "resource" || key === "resources") {
        const word = fold(value).replace(/^[+-]\s*/, "");
        if (!word) continue;
        const list = next.resources ?? [];
        next.resources = /^-/.test(String(value).trim()) ? list.filter((x) => x !== word) : [...new Set([...list, word])];
      } else if (key === "note") next.note = clean(value, 300);
    }
    const made = normalizeProvince({ ...next, updated: date });
    if (JSON.stringify({ ...made, updated: "" }) === JSON.stringify({ ...normalizeProvince(was), updated: "" })) continue;
    provinces = normalizeProvinces({ ...provinces, [id]: made });
    notes.push(`${op.region}: ${op.changes.map((c) => `${c.key} ${c.value}`).join(", ")}`);
  }
  return { provinces, changed: notes.length > 0, notes };
};

// --- What the AI is told -----------------------------------------------------------------------------------------

const GRAMMAR = "Each region of the map is a province with its own development (1 to 10, 5 unless said), terrain, resources, unrest (0 calm to 100 in revolt) and a note. Change one only when the story does:";
const LINE = "<region name, or Name (Country)> | unrest: <+N, -N or a level> | development: <+N or 1-10> | terrain: <plains, forest, hills, mountains, desert, marsh, jungle, arctic or urban> | resource: <+name or -name> | note: <a few words>";

const restless = (raw) => Object.entries(normalizeProvinces(raw)).filter(([, p]) => (p.unrest ?? 0) >= 20).sort((a, b) => b[1].unrest - a[1].unrest).slice(0, 20);

export const advisorProvincesBlock = (raw, { nameOf = (id) => id } = {}) => {
  const unrest = restless(raw).map(([id, p]) => `${nameOf(id)} ${p.unrest} (${unrestWord(p.unrest)})`);
  return [
    "[Provinces, Kept by the Game]",
    unrest.length ? `Unrest: ${unrest.join("; ")}.` : "",
    `${GRAMMAR} [PROVINCE] ${LINE}. Use only fields that changed; a region's exact name as the map has it.`,
  ].filter(Boolean).join("\n");
};

export const skipProvincesBlock = (raw, { nameOf = (id) => id } = {}) => {
  const unrest = restless(raw).map(([id, p]) => `${nameOf(id)} ${p.unrest} (${unrestWord(p.unrest)})`);
  return [
    "[Provinces This Period]",
    unrest.length ? `Unrest as it stands: ${unrest.join("; ")}.` : "No province is in unrest.",
    `${GRAMMAR} put it among characterUpdates as: province | ${LINE}. For what changed this period: unrest that rose or calmed, a province developed or ruined, a resource found or used up. A region at 60 or more is rioting or in revolt: the story should show it.`,
  ].join("\n");
};
