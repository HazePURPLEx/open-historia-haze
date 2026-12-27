/*! Open Historia — the lines every place in space makes and needs, and their stages © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one list of what goes between the worlds ("Space design", Four lines, four stages). Everything that shows or counts a line goes down this list, so a
// line more, or a stage more, is one entry more here and nothing anywhere else. Nothing of it is kept in a save: a save from before a line has it as well.
// What the words mean in numbers is dials.js LINE_DIALS. Nothing is told to the AI. Pure.
import { pathOf } from "../orbits.js";
import { PLACE_KEYS, placeAt } from "../places.js";
import { ECONOMY_DIALS, LINE_DIALS } from "./dials.js";
import { flowsAt } from "./economy.js";
import { starNamed, worldsRound } from "./stars.js";

// How far out he has come, one for each step of the zoom.
export const LINE_STAGES = Object.freeze([
  { key: "earth", name: "Earth" },
  { key: "planets", name: "Solar system" },
  { key: "stars", name: "First stars" },
  { key: "galaxy", name: "Galaxy" },
].map(Object.freeze));

const { rich: RICH, fair: FAIR, poor: POOR } = LINE_DIALS;
// How much of the Sun's light a place gets, the Earth as 1: by how warm it would be with no air, which goes by its star and how far from it it is.
const lightAt = (one) => { const warm = one.warm || 278 / Math.sqrt(pathOf(one.key)?.a || 1); return Math.round(Math.min(LINE_DIALS.brightest, (warm / 278) ** LINE_DIALS.fades) * 100) / 100; };

// `goods`: what it is at each stage. `opens`: the find (techs.js) that opens the stage. `rich`: how good each sort of ground is for it, fair where it isn't
// said; or a sum of its own, `(place) => number`. `from`: the districts that make it, and how much of one each counts for, the main one first (economy.js).
// `where`: how far he must have come for a stage besides ("stars", "galaxy"). `stays`: it is used where it is made. `sum(world, key, date)`, in place of
// `from`: { made, need } by a sum of its own.
export const LINES = Object.freeze([
  { key: "people", name: "People", goods: ["Crops", "Hydroponics", "Cultured food", "Replicated food"], opens: ["", "Living off the Land", "City Gardens", "World Factories"], rich: { soil: RICH, cloud: RICH, gas: FAIR, rock: POOR, ice: POOR }, from: { farm: 1 }, where: ["", "", "", "galaxy"] },
  { key: "building", name: "Building", goods: ["Steel", "Titanium", "Starsteel", "Neutronium"], opens: ["", "Orbital Works", "Star Metal", "Star Harvest"], rich: { rock: RICH, soil: FAIR, ice: FAIR, cloud: POOR, gas: POOR }, from: { mine: 1, works: 0.2 }, where: ["", "", "stars", "galaxy"] },
  { key: "ships", name: "Ships", goods: ["Rocket fuel", "Fusion fuel", "Antimatter", "Exotic matter"], opens: ["", "Fusion Engine", "Antimatter Engine", "Warp Two"], rich: { gas: RICH, ice: RICH, rock: FAIR, cloud: FAIR, soil: POOR }, from: { water: 1, port: 0.5, shipyard: 0.5 }, where: ["", "", "", "galaxy"] },
  { key: "energy", name: "Energy", goods: ["Solar power", "Fusion power", "Star power", "Black hole power"], opens: ["", "Fusion Engine", "Sun Swarm", "Star Harvest"], rich: lightAt, from: { power: 1 }, where: ["", "", "", "galaxy"], stays: true },
].map((one) => Object.freeze({ ...one, goods: Object.freeze(one.goods), opens: Object.freeze(one.opens) })));

// What it is at a stage (0 is the first): of a line with none named for it, the last it has.
export const goodAt = (line, stage) => line.goods[Math.min(stage, line.goods.length - 1)] || line.name;

// What a find opens of it all, for its card in the space tree: [{ line, good, instead, times, where, size }], `instead` the good it is better than, `times` how much a district makes with it for each load it made at first, `where` as above, and
// `size` the key of what a colony can grow into from then on (dials.js opens). Empty for a find that opens none.
export const goodsOpenedBy = (name) => LINES.flatMap((line) => line.opens.flatMap((find, n) => (find && find === name ? [{ line: line.name, good: goodAt(line, n), instead: goodAt(line, n - 1), times: Math.round(ECONOMY_DIALS.stage ** n * 10) / 10, where: line.where?.[n] || "", size: Object.entries(ECONOMY_DIALS.opens).find(([, [key, stage]]) => key === line.key && stage === n + 1)?.[0] || "" }] : [])));

// The next find for each line, for the space tree: [{ key, good, instead, find }], a line with nothing better to come left out. `has`: whether he has one.
export const goodsToCome = (has) => LINES.flatMap((line) => { const n = line.opens.findIndex((find) => find && !has(find)); return n < 0 ? [] : [{ key: line.key, good: goodAt(line, n), instead: goodAt(line, n - 1), find: line.opens[n] }]; });

// The five sorts of ground there are, one rule for the Sun's worlds and for every other star's: those by the kind they are (stars.js KINDS).
const SORT_OF_KIND = Object.freeze({ green: "soil", sea: "cloud", rock: "rock", lava: "rock", ice: "ice", giant: "gas" });
const SORT_HERE = Object.freeze({ moon: "rock", mercury: "rock", ceres: "rock", mars: "soil", venus: "cloud", jupiter: "gas", saturn: "gas", uranus: "ice", neptune: "ice", pluto: "ice" });
export const sortOf = (place) => { const one = placeAt(place); return one ? SORT_HERE[one.key] || SORT_OF_KIND[one.kind] || "" : ""; };

// How good a place is at each line, by the line's key: LINE_DIALS rich, fair or poor, and Energy the light it gets. A star ("sun" is ours) is as good as the
// best of its worlds. Null for what is neither, and for what nobody can land on.
export const richOf = (key, lines = LINES) => {
  const round = key === "sun" ? PLACE_KEYS : starNamed(key) ? worldsRound(key).map((one) => one.key) : null;
  if (round) { const all = round.map((one) => richOf(one, lines)).filter(Boolean); return all.length ? Object.fromEntries(lines.map((line) => [line.key, Math.max(...all.map((one) => one[line.key]))])) : null; }
  const sort = sortOf(key); if (!sort) return null;
  const one = placeAt(key); return Object.fromEntries(lines.map((line) => [line.key, typeof line.rich === "function" ? line.rich(one) : line.rich?.[sort] ?? FAIR]));
};
// In a word.
export const richSaid = (rich) => (rich >= (RICH + FAIR) / 2 ? "Rich" : rich >= (FAIR + POOR) / 2 ? "Fair" : "Poor");

// The bars of a colony, a place, a star or a region: [{ key, name, made, need, has }], `has` from -1 (it has none of what it needs) by 0 (just enough) to 1
// (far more than it needs). Null where nothing of his is: nothing is ever shown that isn't counted.
export const barsAt = (world, key, date, lines = LINES) => {
  const flows = world && key ? flowsAt(world, String(key), date, lines) : null;
  const all = lines.flatMap((line) => { const sum = line.sum ? line.sum(world, key, date) : flows?.[line.key]; return sum ? [{ key: line.key, name: line.name, made: sum.made, need: sum.need, has: sum.made === sum.need ? 0 : (sum.made - sum.need) / Math.max(sum.made, sum.need) }] : []; });
  return all.length ? all : null;
};
