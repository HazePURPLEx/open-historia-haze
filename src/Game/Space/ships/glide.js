/*! Open Historia — how his ships came to where they are, for the map to go through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// When days have gone by while he looks at the map, each ship goes along its road from where it was to where it is now, and doesn't jump there. This works
// out that way from what the record said before and says now; it changes nothing in it. A picture only: where a ship is on a day is aloft.js's to say. Pure.
import { addGameDays, diffGameDays } from "../../../runtime/gameDates.js";
import { normalizeSpace } from "../../../runtime/space/atWork.js";
import { fleetsOf, shareOf } from "../../../runtime/space/age/aloft.js";

const held = (value) => Math.min(1, Math.max(0, value));
const madeOn = (leg, date) => (!leg || date < leg.left ? 0 : date >= leg.due ? 1 : shareOf(leg, date));
const sameRoad = (a, b) => Boolean(a && b) && a.from === b.from && a.to === b.to;
// Up to which day the space of a world has been worked out. (After a skip the date is the new one at once, and the world only once he has read what happened.)
const workedTo = (world) => normalizeSpace(world?.hisSpace).on || "";
// Whether days have gone by from one to the other: not where he only gave an order, or went back.
export const goneBy = (was, now) => Boolean(was && now) && was.player === now.player && now.date >= was.date && workedTo(now.world) >= workedTo(was.world) && (now.date > was.date || workedTo(now.world) > workedTo(was.world));

// The way of a fleet: [{ leg, from, to }], how much of each road it had behind it before and has now. Of one that has been there and back many times, the
// road it was on, the one it is on, and one between the two where they don't meet.
const wayOfFleet = (old, now, was, date) => {
  const last = now.leg && now.leg.left <= date ? now.leg : null;
  if (!now.came || now.came <= workedTo(was.world)) { const from = sameRoad(old.leg, last) ? madeOn(old.leg, was.date) : 0; return last ? [{ leg: last, from, to: madeOn(last, date) }] : []; }
  const at = old.leg ? old.leg.to : old.at, next = last ? last.from : now.at, long = old.leg || last, days = long ? Math.max(1, diffGameDays(long.left, long.due)) : 1;
  return [...(old.leg ? [{ leg: old.leg, from: madeOn(old.leg, was.date), to: 1 }] : []), ...(at === next ? [] : [{ leg: { from: at, to: next, left: addGameDays(now.came, -days), due: now.came, engine: long?.engine || now.knew }, from: 0, to: 1 }]), ...(last ? [{ leg: last, from: 0, to: madeOn(last, date) }] : [])];
};
const onTrip = ({ leaves, arrives }, date) => held(diffGameDays(leaves, date) / Math.max(1, diffGameDays(leaves, arrives)));
const moved = (way) => way.filter(({ from, to }) => to > from);

// { fleets, craft }: the way of each that has moved, by its id. `was` and `now`: { world, date, player, sky }, the sky as spaceView.js skyOf gives it.
export const glidesOf = (was, now) => {
  const fleets = new Map(), craft = new Map(); if (!goneBy(was, now)) return { fleets, craft };
  const before = new Map(fleetsOf(was.world).map((one) => [one.id, one]));
  for (const one of fleetsOf(now.world)) { const old = before.get(one.id), way = old ? moved(wayOfFleet(old, one, was, now.date)) : []; if (way.length) fleets.set(one.id, way); }
  for (const { sky } of [was, now]) for (const one of [...sky.supplies, ...sky.craft]) for (const trip of one.trips) {
    const [part] = moved([{ trip, from: onTrip(trip, was.date), to: onTrip(trip, now.date) }]), had = craft.get(one.id); if (!part || had?.way.some((each) => each.trip.leaves === trip.leaves && each.trip.to === trip.to)) continue;
    if (had) had.way.push(part); else craft.set(one.id, { one, way: [part] });
  }
  return { fleets, craft };
};
// Where on such a way a ship is, `t` of the time gone: the part it is on, and how much of that road is behind it (`share`).
export const alongWay = (way, t) => {
  let left = way.reduce((sum, { from, to }) => sum + to - from, 0) * held(t);
  for (const part of way) { const long = part.to - part.from; if (left <= long || part === way.at(-1)) return { ...part, share: Math.min(part.to, part.from + left) }; left -= long; }
  return null;
};
