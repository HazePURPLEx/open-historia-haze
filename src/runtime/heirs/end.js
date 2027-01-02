/*! Open Historia — the end of his own life, his will, and what the AI is told of somebody who carries on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The rules HazePURPLEx said yes to on 2027-01-02, word for word on the page "Your family carries on: the exact words":
//   Old age   "Some day between 80 and 100 you die of old age. The game stops and asks who carries on. A switch turns this off." (rules/numbers.js OLD_AGE)
//   Will      "You can name who carries on. If you named nobody, you pick when it happens."
//   Nobody of 18 yet   "Time runs on to the day your oldest child turns 18, and they carry on from there." (Game/AI/carryOn.js runOnFor)
//
// The day is worked out from who he is, so one long skip and the same days in short ones come to the same. He doesn't die while he is in space or the Earth is
// stopped: it waits until nobody of his family would have to go up there for him. Whoever has stopped ageing doesn't die of it, and with nobody to carry on he lives on.
//   world.succession.will: whom he named, by their key on the family tree
//   world.succession.died: the day he died, while time runs on to somebody's 18th birthday
import { ageOn, hasStopped } from "../ages.js";
import { birthdayOf, rollOf } from "../expectingRecords.js";
import { addGameDays, diffGameDays, formatGameDateReadable, isGameDate } from "../gameDates.js";
import { foldName } from "../household.js";
import { OLD_AGE, ruleHolds } from "../rules/numbers.js";
import { cantHandOver, heirsFor } from "./succession.js";

const FROM = 80, TO = 100, LEAST_DAYS = 5 * 365;
const later = (a, b) => (a > b ? a : b);
const lastBefore = (world) => (Array.isArray(world?.succession?.before) ? world.succession.before.at(-1) : null);

// The day it is, or "" where nobody knows when he was born. `start`: the day the game began. (Somebody who was over 80 when he became the one played has the rest of his years before him, five at least.)
export const lastDay = (world, { start = "", player = "" } = {}) => {
  const born = world?.character?.born; if (!isGameDate(born)) return "";
  const eighty = birthdayOf(born, FROM), from = later(eighty, lastBefore(world)?.until || start || ""), left = diffGameDays(from, birthdayOf(born, TO));
  return addGameDays(from, 1 + Math.floor(rollOf(`${foldName(player)}|${born}`, "last day") * (from === eighty ? left - 1 : Math.max(LEAST_DAYS, left))));
};
// (Born on 29 February, on 1 March where the year has none.)
const ofAgeOn = (born) => { const day = birthdayOf(born, 18); return (ageOn(born, day) ?? 0) < 18 ? addGameDays(day, 1) : day; };
/** Who carries on once nobody of his family is 18 yet: the one who is first, his children before others: { key, name, on }, `on` their 18th birthday; or null. */
export const nextOfAge = (world, date, player) => {
  const young = heirsFor(world, date, player).filter((one) => !one.ready && isGameDate(one.born)).map((one) => ({ key: one.key, name: one.name, near: one.near, on: ofAgeOn(one.born) })).filter((one) => one.on > date);
  const children = young.filter((one) => one.near === 1); return (children.length ? children : young).sort((a, b) => (a.on < b.on ? -1 : a.on > b.on ? 1 : 0))[0] || null;
};
const mayDie = (world, date, player) => ruleHolds(world, OLD_AGE) && Boolean(world?.character) && !cantHandOver(world, date) && !hasStopped(world.character, date) && (heirsFor(world, date, player).some((one) => one.ready) || Boolean(nextOfAge(world, date, player)));
/** The day he died, where he has and nobody carries on yet, or "". */
export const diedOn = (world, { date = "", player = "", start = "" } = {}) => {
  const said = world?.succession?.died, day = said || lastDay(world, { start, player });
  return day && day <= date && mayDie(world, date, player) ? said || date : "";
};
export const DIED = "You have died of old age. Choose who carries on first.";
/** The world he leaves behind, for the years until somebody can carry on: the day he died kept, and his jobs at an end. */
export const withDied = (world, day) => ({ ...world, succession: { ...world.succession, died: world.succession?.died || day }, character: { ...world.character, jobs: (world.character?.jobs || []).map((job) => (job?.status === "working" ? { ...job, status: "left" } : job)) } });
/** What stops time on that day, as dueStops.js has it, or null. */
export const lifeStop = (world, { from = "", to = "", player = "", start = "" } = {}) => {
  if (!to || !player || !world?.character) return null;
  const day = lastDay(world, { start, player });
  return day && day > from && day <= to && mayDie(world, day, player) ? { id: "due:life", date: day, name: "You die of old age", due: true, sides: [], pushes: [] } : null;
};

/** Whom he named, where they can carry on now: one of heirsFor's, or null. */
export const namedHeir = (world, all) => { const will = world?.succession?.will; return (will && all.find((one) => one.ready && one.key === will)) || null; };
export const isNamed = (world, one) => Boolean(one?.key) && world?.succession?.will === one.key;
export const withWill = (world, one) => { const { will: _will, ...rest } = world.succession || {}; return { ...world, succession: one ? { ...rest, will: one.key } : rest }; };

// i18n-ignore: the model's, never shown. In exactly the owner's approved words, and only in a game where somebody has carried on.
/** Who is played now, before what the scenario writes of who the player is; "" where nobody has carried on. */
export const whoCarriesOn = (world, player) => {
  const last = lastBefore(world); if (!last || !player) return "";
  const { sex } = world.succession, her = sex === "girl" ? "her" : sex === "boy" ? "his" : "their";
  return [
    sex === "girl" ? `${player} is a woman: where this says he, him or his of the player, read she, her or hers.` : "",
    `${player} carries on from ${last.name}${last.was ? `, ${her} ${last.was}` : ""}, since ${formatGameDateReadable(last.until, "D MMMM YYYY")}. What is written here about who the player was before that day is about ${world.succession.before[0].name}.`,
  ].filter(Boolean).join("\n");
};
