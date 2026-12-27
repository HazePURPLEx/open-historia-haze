/*! Open Historia — what he has found of space, asked in one place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `hisSpace.age.tree`: { found: [{ name, on }], going: [{ name, since, done, rests }], steps: { <line>: { n, on } }, goal, funding, all, earth }
//   going     one at a time in each line, `done` 0 to 100 as it stood on the last day worked out; `rests`: put aside for another, with what is done kept
//   goal      the technology he is after; what it needs is taken up by itself, lowest level first
//   steps     how many of a line's steps are found, once it has nothing else left (techs.js), and the day of the last: a count, so it never grows
//   funding   one choice for the whole tree: Science's own steps
//   all       space's lines that the goal has nothing for go on with the rest of the tree          earth   Earth's lines do the same
// The nine that were there before the tree stay where they were found, among his Science discoveries. The others are only ever found here: what
// a story or a scenario calls by one of their names in Science is a thing of its own. Pure.
import { isGameDate } from "../../gameDates.js";
import { spaceTechNamed } from "../places.js";
import { LINES, techNamed } from "./techs.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
export const TREE_FUNDING = Object.freeze(["paused", "low", "standard", "crash"]);
const once = (rows) => { const had = new Set(); return rows.filter((one) => one && !had.has(one.name) && had.add(one.name)); };

const STEPS_MOST = 9999;
const stepsIn = (raw) => Object.fromEntries(LINES.map((line) => [line, raw?.[line]]).filter(([, one]) => one && Math.floor(Number(one.n)) > 0 && isGameDate(one.on)).map(([line, one]) => [line, { n: Math.min(STEPS_MOST, Math.floor(Number(one.n))), on: one.on }]));
// (One list of finds is read once: while he looks into something the rest of the tree is another every day, and that list the same.)
const foundOnce = new WeakMap();
const foundRead = (raw) => {
  if (!Array.isArray(raw)) return [];
  if (!foundOnce.has(raw)) { const made = once(raw.map((one) => { const tech = techNamed(one?.name); return tech && !tech.step && isGameDate(one.on) ? { name: tech.name, on: one.on } : null; })); foundOnce.set(raw, made); foundOnce.set(made, made); }
  return foundOnce.get(raw);
};
export const normalizeTree = (raw) => {
  const day = (value) => (isGameDate(value) ? value : ""), found = foundRead(raw?.found), has = new Set(found.map((one) => one.name)), busy = new Set(), steps = stepsIn(raw?.steps);
  const going = once(list(raw?.going).map((one) => { const tech = techNamed(one?.name); return tech && !has.has(tech.name) && (!tech.step || tech.step === (steps[tech.line]?.n || 0) + 1) ? { name: tech.name, since: day(one.since), done: Math.max(0, Math.min(100, Number(one.done) || 0)), ...(one.rests ? { rests: true } : {}) } : null; }))
    // (Never two at once in one line: the later one rests.)
    .map((one) => { const { line } = techNamed(one.name); if (one.rests) return one; if (busy.has(line)) return { ...one, rests: true }; busy.add(line); return one; });
  const goal = techNamed(raw?.goal)?.name || "";
  return { found, going, ...(Object.keys(steps).length ? { steps } : {}), goal: has.has(goal) || techNamed(goal)?.step ? "" : goal, funding: TREE_FUNDING.includes(raw?.funding) ? raw.funding : "standard", ...(raw?.all ? { all: true } : {}), ...(raw?.earth ? { earth: true } : {}) };
};
export const treeOf = (world) => normalizeTree(world?.hisSpace?.age?.tree);
export const treeEmpty = (tree) => !tree.found.length && !tree.going.length && !tree.steps && !tree.goal && !tree.all && !tree.earth && tree.funding === "standard";

const after = (date, on) => Boolean(date && on && String(on) > String(date));
// (Asked thousands of times in a skip: a technology's name is made plain once, and what he has found is put under its names once for each record.)
const plain = new Map(), PLAIN_MOST = 1000;
const said = (name) => { if (typeof name !== "string") return fold(name); let one = plain.get(name); if (one === undefined) { if (plain.size >= PLAIN_MOST) plain.clear(); plain.set(name, one = fold(name)); } return one; };
const under = new WeakMap(), NONE = new Map();
const foundBy = (world) => {
  const found = world?.hisSpace?.age?.tree?.found; if (!Array.isArray(found)) return NONE;
  let by = under.get(found); if (!by) { under.set(found, by = new Map()); for (const one of found) { const name = fold(one?.name), had = by.get(name); if (had) had.push(one); else by.set(name, [one]); } }
  return by;
};
const OLD = new Map();
const isOld = (name) => { const key = said(name); if (!OLD.has(key)) { if (OLD.size >= PLAIN_MOST) OLD.clear(); OLD.set(key, Boolean(spaceTechNamed(name))); } return OLD.get(key); };
const inScience = (world, name) => (isOld(name) ? list(world?.science?.discoveries).find((one) => said(one?.name) === said(name)) || null : null);
// (A step of a line, by its number; and how many of them he has by a day. Each but the last was found before it.)
const STEPPED = new Map();
const stepSaid = (name) => { const key = said(name); if (!STEPPED.has(key)) { if (STEPPED.size >= PLAIN_MOST) STEPPED.clear(); const one = techNamed(name); STEPPED.set(key, one?.step ? one : null); } return STEPPED.get(key); };
export const stepsBy = (world, line, date = "") => { const one = world?.hisSpace?.age?.tree?.steps?.[line]; return one?.n ? one.n - (after(date, one.on) ? 1 : 0) : 0; };
// Whether he has found it, by a day where one is given.
export const knows = (world, name, date = "") => {
  if (foundBy(world).get(said(name))?.some((one) => !after(date, one?.on))) return true;
  const step = stepSaid(name); if (step) return step.step <= stepsBy(world, step.line, date);
  const old = inScience(world, name); return Boolean(old) && !after(date, old.date);
};
// The day he found it, or "".
export const foundOn = (world, name) => { const own = foundBy(world).get(said(name))?.[0]; return own?.on || inScience(world, name)?.date || ""; };
