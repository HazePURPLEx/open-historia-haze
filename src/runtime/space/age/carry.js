/*! Open Historia — a base of today, grown into a colony © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A base on solid ground becomes a colony the day he has Domes, or puts down his first district on it. Nothing of it is lost and nothing is
// counted twice: the base stays where it is with `colony` and `handed` on it, and from that day its people, its parts and its money are the
// colony's (atWork.js handedOver). What was on its way to it still comes, on its day. A station in orbit stays a station. Pure.
import { baseOn, normalizeSpace } from "../atWork.js";
import { knows } from "./knows.js";
import { newAgeId, withAge } from "./record.js";
import { standsAt } from "./lands.js";

// What each part of a base is as a district.
export const DISTRICT_OF = Object.freeze({ homes: "homes", farm: "farm", water: "water", works: "works", lab: "lab", visitors: "park" });
export const canCarry = (base) => Boolean(base) && base.place !== "orbit" && !base.closed && !base.colony;

// How many a new colony has from its first day, with what he has found (techs.js Colony Seeds, City Seeds).
export const seedsOf = (world, date) => (knows(world, "City Seeds", date) ? 1e5 : knows(world, "Colony Seeds", date) ? 1000 : 0);

// Its colony, as it would be begun on a day: the parts it has on plots 0, 1, 2 … in the order they came, the ones on their way after them.
// `coming`: [{ people, on }], people already on a ship to it. `stands`: where one the story built is on the ground, { lng, lat }.
export const colonyOf = (base, date, stands = null) => {
  const now = baseOn(base, date) || { people: base.people }, site = stands || standsAt(base);
  const parts = base.adds.filter((one) => DISTRICT_OF[one.what]).flatMap((one) => Array.from({ length: one.count }, () => one)).sort((a, b) => (a.on < b.on ? -1 : a.on > b.on ? 1 : 0));
  const coming = base.adds.filter((one) => one.what === "people" && one.on > date).map((one) => ({ people: one.count, on: one.on }));
  return { name: base.name, place: base.place, site: base.site, spot: { lng: site.lng ?? 0, lat: site.lat ?? 0 }, ...(base.good ? { good: base.good } : {}), ...(base.land ? { land: base.land } : {}), since: base.since, base: base.id, run: "", calling: "", own: true, people: now.people, plots: parts.map((one, at) => ({ at, what: DISTRICT_OF[one.what], since: one.left, on: one.on })), next: [], ...(coming.length ? { coming } : {}) };
};
// The world with one of his bases a colony from a day on. { world, id } or { world, problem }.
export const withCarried = (world, baseId, date) => {
  const base = normalizeSpace(world?.hisSpace).bases.find((one) => one.id === baseId);
  if (!canCarry(base) || base.since > date) return { world, problem: base?.colony ? "It is a colony already." : "Nobody lives there yet." };
  const stands = base.marker ? (world?.markers || []).find((one) => (one?.id || one?.name) === base.marker)?.surface : null, id = newAgeId(world, "colony"), as = colonyOf(base, date, stands), first = { ...as, people: Math.max(as.people, seedsOf(world, date)) }, next = withAge(world, (age) => ({ colonies: [...age.colonies, { id, ...first }] }));
  return { world: { ...next, hisSpace: { ...next.hisSpace, bases: normalizeSpace(next.hisSpace).bases.map((one) => (one.id === baseId ? { ...one, colony: id, handed: date } : one)) } }, id };
};
// Those that are ready to be one on a day.
export const readyToCarry = (world, date) => normalizeSpace(world?.hisSpace).bases.filter((base) => canCarry(base) && base.since <= date);
