/*! Open Historia: the weapons of ships in a battle, one row each © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Numbers only: Game/Space/fly/battle/battle.js shoots with them. A new weapon is one more row here and its key in the `mix` of a ship (battleKinds.js).
//   job       what it is for: "strip" a shield, "break" a hull, "far" off, "defend" against what flies in, "disable" a ship, "siege" of what is largest
//   shield, hull   what it does to each, as a share of its harm          age     how far its makers must have come (EDGE below)
//   every, harm, quick, reach, wild   beside what the mount it stands on does (battleKinds.js `guns`)
//   waits     it holds its fire until the shield on that side is down     jams    so many seconds whoever it hits loads at `JAM` of its pace
export const WEAPONS = Object.freeze({
  pulse: { name: "Pulse cannon", job: "strip", age: 1, shield: 1.5, hull: 0.3, every: 0.7, harm: 0.9, quick: 1, reach: 1, wild: 1 },
  rail: { name: "Rail gun", job: "break", age: 1, shield: 0.3, hull: 2.6, every: 3, harm: 4, quick: 1.9, reach: 1.1, wild: 0.5, waits: true },
  missile: { name: "Torpedo", job: "far", age: 1, shield: 0.7, hull: 1.7 },
  flak: { name: "Point defence gun", job: "defend", age: 1, shield: 1, hull: 1 },
  ion: { name: "Ion cannon", job: "disable", age: 1, shield: 0.7, hull: 0.3, every: 2.2, harm: 1, quick: 1.5, reach: 1, wild: 0.6, jams: 7 },
  lance: { name: "Great beam", job: "siege", age: 1, shield: 1.6, hull: 1.6 },
  // The guns of small ships, of turrets and his own.
  bolt: { name: "Light gun", job: "defend", age: 1, shield: 1, hull: 1.3 }, slug: { name: "Heavy gun", job: "break", age: 1, shield: 0.9, hull: 1.4 }, beam: { name: "Beam", job: "strip", age: 1, shield: 1.4, hull: 1 },
});
export const JAM = 0.35;

// How much stronger counts. `WEIGHT`: how heavy a ship is, and so its large guns. `LIGHT`: what a shot does to a shield so many weights above its own; on bare plates it counts as one weight more. `HEAVY`: what it does so many weights below.
export const WEIGHT = Object.freeze({ fighter: 1, raider: 1, drone: 1, ace: 1, turret: 2, gunboat: 2, warship: 3, cruiser: 3, battleship: 4, carrier: 4, flagship: 5, you: 1 });
export const LOAD = Object.freeze({ bolt: 1, flak: 1, missile: 3, blast: 3, lance: 5, slug: 2, beam: 2 });
export const LIGHT = Object.freeze([1, 0.6, 0.3, 0.12, 0.04]), HEAVY = Object.freeze([1, 1.5, 2.2, 3.2, 4.5]);
// A side's ships are as good as its `age`: so many ages ahead of whom it hits a shot does `gives` of its harm, and so many behind `takes`. (`worth`: how many ships of the younger age one of the older stands for, in a count of strength.)
export const EDGE = Object.freeze({ gives: Object.freeze([1, 4, 16, 40]), takes: Object.freeze([1, 0.1, 0.003, 0]), worth: Object.freeze([1, 6, 60, 600]) });
const at = (row, n) => row[Math.min(n, row.length - 1)];
/** What a shot does, by how heavy it is and how far its makers have come, to whom it hits: a share of its harm. */
export const classOf = ({ load, age = 1 }, { weight, age: theirs = 1 }, hull = false) => { const by = load - weight, lead = age - theirs; return (by >= 0 ? at(HEAVY, by) : at(LIGHT, Math.max(0, -by - (hull ? 1 : 0)))) * (lead >= 0 ? at(EDGE.gives, lead) : at(EDGE.takes, -lead)); };
/** How far one ship stands above another, both { weight, age }: 0 its equal, above 0 stronger, from 3 on hopeless to fight alone. */
export const above = (one, other) => ((one.age || 1) - (other.age || 1)) * 3 + one.weight - other.weight;
/** The same in a word, or "" for about its equal. */
export const aboveSaid = (n) => (n >= 3 ? "far stronger than you" : n >= 1 ? "stronger than you" : n <= -2 ? "far weaker than you" : "");
