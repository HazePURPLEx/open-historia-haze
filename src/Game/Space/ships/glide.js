/*! Open Historia — how his ships came to where they are, for the map to go through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// When days have gone by while he looks at the map, each ship goes along its road from where it was to where it is now, and doesn't jump there. This works
// out that way from what the record said before and says now; it changes nothing in it. A picture only: where a ship is on a day is aloft.js's to say. Pure.
import { addGameDays, diffGameDays } from "../../../runtime/gameDates.js";
import { normalizeSpace } from "../../../runtime/space/atWork.js";
import { fleetsOf, shareOf, whereIs } from "../../../runtime/space/age/aloft.js";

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
// The way of each fleet that has come to another world though no day went by, by its id: sent on a road that takes no time (a star gate, the Far Door, Dev mode). It is seen to fly
// there all the same. Not where he took something back: then they are where they were.
const undoneIn = (world) => (Array.isArray(world?.recordChanges) ? world.recordChanges : []).filter((one) => one?.undone).length;
export const tookBack = (was, now) => undoneIn(now.world) > undoneIn(was.world);
export const sentAtOnce = (was, now) => {
  const all = new Map(); if (!was || !now || was.player !== now.player || was.date !== now.date || tookBack(was, now)) return all;
  const before = new Map(fleetsOf(was.world).map((one) => [one.id, one]));
  for (const one of fleetsOf(now.world)) {
    const old = before.get(one.id); if (!old || old === one) continue; const from = whereIs(old, was.date), to = whereIs(one, now.date);
    if (from.state !== "flying" && to.state !== "flying" && from.from !== to.from && one.came === now.date) all.set(one.id, [{ leg: { from: from.from, to: to.from, left: now.date, due: now.date, engine: one.knew || "" }, from: 0, to: 1 }]);
  }
  return all;
};

// The same of his own ship (ownWay.js, ownAsFleet): the way it has gone from one to the other, as flightOn takes it. `days`: days have gone by.
export const glideOfOwn = (a, was, b, now, days) => {
  if (!a || !b) return []; const at = (leg, date) => shareOf(leg, date);
  if (b.leg) { const from = a.leg && sameRoad(a.leg, b.leg) && a.leg.due === b.leg.due && String(a.leg.by) === String(b.leg.by) ? at(a.leg, was) : 0, to = at(b.leg, now); return days && to > from ? [{ leg: b.leg, from, to }] : []; }
  if (a.leg) return a.leg.to === b.at && days ? [{ leg: a.leg, from: at(a.leg, was), to: 1 }] : [];
  return a.at === b.at ? [] : [{ leg: { from: a.at, to: b.at, left: days ? was : now, due: now, engine: "" }, from: 0, to: 1 }];
};

// --- What is seen of it -------------------------------------------------------------------------------------------------------------------------
// { way, lasts, at: when it began, even: at one pace }: a ship on its way in the picture. It goes on from wherever it is seen to be, so that days that go by one after another are one
// flight, and a whole road is never gone through in less than WHOLE seconds.
export const WHOLE = 4.5; const SKIP = 3, MOST = 8, longOf = (way) => way.reduce((sum, { from, to }) => sum + to - from, 0);
const wayLeft = (had, seconds) => { const { way } = had, now = seenAt(had, seconds), n = way.findIndex(({ leg, trip }) => (now.leg ? leg === now.leg : trip === now.trip)); return way.slice(n).map((part, k) => (k ? part : { ...part, from: now.share })); };
const paced = (even, t) => { const s = held(t); return even ? s : s * s * (3 - 2 * s); };
// Two parts that are one, or that follow on each other; or null where the second doesn't begin where the first ends.
const follows = (a, b) => (sameRoad(a.leg, b.leg) && Math.abs(a.to - b.from) < 0.001 && a.to < 1 ? "same" : a.leg && b.leg && a.leg.to === b.leg.from && a.to === 1 && b.from === 0 ? "next" : "");
// `had`: the flight that is being seen, or nothing. `more`: the way that has come on top of it. `since`: how many seconds ago days went by before.
export const flightOn = (had, more, seconds, since = Infinity) => {
  let way = more; const left = had ? wayLeft(had, seconds) : [], joins = left.length ? follows(left.at(-1), more[0]) : "";
  if (joins === "same") way = [...left.slice(0, -1), { ...more[0], from: left.at(-1).from }, ...more.slice(1)]; else if (joins) way = [...left, ...more];
  // (There and back again and again, faster than it can be seen: a round of it is left out.)
  while (way.length > 4 && way[1].leg.from === way[2].leg.to && way[1].leg.to === way[2].leg.from) way = [way[0], ...way.slice(3)];
  const steps = since < SKIP; return { way, lasts: Math.min(MOST, Math.max(WHOLE * longOf(way), steps ? since : SKIP)), at: undefined, even: steps || Boolean(joins) };
};
export const seenAt = ({ way, lasts, at, even }, seconds) => alongWay(way, paced(even, at === undefined ? 0 : (seconds - at) / lasts));
// Whether a flight ends where the record has the fleet on a day.
export const endsAt = ({ way }, fleet, date) => { const { leg, to } = way.at(-1), now = whereIs(fleet, date); if (String(leg.by) !== String(fleet.leg?.by) && now.state === "flying") return false; return now.state === "flying" ? sameRoad(leg, fleet.leg) && Math.abs(to - now.part) < 0.001 : to === 1 && leg.to === now.from; };
// Where on such a way a ship is, `t` of the time gone: the part it is on, and how much of that road is behind it (`share`).
export const alongWay = (way, t) => {
  let left = way.reduce((sum, { from, to }) => sum + to - from, 0) * held(t);
  for (const part of way) { const long = part.to - part.from; if (left <= long || part === way.at(-1)) return { ...part, share: Math.min(part.to, part.from + left) }; left -= long; }
  return null;
};
