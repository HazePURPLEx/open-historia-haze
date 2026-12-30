/*! Open Historia — the Earth's own pictures for the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// public/earth (its CREDITS.txt says what they are made from), read as world/worldMaps.js reads another world's. The clouds are the ones it is given.
import { EARTH_LOOK } from "../../Globe/earth.js";
import { STREETS_URL } from "../../Map/atlas/host/source.js";
import { richer } from "../open/real.js";
import { between } from "../ground/laidOut.js";
import { pointsOf } from "../world/worldMaps.js";

const BASE = import.meta.env?.BASE_URL || "/";
let kept = null;
// `lights`: how brightly each part is lit at night, one number a point.
export const earthMaps = async (clouds) => { kept ??= Promise.all(["heights", "rivers", "base", "lights"].map((name) => pointsOf(`${BASE}earth/${name}.webp`))).then(([heights, rivers, base, { w, h, data }]) => { const lit = new Uint8Array(w * h); for (let n = 0; n < w * h; n += 1) lit[n] = data[n * 4]; return [heights, rivers, base, { w, h, data: lit }]; }).catch((error) => { kept = null; throw error; }); const [heights, rivers, base, lights] = await kept; return { heights, rivers, clouds, lights, base: { ...base, merc: false } }; };

// --- The Earth to land on (open/relief.js): measured, not made up. Its heights are Mapzen's Terrain Tiles, which anybody may fetch; its colours are the Globe's pictures (Globe/earth.js), and so is the map of where its water is.
const HEIGHTS = "https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png", FULL = Object.freeze({ air: 1, warmth: 0.75, water: 0.45, life: 1, frost: 0 });
let ground = null;
// (Those pictures as the Earth looks from a ship: without their haze.)
const clear = function* ({ w, h, data }) { const out = new Uint8ClampedArray(data), c = [0, 0, 0]; for (let n = 0; n < out.length; n += 4) { if (n % 40000 === 0) yield; for (let k = 0; k < 3; k += 1) c[k] = (data[n + k] / 255) ** 2; richer(c); for (let k = 0; k < 3; k += 1) out[n + k] = 255 * (c[k] * 1.3) ** (1 / 2.2); } return { w, h, data: out, merc: false }; };
/** As fly/places.js has the `world` of any other place. `maps`: earthMaps'. (`seen`: its colours from space; `real.sea`: where the sea stands on the game's own map of its heights, which is used where the measured ones can't be had.) */
export const earthGround = async (maps) => {
  ground ??= Promise.all(["small", "water"].map((name) => pointsOf(`${BASE}earth/globe/${name}.webp`))).then(async ([base, water]) => [base, water, await between(clear(base))]).catch((error) => { ground = null; throw error; }); const [base, water, seen] = await ground, from = new URL(BASE, window.location.href).href;
  return { seen, maps: { ...maps, base: { ...base, merc: false }, water }, look: { bars: FULL, mud: 0, bog: null, grows: null, tinge: null, sea: 0, veil: 0, veilColour: [0, 0, 0], roof: 0 }, airless: false, thin: [0.42, 0.58, 0.95], seaTint: [0.42, 0.5, 0.56], odd: 0, real: { heights: HEIGHTS, colours: `${from}earth/globe/ground/{x}-{y}.webp`, pieces: EARTH_LOOK.pieces, sea: -1900, streets: STREETS_URL } };
};
