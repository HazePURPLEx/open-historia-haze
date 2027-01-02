/*! Open Historia — the marks that stand in a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each is a disc on a short foot, its foot on the spot: a bar, a bank or a shop in the colour of its kind (places/looks.js), what is his in a dark one with its own ring
// (Map/lifeIcons.js), several of his together as a gold number, his markers in their own colours, and he himself in gold. Drawn once and handed to MapLibre as pictures.
import { LIFE_ICONS } from "../../Map/lifeIcons.js";
import { MARKER_COLOURS } from "../../../runtime/ownMarkers.js";
import { LOOKS, PIN } from "../places/looks.js";

const INK = "#14181f", GOLD = "#ffc04a", RATIO = 2;
const made = (wide, high, draw) => {
  const canvas = document.createElement("canvas"), g = canvas.getContext("2d");
  canvas.width = wide * RATIO; canvas.height = high * RATIO;
  g.scale(RATIO, RATIO); g.lineCap = g.lineJoin = "round"; draw(g);
  return { data: g.getImageData(0, 0, canvas.width, canvas.height), pixelRatio: RATIO };
};
const badge = ({ r, fill, ring, paths = null, count = 0, line = "#fff" }) => made(r * 2 + 4, r * 2 + 11, (g) => {
  const middle = r + 2;
  g.beginPath(); g.moveTo(middle - 5, middle + r - 3); g.lineTo(middle, middle + r + 8); g.lineTo(middle + 5, middle + r - 3); g.closePath(); g.fillStyle = ring; g.fill();
  g.beginPath(); g.arc(middle, middle, r, 0, 6.3); g.fillStyle = fill; g.fill(); g.lineWidth = 2; g.strokeStyle = ring; g.stroke();
  if (count) { g.fillStyle = GOLD; g.font = "700 13px Figtree, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(count), middle, middle + 0.5); }
  if (!paths) return;
  const s = (r * 1.36) / 24;
  g.translate(middle - 12 * s, middle - 12 * s); g.scale(s, s); g.lineWidth = 2.2; g.strokeStyle = line;
  for (const path of paths) g.stroke(new Path2D(path));
});
/** The picture of that name, or null where there is none. "place-<kind>" (and "-open"), "life-<look>", "many-<how many>", "pin-<colour>", "him". */
export const iconNamed = (name) => {
  const [is, what, open] = name.split("-");
  if (is === "place" && LOOKS[what]) return open ? badge({ r: 17, fill: INK, ring: GOLD, paths: LOOKS[what].paths }) : badge({ r: 11.5, fill: LOOKS[what].colour, ring: INK, paths: LOOKS[what].paths, line: INK });
  if (is === "life" && LIFE_ICONS[what]) return badge({ r: 15, fill: INK, ring: LIFE_ICONS[what].colour, paths: LIFE_ICONS[what].paths });
  if (is === "many") return badge({ r: 15, fill: INK, ring: GOLD, count: what });
  if (is === "pin" && MARKER_COLOURS[what]) return made(32, 40, (g) => { g.translate(2, 1); g.scale(1.17, 1.3); g.beginPath(); const path = new Path2D(PIN); g.fillStyle = MARKER_COLOURS[what]; g.fill(path); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(path); g.beginPath(); g.arc(12, 10.8, 3.6, 0, 6.3); g.fillStyle = INK; g.fill(); });
  if (is === "him") return made(20, 20, (g) => { g.beginPath(); g.arc(10, 10, 7, 0, 6.3); g.fillStyle = GOLD; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); });
  return null;
};
