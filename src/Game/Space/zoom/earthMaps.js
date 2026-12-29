/*! Open Historia — the Earth's own pictures for the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// public/earth (its CREDITS.txt says what they are made from), read as world/worldMaps.js reads another world's. The clouds are the ones it is given.
// `lights`: how brightly each part is lit at night, one number a point.
import { pointsOf } from "../world/worldMaps.js";

const BASE = import.meta.env?.BASE_URL || "/";
let kept = null;
export const earthMaps = async (clouds) => { kept ??= Promise.all(["heights", "rivers", "base", "lights"].map((name) => pointsOf(`${BASE}earth/${name}.webp`))).then(([heights, rivers, base, { w, h, data }]) => [heights, rivers, base, { w, h, data: Uint8Array.from({ length: w * h }, (_, n) => data[n * 4]) }]).catch((error) => { kept = null; throw error; }); const [heights, rivers, base, lights] = await kept; return { heights, rivers, clouds, lights, base: { ...base, merc: false } }; };
