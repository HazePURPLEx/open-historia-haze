/*! Open Historia: the weapons of ships in a battle, one row each © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Numbers only: Game/Space/fly/battle/battle.js shoots with them. A new weapon is one more row here and its key in the `mix` of a ship (battleKinds.js).
//   job       what it is for: "strip" a shield, "break" a hull, "far" off, "defend" against what flies in, "disable" a ship, "siege" of what is largest
//   shield, hull   what it does to each, as a share of its harm          age     how far its makers must have come (EDGE below)
//   every, harm, quick, reach, wild   beside what the mount it stands on does (battleKinds.js `guns`)
//   HEAVY_ARMS, below: weapons a large ship carries beside its guns, in whichever view the battle is seen (Game/Space/fly/battle/above/heavy.js fires them). Each of those has a row here too, for what it does to a shield and a hull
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
  // What the heavy weapons do (HEAVY_ARMS).
  sweep: { name: "Sweeping beam", job: "strip", age: 1, shield: 1.3, hull: 1.1 }, swarm: { name: "Missile swarm", job: "far", age: 1, shield: 0.8, hull: 1.6 }, mine: { name: "Mines", job: "defend", age: 1, shield: 1, hull: 1.2 }, chain: { name: "Chain lightning", job: "strip", age: 1, shield: 2, hull: 0.5, jams: 3 },
  well: { name: "Gravity well", job: "disable", age: 1, shield: 1, hull: 1 }, tractor: { name: "Tractor beam", job: "break", age: 1, shield: 0.9, hull: 1.5 }, drones: { name: "Attack drones", job: "strip", age: 1, shield: 1, hull: 1.2 }, giant: { name: "Giant cannon", job: "siege", age: 1, shield: 1, hull: 1.5 },
});
// The heavy weapons, in lengths (6.4 m), seconds and the numbers of a hull. `every`: how long until it can again, `reach`: how far it goes, `harm`: what one hit does (of the beam: in a second).
//   sweep     a beam that burns for `lasts` and follows where one aims, `swings` radians a second at most; everything of the others in its line is burnt
//   swarm     `many` missiles, one each `apart`, shared out among those within `wide` of where one aims
//   mine      `many` dropped behind, live after `arms`; each goes for whoever comes within `hunts` and bursts `wide`; gone after `lasts`
//   chain     lightning that leaps on to the next within `leap`, `most` ships in all, each time `less` as strong
//   well      it flies to where one aims, drags all ships and wreckage within `pull` in for `lasts`, then bursts `wide`. `drags`: how hard, for the lightest
//   tractor   takes hold of a piece of wreckage within `grabs` of where one aims and throws it `quick` when let go; `harm` is for a piece ten lengths across, and grows with its size
//   drones    `many` for `lasts`, each shooting `harm` every `shoots`; small guns in reach bring one down `downs` of the time in a second
//   giant     warms for `warms`, then one shell, `quick` lengths a second and `wide` across, which throws whoever it hits aside
export const HEAVY_ARMS = Object.freeze({
  sweep: { every: 10, lasts: 2.8, reach: 640, harm: 330, swings: 1.1 },
  swarm: { every: 9, many: 20, apart: 0.06, reach: 700, harm: 26, quick: 210, wide: 190, lives: 6 },
  mine: { every: 8, many: 5, arms: 1, lasts: 45, hunts: 130, quick: 95, wide: 55, harm: 50, reach: 130 },
  chain: { every: 6, reach: 430, leap: 300, most: 5, less: 0.8, harm: 90 },
  well: { every: 16, quick: 280, reach: 640, pull: 380, drags: 150, lasts: 4.5, wide: 150, harm: 90 },
  tractor: { every: 1.5, reach: 520, grabs: 90, quick: 330, harm: 240 },
  drones: { every: 18, many: 6, lasts: 20, quick: 150, reach: 900, harm: 5, shoots: 0.28, downs: 0.05 },
  giant: { every: 12, warms: 1.4, quick: 230, reach: 1100, harm: 1100, wide: 9 },
});
export const JAM = 0.35;

// How much stronger counts. `WEIGHT`: how heavy a ship is, and so its large guns. `LIGHT`: what a shot does to a shield so many weights above its own; on bare plates it counts as one weight more. `HEAVY`: what it does so many weights below.
export const WEIGHT = Object.freeze({ fighter: 1, raider: 1, drone: 1, ace: 1, turret: 2, gunboat: 2, warship: 3, cruiser: 3, battleship: 4, carrier: 4, flagship: 5, you: 1 });
export const LOAD = Object.freeze({ bolt: 1, flak: 1, missile: 3, blast: 3, lance: 5, slug: 2, beam: 2, mine: 3, chain: 3, well: 3, tractor: 3, drones: 2, giant: 5 });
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
