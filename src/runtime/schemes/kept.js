/*! Open Historia — what people are up to, as a save has it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// People with plans of their own: friends, rivals and two families, for and against the player ("a life simulator like bitlife/ck3", HazePURPLEx, 2027-01-01).
// By itself, with nothing of what a scheme or a card does, so that the record of changes can read it. Pure.
//
// world.schemes:
//   seed, began   what the lots are drawn by, and the day it began
//   last          the day the last card came that wasn't the end of something
//   ids           how many rows there have been, for the next one's id
//   given         { "quarrel": date }   the last day a card came that doesn't come often, or one that comes once to somebody ("askShip:<id>")
//   families      [{ id, name, trade, want, force 0..100, feel -100..100, since, members: [{ id, name, drawn, born, is, card, yours }], gone }]
//                 `force`: how strong they are; `feel`: what they think of the player; `card`: a member's card in the circle; `yours`: turned, and tells what they plan
//   running       [{ id, by, to, kind, since, next, step, known, help, sum, title }]   somebody else's. `by`: a card's id or a family's; `to`: "you" or whom it is about
//   yours         [{ id, kind, who, with: [card ids], since, ends, chance }]
//   open, done    the cards: [{ id, card, on, seen, facts }], and answered [{ …, at, option }]
//   memory        [{ id, who, what, by, on }]   what somebody hasn't forgotten; "hold": what the player knows of them
import { isGameDate } from "../gameDates.js";
import { SCHEME_CARD_TEXTS } from "./texts.js";

export const DONE_MOST = 12, MEMORY_MOST = 200;
const list = (value) => (Array.isArray(value) ? value : []), isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const held = (value, low, high) => Math.max(low, Math.min(high, Number(value) || 0));
const rows = (value) => list(value).filter((one) => isRecord(one) && one.id);
const cards = (value) => rows(value).filter((one) => Object.hasOwn(SCHEME_CARD_TEXTS, String(one.card)) && isGameDate(one.on)).map((one) => ({ ...one, facts: isRecord(one.facts) ? one.facts : {} }));
export const schemesRead = (raw) => {
  const kept = isRecord(raw) ? raw : {};
  return {
    seed: String(kept.seed || ""), began: isGameDate(kept.began) ? kept.began : "", last: isGameDate(kept.last) ? kept.last : "", ids: Math.max(0, Math.trunc(Number(kept.ids)) || 0),
    given: isRecord(kept.given) ? kept.given : {},
    families: rows(kept.families).map((one) => ({ ...one, force: held(one.force, 0, 100), feel: held(one.feel, -100, 100), members: rows(one.members) })),
    running: rows(kept.running).filter((one) => one.by && isGameDate(one.next)), yours: rows(kept.yours).filter((one) => one.who && isGameDate(one.ends)).map((one) => ({ ...one, with: list(one.with) })),
    open: cards(kept.open), done: cards(kept.done).filter((one) => one.option && isGameDate(one.at)).slice(-DONE_MOST), memory: rows(kept.memory).filter((one) => one.who && isGameDate(one.on)).slice(-MEMORY_MOST),
  };
};

const LISTS = ["families", "running", "yours", "open", "done", "memory"], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** One change taken back, off the record as it is by now: only the rows it touched go back to what they were, and what has come since stays. */
export const schemesBack = (raw, change) => {
  const now = schemesRead(raw), was = schemesRead(change?.was), made = schemesRead(change?.now);
  return { ...now, ...Object.fromEntries(LISTS.map((key) => {
    const before = new Map(was[key].map((one) => [one.id, one])), after = new Map(made[key].map((one) => [one.id, one])), here = new Set(now[key].map((one) => one.id));
    const stays = now[key].flatMap((one) => (!after.has(one.id) || same(before.get(one.id), after.get(one.id)) ? [one] : before.has(one.id) ? [before.get(one.id)] : []));
    return [key, [...was[key].filter((one) => !after.has(one.id) && !here.has(one.id)), ...stays]];
  })) };
};
export const schemesMoved = (before, after) => {
  const was = schemesRead(before), now = schemesRead(after), had = new Set([...was.done, ...was.yours].map((one) => one.id));
  return [...now.done.filter((one) => !had.has(one.id)).map((one) => `Card: ${SCHEME_CARD_TEXTS[one.card].title.replace(/\{\{(\w+)\}\}/g, (_, key) => one.facts[key] ?? "")}`),
    ...(now.yours.some((one) => !had.has(one.id)) ? ["You are up to something"] : []), ...(was.yours.some((one) => !now.yours.some((each) => each.id === one.id)) && now.done.length === was.done.length ? ["You dropped a plan of yours"] : [])];
};
