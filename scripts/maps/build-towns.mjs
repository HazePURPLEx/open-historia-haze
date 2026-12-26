/*! Open Historia — makes the list of towns the one map writes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Makes public/maps/towns.json: the world's towns by their English names, the more important first, each with how near he has to be
// before it is worth a name. Two lists go in:
//   - the game's own, public/assets/cities-seed.json (scripts/fetch-map-assets.mjs): seventy thousand, with how many live there;
//   - Natural Earth's populated places (public domain, naturalearthdata.com): seven thousand, with their English names and which are capitals.
//     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places.geojson
//
//   node scripts/maps/build-towns.mjs <ne_10m_populated_places.geojson> [cities-seed.json] [out.json]
//
// Out: { names: "York\nBristol\n…", at: [x, y, …] in tenths of a kilometre on the flat map (PoliticalMap/geometry.js), from: [pixels to a kilometre, in tenths] }.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { placeOf } from "../../src/Game/PoliticalMap/geometry.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const [, , natural, seed = path.join(root, "public/assets/cities-seed.json"), out = path.join(root, "public/maps/towns.json")] = process.argv;
if (!natural) throw new Error("say where Natural Earth's populated places are");

const fold = (name) => String(name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/ø/gi, "o").replace(/ł/gi, "l").replace(/[đð]/gi, "d").replace(/æ/gi, "ae").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const cosAt = (lat) => Math.cos((lat * Math.PI) / 180), kmApart = (a, b) => Math.hypot((a.lng - b.lng) * cosAt((a.lat + b.lat) / 2), a.lat - b.lat) * 111.2;
// Towns by where they are, so that only the ones near by are looked at.
const near = (cell) => { const by = new Map(), key = (x, y) => `${Math.floor(x / cell)},${Math.floor(y / cell)}`; return {
  add: (one, x, y) => { const k = key(x, y); if (!by.has(k)) by.set(k, []); by.get(k).push(one); },
  around: (x, y, rings = 1) => { const all = []; for (let a = -rings; a <= rings; a += 1) for (let b = -rings; b <= rings; b += 1) all.push(...(by.get(key(x + a * cell, y + b * cell)) || [])); return all; },
}; };

// The game's own. One town is there up to four times, a point rounded to four grids: the last is the finest (Game/AI/worldCities.js).
// (Two have somebody else's people: how many really live there, so that a village doesn't stand among the cities.)
const MEND = { Aves: [-8.42, 41.37, 8500], Roncaglia: [9.79, 45.05, 1500] };
const towns = [], here = near(0.3);
for (const { name, coord, population, capital } of JSON.parse(readFileSync(seed, "utf8"))) {
  const [lng, lat] = coord || [];
  if (!Number.isFinite(lng) || !Number.isFinite(lat) || (!lng && !lat) || !String(name).trim()) continue;
  const mend = MEND[name], one = { name: String(name).trim(), lng, lat, people: mend && Math.hypot(mend[0] - lng, mend[1] - lat) < 0.2 ? mend[2] : Number(population) || 0, capital: Boolean(capital) }, same = here.around(lng, lat).find((other) => fold(other.name) === fold(one.name) && other.people === one.people && kmApart(other, one) <= 8);
  if (same) { same.lng = lng; same.lat = lat; } else { towns.push(one); here.add(one, lng, lat); }
}
// Natural Earth's: the English name goes over the game's where it is the same town, and a town the game hasn't got is added.
const renamed = [], added = [];
for (const { properties: p } of JSON.parse(readFileSync(natural, "utf8")).features) {
  const one = { name: (p.NAME || p.NAME_EN || "").trim(), lng: p.LONGITUDE, lat: p.LATITUDE, people: Math.max(0, p.POP_MAX), capital: p.FEATURECLA === "Admin-0 capital", known: p.SCALERANK };
  if (!one.name || /station|research|base\b/i.test(p.FEATURECLA)) continue;
  const said = new Set([p.NAME, p.NAMEASCII, p.NAMEPAR, p.NAME_EN, p.NAME_DE, p.NAME_ES, p.NAME_FR, p.NAME_IT, p.NAME_PT, p.NAME_NL, p.NAME_PL, p.NAME_SV, p.NAME_TR, p.NAME_HU, p.NAME_ID, p.NAME_VI, ...String(p.NAMEALT || "").split("|")].filter(Boolean).map(fold));
  const all = here.around(one.lng, one.lat).filter((other) => !other.known && kmApart(other, one) < 25), same = all.filter((other) => said.has(fold(other.name))).sort((a, b) => b.people - a.people)[0]
    // (By another name altogether: only a big one, with nothing as big beside it.)
    || (one.people > 100000 ? all.filter((other) => kmApart(other, one) < 10 && other.people > one.people * 0.45 && other.people < one.people * 2.2).sort((a, b) => b.people - a.people)[0] : null);
  // (Natural Earth writes the English name in NAME; its NAME_EN is Wikidata's, "Puebla City" and "Yarkant County" among them. Where that agrees with the game's, they win.)
  const english = (p.NAME_EN || "").trim(); if (/^[\x20-\x7e]+$/.test(english) && fold(english) === fold(one.name)) one.name = english;   // (Montreal, Medellin: as English writes them)
  if (same) { const name = p.NAME_EN && fold(p.NAME_EN) === fold(same.name) && fold(one.name) !== fold(same.name) ? same.name : one.name; if (same.name !== name) renamed.push([same.name, name, one.people]); Object.assign(same, { name, capital: one.capital, known: one.known, people: same.people || one.people }); } else { towns.push(one); here.add(one, one.lng, one.lat); added.push(one); }
}

// As English writes them: without the marks a scholar puts on Arabic, Persian, Hindi, Japanese or Korean, and Russian's endings in one letter.
const plain = (name) => {
  const strange = /[āīūēōĀĪŪĒŌḩḨḑḐţŢẕẔḏḎ‘’ʻŏŭŎŬ]/.test(name);
  let said = name.replace(/[‘’ʻʼ]/g, (mark, at) => (/^[‘ʻ]/.test(mark) || at === 0 || at === name.length - 1 ? "" : "'"));
  if (strange) said = said.normalize("NFD").replace(/[\u0304\u0306\u0327\u0331\u0323]/g, "").normalize("NFC");
  return said.replace(/yy(?=\b|$)/g, "y").replace(/([sz]k)iy(?=\b|$)/g, "$1y").trim();
};
// (Vietnam's names are written plain in English: Can Tho, Hue.)
const inVietnam = ({ lng, lat }) => lat > 8 && lat < 23.5 && lng > 102 && lng < 109.6;
for (const one of towns) one.name = (inVietnam(one) ? plain(one.name).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D") : plain(one.name)).replace(/\s+/g, " ");

// The more important first: a capital, then how many live there, with a little for being known.
const weight = (one) => Math.log10(Math.max(50, one.people)) + (one.capital ? 2 : 0) + (one.known === undefined ? 0 : Math.max(0, 0.5 - one.known * 0.05));
towns.sort((a, b) => weight(b) - weight(a) || (a.name < b.name ? -1 : 1));
// How near he has to be: when this town stands clear of the nearest that comes before it, sooner for a big one, later for a small one. Never as far off as a
// whole country the size of Britain: there the regions have the names.
const FIRST = 1.4, APART = 100, SIZE = [[1e6, 0.5, 1.4], [2.5e5, 0.6, 1.4], [1e5, 0.85, 1.6], [5e4, 1.15, 2], [2e4, 1.6, 2.6], [1e4, 2.2, 3.2], [5e3, 3, 4], [0, 4.5, 5]], ALONE = 180, LAST = 25;
const CELL = 40, before = near(CELL), kept = [];
for (const one of towns) {
  [one.x, one.y] = placeOf(one.lng, one.lat);
  let far = 400;
  for (let rings = 1; rings <= 10 && rings * CELL - CELL < far; rings += 2) for (const other of before.around(one.x, one.y, rings)) far = Math.min(far, Math.hypot(other.x - one.x, other.y - one.y));
  if (far < 0.8) continue;   // (the same place by another name)
  const [, size, soonest] = SIZE.find(([most]) => one.people >= most);
  one.from = Math.max(far > ALONE && one.people > 1000 ? FIRST : soonest, (APART / far) * size);   // (in the empty parts of the world a small town is all there is)
  if (one.capital) one.from = FIRST;
  before.add(one, one.x, one.y);
  if (one.from <= LAST) kept.push(one);
}
writeFileSync(out, `${JSON.stringify({ names: kept.map(({ name }) => name).join("\n"), at: kept.flatMap(({ x, y }) => [Math.round(x * 10), Math.round(y * 10)]), from: kept.map(({ from }) => Math.ceil(from * 10)) })}\n`);
console.log(`${kept.length} towns of ${towns.length}; ${renamed.length} by their English name, ${added.length} from Natural Earth alone`);
if (process.env.SAY) writeFileSync(process.env.SAY, JSON.stringify({ renamed, added: added.map((one) => [one.name, one.people]), kept: kept.map(({ name, people, from, lng, lat }) => [name, people, +from.toFixed(1), lng, lat]) }));
