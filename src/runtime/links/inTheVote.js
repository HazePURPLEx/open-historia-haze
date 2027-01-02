/*! Open Historia — what he brings down from space, in the next vote © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Power, metal, medicine and help from space lift a country (space/age/aloft.js), that lifts whoever leads it (countryParts.js), and their standing goes into the
// vote (votes.js sharesOf). This works out how much of it is his: the country's own sums, from the day the first of it came, once with and once without. It only
// shows; nothing is moved by it, and nothing of it is told to the AI.
import { oneDay, PART_KEYS } from "../countryParts.js";
import { sumsOf } from "../countrySums.js";
import { addGameDays, isGameDate } from "../gameDates.js";
import { countriesFromSpace, fleetsOf, partsFromSpace } from "../space/age/aloft.js";

const list = (value) => (Array.isArray(value) ? value : []), fold = (value) => String(value ?? "").trim().toLowerCase(), EVERY = 30, LONGEST = 3650, one = (value) => Math.round(value * 10) / 10;
const FIFTY = Object.freeze(Object.fromEntries(PART_KEYS.map((part) => [part, 50])));
const seen = new WeakMap();
// { side, now, then }: the points it gives the government's side so far, and by the day of the vote if nothing changes; null where it gives none.
// (Goods at his port count from today: nothing keeps since when they have come.)
const worked = (world, vote, date, aPoint) => {
  const entry = vote.government && !vote.result && !vote.of && isGameDate(date) && date < vote.date ? sumsOf(world, vote.country) : null; if (!entry || !countriesFromSpace(world, date).some((name) => fold(name) === fold(vote.country))) return null;
  const age = world.hisSpace.age, came = [...list(age.sells).filter((row) => fold(row.country) === fold(vote.country)).map((row) => row.on), ...fleetsOf(world).filter((row) => row.order?.do === "help" && fold(row.order.to) === fold(vote.country)).map((row) => row.order.on)].filter(isGameDate);
  const before = { ...world, hisSpace: { ...world.hisSpace, age: { ...age, port: undefined } } }, changes = new Set([...came, date]); let on = came.filter((day) => day < date).sort()[0] || date, sums = { start: FIFTY, now: { ...FIFTY }, lasting: {}, scar: {}, yours: {}, trends: [] }, now = 0;
  for (let day = 0; on < vote.date && day < LONGEST; day += 1) {
    if (on === date) now = sums.now.leader - 50;
    if (!(day % EVERY) || changes.has(on)) sums = { ...sums, yours: partsFromSpace(on < date ? before : world, vote.country, on) };
    on = addGameDays(on, 1); sums = oneDay(sums);
    // (Whoever is new begins afresh: countrySums.js sumsOnNewLeader.)
    if (on === entry.led?.date) sums = { ...sums, now: { ...sums.now, leader: 50 } };
  }
  const said = { side: vote.government, now: one(now / aPoint), then: one((sums.now.leader - 50) / aPoint) };
  return said.now || said.then ? said : null;
};
export const spaceInVote = (world, vote, date, aPoint) => {
  if (!world?.hisSpace?.age) return null;
  const had = seen.get(world) || seen.set(world, new Map()).get(world), key = `${vote.id}:${date}`; if (!had.has(key)) had.set(key, worked(world, vote, date, aPoint));
  return had.get(key);
};
