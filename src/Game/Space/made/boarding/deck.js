/*! Open Historia — made worlds, boarding: the deck of a large ship as a made world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where everything lies is plan.js, what it looks like kitDeck.js. Here: how a ship is painted and lit (`LOOKS`), the lamps, the ways one can walk, and the sky outside the bridge.
import { paintDeckArt } from "./deckArt.js";
import { surfaced } from "./deckSkin.js";
import { bridgeLight } from "./kitBridge.js";
import { deckShapes, LAMPS } from "./kitDeck.js";
import { ROOMS, THINGS } from "./plan.js";

/** How ships look inside. Every colour of one belongs to it: paint, lamps, screens, cargo. */
export const LOOKS = Object.freeze({
  /** An old warship nobody has painted for years: dark steel, rust, a faded red line, warm lamps. */
  worn: Object.freeze({ wall: "#4a4640", plate: "#6a655c", worn: "#7a4a30", frame: "#3a3733", dark: "#201f1e", floor: "#37342f", pipe: "#7d6a50", stripe: "#86402f", warn: "#b98a3a", pale: "#c9bfa8", lamp: "#ffd2a0", sign: "#ffae52", alert: "#ff4a2a", screen: "#ffb765", heart: "#ffb070", seat: "#5a2c20", cloth: ["#6b6252", "#70382a", "#4d5046"], cargo: ["#8a4630", "#7b766a", "#9a7a3e"], power: 1,
    bridge: Object.freeze({ paint: "#66716f", paint2: "#434c4d", frame: "#2c3336", dark: "#14181a", bare: "#a7abab", accent: "#7c4424", alarm: "#b3321c", pale: "#c9cdc6", pipe: "#59605c", floor: "#3c4346", seat: "#3a211a", lamp: "#e6eef0", warm: "#ffae5e", low: "#ffc487", screen: "#7fe0e6", alert: "#ff5a36", warn: "#ffb04a", sky: "#8fa9c4", up: "#39444a", air: "#3a4246" }) }),
  /** A ship that is looked after: light grey and white, a blue line, white lamps. */
  kept: Object.freeze({ wall: "#8d949a", plate: "#b9bfc3", worn: "#a3abb1", frame: "#5d656c", dark: "#272c31", floor: "#555c62", pipe: "#8e979e", stripe: "#2f6ea6", warn: "#d08a2e", pale: "#e8ebec", lamp: "#eaf3ff", sign: "#7fc4ff", alert: "#ff7a3a", screen: "#7cc8ff", heart: "#8fd0ff", seat: "#2c3c4c", cloth: ["#aeb6bb", "#345a7c", "#68747d"], cargo: ["#aab1b6", "#c9742e", "#4f6475"], power: 1,
    bridge: Object.freeze({ paint: "#b4babb", paint2: "#7d878b", frame: "#525c62", dark: "#1a2024", bare: "#c3c8ca", accent: "#2f5f86", alarm: "#b3321c", pale: "#eef0ef", pipe: "#98a2a6", floor: "#566067", seat: "#26323d", lamp: "#f1f6fa", warm: "#bfe0ff", low: "#a8d4ff", screen: "#8fd8ff", alert: "#ff7a46", warn: "#ffc262", sky: "#8fa9c4", up: "#566067", air: "#566066" }) }),
});
const TURN = Math.PI / 2;
/** The deck in one of the looks: { say, shapes } for made/scene.js createMade. `sky`: what hangs outside, as heavens.js has it. */
export const deckOf = (look = "worn", { sky = {} } = {}) => {
  const dyes = LOOKS[look], marks = [...Object.keys(ROOMS).map((id) => ({ shape: `deck${id}`, at: [0, 0], y: 0, turn: 0, wide: 1, tall: 1 })), ...["deckdoors", "decksides"].map((shape) => ({ shape, at: [0, 0], y: 0, turn: 0, wide: 1, tall: 1 })), ...THINGS.map(({ kind, x, z, turn }, n) => ({ shape: `deck${kind}${kind === "crate" || kind === "stack" || kind === "desk" ? n % 3 : ""}`, at: [x, z], y: 0, turn: turn * TURN, wide: 1, tall: 1 }))], lights = [];
  for (const [id, rows] of Object.entries(LAMPS)) for (const [x, z] of rows) { const { high } = ROOMS[id]; lights.push([x, Math.min(high - 0.6, 4.6), z, dyes.lamp, high > 6 ? 5.2 : high > 4 ? 4.2 : 2.9, 0]); } lights.push([7.7, 2.6, -1.4, dyes.heart, 1.6, 0], [7.7, 2.6, -5.8, dyes.heart, 1.6, 0], [5.4, 2.6, -3.6, dyes.heart, 1.2, 0], [10, 2.6, -3.6, dyes.heart, 1.2, 0], [0, 1.6, -19.6, dyes.screen, 0.7, 0]); for (const s of [-1, 1]) lights.push([s * 5.4, 1.6, -27.6, dyes.screen, 0.6, 0], [s * 6.6, 1.6, -21.7, dyes.screen, 0.6, 0]);
  const paved = ([x0, z0, x1, z1]) => (x1 - x0 > z1 - z0 ? { wide: z1 - z0, paved: true, along: [[x0, 0, (z0 + z1) / 2], [(x0 + x1) / 2, 0, (z0 + z1) / 2], [x1, 0, (z0 + z1) / 2]] } : { wide: x1 - x0, paved: true, along: [[(x0 + x1) / 2, 0, z0], [(x0 + x1) / 2, 0, (z0 + z1) / 2], [(x0 + x1) / 2, 0, z1]] });
  return {
    shapes: deckShapes(dyes), say: {
      name: "Aboard", seed: 417, base: -900, sky: { airless: true, heavens: { bodies: [{ skin: "saturn", from: [13, -24], wide: 13, lean: 24, way: 66, spin: 0.4, rings: ["#d9c7a0", 1.3, 2.25, 0.95] }], band: { lean: 58, way: 120, middle: 18, much: 1.4, heart: 1 }, gas: { from: [40, 60], wide: 0.3, much: 0.1, colours: ["#b0a090", "#5f7f9a"] } }, top: "#000000", rim: "#000000", warm: "#000000", far: 1e6, deep: 1e6, light: { colour: "#fff1dc", strong: 4.2, from: [16, 22] }, suns: [{ from: [16, 22], colour: "#fff3dc", wide: 0.006 }], shade: ["#8d8a86", "#6a6258", 2.6], film: { bright: 1, shine: 0.14 }, lamps: 0, ...sky },
      land: [{ shape: "rolling", high: 1, wide: 900, turns: 1 }], ground: [{ colours: ["#000000", "#000000"], wide: 90 }], grows: [], lights: { all: lights, over: [-24, -40, 24, 44], byDay: true }, sheets: [{ at: 0, over: [-10, -32, 10, -14] }], start: { x: 0, z: 34.6, turn: 0 },
      city: { foot: 0, reach: 60, far: 900, every: 400, least: 1e9, districts: [{ name: "The deck", at: [0, 0], wide: 60, high: 1, shapes: [["deckcrate0", 1]] }], marks, floors: [], ways: [...Object.values(ROOMS).map(({ x0, z0, x1, z1 }) => paved([x0, z0, x1, z1]))], lanes: [], places: [], gaps: [], near: { x: 0, z: 0, r: 50 } },
    },
  };
};
/** Before a deck is first drawn: its own surfaces go into the engine's look for things. Call it right after createMade. Gives `shows(rooms)`, which draws only those (a Set of names), and `dispose()`. */
export const dressed = (made, look = "worn") => {
  const { bridge } = LOOKS[look], sheet = paintDeckArt({ ...bridge, mark: "#ffffff" }), lit = bridgeLight(bridge), looks = new Set(), heaps = ({ child }) => { if (child.name === "heap") looks.add(surfaced(child.material, lit)); }; made.all.art.value = sheet; made.scene.children.forEach((child) => heaps({ child })); made.scene.addEventListener("childadded", heaps); return { shows(rooms) { for (const one of looks) one.shows(rooms); }, dispose() { made.scene.removeEventListener("childadded", heaps); sheet.dispose(); } };
};
