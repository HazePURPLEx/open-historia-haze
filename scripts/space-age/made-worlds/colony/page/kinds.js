/*! Open Historia — colonies of every kind, to try the page of a colony on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. Each is a world as a save would hold it: the smallest, the oldest, the fullest, one without money, one that broke away and so on.
import { colonyBy, DISTRICTS, plotsOf, withColony } from "../../../../../src/runtime/space/age/colony.js";
import { withAge } from "../../../../../src/runtime/space/age/record.js";
import { spaceTechNamed } from "../../../../../src/runtime/space/program.js";

export const HIM = "The founder", DAY = "2094-03-01";
const TECHS = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine", "Domes"], KEYS = DISTRICTS.map(({ key }) => key);
const world = ({ credits = 400_000, techs = TECHS, bases = [] } = {}) => ({ person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 0 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: techs.filter((name) => spaceTechNamed(name)).map((name) => ({ name, date: "2080-01-01" })) }, hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases, age: { credits, tree: { found: techs.filter((name) => !spaceTechNamed(name)).map((name) => ({ name, on: "2080-01-01" })) } } } });
const stand = (...kinds) => kinds.map((what, at) => ({ at, what, since: "2090-01-01", on: "2090-06-01" })), many = (n) => stand(...Array.from({ length: n }, (_, k) => KEYS[k % KEYS.length]));
const colony = (row = {}, { place = "mars", name = "Ares", ...more } = {}, age = {}) => { const { world: now, id } = withColony(world(more), { name, place, site: "" }, "2089-01-01"); return { id, date: DAY, world: withAge(now, (was) => ({ colonies: was.colonies.map((one) => ({ ...one, ...row })), ...(typeof age === "function" ? age(id) : age) })) }; };
// (With as many buildings as the game lets it have.)
const full = (made) => { const most = plotsOf(made.world, colonyBy(made.world, made.id), DAY); return { ...made, world: withAge(made.world, ({ colonies }) => ({ colonies: colonies.map((one) => ({ ...one, plots: many(most) })) })) }; };
const BASE = { id: "base-1", name: "Halley", place: "moon", site: "Peary Crater", left: "2090-10-20", since: "2090-10-24", people: 4, engine: "rocket", adds: [{ what: "homes", count: 1, left: "2090-06-01", on: "2090-12-01" }, { what: "works", count: 1, left: "2090-06-01", on: "2091-01-01" }] };
export const KINDS = {
  "just founded": () => colony({ people: 6, plots: [] }),
  "an old base": () => ({ id: BASE.id, date: DAY, world: world({ bases: [BASE] }) }),
  "an old row": () => { const made = colony(); return { ...made, world: withAge(made.world, ({ colonies }) => ({ colonies: colonies.map(({ id, name, place, since }) => ({ id, name, place, since, people: 300 })) })) }; },
  "a village": () => colony({ people: 300, plots: stand("homes", "water", "power") }),
  "a town on a far world": () => colony({ people: 5000, plots: stand("homes", "water", "power", "works", "park") }, { place: "p:trappist-1:1", name: "First Light" }),
  "without Domes": () => full(colony({ people: 20000 }, { techs: TECHS.slice(0, -1) })),
  "no money": () => colony({ people: 5000, plots: stand("homes", "water", "power"), next: [{ at: 4, what: "farm" }] }, { credits: 3 }),
  "more people than homes": () => colony({ people: 90000, plots: stand("water") }),
  "being mended": () => colony({ people: 5000, plots: stand("homes", "water", "power", "farm").map((one) => (one.at === 3 ? { ...one, lost: "2094-02-01", on: "2094-06-01" } : one)) }),
  "all built on": () => full(colony({ people: 2_000_000 }, { credits: 9e9 })),
  "a swap under way": () => colony({ people: 5000, plots: stand("homes", "water", "power", "park").map((one) => (one.at === 3 ? { ...one, was: "farm", since: "2094-02-01", on: "2094-05-01" } : one)) }),
  "people on the way": () => colony({ people: 40, plots: stand("homes"), coming: [{ people: 100, on: "2094-09-01" }] }),
  "broke away": () => colony({ people: 60000, plots: many(9) }, {}, (id) => ({ factions: [{ id: "faction-1", kind: "city", name: "Free Ares", since: "2093-01-20", of: [id], mood: 20, left: "2093-06-01" }] })),
  "unhappy, still his": () => colony({ people: 60000, plots: many(9) }, {}, (id) => ({ factions: [{ id: "faction-1", kind: "city", name: "Free Ares", since: "2093-01-20", of: [id], mood: 30 }] })),
  "a made moon": () => colony({ people: 3_000_000, moon: true, plots: many(6) }),
  "a wide one round another star": () => colony({ people: 4_000_000, plots: many(20), lands: [{ id: "2", on: "2091-01-01" }, { id: "3", on: "2092-01-01" }] }, { place: "p:trappist-1:1", name: "Green" }),
  "not there": () => ({ id: "colony-77", date: DAY, world: world() }),
};
