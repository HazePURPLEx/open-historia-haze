/*! Open Historia — who else lives out there, as it is kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one record of everybody up there who isn't of the Earth: great powers and young peoples, and later whoever else has a flag of their own.
//
//   age.others: { <id>: { kind, knows, seen, met, marks, … } }
//      kind        "power" or "young"; or "band" (pirates, say) or "firm" (a company), which bring their own `name` and `colour` in the row
//      knows       how far he knows them: "seen" (a ship that doesn't answer) or "met" (they have spoken). Nobody is in here before that
//      seen, met   the day of each
//      marks       what they think of him for: [{ kind, worth, on, till }]. `worth` in points of mood; counts from `on` until `till` ("": for good)
//      …           each people's own file keeps what else it needs in the same row, and nothing of it is lost here
//
// Their mood is never kept: it is where they start and every mark that counts on the day, from 0 to 100. So he can be shown every reason with its number,
// and a year in one skip and in 365 comes to the same. Who they are (name, colours, where they live) is never kept either: POWERS here, and the young
// peoples' own file. This file asks for none that asks for it. Nothing is told to the AI. Pure.
import { isGameDate } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { OTHER_DIALS as DIALS } from "./dials.js";
import { ageOf, withAge } from "./record.js";

/** The great powers there are in the game: { name, word (what they are, in two words), colour, light (the same, for words on the map), edge (round their regions, where it is another) }. */
export const POWERS = Object.freeze({
  liss: Object.freeze({ name: "The Liss", word: "The peaceful union", colour: "#4f9fb5", light: "#bfe6f1" }),
  hurn: Object.freeze({ name: "The Hurn", word: "Five houses, one throne", colour: "#b5502f", light: "#ffc4a8" }),
  kessari: Object.freeze({ name: "The Kessari", word: "A hundred shares, all for sale", colour: "#245a86", edge: "#b8893f", light: "#bcd0f3" }),
  ennu: Object.freeze({ name: "The Ennu", word: "All of them, or nobody", colour: "#8f9aa3" }),
  green: Object.freeze({ name: "The green Liss", word: "A queen for as long as the wood is well", colour: "#5d9a5b", light: "#c3e6bf" }),
  violet: Object.freeze({ name: "The violet Liss", word: "A captain for as long as the ships follow", colour: "#7d8fb0" }),
  velune: Object.freeze({ name: "The Velune", word: "Whoever shines brightest tonight", colour: "#8f86a0", edge: "#efe6d2", light: "#f7ead0" }),
  naiun: Object.freeze({ name: "The Naiun", word: "A marriage, and both must say yes", colour: "#2f6fa8", edge: "#7cd8f5", light: "#c4ecfa" }),
  ordin: Object.freeze({ name: "The Ordin", word: "No ruler, only a sum", colour: "#a3a9ab", light: "#e2e6e8" }),
  thrum: Object.freeze({ name: "The Thrum", word: "One mind, one hunger", colour: "#b3202e", edge: "#d8cbb6", light: "#f6a6b2" }),
  orrukai: Object.freeze({ name: "The Orrukai", word: "The contract is the state", colour: "#8b7a55" }),
  ouranth: Object.freeze({ name: "The Ouranth", word: "The one who is awake", colour: "#d8d2c4", edge: "#c8a24e", light: "#f6f3ec" }),
});
export const OTHER_KINDS = Object.freeze(["power", "young", "band", "firm"]);
const KNOWS = Object.freeze(["seen", "met"]), MARKS_MOST = 60;

const object = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : null), day = (value) => (isGameDate(value) ? value : "");
const startOf = (world, id) => (id === "liss" ? ruleNumber(world, "o-liss-start") : DIALS.start);
const NONE = Object.freeze([]), read = new WeakMap();
const marksRead = (raw) => (Array.isArray(raw) ? raw.filter((one) => one?.kind && Number.isFinite(one.worth) && isGameDate(one.on) && (!one.till || isGameDate(one.till))) : NONE);
const rowOf = (id, raw) => {
  if (!object(raw)) return null;
  if (!read.has(raw)) read.set(raw, { ...raw, id, kind: OTHER_KINDS.includes(raw.kind) ? raw.kind : "power", knows: KNOWS.includes(raw.knows) ? raw.knows : "seen", seen: day(raw.seen), met: day(raw.met), marks: marksRead(raw.marks) });
  return read.get(raw);
};
/** All he knows of, in the order he came to: [{ id, kind, knows, seen, met, marks, … }]. */
export const othersOf = (world) => Object.entries(ageOf(world).others).map(([id, raw]) => rowOf(id, raw)).filter(Boolean);
/** One of them, or null while he has never seen them. */
export const otherBy = (world, id) => rowOf(id, ageOf(world).others[id]);
export const hasMet = (world, id, date = "") => { const one = otherBy(world, id); return Boolean(one?.met && (!date || one.met <= date)); };
/** The world with some of one's row changed, which begins with it. `change(row)` gives the parts that are different. */
export const withOther = (world, id, change) => withAge(world, ({ others }) => ({ others: { ...others, [id]: { ...others[id], ...change(rowOf(id, others[id]) || { id, kind: "power", knows: "seen", seen: "", met: "", marks: NONE }) } } }));
/** Seen, or met: never less than it was. */
export const withKnown = (world, id, knows, date, kind = "power") => withOther(world, id, (row) => ({ kind: row.seen || row.met ? row.kind : kind, knows: row.met ? "met" : knows, seen: row.seen || date, ...(knows === "met" ? { met: row.met || date } : {}) }));
/** One more thing they think of him for. `months`: how long it counts; 0: for good. */
export const withMark = (world, id, kind, worth, date, months = 0) => withOther(world, id, ({ marks }) => ({ marks: [...marks, { kind, worth, on: date, ...(months ? { till: monthsOn(date, months) } : {}) }].filter((one) => !one.till || one.till > date).slice(-MARKS_MOST) }));
/** The first of the month so many months on. */
export const monthsOn = (date, many) => { const [year, month] = date.split("-").map(Number), at = year * 12 + month - 1 + many; return `${String(Math.floor(at / 12)).padStart(4, "0")}-${String((at % 12) + 1).padStart(2, "0")}-01`; };

/**
 * What they think of him on a day: { mood, reasons: [{ kind, worth, till }] }, or null before they have met.
 * `more`: reasons a people's own file works out afresh each time (a border, a war with somebody), as { kind, worth }.
 */
export const moodOf = (world, id, date, more = NONE) => {
  const one = otherBy(world, id); if (!one || !hasMet(world, id, date)) return null;
  const sums = new Map(); for (const mark of one.marks) if (mark.on <= date && (!mark.till || mark.till > date)) { const had = sums.get(mark.kind); sums.set(mark.kind, { kind: mark.kind, worth: (had?.worth || 0) + mark.worth, till: [had?.till, mark.till].filter(Boolean).sort().at(-1) || "" }); }
  const reasons = [{ kind: "start", worth: startOf(world, id), till: "" }, ...sums.values(), ...more.filter(({ worth }) => worth)];
  return { mood: Math.max(0, Math.min(100, Math.round(reasons.reduce((sum, { worth }) => sum + worth, 0)))), reasons };
};
