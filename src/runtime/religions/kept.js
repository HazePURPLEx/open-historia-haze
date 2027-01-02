/*! Open Historia — what a game keeps of its religions © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// world.religions: only what somebody did. How every country began and changes by itself is worked out from the day (natural.js).
//
//   founded  [{ id, name, colour, teaches, at, place, began, by: { "<region id>": followers } }]     the ones he founded (from a cult of his: `cult` its id, `ranks`,
//                                                                                                    `known` { "<country>": since when it is a religion there }; `spoke`
//                                                                                                    { "<channel's id>": the month it last spoke for it })
//   moved    { "<country it began as, or region id>": { "<religion>": points } }                      who joined or left the others, in points of a hundred
//   laws     { "<country>": { law, of, date, why } }                                                 a law on religion that isn't the one of 2016
//   people   { "<name, folded>": "<religion's name>" }                                               what somebody believes, where he has said it
//   his      "<religion's name>"                                                                     what he believes himself, where he has chosen
//   calm     [{ war, of, date }]                                                                     calls for peace
//
// Pure.
import { compareGameDates, diffGameDays, isGameDate } from "../gameDates.js";
import { EFFORT } from "../warFight.js";
import { ruleNumber } from "../rules/numbers.js";
import { groupOf } from "./names.js";

export const LAWS = Object.freeze(["free", "official", "controlled", "banned"]);
const list = (value) => (Array.isArray(value) ? value : []);
const record = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
export const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
export const personKey = (name) => clean(name, 120).toLowerCase();
const num = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);
const at = (n, places) => { const by = 10 ** places; return Math.round(n * by) / by; };
const some = (row) => Object.fromEntries(Object.entries(row).filter(([, value]) => (typeof value === "string" ? value : Array.isArray(value) ? value.length : Object.keys(value).length)));

export const NAME_MOST = 60, TEACHES_MOST = 300;
export const EMPTY = Object.freeze({ founded: Object.freeze([]), moved: Object.freeze({}), laws: Object.freeze({}), people: Object.freeze({}), his: "", calm: Object.freeze([]) });
const read = new WeakMap();
const reading = (raw) => {
  const founded = list(raw.founded).filter((one) => clean(one?.id) && clean(one.name) && isGameDate(one.began)).map((one) => ({
    id: clean(one.id), name: clean(one.name, NAME_MOST), colour: /^#[0-9a-f]{6}$/i.test(one.colour) ? one.colour : "#ffc04a", teaches: clean(one.teaches, TEACHES_MOST), at: clean(one.at), place: clean(one.place), began: one.began, ...(clean(one.cult) ? { cult: clean(one.cult), ...(clean(one.ranks, 200) ? { ranks: clean(one.ranks, 200) } : {}), known: Object.fromEntries(Object.entries(record(one.known)).filter(([country, on]) => clean(country) && isGameDate(on))) } : {}),
    ...(Object.keys(record(one.spoke)).length ? { spoke: Object.fromEntries(Object.entries(one.spoke).filter(([, month]) => /^\d{4}-\d{2}$/.test(month))) } : {}),
    by: Object.fromEntries(Object.entries(record(one.by)).filter(([, n]) => num(n) > 0).map(([id, n]) => [id, Math.round(n)])),
  }));
  const isOne = (key) => Boolean(groupOf(key)) || founded.some((one) => one.id === key);
  return {
    founded,
    moved: some(Object.fromEntries(Object.entries(record(raw.moved)).map(([place, by]) => [place, Object.fromEntries(Object.entries(record(by)).filter(([key, n]) => groupOf(key) && num(n)).map(([key, n]) => [key, at(n, 6)]).filter(([, n]) => n))]))),
    laws: Object.fromEntries(Object.entries(record(raw.laws)).filter(([, one]) => LAWS.includes(one?.law) && isGameDate(one.date)).map(([country, one]) => [country, { law: one.law, of: clean(one.of, NAME_MOST), date: one.date, why: clean(one.why) }])),
    people: Object.fromEntries(Object.entries(record(raw.people)).filter(([name, said]) => clean(name) && clean(said)).map(([name, said]) => [personKey(name), clean(said, NAME_MOST)])),
    his: clean(raw.his, NAME_MOST),
    calm: list(raw.calm).filter((one) => clean(one?.war) && isOne(one.of) && isGameDate(one.date)).map((one) => ({ war: clean(one.war), of: one.of, date: one.date })),
  };
};
export const religionsOf = (world) => {
  const raw = world?.religions;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return EMPTY;
  if (!read.has(raw)) read.set(raw, reading(raw));
  return read.get(raw);
};
// As it is saved: nothing that is nothing, and undefined where nobody has done anything.
export const normalizeReligions = (raw) => { const lean = some(religionsOf({ religions: raw })); return Object.keys(lean).length ? lean : undefined; };
export const withKept = (world, change) => { const { religions: _was, ...rest } = world, next = normalizeReligions({ ...religionsOf(world), ...change }); return next ? { ...rest, religions: next } : rest; };

// --- A call for peace ----------------------------------------------------------------------------------------------------------
// How many hold in a war that day.
export const calmedOn = (world, war, date) => { const days = ruleNumber(world, "r-calm"); return religionsOf(world).calm.filter((one) => one.war === war && compareGameDates(one.date, date) <= 0 && diffGameDays(one.date, date) < days).length; };
// What part of its army a side puts in, one step less for each call that holds: never under the least there is.
export const lessHard = (share, calls = 1) => { const steps = Object.values(EFFORT), under = steps.filter((step) => step < share); return calls > 0 ? under.at(-calls) ?? steps[0] : share; };

// --- Taken back ------------------------------------------------------------------------------------------------------------------
// What one change did, off the record as it is by now: who has joined or left since stays.
const less = (now, was, made) => Object.fromEntries([...new Set([...Object.keys(now), ...Object.keys(was), ...Object.keys(made)])].map((key) => [key, (now[key] || 0) - (made[key] || 0) + (was[key] || 0)]));
// (Two rows can be the same, where he did a thing twice: they are counted, so that one change takes back its own and no more.)
const rowsBack = (now, was, made, keyOf) => {
  const over = (rows, others) => { const left = others.map(keyOf); return rows.filter((one) => { const at = left.indexOf(keyOf(one)); if (at >= 0) left.splice(at, 1); return at < 0; }); };
  return [...over([...now].reverse(), over(made, was)).reverse(), ...over(was, made)];
};
const wordsBack = (now, was, made) => { const next = { ...now }; for (const key of new Set([...Object.keys(was), ...Object.keys(made)])) if (JSON.stringify(was[key]) !== JSON.stringify(made[key])) { if (was[key] === undefined) delete next[key]; else next[key] = was[key]; } return next; };
export const religionsBack = (raw, change) => {
  const [now, was, made] = [raw, change?.was, change?.now].map((one) => religionsOf({ religions: one || {} })), text = JSON.stringify;
  const founded = rowsBack(now.founded, was.founded, made.founded, (one) => one.id).map((one) => { const then = made.founded.find((each) => each.id === one.id), before = was.founded.find((each) => each.id === one.id); return then && before ? { ...one, by: less(one.by, before.by, then.by), ...(one.cult ? { known: wordsBack(one.known, before.known || {}, then.known || {}) } : {}) } : one; });
  const moved = Object.fromEntries([...new Set([...Object.keys(now.moved), ...Object.keys(was.moved), ...Object.keys(made.moved)])].map((place) => [place, less(now.moved[place] || {}, was.moved[place] || {}, made.moved[place] || {})]));
  return normalizeReligions({ founded, moved, calm: rowsBack(now.calm, was.calm, made.calm, text), laws: wordsBack(now.laws, was.laws, made.laws), people: wordsBack(now.people, was.people, made.people), his: was.his !== made.his ? was.his : now.his });
};
