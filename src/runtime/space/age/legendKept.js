/*! Open Historia — his legend, as it is kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.legend`: the great days of his up there, for good, and what he put up for each (the second part of "People who matter in space", HazePURPLEx's yes to
// the page, 2026-12-28). How they come and what he can do with one is legend.js; what the AI is told of them legendTold.js.
//
//   id      what it was and where: "first:moon", "star:tau-ceti", so that none is told twice
//   on      the day itself                 what   one of GREAT
//   place   a key of places.js, or a star's key for "star" and "saved"; nothing where people left, or where he spoke with somebody at no place of his
//   says    one sentence without its full stop           home   what was lost, or who was met, by name ("lost", "met")          mine   he was the first of all there          over   he has only flown there ("you")
//   who     [ids]: who did it, of those who matter (named.js) or of those he knows
//   stone   the monument: { kind, of, at, on }     kind: one of STONES     of: "you", "people" (those who live there) or an id     at: the base or colony it stands in     on: the day it was put up
//   name    what the holiday is called
//   yearly  the holiday: { at, since }     at: the one colony that keeps it, or "" for all of them     since: the day he said so
//   quiet   he has seen it and left it as it is
//
// Only the record and what is read off it: it asks no file that asks it back. Pure.
import { diffGameDays, isGameDate } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { placeAt, placeSaid } from "../places.js";
import { ageOf } from "./record.js";
import { starNamed } from "./stars.js";

export const STONES = Object.freeze([["statue", "Statue"], ["column", "Column"], ["arch", "Arch"], ["garden", "Garden"], ["ship", "Ship"], ["flame", "Flame"]].map(([key, name]) => Object.freeze({ key, name })));
const starSaid = (key) => starNamed(key)?.name || "a star", hardOf = (key) => placeAt(key)?.hard || 0;
// Each kind of great day. `size`: which is the greatest. `title`: what they call him for it. `told`: how the AI is told of it.
export const GREAT = Object.freeze({
  first: { size: (row) => (row.mine ? 60 : 50) + hardOf(row.place), title: (row) => (row.mine ? `The first on ${placeSaid(row.place)}` : `The one who sent people to ${placeSaid(row.place)}`), told: (row) => `first on ${placeSaid(row.place)}` },
  you: { size: (row) => 45 + hardOf(row.place) / 2, title: (row) => `The one who ${row.over ? "reached" : "stood on"} ${placeSaid(row.place)}`, told: (row) => `he ${row.over ? "reached" : "stood on"} ${placeSaid(row.place)}` },
  star: { size: (row) => (row.mine ? 90 : 40), title: (row) => (row.mine ? "The one who reached the stars" : `The one who reached ${starSaid(row.place)}`), told: (row) => `first at ${starSaid(row.place)}` },
  green: { size: () => 80, title: (row) => `The one who made ${placeSaid(row.place)} green`, told: (row) => `${placeSaid(row.place)} turned green` },
  earth: { size: () => 100, title: () => "The one who made a second Earth", told: (row) => `${placeSaid(row.place)} became a second Earth` },
  met: { size: (row) => (row.id === "met:young" ? 70 : 95), title: (row) => `The first to meet ${row.home}`, told: () => "" },
  saved: { size: () => 48, title: () => "The one who beat the pirates", told: (row) => `the pirates beaten at ${starSaid(row.place)}` },
  lost: { size: () => 0, title: () => "", told: (row) => `the loss of ${row.home}` },
});

// --- As it is read --------------------------------------------------------------------------------------------------------------------------
const list = (value) => (Array.isArray(value) ? value : []), text = (value) => String(value ?? ""), day = (value) => (isGameDate(value) ? value : ""), kinds = new Set(STONES.map(({ key }) => key));
const read = new WeakMap(), NONE = Object.freeze([]);
const rowOf = (raw) => ({
  ...raw, place: text(raw.place), says: text(raw.says), home: text(raw.home), mine: Boolean(raw.mine), who: list(raw.who).filter((one) => typeof one === "string" && one), name: text(raw.name), quiet: Boolean(raw.quiet),
  stone: kinds.has(raw.stone?.kind) && raw.stone.of && day(raw.stone.on) ? { kind: raw.stone.kind, of: text(raw.stone.of), at: text(raw.stone.at), on: raw.stone.on } : null, yearly: raw.name && day(raw.yearly?.since) ? { at: text(raw.yearly.at), since: raw.yearly.since } : null,
});
export const legendIn = (age) => { const raw = age?.legend; if (!Array.isArray(raw) || !raw.length) return NONE; if (!read.has(raw)) read.set(raw, raw.filter((one) => one?.id && day(one.on) && GREAT[one.what]).map(rowOf).sort((a, b) => (a.on < b.on ? -1 : a.on > b.on ? 1 : a.id < b.id ? -1 : 1))); return read.get(raw); };
/** All his great days, the first one first. */
export const legendOf = (world) => legendIn(ageOf(world));
export const greatDay = (world, id) => legendOf(world).find((one) => one.id === id) || null;
// (A row keeps nothing that says nothing.)
export const tidyDay = (one) => Object.fromEntries(Object.entries(one).filter(([, value]) => value && !(Array.isArray(value) && !value.length)));
/** The greatest of them, or null; the earlier of two alike. `told`: of those the AI is told of. */
export const greatestOf = (world, { told = false } = {}) => legendOf(world).filter(({ what }) => !told || what !== "met").reduce((most, one) => { const size = GREAT[one.what].size(one); return size > (most ? GREAT[most.what].size(most) : 0) ? one : most; }, null);
/** What they call him: "The first on the Moon", or "". */
export const calledOf = (world) => { const one = greatestOf(world); return one ? GREAT[one.what].title(one) : ""; };
/** Those he has done nothing with yet, the newest first. */
export const undecided = (world) => legendOf(world).filter((one) => !one.stone && !one.yearly && !one.quiet).reverse();
// (A base that has become a colony since goes on as that.)
const isAt = (world, at, id) => at === id || Boolean(at && id && ageOf(world).colonies.find((one) => one.id === id)?.base === at);
export const holidaysAt = (world, id) => legendOf(world).filter(({ yearly }) => yearly && (!yearly.at || isAt(world, yearly.at, id)));
export const stonesAt = (world, id) => (id ? legendOf(world).filter(({ stone }) => stone && isAt(world, stone.at, id)) : []);

// --- What it does ---------------------------------------------------------------------------------------------------------------------------
/** How much better those who live somewhere think of him for it, out of 100: { days, stones }. `id` "" for people who live in no one colony (a region). */
export const legendMood = (world, id, date) => {
  if (!legendOf(world).length) return { days: 0, stones: 0 };
  const years = ruleNumber(world, "l-years") * 365.25, recent = stonesAt(world, id).filter(({ stone }) => stone.of === "people" && diffGameDays(stone.on, date) >= 0 && diffGameDays(stone.on, date) < years).length;
  return { days: Math.min(ruleNumber(world, "l-days"), holidaysAt(world, id).filter(({ yearly }) => yearly.since <= date).length * ruleNumber(world, "l-day")), stones: id && recent ? ruleNumber(world, "l-people") : 0 };
};
/** How well he is known up there, 0 to 100, with every reason: { value, why: [{ says, by }] }. */
export const hisRenown = (world) => {
  const all = legendOf(world).filter(({ what }) => what !== "lost"), his = legendOf(world).filter(({ stone }) => stone?.of === "you").length, why = [{ says: "Monuments to you", by: his * ruleNumber(world, "l-you") }, { says: "Your great days", by: all.length * ruleNumber(world, "l-each") }, { says: "At the start", by: ruleNumber(world, "l-first") }].filter(({ by }) => by);
  return { value: Math.min(100, why.reduce((sum, { by }) => sum + by, 0)), why };
};
