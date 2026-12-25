/*! Open Historia — whose streets are whose, drawn on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Turf button's picture (runtime/turf): a city cut into its areas, each the ground nearest its middle, in the colour of whoever holds
// it. His are gold; one that is fought over has a broken line round it. Drawn over the city's own land and nowhere else.
import { placeOf } from "./geometry.js";
import { landPath } from "./paint.js";

export const HIS_COLOUR = "#d6a54b", NOBODY = "#59636d";
const FONT = "Figtree, system-ui, sans-serif", INK = "#10161b";

// One polygon cut by the line half way between two middles: what is nearer the first is kept.
const nearer = (polygon, [ax, ay], [bx, by]) => {
  const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay, side = ([x, y]) => (x - mx) * dx + (y - my) * dy, out = [];
  for (let n = 0; n < polygon.length; n += 1) {
    const from = polygon[n], to = polygon[(n + 1) % polygon.length], a = side(from), b = side(to);
    if (a <= 0) out.push(from);
    if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); out.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]); }
  }
  return out;
};
// How far a cell runs to the left and the right of its middle, just above it and just below: where its name goes.
const roomAt = (corners, x, y) => {
  let left = 9, right = 9;
  for (const line of [y - 0.8, y + 0.8]) corners.forEach(([ax, ay], n) => {
    const [bx, by] = corners[(n + 1) % corners.length];
    if ((ay <= line) === (by <= line)) return;
    const at = ax + ((bx - ax) * (line - ay)) / (by - ay);
    if (at < x) left = Math.min(left, x - at); else right = Math.min(right, at - x);
  });
  return { wide: left + right, mid: x + (right - left) / 2 };
};
// Each area's middle and its corners, in the map's kilometres; and how much room there is for its name.
const cut = new Map();
export const cellsOf = (city) => {
  if (cut.has(city.id)) return cut.get(city.id);
  const middles = city.areas.map((area) => placeOf(...area.at)), xs = middles.map(([x]) => x), ys = middles.map(([, y]) => y);
  const box = [[Math.min(...xs) - 60, Math.min(...ys) - 60], [Math.max(...xs) + 60, Math.min(...ys) - 60], [Math.max(...xs) + 60, Math.max(...ys) + 60], [Math.min(...xs) - 60, Math.max(...ys) + 60]];
  const cells = city.areas.map((area, n) => {
    const [x, y] = middles[n], corners = middles.reduce((polygon, other, at) => (at === n ? polygon : nearer(polygon, [x, y], other)), box);
    return { id: area.id, name: area.name, x, y, ...roomAt(corners, x, y), corners };
  });
  cut.set(city.id, cells);
  return cells;
};
// The area nearest a place, in the map's kilometres.
export const areaUnder = (city, x, y) => cellsOf(city).reduce((best, one) => (Math.hypot(one.x - x, one.y - y) < Math.hypot(best.x - x, best.y - y) ? one : best)).id;

const trace = (g, corners) => { g.beginPath(); corners.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
// A name on one line or two, whichever fits; [] where neither does.
const fitted = (g, name, wide) => {
  if (g.measureText(name).width <= wide) return [name];
  const words = name.split(" ");
  for (let n = 1; n < words.length; n += 1) { const lines = [words.slice(0, n).join(" "), words.slice(n).join(" ")]; if (lines.every((line) => g.measureText(line).width <= wide)) return lines; }
  return [];
};

// `turf`: { city, ground (runtime/turf/ground.js cityGround), fights: Set(area ids) }. `on`: the area he points at or has open.
export const paintTurf = (g, view, { city, ground, fights }, shape, on = "", him = null) => {
  const cells = cellsOf(city), k = view.k * view.ratio, px = 1 / view.k;
  g.save();
  g.setTransform(k, 0, 0, k, (view.width / 2) * view.ratio - view.x * k, (view.height / 2) * view.ratio - view.y * k);
  g.clip(landPath(shape), "evenodd");
  g.lineJoin = "round";
  cells.forEach((cell, n) => { trace(g, cell.corners); g.fillStyle = ground[n].his ? HIS_COLOUR : ground[n].gang?.colour || NOBODY; g.fill(); g.lineWidth = 1.2 * px; g.strokeStyle = INK; g.stroke(); });
  cells.forEach((cell, n) => {
    if (cell.id !== on && !ground[n].contested && !fights.has(cell.id)) return;
    trace(g, cell.corners);
    g.lineWidth = (cell.id === on ? 6 : 5) * px; g.strokeStyle = "#fff";
    if (cell.id !== on) g.setLineDash([7 * px, 6 * px]);
    g.save(); g.clip(); g.stroke(); g.restore();
    g.setLineDash([]);
  });
  g.restore();
  g.save();
  g.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
  g.textAlign = "center"; g.textBaseline = "middle";
  cells.forEach((cell, n) => {
    let lines = [];
    // (A small area's name is a little smaller; where that doesn't fit either it has none till he goes nearer.)
    for (const size of [13, 11]) if (!lines.length) { g.font = `700 ${size}px ${FONT}`; lines = fitted(g, cell.name, cell.wide * view.k - (size > 11 ? 6 : 2)); }
    const x = (cell.mid - view.x) * view.k + view.width / 2, y = (cell.y - view.y) * view.k + view.height / 2;
    g.fillStyle = ground[n].his ? INK : "#fff"; g.strokeStyle = "rgba(16,22,27,.75)"; g.lineWidth = 3;
    lines.forEach((line, at) => { const down = y + (at - (lines.length - 1) / 2) * 15; if (!ground[n].his) g.strokeText(line, x, down); g.fillText(line, x, down); });
  });
  if (him) { g.beginPath(); g.arc((him.x - view.x) * view.k + view.width / 2, (him.y - view.y) * view.k + view.height / 2, 6, 0, Math.PI * 2); g.fillStyle = HIS_COLOUR; g.fill(); g.lineWidth = 2.5; g.strokeStyle = "#fff"; g.stroke(); }
  g.restore();
};
