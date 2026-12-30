/*! Open Historia — the great seas of sand on the Earth, and the dunes in them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where the land is measured, a big dune is in its heights already. What the wind makes between two of its points, a hundred metres from crest to crest, is made here, only in the deserts that
// are really sand (most of any desert is stone). Each lies as an oval on the map: the degrees east and north of its middle, and how far it goes each way.
import { ripple, smooth } from "./height.js";

const RAD = Math.PI / 180, SEAS = [
  [15.2, -24.6, 0.6, 1.7], [50.5, 20, 5, 2.6], [7.2, 31, 2.6, 1.8], [0.8, 30.6, 2, 0.9], [-3.97, 31.15, 0.07, 0.15], [-5, 26.5, 3.5, 1.5], [26, 27.3, 1.6, 2.2], [12.5, 27.5, 2.2, 0.7], [13, 25.3, 1.5, 1], [13, 18, 3, 1.6], [-7, 20, 4, 2], // the south-west, Arabia, the Sahara
  [58.7, 22, 0.5, 0.8], [41, 28.4, 1.6, 0.7], [60, 39.5, 4, 1.6], [64, 42.5, 2.5, 1.3], [83, 39, 5, 1.7], [102, 40, 1.3, 0.9], [104.3, 38.2, 0.9, 0.7], [88, 45, 2, 0.8], [71, 27, 1.6, 1.6], [65, 30.3, 1.5, 0.7], [59.3, 30.2, 0.5, 0.9], // Oman to China
  [137, -25, 1.6, 1.8], [124.5, -20.5, 3, 2], [-115.05, 32.95, 0.15, 0.2], [-114.1, 31.95, 0.4, 0.35], [-105.55, 37.76, 0.07, 0.07], [-43, -2.55, 0.35, 0.2], // Australia and America
];
const none = { much: 0, lat: 0 }, it = { much: 0, lat: 0 };
/** How far a place lies in one of them, 0 to 1, and how far north that one's middle is: the same object each time. */
export const sandAt = (lng, lat) => { for (const [x, y, w, h] of SEAS) { const a = (lng - x) / w, b = (lat - y) / h; if (a < 1 && a > -1 && b < 1 && b > -1) { const off = a * a + b * b; if (off < 1) { it.much = smooth(1, 0.75, off); it.lat = y; return it; } } } return none; };
const WIDE = 120, CREST = 0.7, STEEP = 0.6;
/** How high the wind heaped it there, in metres: up slowly on the one side to a sharp crest, and down as steeply as sand can lie on the other. `lng` in radians, `lat` that of the middle, in degrees. */
export const dunesAt = (lng, lat, radius, X, Y, Z, fine) => {
  if (fine > WIDE / 5) return 0; const bend = ripple(X / 340, Y / 340, Z / 340) * 1.9 + ripple(X / 120, Y / 120, Z / 120) * 0.5, along = (lng * radius * Math.cos(lat * RAD)) / WIDE + bend, t = along - Math.floor(along), much = smooth(-0.32, 0.25, ripple(X / 420 + 5, Y / 420, Z / 420));
  const up = t < CREST ? (t / CREST) ** 1.35 : 1 - (t - CREST) / (1 - CREST); return up * much * WIDE * (1 - CREST) * STEEP * 0.75;
};
