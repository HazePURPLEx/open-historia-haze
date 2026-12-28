/*! Open Historia — the design his ships are built to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `world.hisSpace.age.design`: six words, { hull, gun, engine, main, second, light }, each a key of a list below; none until he makes one, and his ships are the
// game's own till then. One for all of them: the ship he flies and his Cruisers take the shape, the others only its colours. It costs nothing, may be changed on
// any day, he flies it from then on if he has a ship to fly (pilot.js), and nothing the game works out by itself goes by it: hull, gun and engine count while he flies (Game/Space/fly/design.js), the colours never. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { ageOf, withAgeOn } from "./record.js";

export const HULLS = Object.freeze({
  kestrel: { name: "Kestrel", what: "Small and quick" },
  anvil: { name: "Anvil", what: "Broad, with heavy armour" },
  splinter: { name: "Splinter", what: "Four long blades" },
  bastion: { name: "Bastion", what: "A warship with a bridge" },
});
// `from`: which of the four ships of flight.js shoots like this.
export const GUNS = Object.freeze({
  bolt: { name: "Fast guns", from: "kestrel", what: "Two guns that never stop" },
  slug: { name: "Big gun", from: "anvil", what: "One hard hit at a time" },
  beam: { name: "Beam", from: "splinter", what: "Burns for as long as you hold it" },
  missile: { name: "Missiles", from: "bastion", what: "Chase what you aim at" },
});
// Each is better at one thing, by a number of the Rules & AI page, and worse at nothing.
export const ENGINES = Object.freeze({ drive: { name: "Main drive", rule: "n-ship-starts" }, cluster: { name: "Cluster", rule: "n-ship-turn" }, burner: { name: "Long burner", rule: "n-ship-speed" } });
// Paint as it is before the light falls on it (red, green and blue, linear), and what stands for it on a button.
export const PAINTS = Object.freeze({
  white: { name: "White", paint: [0.66, 0.68, 0.7], dot: "#dfe3e6" }, grey: { name: "Grey", paint: [0.3, 0.32, 0.345], dot: "#8d959e" }, graphite: { name: "Graphite", paint: [0.075, 0.08, 0.09], dot: "#43484f" }, sand: { name: "Sand", paint: [0.46, 0.36, 0.22], dot: "#c3a878" }, gold: { name: "Gold", paint: [0.33, 0.185, 0.04], dot: "#b98a34" }, orange: { name: "Orange", paint: [0.42, 0.105, 0.018], dot: "#d0691f" },
  red: { name: "Red", paint: [0.23, 0.02, 0.016], dot: "#a92a26" }, green: { name: "Green", paint: [0.07, 0.105, 0.045], dot: "#5f7447" }, teal: { name: "Teal", paint: [0.03, 0.2, 0.21], dot: "#2b8487" }, blue: { name: "Blue", paint: [0.028, 0.066, 0.17], dot: "#2d579c" },
});
export const LIGHTS = Object.freeze({ blue: { name: "Blue", tint: [0.45, 0.72, 1], dot: "#8fc4ff" }, white: { name: "White", tint: [0.95, 0.95, 1], dot: "#f4f6ff" }, orange: { name: "Orange", tint: [1, 0.55, 0.2], dot: "#ff9d4d" }, red: { name: "Red", tint: [1, 0.22, 0.12], dot: "#ff5b43" }, green: { name: "Green", tint: [0.35, 1, 0.55], dot: "#6ff09a" } });
const PARTS = Object.freeze({ hull: HULLS, gun: GUNS, engine: ENGINES, main: PAINTS, second: PAINTS, light: LIGHTS }), KEYS = Object.keys(PARTS);
// What pilot.js calls it among the ships he flies.
export const OWN_DESIGN = "design";
// What the designer begins with.
export const FIRST_DESIGN = Object.freeze({ hull: "kestrel", gun: "bolt", engine: "drive", main: "grey", second: "white", light: "blue" });

const fits = (design) => Boolean(design) && KEYS.every((key) => typeof design[key] === "string" && Object.hasOwn(PARTS[key], design[key]));
// One word for a design, for whatever keeps pictures of it.
export const designKey = (design) => (design ? KEYS.map((key) => design[key]).join("-") : "");
// His, or null where he has made none.
export const designOf = (world) => { const { design } = ageOf(world); return fits(design) ? design : null; };
export const withDesign = (world, design, when) => {
  if (!fits(design)) return { world, problem: "Choose every part of it." };
  if (designKey(design) === designKey(designOf(world))) return { world, problem: "" };
  return { world: withAgeOn(world, when.date, ({ pilot }) => ({ design: Object.fromEntries(KEYS.map((key) => [key, design[key]])), ...(pilot?.ships?.length ? { pilot: { ...pilot, flies: OWN_DESIGN } } : {}) })), problem: "" };
};
// What an engine is better at, in this scenario's numbers: how many times as fast, as quick to turn, and as soon up to speed; and that in words, none where
// the scenario has taken it away.
export const engineOf = (world, key) => {
  const n = ruleNumber(world, ENGINES[key].rule), much = n === 20 ? "a fifth" : `${n}%`, more = { speed: 1, turn: 1, starts: 1, what: "" };
  if (key === "drive" ? n >= 100 : !n) return more;
  if (key === "drive") return { ...more, starts: 100 / Math.max(1, n), what: n === 50 ? "Up to speed in half the time" : `Up to speed in ${n}% of the time` };
  return key === "cluster" ? { ...more, turn: 1 + n / 100, what: `Turns ${much} quicker` } : { ...more, speed: 1 + n / 100, what: `Flies ${much} faster` };
};

const lower = (text) => text.slice(0, 1).toLowerCase() + text.slice(1), named = (design, key) => PARTS[key][design[key]].name;
export const designSaid = (design) => `${named(design, "hull")}, ${lower(named(design, "gun"))}, ${lower(named(design, "engine"))}, ${lower(named(design, "main"))} and ${lower(named(design, "second"))}, ${lower(named(design, "light"))} engines`;
export const designPart = Object.freeze({ key: "design", moved: (was, now) => (designKey(was.design) === designKey(now.design) ? [] : [fits(now.design) ? `Your ships' design: ${designSaid(now.design)}` : "Your ships look as they did before you designed any"]) });
