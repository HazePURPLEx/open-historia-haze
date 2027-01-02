/*! Open Historia — a world that somebody destroys by hand, and what is said of it once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The record is the superweapons' (weapons.js withGone, gone.js): one for every way a world can end, so that whatever asks whether a world is gone has to ask in one place. Here stands who did it, and how.
// NOT YET THE GAME'S: what its people, and everybody who hears of it, think of whoever did it. The owner (2 January 2027) wants that to be great, and different for each people, and says its rules later. `told` is all such rules need, and the one place to build them on. Pure.
import { placeSaid } from "../places.js";
import { homeWorldOf, livedOn } from "./homes.js";
import { coloniesOf } from "./standing.js";
import { othersOn } from "./settled.js";
import { leftWith } from "./theirs.js";
import { spared, withGone } from "./weapons.js";

/** Who is on a world the day it ends: `people`: whose home it is ("" where it is nobody's, or nobody he has met), `met`: whether he knows them, `homes`: his colonies { id, name, people, left: the faction that has it, or "" }, `bases`: those of countries and companies { name, owner }. */
export const whoIsOn = (world, place, date) => {
  const lived = livedOn(world, place, date);
  return {
    people: lived?.name || homeWorldOf(world, place, date)?.name || "", home: Boolean(lived), met: Boolean(lived?.name),
    homes: coloniesOf(world, date).filter((one) => one.place === place).map(({ id, name, people }) => ({ id, name, people, left: leftWith(world, id)?.name || "" })),
    bases: othersOn(world, place, date).map(({ name, owner }) => ({ name, owner })),
  };
};
/**
 * A world ends by somebody's hand. `by`: what it is said to have been destroyed by, `who`: whoever did it ("you", or a name), `how`: which end of made/ends/ it was.
 * Gives { world, happened, told: { on, place, name, who, by, how, ...whoIsOn } }, or { world, problem } where it can't be (the Earth, and whatever else the superweapons can't either).
 */
export const endWorld = (world, place, { date, by, who = "you", how = "breaks" }) => {
  const problem = spared(world, place, date); if (problem) return { world, problem };
  const told = { on: date, place, name: placeSaid(place), who, by, how, ...whoIsOn(world, place, date) };
  return { ...withGone(world, place, date, by, false), told };
};
