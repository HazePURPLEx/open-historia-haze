/*! Open Historia — what stands on the screens of a ship's bridge © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His own game, read and put into words: nothing here is made up, and nothing is changed. Pure. screens.js draws it.
import { addGameDays } from "../../../runtime/gameDates.js";
import { whereIs } from "../../../runtime/space/age/aloft.js";
import { JOBS } from "../../../runtime/space/age/crew.js";
import { crewOf, helpOf, shipCalled, wagesOf } from "../../../runtime/space/age/crewed.js";
import { fleetsOf } from "../../../runtime/space/age/fleets.js";
import { fliesRound } from "../../../runtime/space/age/pilot.js";
import { whereSaid } from "../../../runtime/space/age/roads.js";
import { coloniesOf } from "../../../runtime/space/age/standing.js";
import { leftWith } from "../../../runtime/space/age/theirs.js";
import { creditSaid, daySaid } from "../spaceView.js";

const count = (value) => Math.round(value).toLocaleString("en-GB"), upper = (text) => text.charAt(0).toUpperCase() + text.slice(1), short = (date) => daySaid(date).replace(/ \S+$/, "");
/** The first day of the next month: when wages are paid. */
export const nextPayDay = (date) => { let day = addGameDays(date, 1); while (!day.endsWith("-01")) day = addGameDays(day, 1); return day; };
export const shownOn = (world, ship, date) => {
  const adds = helpOf(world, ship), crew = crewOf(world, ship), at = fliesRound(world, date), named = (key) => upper(whereSaid(world, key).replace(/^the /, "")), wages = wagesOf(world), colonies = coloniesOf(world, date).filter(({ id }) => !leftWith(world, id)).sort((a, b) => b.people - a.people);
  const fleets = fleetsOf(world).map((one) => { const now = whereIs(one, date); return { name: one.name, flies: now.state === "flying", where: now.state === "flying" ? `${named(now.from)} to ${named(now.to)}` : named(now.over || now.from), to: named(now.to), due: now.state === "flying" ? now.due : "" }; }), [next] = fleets.filter(({ due }) => due).sort((a, b) => (a.due < b.due ? -1 : 1));
  return {
    ship: shipCalled(world, ship), day: daySaid(date), place: at ? named(at) : "On the way", bases: colonies.filter(({ place }) => place === at).slice(0, 3).map(({ name }) => name),
    adds: [["Turns", "turn"], ["Shots", "aim"], ["Mending", "mend"], ["Healing", "heal"]].map(([name, key]) => [name, `+${Math.round((adds[key] - 1) * 100)}%`]),
    aboard: `${crew.length} aboard`, crew: crew.slice(0, 4).map((one) => ({ name: one.name, what: `${JOBS[one.job].name}, skill ${Math.round(one.skill)}`, hurt: one.hurt > 0, loyal: Math.round(one.loyal) / 100 })),
    fleetCount: count(fleets.length), fleets: fleets.slice(0, 6).map(({ name, where, flies }) => [name, where, flies]), colonyCount: count(colonies.length), colonies: colonies.slice(0, 7).map(({ name, people }) => [name, count(people)]),
    payDay: short(nextPayDay(date)), wages: creditSaid(wages), next: next ? { name: next.name, where: next.to, day: short(next.due) } : null,
  };
};
