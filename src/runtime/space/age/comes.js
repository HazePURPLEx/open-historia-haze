/*! Open Historia — the great peoples who come to him after the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Hurn come when he has made himself seen: so many years after his first region of the galaxy a warship of theirs comes to him. Or a ship of his comes to their star first, and they
// speak to it there. From that day he has met them (others.js), and what is theirs begins (throneHurn.js, races.js). How many years and days is his to change (rules/numbers.js
// SPACE_OTHERS). It costs him nothing and asks nothing of him. Nothing is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { homeOf } from "./homes.js";
import { hasMet, monthsOn, withKnown } from "./others.js";
import { withRace } from "./races.js";
import { ageOf, told, withAge } from "./record.js";
import { beenOn } from "./starMap.js";
import { starOf } from "./stars.js";

// years, there: the numbers that say when.      comes, met: what he reads where they come to him, and where he comes to them.
const COMERS = Object.freeze([
  { id: "hurn", years: "o-hurn-comes", there: "o-hurn-home",
    comes: "A black warship came in with fire in the seams of its plates, and somebody spoke: they are the Hurn, five houses under one throne, and they wanted to see who has taken so many stars",
    met: "Their warships were round you before you had seen them, black, with fire in the seams of their plates, and somebody spoke: they are the Hurn, five houses under one throne. Nobody comes here unasked, they said, and they liked it" },
]);
const firstRegion = (world) => Object.values(ageOf(world).regions).map(({ begun }) => begun).filter(Boolean).sort()[0] || "";
const daysThere = (world, { there }) => (ruleHolds(world, there) ? Math.max(1, Math.round(ruleNumber(world, there))) : 0);
/** The day they come to him, or "" while nothing brings them. */
const comesOn = (world, one) => { const first = ruleHolds(world, one.years) ? firstRegion(world) : ""; return first ? monthsOn(first, Math.max(1, Math.round(ruleNumber(world, one.years) * 12))) : ""; };
const thereOn = (world, one, day) => { const days = daysThere(world, one), on = days ? beenOn(world, starOf(homeOf(one.id)), day) : ""; return on ? addGameDays(on, days) : ""; };
const met = (world, one, day, says) => { const row = { on: day, what: "visit", id: one.id, says }; return { world: withRace(withKnown(withAge(world, (age) => told(age, row)), one.id, "met", day), one.id, day), row }; };

/** He himself comes to a star (him.js): whoever of them lives there speaks to him on that day. { world, happened }. */
export const comersGreet = (world, star, day) => {
  const one = COMERS.find((who) => starOf(homeOf(who.id)) === star && !hasMet(world, who.id) && daysThere(world, who)); if (!one) return { world, happened: [] };
  const { world: next, row } = met(world, one, day, one.met); return { world: next, happened: [row] };
};

export const comersPart = Object.freeze({
  key: "comers",
  // (What says when is asked of the whole world as the skip began; a region begun in the skip is seen on the day it begins, as every part is asked on each day something happens.)
  begin: (world) => ({ rules: world.builtInRules }),
  nextDay: (age, from, { rules }) => { const world = { hisSpace: { on: from, age }, builtInRules: rules }; return COMERS.filter(({ id }) => !hasMet(world, id)).flatMap((one) => [comesOn(world, one), thereOn(world, one, from)]).filter(Boolean).map((on) => (on > from ? on : addGameDays(from, 1))).sort()[0] || ""; },
  onDay: (world, day) => {
    const happened = []; let after = world;
    for (const one of COMERS) { if (hasMet(after, one.id)) continue; const there = thereOn(after, one, day), on = comesOn(after, one), way = there && there <= day ? one.met : on && on <= day ? one.comes : ""; if (way) { const now = met(after, one, day, way); after = now.world; happened.push(now.row); } }
    return { world: after, happened };
  },
});
