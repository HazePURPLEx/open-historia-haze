/*! Open Historia — the Earth's own pictures for the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// public/earth (its CREDITS.txt says what they are made from), read as world/worldMaps.js reads another world's. The clouds are the ones it is given.
import { pointsOf } from "../world/worldMaps.js";

const BASE = import.meta.env?.BASE_URL || "/";
let kept = null;
export const earthMaps = async (clouds) => { kept ??= Promise.all(["heights", "rivers", "base"].map((name) => pointsOf(`${BASE}earth/${name}.webp`))).catch((error) => { kept = null; throw error; }); const [heights, rivers, base] = await kept; return { heights, rivers, clouds, base: { ...base, merc: false } }; };
