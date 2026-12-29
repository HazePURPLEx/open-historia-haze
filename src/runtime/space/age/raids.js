/*! Open Historia — what pirates and storms do to a load that is on its way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read off the record (pirates.js and surprises.js write it), in a file of its own because the month's goods ask for it (economy.js), and those files ask for them.
//
//   age.pirates    { since, base, warned, taken, guarded, took: { <line>: loads, money }, next: { road, on }, got, found, turned, quiet, beaten }
//      since     the first of the month he first had a long road        base     the star they live at, from the day they are seen (`warned`)
//      taken     how many loads they have stopped                       guarded  how many months every road was safe
//      next      the load they are after: the road's id, and the day. A warship there by that day, and they turn back
//      got       { road, line, loads }: what they took of that, till it is told        turned   they turned back once, and it has been told
//      quiet     nobody hears of pirates before this day                beaten   how many bases of theirs he has taken
//   age.surprise   { kind, at, on, until, last, was }                   what is on, or was last (`last`: the day; `was`: its kind)
//
// Pure.
import { fleetsOf, whereIs } from "./aloft.js";
import { ruleNumber } from "../../rules/numbers.js";
import { ageOf } from "./record.js";
import { starOf } from "./stars.js";

const SUN = "sun", near = (value) => Math.round(value * 10) / 10;
export const isArmed = (ships) => Boolean(ships?.cruiser || ships?.flagship);
// His warships in port round a star on a day. (Not round the Sun: there are always some at home, and pirates wait at the other end.)
// (With them, the Rookeries that stand there: weapons.js.)
export const rookeriesOf = (world, date) => { const many = ageOf(world).weapons.some(({ kind }) => kind === "rookery") ? ruleNumber(world, "n-rookery-war") : 0; return many ? ageOf(world).weapons.filter(({ kind, on, leg }) => kind === "rookery" && on && on <= date && !leg).map(({ id, name, at }) => ({ id, name, star: at, ships: { cruiser: many } })) : []; };
export const warshipsAt = (world, star, date) => (star === SUN ? [] : [...fleetsOf(world).filter((one) => { if (!isArmed(one.ships)) return false; const now = whereIs(one, date); return now.state !== "flying" && starOf(now.from) === star; }), ...rookeriesOf(world, date).filter((one) => one.star === star)]);
// A star behind a Mirror Shore (weapons.js): no pirate and no storm comes near it. { id, name }, or null.
export const shoreAt = (world, star, date) => ageOf(world).weapons.find(({ kind, on, at }) => kind === "shore" && on && on <= date && at === star) || null;
// Whether a Listening Dark hears what pirates are about to do.
export const hearsThem = (world, date) => ageOf(world).weapons.some(({ kind, on }) => kind === "dark" && on && on <= date);
// The Hush at the star where some pirates live (weapons.js): they can't raid while it stands there. { id, name }, or null.
export const hushAt = (world, base, date) => (base && ageOf(world).weapons.find(({ kind, on, at, leg }) => kind === "hush" && on && on <= date && !leg && at === base)) || null;
export const guardOf = (world, { from, to, fleet }, date) => (fleet && isArmed(fleet.ships) ? fleet : warshipsAt(world, to, date)[0] || warshipsAt(world, from, date)[0] || shoreAt(world, to, date) || shoreAt(world, from, date) || hushAt(world, ageOf(world).pirates?.base, date));
// Whether a storm keeps every ship in port round a star on a day.
export const stormAt = (world, star, date) => { const now = ageOf(world).surprise; return Boolean(now) && now.kind === "storm" && now.at === star && now.on <= date && date < now.until && !shoreAt(world, star, date); };
// Whether nothing leaves for a route that day, and whether pirates stop what does.
export const waitsOn = (world, { from, to }, date) => stormAt(world, from, date) || stormAt(world, to, date);
export const raidOn = (world, route, date) => { const next = ageOf(world).pirates?.next; return Boolean(next) && next.road === route.id && next.on === date && !guardOf(world, route, date); };
// What the record is once they have taken so many loads of a line.
export const withTaken = ({ pirates }, road, line, loads) => ({ pirates: { ...pirates, took: { ...pirates.took, [line]: near((pirates.took?.[line] || 0) + loads) }, got: { road, line, loads: near(loads) } } });
