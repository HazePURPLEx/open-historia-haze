/*! Open Historia — taking the controls of a superweapon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner, 29 December 2026: "add a feature that allows me to control my weapons in 1st version, my super weapons or any ships i control". A helm as helm.js has one for a ship and for a fleet, so that the
// same screen flies it. A superweapon can be steered on its way, and also where it stands: at a world, or beside the Sun. To sit down and to get up again write nothing. What it does, costs and may be used on
// is weapons.js's, whoever presses for it and wherever. Nothing is told to the AI. Pure.
import { shareOf } from "./aloft.js";
import { coloniesOf } from "./standing.js";
import { moonPlace, starOf } from "./stars.js";
import { weaponsIn, withWeaponBrought, withWeaponSteered } from "./weapons.js";

const named = (world, id) => weaponsIn(world).find((one) => one.id === id && one.on) || null, port = (place) => (place === "orbit" ? "earth" : place);
// Which can be steered. (The Errant Moon is a world, and a Mirror Shore stays round its star. A Falling Legion that is down in a war, and a Long Winter that hangs before a world, are called off on their cards first.)
export const FLOWN = Object.freeze(["sunderer", "rookery", "winter", "legion", "comets", "stone", "flare", "dark", "thief", "seed"]);
// The world a way goes to: where it was sent to a star alone, the first of his there; at the Sun, the Earth.
const goalOf = (world, { to, place }, date) => (place ? port(place) : to === "sun" ? "earth" : coloniesOf(world, date).find((one) => starOf(one.place) === to)?.place || "");
export const weaponHelm = (id, player = "") => ({
  key: id, faster: () => 1,
  round: (world) => { const one = named(world, id); return one && !one.leg ? port(one.by || "") : ""; },
  bound: (world, date) => { const leg = named(world, id)?.leg; return leg ? goalOf(world, leg, date) : ""; },
  // (Out from the star itself it is on the straight line from there.)
  road: (world, date, part = 0) => { const leg = named(world, id)?.leg, to = leg && goalOf(world, leg, date); return to ? { from: leg.by ? port(leg.by) : leg.from === "sun" ? "sun" : moonPlace(leg.from), to, left: leg.left, due: leg.due, engine: leg.engine, share: Math.min(1, Math.max(0, shareOf(leg, date, part))) } : null; },
  // Beside the Sun, on no way: he sits down in it there, and looks at the Earth.
  rests: (world) => { const one = named(world, id); return one && !one.leg && !one.by && one.at === "sun" ? { from: "sun", to: "earth", share: 0, rests: true } : null; },
  course: (world, to, days, when, had = 0) => withWeaponSteered(world, id, to, days, when, had),
  comes: (world, to, when) => withWeaponBrought(world, id, to, when, player),
});
/** Whether he can take it over where it is now: on a way he can steer, at a world, or beside the Sun. */
export const canTake = (world, id, date, steered) => { const one = named(world, id), helm = weaponHelm(id), road = one?.leg && helm.road(world, date); return Boolean(one) && FLOWN.includes(one.kind) && !one.drop && !one.over && (one.leg ? Boolean(road) && steered(road) : Boolean(one.by || helm.rests(world))); };
