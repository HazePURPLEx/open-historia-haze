/*! Open Historia — taking the controls of a ship that is on its way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He can sit down in any ship of his while it flies: his own, or the one he picks of a fleet. This is what the screen of the flight (Game/Space/fly) asks and writes of whichever it is, so that it flies
// all of them alike. A helm: { key, round, bound, road, course, comes, faster }
//   round(world, date)    the world it is at, "" on its way            bound(world, date)   the one it was sent to, "" where it is on no way
//   road(world, date, part)    the way it is on: { from, to, left, due, engine, share: how much of it is behind it }, or null; with `off`, [x, y, z] from the world it goes to, where the save knows it (him.js). `by`: it runs from there, [x, y] in AU from the Sun, and not from a world.
//                         `had`, `on`: how much of it was behind it on that day, where it isn't as far along it as the days since `left` say
//   course(world, to, days, when, had, off)    it is bound for `to` from now on, and there after `days`; `had`: how much of the way is behind it; `off`: { on, part, at }, that day, its hour and how far from there it is (`at` only for his own, and not between the stars)
//   comes(world, to, when)    it is there, today            faster(world)    how many times as quick it is as the engine by itself
// To sit down and to get up again write nothing: a ship nobody steered is there on the day it was to be. A fleet stays together, wherever its ship is steered. It keeps the order it had until it
// comes to another world than that one: from then on its order is to be there. Nothing is told to the AI. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { fleetAt, fleetNamed, fleetsOf, tidied, tidy, withMoved } from "./fleets.js";
import { shareOf } from "./aloft.js";
import { himOn, withHimAboard } from "./him.js";
import { leadsBy } from "./named.js";
import { boundFor, fliesRound, withOwnCourse } from "./pilot.js";
import { withCome } from "./police.js";
import { withAgeOn } from "./record.js";
import { engineByHand, placeOf, roadOn, whereSaid } from "./roads.js";
import { shipWithHim } from "./shipStays.js";
import { starOf } from "./stars.js";
import { worldOf } from "./whereHe.js";

const part01 = (v) => Math.min(1, Math.max(0, v)), GONE = { problem: "That fleet is not there any more." };

export const OWN_HELM = Object.freeze({
  key: "", round: fliesRound, bound: boundFor, faster: () => 1,
  road: (world, date, part = 0) => {
    const now = himOn(world, date), home = now?.state === "coming", to = boundFor(world, date); if (!to || !shipWithHim(world, date)) return null;
    // (One that turned round is on the road from the world it was bound for, as far along it as it had not come yet: `had`. One that turned back to a world on its way home from there comes from the Earth.)
    const came = worldOf(world, home && !now.turned ? now.at : now.from || "", date) || "earth", back = came === to || Boolean(home && now.turned && !now.by && starOf(worldOf(world, now.at, date))), goal = worldOf(world, now.at, date), from = !back ? came : goal === to ? "earth" : goal, left = home ? now.back.left : now.left, due = home ? now.back.due : now.due;
    // (Sent somewhere else on its way, it goes straight there from where it was then: him.js, `by`.)
    if (now.by && now.on >= left && now.on <= date) return { from: came, to, left: now.on, due, engine: engineByHand(world, date), by: now.by, share: part01((diffGameDays(now.on, date) + part) / Math.max(1, diffGameDays(now.on, due))) };
    const gone = part01((diffGameDays(left, date) + part) / Math.max(1, diffGameDays(left, due)));
    const out = back && !now.by && !now.off ? roadOn(world, came, from, now.left, { free: true })?.arrives : "", turned = !back ? 0 : out > now.left ? 1 - part01(diffGameDays(now.left, left) / diffGameDays(now.left, out)) : 0.5;
    // (Where he has flown it himself, the save knows how far it had come: the days since then have brought it on.)
    const { off: seen = null } = now, lasts = seen ? diffGameDays(seen.on, due) : 0, rests = Math.max(1, lasts) - (seen?.part || 0), rest = seen ? part01((diffGameDays(date, due) - part) / rests) : 1, off = seen?.at ? seen.at.map((v) => v * rest) : null, known = seen?.had !== undefined, share = known ? 1 - (1 - part01(seen.had)) * rest : turned + gone * (1 - turned);
    const had = known ? { had: part01(1 - (1 - part01(seen.had)) * (Math.max(1, lasts) / rests)), on: seen.on } : back ? { had: turned, on: left } : {};
    return !from || from === to ? null : { ...(off ? { off } : {}), from, to, left, due, engine: roadOn(world, from, to, left, { free: true })?.engine || engineByHand(world, date), ...had, share };
  },
  course: (world, to, days, when, had = 0, off = null) => withOwnCourse(world, to, days, when, off && { ...off, had: Math.round(part01(had) * 1e4) / 1e4 }),
  comes: (world, to, when) => { const on = boundFor(world, when.date) === to ? { world } : withOwnCourse(world, to, 1, when); return on.problem ? on : withCome(on.world, when); },
});

// The fleets with one of them changed, for a day.
const put = (world, next, date) => withHimAboard(withAgeOn(world, date, () => ({ fleets: tidied(fleetsOf(world).map((one) => (one.id === next.id ? tidy(next) : one))) })), date);
// With its order as it is, where that takes it to `to` next; or with the order to go there.
const sentTo = (fleet, to) => (fleet.leg?.to === to ? fleet : { ...fleet, order: { do: "go", to }, round: 0, trips: 0, brought: 0, came: "" });
export const fleetHelm = (id) => ({
  key: id, faster: (world) => { const fleet = fleetNamed(world, id); return fleet ? leadsBy(world, fleet, "speed") : 1; },
  round: (world, date) => { const now = fleetAt(world, id, date); return !now || now.state === "flying" ? "" : placeOf(world, now.from); },
  bound: (world, date) => { const now = fleetAt(world, id, date); return now?.state === "flying" ? now.to : ""; },
  road: (world, date, part = 0) => { const now = fleetAt(world, id, date), leg = fleetNamed(world, id)?.leg; return now?.state === "flying" ? { from: leg.from, to: leg.to, left: leg.left, due: leg.due, engine: leg.engine, share: part01(shareOf(leg, date, part)) } : null; },
  course: (world, to, days, when, had = 0, off = null) => {
    const fleet = fleetNamed(world, id), now = fleetAt(world, id, when.date), { date } = when; if (!fleet) return { world, ...GONE };
    const due = addGameDays(date, Math.max(1, Math.round(days))), flies = now.state === "flying"; if (!flies && now.from === to) return { world };
    // (`had` is so at that hour of that day, which may be later than the save has come to.)
    const { leg } = fleet, on = off?.on > date && off.on < due ? off.on : date, spent = (off?.part || 0) / Math.max(1, diffGameDays(on, due)), gone = Math.min(0.98, part01((had - spent) / (1 - spent || 1))), next = sentTo(fleet, to), engine = leg?.to === to ? leg.engine : roadOn(world, now.from, to, date)?.engine || engineByHand(world, date);
    return { world: put(world, { ...next, at: flies ? fleet.at : now.from, leg: { from: now.from, to, left: flies ? leg.left : date, due, engine, ...(flies || gone > 0 ? { had: gone, on } : {}) } }, date), due };
  },
  comes: (world, to, when) => {
    const fleet = fleetNamed(world, id), now = fleetAt(world, id, when.date), { date } = when; if (!fleet) return { world, ...GONE };
    if (now.state !== "flying" && now.from === to) return { world };
    const { had: _had, on: _on, ...leg } = fleet.leg || {}, there = { ...sentTo(fleet, to), at: now.state === "flying" ? fleet.at : now.from, leg: { ...leg, from: now.from, to, left: now.state === "flying" ? leg.left : date, due: date, engine: leg.engine || engineByHand(world, date) } };
    const done = withMoved(withAgeOn(world, date, () => ({})), date, [id], () => there); return { world: withHimAboard(done.world, date), happened: done.happened };
  },
});
export const helmOf = (key) => (key ? fleetHelm(key) : OWN_HELM);
/** Where a ship on its way is going, in the middle of a sentence. */
export const boundSaid = (world, key, date) => { const to = helmOf(key).bound(world, date); return to ? whereSaid(world, to) : ""; };
