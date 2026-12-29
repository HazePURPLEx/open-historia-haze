/*! Open Historia — what is different in the streets from country to country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On which side they drive, and what stands along the kerb. By rough boxes on the map: [west, south, east, north]. Everywhere else they drive on the right and there are lamps only.
import { MANY } from "./pieces.js";

const BRITAIN = [[-5.9, 49.8, 0.5, 61], [-8.7, 55.5, -5.9, 60], [0.5, 50.65, 1.5, 61], [1.4, 51.05, 1.85, 61]], LONDON = [[-0.52, 51.28, 0.34, 51.7]];
const LEFT = [...BRITAIN, [-10.7, 51.3, -5.4, 55.5], [129.4, 30.9, 146, 45.6], [112, -44, 180, -10], [68, 5.8, 89, 32], [95, -11, 141, 7], [97.5, 7, 105.6, 20.4], [113.8, 22.1, 114.5, 22.56], [11.7, -35, 41, -8.2], [29.5, -8.2, 42, 4.5], [32.2, 34.5, 34.6, 35.75], [-78.4, 17.7, -76.2, 18.6]];
const inside = (list, lng, lat) => list.some(([w, s, e, n]) => lng > w && lng < e && lat > s && lat < n);
/** For a piece of the map: { left: they drive on the left, british: red boxes and striped crossings, london: black cabs and red buses }. */
export const customsAt = (i, j) => { const lng = ((i + 0.5) / MANY - 0.5) * 360, lat = (Math.asin(Math.tanh((0.5 - (j + 0.5) / MANY) * 2 * Math.PI)) * 180) / Math.PI; return { left: inside(LEFT, lng, lat), british: inside(BRITAIN, lng, lat), london: inside(LONDON, lng, lat) }; };
