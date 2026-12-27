/*! Open Historia — how long a colony waits for the next ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a small colony builds comes from the Earth (colony.js readyOn), and a rocket leaves for another planet only when the two stand right for it: from
// Mars that is once in 26 months, so a farm there can take two years while one on the Moon takes five weeks. The cards say so before he pays, and what he
// needs next (nextUp.js) leads to the place where it stands sooner. Pure.
import { diffGameDays } from "../../gameDates.js";
import { waysTo } from "../program.js";
import { freePlots, readyOn } from "./colony.js";
import { NEXT_DIALS as DIALS } from "./dials.js";
import { starAt } from "./economy.js";
import { LINES } from "./lines.js";
import { stageOf, STAGES } from "./standing.js";
import { leftWith } from "./theirs.js";

export const LONG = DIALS.soon * 30.4;
export const daysTill = (world, colony, date) => diffGameDays(date, readyOn(world, colony, date));
// Where what he builds today waits long for its ship: { days, leaves, own }, `own` how many people make it build for itself; else null.
export const shipWait = (world, colony, date) => {
  const days = daysTill(world, colony, date); if (!(days > LONG) || stageOf(colony.people) !== STAGES[0]) return null;
  const ship = waysTo(world, colony.place, date, { people: true })[0]; return ship ? { days, leaves: ship.leaves, now: ship.leaves <= date, own: STAGES[1].people } : null;
};
// The one of his others round the same star, with a plot free, where it would stand first, where that is not long; or null. (Only of what goes to all of
// them alike, food, metal and fuel: homes on the Moon are no homes on Mars.)
const SHARED = new Set(LINES.filter((line) => line.from && !line.stays).flatMap(({ from }) => Object.keys(from)));
export const soonerAt = (world, colony, what, homes, date) => (SHARED.has(what) ? homes : []).filter((one) => one.id !== colony.id && starAt(one.place) === starAt(colony.place) && !leftWith(world, one.id) && freePlots(world, one, date).length).map((one) => ({ id: one.id, name: one.name, days: daysTill(world, one, date) })).filter(({ days }) => days <= LONG).sort((a, b) => a.days - b.days)[0] || null;
