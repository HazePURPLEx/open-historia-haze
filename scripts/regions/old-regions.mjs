// What the regions a country had before became, for saves from then: run after make-provinces.py has cut a country anew.
//   git show <before>:src/runtime/regions/provinceTable.js > /tmp/before.mjs
//   node scripts/regions/old-regions.mjs /tmp/before.mjs
// writes src/runtime/regions/oldRegions.js, keeping what is in it already. Stops where a new region has an old one's name and other land:
// nobody could tell which of the two a save means.
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const HERE = new URL("../../src/runtime/regions/", import.meta.url);
const read = ({ PROVINCE_TABLE }) => new Map(Object.entries(PROVINCE_TABLE).flatMap(([country, rows]) => rows.split(";").map((row) => { const [name, areas, people] = row.split("~"); return [`${country}|${name}`, new Map(areas.split(",").map((id, at) => [id, Number(people.split(",")[at])]))]; })));
const before = read(await import(pathToFileURL(process.argv[2]).href)), now = read(await import(new URL("provinceTable.js", HERE).href));
const { OLD_REGIONS } = fs.existsSync(new URL("oldRegions.js", HERE)) ? await import(new URL("oldRegions.js", HERE).href) : { OLD_REGIONS: "" };
const homeOf = new Map([...now].flatMap(([id, areas]) => [...areas.keys()].map((area) => [area, id])));
const rows = new Map(OLD_REGIONS.split(";").filter(Boolean).map((row) => [row.slice(0, row.indexOf("~")), row]));
for (const [id, areas] of before) {
  const same = now.get(id), key = (one) => [...one.keys()].sort().join();
  if (same && key(same) === key(areas)) continue;
  if (same) throw new Error(`${id} is another land now: give the new one another name.`);
  const country = id.split("|")[0], parts = new Map();
  for (const [area, people] of areas) { const to = homeOf.get(area).slice(country.length + 1); parts.set(to, (parts.get(to) || 0) + people); }
  rows.set(id, [id, ...[...parts].sort((a, b) => b[1] - a[1]).map(([to, people]) => `${to}:${Math.max(0.1, Math.round(people * 10) / 10)}`)].join("~"));
}
fs.writeFileSync(new URL("oldRegions.js", HERE), `/*! Open Historia — the regions some countries had before their real ones © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// MADE BY scripts/regions/old-regions.mjs; not to be edited by hand. "<old region>~<region it is in now>:<how many of its people, thousands>~…; …".
// A save from then is carried over by it (moved.js).
export const OLD_REGIONS = ${JSON.stringify([...rows.values()].sort().join(";"))};
`);
console.log(rows.size, "old regions");
