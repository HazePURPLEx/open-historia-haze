/*! Open Historia — a country's religions as they change by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every place begins January 2016 as it really was (start.js) and changes on the 1st of each month the way its country really did from 2010 to 2020 (pew.js):
// a group that shrank there goes on shrinking by the same part of itself, and the ones that grew take its place, by how much each really grew. The pace
// halves every so many years. It is worked out from the day alone, so a skip cut any way comes to the same, and nothing of it is kept. The pace is
// the country's, never the religion's. Pure.
import { isGameDate } from "../gameDates.js";
import { ruleNumber } from "../rules/numbers.js";
import { CHRISTIANS, CHRISTIANS_IN, OTHER_MUSLIMS, SHIA } from "./branches.js";
import { groupOf } from "./names.js";
import { CHANGED } from "./pew.js";
import { LIKE, REGIONS, START } from "./start.js";

const rowsIn = (text) => new Map(text.split("\n").map((row) => { const at = row.indexOf("|"); return [row.slice(0, at), row.slice(at + 1)]; }));
const total = (shares) => Object.values(shares).reduce((sum, n) => sum + n, 0);
// (Those who gave no answer are shared out over the rest: each row is brought up to a hundred.)
const whole = (shares) => { const all = total(shares) || 1; return Object.fromEntries(Object.entries(shares).map(([key, n]) => [key, (100 * n) / all])); };
let read = null;
const table = () => (read ??= {
  start: new Map([...rowsIn(START), ...rowsIn(REGIONS)].map(([place, row]) => [place, Object.freeze(whole(Object.fromEntries([...row.matchAll(/([A-Z])([\d.]+)/g)].map(([, key, n]) => [key, Number(n)]))))])),
  changed: new Map(CHANGED.split("\n").map((row) => { const parts = row.split(" "), numbers = parts.slice(-14).map((n) => (n === "-" ? 0.05 : Number(n))); return [parts.slice(0, -14).join(" "), [numbers.slice(0, 7), numbers.slice(7)]]; })),
  christians: new Map(CHRISTIANS.split("\n").map((row) => { const parts = row.split(" "); return [parts.slice(0, -4).join(" "), parts.slice(-4).map(Number)]; })),
  christiansIn: new Map([...rowsIn(CHRISTIANS_IN)].map(([place, row]) => [place, row.split(" ").map(Number)])),
});
// Pew's seven, by the letters here; every other one is in its "other".
const PEW = "CMNBHJ", pewOf = (key) => { const at = PEW.indexOf(key); return at < 0 ? 6 : at; };
const like = (from) => LIKE[from] || from;

const monthsTo = (date) => (isGameDate(date) ? Math.max(0, (Number(date.slice(0, 4)) - 2016) * 12 + Number(date.slice(5, 7)) - 1) : 0);
// How many decades at the real pace have gone by.
export const decadesTo = (world, date) => {
  const years = monthsTo(date) / 12, slows = ruleNumber(world, "r-slows"), pace = ruleNumber(world, "r-pace") / 100;
  return (pace * (slows > 0 ? (slows / Math.LN2) * (1 - 0.5 ** (years / slows)) : years)) / 10;
};
const moved = (from, start, decades) => {
  const pew = table().changed.get(like(from));
  if (!pew || !decades) return start;
  const [was, now] = pew, next = {}, groups = [0, 0, 0, 0, 0, 0, 0];
  let lost = 0;
  for (const [key, n] of Object.entries(start)) { const at = pewOf(key), left = now[at] < was[at] ? n * (now[at] / was[at]) ** decades : n; next[key] = left; lost += n - left; groups[at] += n; }
  const grew = now.map((n, at) => Math.max(0, n - was[at])), all = grew.reduce((sum, n) => sum + n, 0);
  if (!all) return start;
  grew.forEach((by, at) => {
    if (!by) return;
    const comes = (lost * by) / all, keys = Object.keys(start).filter((key) => pewOf(key) === at);
    // (One of them that wasn't counted there in 2016 begins; each of the "other" ones by how many follow it already.)
    if (!groups[at]) { const key = PEW[at] || "O"; next[key] = (next[key] || 0) + comes; } else for (const key of keys) next[key] += (comes * start[key]) / groups[at];
  });
  return next;
};
const kept = new Map();
// { "<letter>": of a hundred people } for a region, `id` "<country it began in>|<name>".
export const naturalOf = (world, id, date) => {
  const from = id.slice(0, id.indexOf("|")), own = `${from}~${id.slice(id.indexOf("|") + 1)}`, { start } = table(), place = start.has(own) ? own : like(from), decades = decadesTo(world, date), key = `${place}:${decades}`;
  if (!kept.has(key)) { if (kept.size > 4000) kept.clear(); kept.set(key, Object.freeze(moved(from, start.get(place) || { O: 100 }, decades))); }
  return kept.get(key);
};
// How the followers of a religion are divided there: [{ name, part }], parts of one. [] where it isn't counted in branches.
export const branchesOf = (key, id) => {
  const names = groupOf(key)?.branches, from = like(id.slice(0, id.indexOf("|")));
  if (!names) return [];
  if (key === "M") { const shia = SHIA[from] || 0, other = OTHER_MUSLIMS[from] || 0; return names.map((name, at) => ({ name, part: [100 - shia - other, shia, other][at] / 100 })).filter(({ part }) => part > 0); }
  const own = table().christiansIn.get(id.replace("|", "~")), start = own && table().start.get(id.replace("|", "~")), row = own ? [...own, Math.max(0, (start?.C || 0) - own[0] - own[1] - own[2])] : table().christians.get(from), all = row?.reduce((sum, n) => sum + n, 0);
  return all ? names.map((name, at) => ({ name, part: row[at] / all })).filter(({ part }) => part > 0) : [];
};
