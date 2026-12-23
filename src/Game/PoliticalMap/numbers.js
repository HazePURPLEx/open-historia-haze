/*! Open Historia — what the flat Political map shows, until the real numbers are in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A stand-in for src/runtime/regions/ (Claude C, branch map/numbers): the same exports in the same shapes, from the example's own
// table. This file goes when that one is in the trunk, and nothing else on this side changes.
import { countryView } from "../../runtime/countryTold.js";
import { withSumsBegun } from "../../runtime/countrySums.js";
import { getPoliticalProfile } from "../../runtime/politicalActors.js";
import { leaderOf } from "../../runtime/leadersChanged.js";
import table from "./standIn.json";

export const COLOURS_FIRST = table.colours;
let was = null, given = null;
// Each province's holder: whoever has most of its areas.
export const provincesOf = (world) => {
  const owners = world?.regionOwnershipOverrides;
  if (was === owners && given) return given;
  given = table.provinces.map(([country, name, areas]) => {
    const count = new Map();
    for (const id of areas) { const owner = String(owners?.[id] ?? (country === "Nobody" ? "" : country)); count.set(owner, (count.get(owner) || 0) + 1); }
    return { id: `${country}|${name}`, country: country === "Nobody" ? "" : country, name, areas, holder: [...count].sort((a, b) => b[1] - a[1])[0][0] };
  });
  was = owners;
  return given;
};
const rowOf = new Map(table.provinces.map((row) => [`${row[0]}|${row[1]}`, row]));
const people = (count) => (count >= 1e6 ? `${(count / 1e6).toFixed(count >= 1e7 ? 0 : 1)} million` : Math.round(count).toLocaleString("en-GB"));
const britain = (id) => (id.startsWith("United Kingdom|") ? table.britain[id.slice(15)] : null);
const layer = (key, name, at, say, more = {}) => ({ key, name, countries: ["United Kingdom"], kind: "ramp", value: (id) => britain(id)?.[at] ?? null, say, ...more });
export const mapLayers = () => [
  layer("people", "People", 0, (value) => `${(value / 1e6).toFixed(2)} million`),
  layer("work", "Out of work", 1, (value) => `${value.toFixed(1)}%`),
  layer("made", "Economy", 2, (value) => `£${Math.round(value).toLocaleString("en-GB")}`),
  layer("question", "Brexit", 3, (value) => (value < 50 ? `Remain ${(100 - value).toFixed(1)}%` : `Leave ${value.toFixed(1)}%`), { kind: "two sides" }),
];
const nameOf = (person) => person?.name || (typeof person === "string" ? person : "");
export const provinceView = (world, id) => {
  const row = rowOf.get(id), one = provincesOf(world).find((province) => province.id === id);
  if (!row || !one) return null;
  const figures = britain(id);
  const rows = figures ? mapLayers().map(({ key, name, value, say }) => ({ key, name: { made: "Made per person each year", question: "The question now: Europe" }[key] || name, say: say(value(id)), change: "" }))
    : [...(row[3] ? [{ key: "people", name: "People in its cities", say: people(row[3]), change: "" }] : []), ...(row[4].length ? [{ key: "cities", name: "Biggest", say: row[4].slice(0, 3).map(([city]) => city).join(", "), change: "" }] : [])];
  return { name: one.name, country: one.country, holder: one.holder, note: figures?.[4] || "", rows, war: "", damage: null, cities: row[4].map(([name, count]) => ({ name, people: count })), his: [] };
};
export const countryView2 = (world, country) => {
  const profile = getPoliticalProfile(world, country), government = profile?.government || {}, leader = leaderOf(world, country);
  const kept = country === world?.person?.home || country === "United Kingdom" ? countryView(withSumsBegun(world, country, world?.countrySums?.[0]?.on || "2016-01-01"), country, { before: world?.whatChanged?.was?.[country] ? { now: world.whatChanged.was[country] } : null }) : null;
  const parties = (profile?.parties || []).filter((party) => party.ruling || government.rulingPartyIds?.includes(party.id)).map((party) => party.name).slice(0, 2).join(", ");
  const state = nameOf(government.headOfState), count = provincesOf(world).filter((one) => one.holder === country), held = count.reduce((sum, one) => sum + (rowOf.get(one.id)?.[3] || 0), 0);
  const line = (key, name, say) => (say ? [{ key, name, say, change: "" }] : []);
  return {
    name: country, country, holder: country, note: government.form || "", war: "", damage: null, cities: [], his: [],
    rows: [...(kept?.heads || []).map((head) => ({ key: head.key, name: head.name, say: head.word[0].toUpperCase() + head.word.slice(1), change: head.change > 0 ? "up" : head.change < 0 ? "down" : "", bar: head.value })),
      ...(state !== leader.name ? line("state", "Head of state", state) : []), ...line("leader", "Runs the government", leader.name), ...line("party", "In power", parties),
      ...line("people", "People in its cities", held ? people(held) : ""), ...line("provinces", "Provinces", String(count.length))],
  };
};
