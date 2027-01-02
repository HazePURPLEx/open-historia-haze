/*! Open Historia — how the trial page shows the creatures that were kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// With STRANGE=1: only the first of those that are like nothing on Earth.
// The kinds themselves are in src/Game/Space/made/creatures/kept.js. Here: how each world's part of the page looks ([ground, band behind words, button, what is written on the button]), what is said of it, and how many stand together.
import { FIRST, firstOn, KEPT as KEPT_, keptOn } from "../../../src/Game/Space/made/creatures/kept.js";
export { WORDS } from "../../../src/Game/Space/made/creatures/kept.js";

const ALL = process.env.STRANGE ? FIRST : KEPT_, MANY = { tripod: 2, cage: 4, stem: 4, drifter: 4, parasol: 4, arch: 2, track: 1, menhir: 5, geode: 3, shoal: 1, orbs: 2, band: 2, hoop: 3, jelly: 3, runner: 3, bird: 3, giant: 1, longneck: 1, ox: 1, tank: 1 }, PAGE = {
  swamp: [["#1a1236", "#100a1ec4", "#58e6e4", "#0d1526"], "Wet skin, thin webs, rows of lights, and drops of light that hang like those under the mushrooms."],
  red: [["#3a170c", "#260d06c4", "#ffb066", "#260d06"], "Dry scales, horn and plates, bands like those in the table mountains, and somewhere on most of them the blue of the sea."],
  coral: [["#4a1e1e", "#2e1010c4", "#ffb49c", "#30100c"], "Cream and coral red, grainy skin, antlers that branch like the corals and fans like the great ones."],
  light: [["#0c1a10", "#061008d0", "#b4ff5a", "#0c1a10"], "Nearly black, and lit from within: lanterns on stalks, rows of lights along their sides, edges that glow."],
  lilies: [["#123a3a", "#082424c8", "#ffe08a", "#12302e"], "Teal like the stems, cream and yellow like the flowers. Many bear petals round the head or down the back."],
  rose: [["#4a2440", "#2e1428c8", "#ffc4d6", "#3a1430"], "Pale as the salt and pink as the water, long in the leg, with plumes and fans."],
  basalt: [["#23282a", "#121617d0", "#d8a870", "#1c1e1e"], "Built like the columns: dark hide, blocks of stone down the back, short thick horns, and the colours of lichen."],
  springs: [["#0f4656", "#08303cc8", "#ffb070", "#1c2a30"], "White lime, turquoise water and the orange that grows at its edge: ringed like the pools."],
  eye: [["#2c4452", "#182a34c8", "#f4ece0", "#1c2c38"], "Thick, pale and made for cold water: webs and tail fins, or long white hair."],
  aurora: [["#0c2c30", "#061a1ed0", "#7cf8c0", "#08201e"], "Clear crystals stand on their backs, and their sails and hair bear the green and red of the sky."],
};
const LINES = { swamp: "Lights that keep together, bags of gas, stems that walk, and things on three legs.", red: "Rocks that get up and go, stones that swarm, hoops that roll, and arches that graze." };
export const KEPT = Object.fromEntries(Object.entries(PAGE).filter(([world]) => ALL[world]).map(([world, [look, line]]) => [world, { place: ALL[world].place, look, line: process.env.STRANGE ? LINES[world] : line, kinds: (process.env.STRANGE ? firstOn : keptOn)(world).map((one) => ({ ...one, many: MANY[one.plan] || 2 })) }]));
