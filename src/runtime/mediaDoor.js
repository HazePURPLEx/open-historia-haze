/*! Open Historia — what a woman of his in the media does for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The media door of the Architect's web (docs/integration/the-architect/plan.md, part 4), over what he pitches (press.js):
//
//   local      the local press there always says yes
//   regional   papers need 5 less of a story
//   national   15 less, and a story that would have gone badly comes out fair
//   world      the world's press too
//
// Each has what those below it have, and a second beside her makes a paper need half as much less again. A paper is where he lives, or in her
// town or borough where it has its name ("Leeds Post"). What a paper needs goes on top of his own stats. Pure.
import { areaById } from "./turf/areas.js";
import { doorAt, LOCAL, NATIONAL, WORLD } from "./theWeb.js";
import { atDoor, homeSpot } from "./webPlaces.js";

const NEEDS_LESS = Object.freeze([0, 0, 5, 15, 15]);
const NOTHING = Object.freeze({ less: 0, always: false, fair: false });
const wordsOf = (value) => String(value ?? "").toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
const has = (outlet, name) => { const all = wordsOf(outlet), words = wordsOf(name); return words.length > 0 && all.some((_, at) => words.every((word, n) => all[at + n] === word)); };

// For a paper of a size (press.js PRESS_SIZES): { less, always, fair }.
export const mediaFor = (world, size, outlet = "") => {
  const women = atDoor(world, "media");
  if (!women.length) return NOTHING;
  const home = homeSpot(world), named = size === "local" ? women.find((one) => one.level === LOCAL && has(outlet, areaById(one.place.area)?.name || one.place.town)) : null;
  const { level, strength } = doorAt(world, "media", named ? named.place : home);
  if (size === "global" && level < WORLD) return NOTHING;
  return { less: NEEDS_LESS[level] * strength, always: size === "local" && level >= LOCAL, fair: level >= NATIONAL };
};
