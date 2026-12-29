/*! Open Historia — the land of every ordinary world, and what stands on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Most worlds round other stars have no theme of their own (runtime/space/age/worldThemes.js). What such a world looks like comes from the kind it is (world/worldTypes.js) and from its own name: its kind says which shapes of land and
// which things can be there, its name which of them are, how large and how close together. So it is the same each time he comes back, nothing of it is kept, and two of one kind still differ. All of it takes the colours the world is painted with. Pure.
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { homeWorlds } from "../../../runtime/space/age/homes.js";
import { seedOf } from "../../../runtime/space/age/madeGround.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { placeAt } from "../../../runtime/space/places.js";
import { typeOf } from "../world/worldTypes.js";
import { LAYERS } from "./canyons.js";

const span = (dice, [from, to]) => from + (to - from) * dice();
// The shapes of land: how far apart and how high or deep, in metres, from and to.
const LAND = Object.freeze({
  canyons: { canyons: { apart: [3000, 6400], deep: [130, 300] } }, ravines: { canyons: { apart: [1500, 2600], deep: [60, 120] } }, dunes: { dunes: { apart: [380, 760], high: [40, 100] } }, low: { dunes: { apart: [240, 420], high: [10, 24] } }, pan: { dunes: { apart: [900, 1400], high: [3, 7] } },
  tables: { tables: { apart: [900, 2200], high: [120, 330] } }, pillars: { tables: { apart: [300, 560], high: [60, 150] } }, stacks: { tables: { apart: [420, 900], high: [70, 190] } }, hills: {},
});
// By the name of its kind: `land`: what it may have (one of each list); `things`: what may stand there, by the keys of walk/scatter.js: `two` of them; `most`: how thickly.
const KIND = Object.freeze({
  "red desert": { land: [["dunes", "tables"], ["dunes", "pillars"], ["tables"], ["canyons"]], things: ["mesa", "sandstone"] },
  "yellow sands": { land: [["dunes"], ["dunes", "tables"], ["dunes", "pillars"]], things: ["sandstone", "mesa"] },
  "layered canyons": { land: [["canyons"], ["canyons", "pillars"], ["ravines", "tables"]], things: ["mesa", "sandstone"] },
  "copper hills": { land: [["pillars"], ["tables"], ["ravines"]], things: ["sandstone", "darkrock"] },
  "salt flats": { land: [["pan"], ["pan", "tables"], ["pan", "pillars"]], things: ["salt", "sandstone"] },
  "black basalt": { land: [["pillars"], ["ravines", "pillars"], ["tables"]], things: ["darkrock", "spires"] },
  "iron plains": { land: [["low", "pillars"], ["tables"], ["hills"]], things: ["darkrock", "mesa"] },
  "half dark, half bright": { land: [["ravines"], ["tables"], ["canyons"]], things: ["darkrock", "sandstone"] },
  "grey-blue slate": { land: [["ravines"], ["tables"], ["ravines", "pillars"]], things: ["darkrock", "mesa"] },
  "cratered plains": { land: [["hills"], ["hills", "pillars"]], things: ["darkrock", "sandstone"] },
  "blue glaciers": { land: [["ravines"], ["canyons"], ["ravines", "tables"]], things: ["icefall", "crystals"] },
  snowball: { land: [["tables"], ["low"], ["pillars"]], things: ["icefall", "crystals"] },
  "cracked shell": { land: [["ravines"], ["canyons"]], things: ["icefall", "crystals"] },
  "frozen plains": { land: [["low", "tables"], ["tables"], ["pillars"]], things: ["icefall", "sandstone"] },
  "dirty ice": { land: [["pillars"], ["ravines"]], things: ["darkrock", "icefall"] },
  "rivers of fire": { land: [["pillars"], ["ravines", "pillars"], ["tables"]], things: ["spires", "darkrock"] },
  "a black crust": { land: [["tables"], ["pillars"]], things: ["spires", "darkrock"] },
  sulphur: { land: [["pan", "pillars"], ["tables"]], things: ["salt", "spires"] },
  "half melted": { land: [["ravines"], ["pillars"]], things: ["spires", "darkrock"] },
});
// (One whose kind isn't in the list, like the exotic ones: by what it is at all.)
const ELSE = Object.freeze({ rock: KIND["cratered plains"], lava: KIND["a black crust"], ice: KIND["blue glaciers"], sea: { land: [["stacks"], ["tables"], ["ravines"]], things: ["darkrock", "sandstone"] }, green: { land: [["tables"], ["stacks"], ["ravines"]], things: ["sandstone", "darkrock"] } });

const light = (hex) => [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2), mix = (a, b, t) => a.map((v, n) => v + (b[n] - v) * t), times = (a, k) => a.map((v) => v * k);
/** The layers of its rock (canyons.js LAYERS), in the colours it is painted with: low ground, middle, high, and patches. */
const layersOf = (paint, dice) => { const [low, mid, high, patch] = paint.map(light), pale = Math.floor(dice() * 9), dark = (pale + 2 + Math.floor(dice() * 5)) % 9; return LAYERS.map(([thick, soft], n) => { const t = dice(), hard = n === pale ? mix(mid, high, 0.75) : n === dark ? mix(low, patch, 0.6) : mix(mix(low, mid, 0.55 + 0.45 * t), high, 0.22 * dice()); return [thick, soft, times(mix(hard, low, 0.35), 0.72), times(hard, 0.95)]; }); };
// The one colour of its stones, round 1.
const toneOf = ([low, mid]) => { const c = mix(light(low), light(mid), 0.4), all = c[0] * 0.35 + c[1] * 0.5 + c[2] * 0.15; return c.map((v) => v / Math.max(1e-3, all)); };
let homes = null; const kept = new Map();
/** What an ordinary world is like, or null for one with a look of its own, somebody's home, a giant's moon and those round our Sun: { key, layers, tables, canyons, dunes: how its land is shaped (open/height.js), ice: the colours of its ice (glacier.js), or null, stony: what its loose stones are of (walk/outdoors.js), things: [{ name, much, big }] (walk/scatter.js) }. */
export const ordinaryOf = (place) => {
  if (kept.has(place)) return kept.get(place); const one = placeAt(place); homes ||= new Set(homeWorlds()); let its = null;
  if (one?.star && one.kind && one.kind !== "giant" && !one.moonship && place.startsWith("p:") && !themeOf(place) && !homes.has(place)) {
    const type = typeOf(one), kind = KIND[type.name] || ELSE[one.kind], dice = sameDice(seedOf(`${place}/land`)), shapes = kind.land[Math.floor(dice() * kind.land.length)], land = {}; if (!kind || !type.paint) return null;
    for (const shape of shapes) for (const [name, numbers] of Object.entries(LAND[shape])) land[name] = Object.fromEntries(Object.entries(numbers).map(([key, range]) => [key, Math.round(span(dice, range))]));
    const things = kind.things.map((name, n) => ({ name, much: (n ? 0.45 : 1) * span(dice, [0.55, 1.15]), big: span(dice, [0.8, 1.35]) })); if (dice() < 0.35) things.reverse();
    its = Object.freeze({ key: place, layers: layersOf(type.paint, dice), ...land, ice: one.kind === "ice" ? type.paint.map(light) : null, stony: one.kind === "ice" ? { bog: { ice: true } } : one.kind === "green" ? null : { rock: toneOf(type.paint) }, things });
  }
  if (kept.size > 400) kept.clear(); kept.set(place, its); return its;
};
/** What a world looks like (world/worldLook.js), with the land of an ordinary one put in, for the ground he flies over and walks on: `own` says that it goes on wherever he comes down. */
export const withLand = (look, place) => { const its = ordinaryOf(place); return its ? { ...look, tables: its.tables || null, canyons: its.canyons || null, dunes: its.dunes || null, own: true } : look; };
