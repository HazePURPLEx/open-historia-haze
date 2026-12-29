/*! Open Historia — the first signs of somebody else out there, and the first visit © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They come to him, by what he has done and never by a date:
//
//   relic    his first town off the Earth         a thing nobody on the Earth could have made
//   signal   he has the Antimatter Engine                                     something from outside the solar system, that nobody can read
//   ship     his first city off the Earth          a white ship at the edge of the solar system, which only watches. He may let it, or
//                                                                             raise his guns: then it is gone, and the Liss remember (choices.js asks him)
//   visit    people of his live at another star                               it comes in, and the Liss speak. From that day he has met them (others.js)
//            or a ship of his comes to their star first                       they speak to it there, and nothing more has to come to him
//
//   age.signs: { <key>: { on, name, did } }     the day each came; `name`: of the place it came about at; `did`, for the ship: "wait" or "guns"
//
// One after the other, some months between two. How many people, how many months and what the Liss make of it are his to change (rules/numbers.js SPACE_OTHERS). All of it on the first of a month, so a year in one skip and in 365 is the same.
// Nobody loses anything by any of it. Nothing says where the makers of the relic came from, or points at anything he hasn't found. Nothing is told to the AI. Pure.
import { addGameDays, isGameDate } from "../../gameDates.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { MEETING_DIALS as DIALS, TOLD } from "./dials.js";
import { treeOf } from "./knows.js";
import { monthsOn, withKnown, withMark } from "./others.js";
import { ageOf, told, withAge } from "./record.js";
import { homeOf } from "./homes.js";
import { withRace } from "./races.js";
import { coloniesOf } from "./standing.js";
import { beenOn } from "./starMap.js";
import { starOf } from "./stars.js";
import { choicesOf, withChoices } from "./waits.js";

const off = (world, day) => coloniesOf(world, day).filter(({ place, people }) => place !== "orbit" && people > 0), oldest = (all) => [...all].sort((a, b) => (a.since < b.since ? -1 : a.since > b.since ? 1 : 0))[0] || null;
const first = (world, day, people) => oldest(off(world, day).filter((one) => one.people >= people));
// (On the Moon nothing is dug up: a ship on its way there finds it adrift.)
const relicSaid = (home) => (home.place === "moon" ? `A ship on its way to ${home.name} picked up a thing adrift in space that nobody on the Earth could have made` : `Somebody at ${home.name} dug up a thing that nobody on the Earth could have made`);
const FROM_TODAY = `You can ${TOLD.liss ? "talk and trade" : "trade"} with them from today`;
// at(world, day): whether it can come, and by which place of his (`{}` where it is by none).      says: what he reads.
const SIGNS = Object.freeze([
  { key: "relic", at: (world, day) => first(world, day, ruleNumber(world, "o-relic")), says: relicSaid },
  { key: "signal", at: (world, day) => (ruleHolds(world, "o-signal") && treeOf(world).found.some(({ name, on }) => name === DIALS.signal && monthsOn(on, Math.round(ruleNumber(world, "o-signal"))) <= day) ? {} : null), says: () => "A signal reached your ships from outside the solar system. It isn't from the Earth, and nobody can read it" },
  { key: "ship", at: (world, day) => first(world, day, ruleNumber(world, "o-ship")), says: () => "A white ship stands at the edge of the solar system. It is nobody's on the Earth, and it doesn't answer" },
  { key: "visit", at: (world, day) => oldest(off(world, day).filter(({ place }) => starOf(place))), says: () => `The white ship came in, and somebody spoke: they are the Liss, and they have listened to your radio for a century. ${FROM_TODAY}` },
]);
// At their own star: the day they speak to his ship there, or "".
const daysThere = (world) => (ruleHolds(world, "o-liss-home") ? Math.max(1, Math.round(ruleNumber(world, "o-liss-home"))) : 0), theirs = (world, day, days) => { const on = days && beenOn(world, starOf(homeOf("liss")), day); return on ? addGameDays(on, days) : ""; };
const MET_THERE = `Your ship came to a world of warm seas with a ring of docks round it, and somebody spoke: they are the Liss, and they have listened to your radio for a century. ${FROM_TODAY}`;
/** What has come so far, in order: [{ key, on, name, did }]. */
export const signsOf = (world) => { const { signs } = ageOf(world); return SIGNS.map(({ key }) => ({ key, ...signs[key] })).filter(({ on }) => isGameDate(on)); };
/** Whether the white ship stands out there on a day: from when it came until it is sent off, or comes in. */
export const shipWatches = (world, date) => { const { ship, visit } = ageOf(world).signs; return Boolean(ship?.on && ship.on <= date && ship.did !== "guns" && !(visit?.on <= date)); };
export const SHIP_CHOICE = "ship:first";
/** What the Liss think of him for either answer, and for how many months. */
export const worthOf = (world, answer) => (answer === "guns" ? -ruleNumber(world, "o-guns") : ruleNumber(world, "o-waited"));
export const remembered = (world) => Math.round(ruleNumber(world, "o-remembered") * 12);
const thoughtOf = (world, answer, day) => (remembered(world) > 0 ? withMark(world, "liss", answer, worthOf(world, answer), day, remembered(world)) : world);
const signed = (world, key, change) => withAge(world, ({ signs }) => ({ signs: { ...signs, [key]: { ...signs[key], ...change } } }));

/** What he does about the ship: "wait" or "guns". { world } or { world, problem }. */
export const withShipAnswer = (world, answer, date) => {
  if (!["wait", "guns"].includes(answer)) return { world, problem: "Choose what you do about it." };
  const guns = answer === "guns", row = { on: date, what: "sign", id: "ship", says: guns ? "You raised your guns, and the white ship was gone in a moment" : "You let the white ship watch, and it came a little closer" };
  const next = thoughtOf(withKnown(signed(world, "ship", { did: answer }), "liss", "seen", date), answer, date);
  return { world: withAge(next, (age) => told(age, row)) };
};

const signGiven = (world, { key }, day, says, name = "") => {
  const row = { on: day, what: key === "visit" ? "visit" : "sign", id: key, says }; let after = withAge(signed(world, key, { on: day, ...(name ? { name } : {}) }), (age) => told(age, row));
  if (key === "ship") after = withKnown(after, "liss", "seen", day);
  if (key === "visit") {
    // (He never said what he does about the ship: then he let it watch.)
    if (ageOf(after).signs.ship && !ageOf(after).signs.ship.did) after = thoughtOf(withChoices(signed(after, "ship", { did: "wait" }), ({ open, done }) => ({ open: open.filter(({ id }) => id !== SHIP_CHOICE), done: [...done, { id: SHIP_CHOICE, on: day, self: 1 }] })), "wait", day);
    after = withRace(withKnown(after, "liss", "met", day), "liss", day);
  }
  return { world: after, row };
};
/** He himself comes to a star (him.js): where it is that of the Liss, they speak to him on that day. { world, happened }. */
export const lissGreet = (world, star, day) => {
  if (ageOf(world).signs.visit || !daysThere(world) || starOf(homeOf("liss")) !== star) return { world, happened: [] };
  const { world: next, row } = signGiven(world, SIGNS.at(-1), day, MET_THERE); return { world: next, happened: [row] };
};

export const meetingsPart = Object.freeze({
  key: "meetings",
  begin: (world) => ({ days: daysThere(world) }),
  nextDay: (age, from, { days: apart }) => {
    if (age.signs.visit) return ""; const at = theirs({ hisSpace: { on: from, age } }, from, apart), days = [at && (at > from ? at : addGameDays(from, 1)), age.colonies.length ? monthsOn(from, 1) : ""]; return days.filter(Boolean).sort()[0] || "";
  },
  onDay: (world, day, { room, kept }) => {
    if (ageOf(world).signs.visit) return { world }; const there = theirs(world, day, kept.days), come = Boolean(there && there <= day); if (!come && !day.endsWith("-01")) return { world };
    const had = signsOf(world), next = come ? SIGNS.at(-1) : SIGNS[had.length], last = had.at(-1), at = come ? {} : next && !(last && monthsOn(last.on, Math.round(ruleNumber(world, "o-apart"))) > day) && next.at(world, day), happened = []; let after = world;
    if (at) {
      const met = signGiven(after, next, day, come ? MET_THERE : next.says(at), at.name); after = met.world; happened.push(met.row);
    }
    // (The ship comes when it comes. What he does about it is asked in the first month with room for a question, as all that is asked up there is; it comes once in a game, so it doesn't wait for the others to be answered.)
    const { ship, visit } = ageOf(after).signs, { open } = choicesOf(after);
    if (ship && !ship.did && !visit && !open.some(({ id }) => id === SHIP_CHOICE) && room?.(after) > 0) after = withChoices(after, () => ({ open: [...open, { id: SHIP_CHOICE, kind: "ship", on: day, about: "liss" }] }));
    return { world: after, happened };
  },
  moved: ({ signs: was }, { signs: now }) => (now.ship?.did && !was.ship?.did && !now.visit ? [now.ship.did === "guns" ? "The white ship: you raised your guns" : "The white ship: you let it watch"] : []),
});
