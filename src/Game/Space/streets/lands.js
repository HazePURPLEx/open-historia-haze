/*! Open Historia — what the towns of each part of the Earth are built of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map has the outline and the height of a house, seldom its colour. What it is built of there comes from where on the Earth it stands: brown brick and pale limestone in North America, white and ochre plaster
// under red tiles round the Mediterranean and in Latin America, sand-coloured stone in the Near East and North Africa, grey and white concrete in East Asia. Everywhere else it is houses.js's own brick and stone.
import { MANY } from "./pieces.js";

// `walls`: from the commonest to the rarest; `towers`: those over fifteen floors; `glass`: how many of those are all glass; `panes`: its colours; `roofs`: seen from above.
const LANDS = {
  america: { walls: ["#7d4f3c", "#8f5d47", "#a89880", "#6b4a3c", "#b3a48c", "#94826c", "#9c9a94", "#c2b8a4"], towers: ["#b8aa92", "#a3937b", "#8a6a54", "#9b9d9c", "#c4bdae", "#75594a", "#87857f"], glass: 0.42, panes: ["#50606c", "#3a4650", "#66767c", "#6a5a48", "#45565c", "#7d8e98"], roofs: ["#5e5d5b", "#8d8b86", "#4a4948", "#a5a19a", "#75706a", "#6a5a50"] },
  south: { walls: ["#cdbfa4", "#d8cdb8", "#c4a27c", "#d6c3a0", "#bd9a80", "#dcd6c8", "#b98a6a", "#c9b48c"], towers: ["#cfc5b2", "#bdb09a", "#d8d2c6", "#a9a294", "#c0a88a"], glass: 0.25, panes: ["#5d6f7c", "#4d5e6a", "#7c878b"], roofs: ["#a0604a", "#b06f54", "#935642", "#a8745c", "#9a958c", "#b7afa2"] },
  sand: { walls: ["#c9b48e", "#d3c2a0", "#bfa67e", "#dccfb4", "#b79c78", "#cbbfa8"], towers: ["#cfc0a2", "#bfae90", "#d6ccb8", "#a89c88"], glass: 0.5, panes: ["#5b7482", "#466270", "#7a8b90", "#8a7a5c"], roofs: ["#b8a88c", "#a89a82", "#c7baa0", "#978a76"] },
  east: { walls: ["#b5b3ac", "#c9c6bd", "#a29f98", "#bfb4a2", "#8f8d88", "#d2cfc6", "#a8917c"], towers: ["#c2c0b8", "#aeb0ae", "#d0cdc3", "#96989a", "#b7a893"], glass: 0.4, panes: ["#5a6d78", "#4a5a64", "#70828a", "#39454c"], roofs: ["#8c8d8b", "#6f7476", "#a4a29c", "#5c6a72", "#7c7168"] },
};
// By degrees: [west, east, south, north, which].
const WHERE = [[-170, -100, 32.7, 72, "america"], [-100, -52, 29.5, 72, "america"], [-118, -30, -56, 32.7, "south"], [-10, 19.5, 35.5, 44.2, "south"], [19.5, 30, 35, 41.8, "south"], [-18, 36, 12, 35.5, "sand"], [34, 63, 12, 38, "sand"], [63, 97, 5, 36, "sand"], [97, 146, 18, 54, "east"], [92, 142, -11, 18, "east"]];
/** What a town in the piece of the map at column `i`, row `j` is built of, or null: houses.js's own. */
export const landAt = (i, j) => { const lng = ((((i + 0.5) % MANY) + MANY) % MANY) * (360 / MANY) - 180, lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (j + 0.5)) / MANY))) * 180) / Math.PI, row = WHERE.find(([w, e, s, n]) => lng >= w && lng < e && lat >= s && lat < n); return row ? LANDS[row[4]] : null; };
