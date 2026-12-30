/*! Open Historia — the towns' names on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Towns have names as he goes nearer, on both looks, in English, from one list" (docs/integration/one-map/plan.md, point 7; BUGS.md B-466).
// The list is public/maps/towns.json (scripts/maps/build-towns.mjs): the more important first, each with how near he has to be before it is
// worth a name. It is a megabyte, so it is fetched the first time he is near enough to need it. What to write is worked out here without a
// canvas (townsAt); paintTowns writes it. None is written over another, nor over what stands there already.
import { foldRegionKey } from "../AI/regionMatch.js";
import { latOf, lngOf } from "./geometry.js";
import { putOn } from "./onBall.js";

const TOWNS_URL = `${import.meta.env?.BASE_URL || "/"}maps/towns.json`;
const FONT = "Figtree, system-ui, sans-serif";
// Pixels to a kilometre at which the first of them show.
export const TOWNS_FROM = 1.4;
// Size and weight of a name, by how far down the list it is.
const LOOKS = [[900, 13.5, 700], [6000, 12, 600], [Infinity, 11, 600]];
// A name's own space on the screen, and how far past the screen's edge the ones that come first are looked at, so that a name doesn't come and go as he drags.
const GAP = [9, 4], BEYOND = 170, DOT = 2.6, BESIDE = 130;

// The file as it is used: { names, x, y (kilometres on the flat map), from }.
export const readTowns = (file) => {
  const names = file.names.split("\n"), x = new Float32Array(names.length), y = new Float32Array(names.length), from = new Float32Array(names.length);
  names.forEach((_, at) => { x[at] = file.at[at * 2] / 10; y[at] = file.at[at * 2 + 1] / 10; from[at] = file.from[at] / 10; });
  return { names, x, y, from };
};
let towns = null, asked = null;
// The list once it is here, or null; `onHere()` when it comes. A fetch that failed is tried again the next time it is asked for.
export const townList = (onHere = () => {}) => {
  if (!towns && !asked) asked = fetch(TOWNS_URL).then((answer) => { if (!answer.ok) throw new Error(`HTTP ${answer.status}`); return answer.json(); }).then((file) => { towns = readTowns(file); onHere(); }).catch((error) => console.warn("[map] the towns' names could not be read", error)).finally(() => { asked = null; });
  return towns;
};

// The list if it is here already, asking for nothing; and the same waited for, or null when it could not be read.
export const townsHere = () => towns;
export const townListRead = async () => { if (!townList()) await asked; return towns; };

// Where the towns of a name stand, the more important first: [[lng, lat], …]. As the map writes them, folded as the map's other names are.
const named = new WeakMap();
export const townsNamed = (list, name) => {
  const key = list ? foldRegionKey(name) : "";
  if (!key) return [];
  if (!named.has(list)) {
    const byName = new Map();
    list.names.forEach((one, at) => { const own = foldRegionKey(one), had = byName.get(own); if (had) had.push(at); else byName.set(own, [at]); });
    named.set(list, byName);
  }
  return (named.get(list).get(key) ?? []).map((at) => [lngOf(list.x[at]), latOf(list.y[at])]);
};

// `view`: { x, y, k, width, height } as paint.js has it. `taken`: boxes on the screen to keep clear of, [left, top, right, bottom] each. `said`: the names
// of regions that are written already, Map(name → [x, y] on the screen): a town of that name is left out while the two would stand side by side. `on(x, y)`: whether towns are wanted there, kilometres (only the country he has open).
// Gives [{ name, x, y, side, size, weight, box }], on the screen: the dot, and on which side of it the name goes.
export const townsAt = (view, list, { taken = [], said = null, on = null } = {}) => {
  if (!list || view.k < TOWNS_FROM) return [];
  const { names, x, y, from } = list, out = [], full = [...taken], k = view.k, halfW = view.width / 2, halfH = view.height / 2, wide = (halfW + BEYOND) / k, high = (halfH + BEYOND) / k;
  const clear = (l, t, r, b) => full.every((one) => one[2] <= l || one[0] >= r || one[3] <= t || one[1] >= b);
  for (let at = 0; at < names.length; at += 1) {
    // (On the Globe the first look is a wider one: a place there is a little nearer the middle than flat.)
    if (from[at] > k || Math.abs(x[at] - view.x) > wide * (view.ball ? 2 : 1) || Math.abs(y[at] - view.y) > high * (view.ball ? 2 : 1)) continue;
    const name = names[at];
    const [px, py] = putOn(view, x[at], y[at]), twin = said?.get(name);
    if ((twin && Math.hypot(twin[0] - px, twin[1] - py) < BESIDE) || (on && !on(x[at], y[at]))) continue;
    const [, size, weight] = LOOKS.find(([most]) => at < most), long = name.length * size * 0.56 + 2, tall = size * 0.62;
    // Beside its dot, on the right if there is room, or on the left, under it or over it.
    for (const side of ["right", "left", "under", "over"]) {
      const flat = side === "right" || side === "left", l = side === "right" ? px - 4 : side === "left" ? px - 7 - long : px - long / 2, t = flat ? py - tall : side === "under" ? py - 4 : py - 5 - tall * 2, r = side === "right" ? px + 7 + long : side === "left" ? px + 4 : px + long / 2, b = flat ? py + tall : side === "under" ? py + 5 + tall * 2 : py + 4;
      if (!clear(l - GAP[0], t - GAP[1], r + GAP[0], b + GAP[1])) continue;
      full.push([l, t, r, b]);
      if (r > 0 && l < view.width && b > 0 && t < view.height) out.push({ name, x: px, y: py, side, size, weight, box: [l, t, r, b] });
      break;
    }
  }
  return out;
};

// White with a dark edge, so that it reads on flat colours and on the Atlas's ground alike. `g` in the screen's own pixels or not: it is set here.
export const paintTowns = (g, view, written, { shade = 1 } = {}) => {
  if (!written.length) return;
  g.save();
  g.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
  g.globalAlpha = shade; g.lineJoin = "round"; g.textBaseline = "middle"; g.lineWidth = 3; g.strokeStyle = "rgba(16,22,27,.82)"; g.fillStyle = "#fff";
  for (const { name, x, y, side, size, weight } of written) {
    g.beginPath(); g.arc(x, y, DOT, 0, 6.3); g.stroke(); g.fill();
    g.font = `${weight} ${size}px ${FONT}`; g.textAlign = side === "right" ? "left" : side === "left" ? "right" : "center";
    const tx = side === "right" ? x + 7 : side === "left" ? x - 7 : x, ty = side === "under" ? y + 5 + size * 0.62 : side === "over" ? y - 5 - size * 0.62 : y + 0.5;
    g.strokeText(name, tx, ty); g.fillText(name, tx, ty);
  }
  g.restore();
};
