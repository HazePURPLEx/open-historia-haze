/*! Open Historia — what he always answers in space, so that it isn't asked again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "none that comes twice with the same answer": whatever is asked of him up there he can answer once for good. From then on it is done the day it is asked,
// and where it can't be (he hasn't the money) it waits for him as it always did. He can have it asked again whenever he likes.
//
//   age.always: { <key>: { answer, on, times, last } }     `on` since when; how many times it was done for him, and the last day
//
//   key                 what is asked                                                 answer
//   "faction:<want>"    people up there want something (factions.js)                  "give", "trade" or "no"        (never whether they go: that is asked every time)
//   "wish:<what>"       a governor asks (governors.js)                                "yes" or "no"
//   "person:<want>"     an admiral or a governor asks for what they want (names.js)  "give", "trade" or "no"        (never whether they go home)
//   "leader"            a fleet has nobody to lead it                                "no"
//   "country:<kind>"    a country asks (programmes.js)                                "sell", "give" or "no"
//   "dig"               which of two finds first (choices.js)                         what it gives: "room", "money" or "mind"
//   "rich"              two colonies want the same find (surprises.js)                "share"
//   "raid"              pirates are making for a road that nobody guards (bands.js)   "send" (the first warships that are strong enough) or "leave"
//   "runner"            nobody governs a place                                        "robots" or "local", on Automatic
//   "sea"               a first sea wants a name                                      "theirs": those who live there name it
//
// The answering itself is choices.js. Only the record and its words are here. Nothing is told to the AI. Pure.
import { isGameDate } from "../../gameDates.js";
import { KINDS } from "./programmes.js";
import { ageOf, withAge, withAgeOn } from "./record.js";
import { WANTS } from "./theirs.js";

const kinds = (words) => Object.freeze(words), YES = kinds({ yes: "Always yes", no: "Always no" });
// What a wish of a governor's is about.
const WISH_SAID = Object.freeze({ green: "A governor wants to make a world green", star: "A governor wants to settle a new star", spread: "A governor wants more land", build: "A governor wants to build something dear" });
const ONES = Object.freeze({
  dig: { says: "Two finds are made in one place", answers: kinds({ room: "Room for people is dug first", money: "What is worth money is dug first", mind: "What helps your research is dug first" }) },
  rich: { says: "Two colonies want the same find", answers: kinds({ share: "They share it" }) },
  runner: { says: "Nobody governs a colony or a region", answers: kinds({ robots: "An AI does, on Automatic", local: "Somebody who lives there does, on Automatic" }) },
  leader: { says: "A fleet has nobody to lead it", answers: kinds({ no: "Nobody does, until you choose somebody yourself" }) },
  raid: { says: "Pirates are making for a road that nobody guards", answers: kinds({ send: "The first of your warships that are strong enough go, or the strongest you have", leave: "Nobody goes" }) },
  sea: { says: "A world has its first sea", answers: kinds({ theirs: "Those who live there name it" }) },
});
// What an admiral or a governor of his asks for (names.js).
const PERSON_SAID = Object.freeze({ glory: "Somebody of yours wants a Cruiser", home: "Somebody of yours wants money for their home", name: "An admiral wants their name on their fleet", star: "An admiral wants to go to a new star", money: "Somebody of yours wants money" });
const thingOf = (want) => Object.values(WANTS).find((all) => all[want])?.[want] || null;
/** What stands under a key, to read: { says, answers }, or null where nothing can. */
export const alwaysSaid = (key) => {
  if (ONES[key]) return ONES[key];
  const [kind, what] = String(key).split(":"), thing = kind === "faction" && what !== "go" ? thingOf(what) : null;
  if (thing) return { says: `People out there want ${thing.thing}`, answers: { give: "You always give it", trade: thing.goods ? "You always sell it" : "You always trade it", no: "You always refuse" } };
  if (kind === "person" && PERSON_SAID[what]) return { says: PERSON_SAID[what], answers: { give: "You always give it", trade: "You always give it, for something back", no: "You always say no" } };
  if (kind === "wish" && WISH_SAID[what]) return { says: WISH_SAID[what], answers: YES };
  return kind === "country" && KINDS[what] ? { says: `A country ${KINDS[what].asks}`, answers: { sell: KINDS[what].sale ? "You always sell it" : "They always have it, and pay for it", ...(KINDS[what].sale ? {} : { give: "They always have it, for nothing" }), no: "You always say no" } } : null;
};
/** The key of a choice that waits for him (waits.js), "" for one that is asked every time. */
export const alwaysKey = (one) => { const key = one.kind === "faction" ? `faction:${one.want}` : one.kind === "wish" ? `wish:${one.what}` : one.kind === "person" ? `person:${one.want}` : one.kind; return alwaysSaid(key) ? key : ""; };

/** What he always answers: [{ key, answer, on, times, last }], the newest last. */
export const alwaysOf = (world) => Object.entries(ageOf(world).always).filter(([key, one]) => alwaysSaid(key)?.answers[one?.answer] && isGameDate(one.on)).map(([key, one]) => ({ key, answer: one.answer, on: one.on, times: Math.max(0, Math.floor(Number(one.times)) || 0), last: isGameDate(one.last) ? one.last : "" }));
export const alwaysAt = (world, key) => { const one = key && ageOf(world).always[key]; return one && alwaysSaid(key)?.answers[one.answer] ? one.answer : ""; };
/** Answers one for good, or with "" has it asked again. { world } or { world, problem }. */
export const withAlways = (world, key, answer, when) => {
  if (answer && !alwaysSaid(key)?.answers[answer]) return { world, problem: "That is asked every time." };
  if ((ageOf(world).always[key]?.answer || "") === answer) return { world };
  return { world: withAgeOn(world, when.date, ({ always }) => { const { [key]: _was, ...rest } = always; return { always: answer ? { ...rest, [key]: { answer, on: when.date } } : rest }; }) };
};
/** Once more done for him. */
export const withDone = (world, key, date) => withAge(world, ({ always }) => ({ always: { ...always, [key]: { ...always[key], times: (always[key]?.times || 0) + 1, last: date } } }));
/** For the history of changes. */
export const alwaysMoved = (was, now) => {
  const said = []; for (const key of new Set([...Object.keys(was.always), ...Object.keys(now.always)])) { const a = was.always[key]?.answer, b = now.always[key]?.answer, one = alwaysSaid(key); if (a !== b && one) said.push(b ? `From now on: ${one.answers[b].charAt(0).toLowerCase()}${one.answers[b].slice(1)}, where ${one.says.charAt(0).toLowerCase()}${one.says.slice(1)}` : `Asked again: ${one.says.charAt(0).toLowerCase()}${one.says.slice(1)}`); }
  return said;
};
