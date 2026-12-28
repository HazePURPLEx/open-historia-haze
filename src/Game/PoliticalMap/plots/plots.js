/*! Open Historia — the plots he can point at on the Atlas, and how they are drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The page's side of plotWorker.js: which tiles the view needs, the plots it was last given, and the one under the pointer. Nothing is found,
// fetched or kept till he is close enough to see the streets, and nothing is written in the save.
import { inside, scaleOfZoom, WORLD_KM } from "../geometry.js";
import { nearTo } from "../round.js";
import { TILE_KM } from "./findPlots.js";

// As near as this, plots can be pressed: from here on the streets are far enough apart.
export const PLOTS_FROM = scaleOfZoom(14.5);
// Further than the edge of the screen, in tiles: a plot is found once all of it is in what is looked at. And how long till tiles that didn't come are asked for again.
const BEYOND = 0.5, AGAIN_MS = 20_000;

// The tiles round a view: { from: [x, y], wide, high }.
export const tilesFor = ({ x, y, k, width, height }) => {
  const at = (km) => (km + WORLD_KM / 2) / TILE_KM, left = Math.floor(at(x - width / 2 / k) - BEYOND), top = Math.max(0, Math.floor(at(y - height / 2 / k) - BEYOND));
  return { from: [left, top], wide: Math.floor(at(x + width / 2 / k) + BEYOND) - left + 1, high: Math.floor(at(y + height / 2 / k) + BEYOND) - top + 1 };
};
export const plotUnder = (plots, x, y) => plots.find(({ box, rings }) => { const near = nearTo(x, (box[0] + box[2]) / 2); return near >= box[0] && near <= box[2] && y >= box[1] && y <= box[3] && inside(rings, near, y); }) || null;

// `address()`: where the street map's tiles are, "" while it has none. `onFound()`: there are other plots than before.
export const createPlots = ({ address, onFound, make = () => new Worker(new URL("./plotWorker.js", import.meta.url), { type: "module", name: "openhistoria-plots" }) }) => {
  let worker = null, broken = false, ask = 0, asked = "", plots = [], again = 0;
  const forget = () => { asked = ""; };
  const start = () => {
    try { worker = make(); } catch (error) { broken = true; console.warn("[plots] the plots can't be found on this machine.", error); return; }
    worker.onmessage = ({ data }) => {
      if (data.ask !== ask) return;
      plots = data.plots;
      clearTimeout(again);
      if (data.missing) again = setTimeout(() => { forget(); onFound(); }, AGAIN_MS);
      onFound();
    };
    worker.onerror = (event) => { event.preventDefault?.(); broken = true; plots = []; worker?.terminate(); worker = null; console.warn("[plots] finding the plots failed.", event.message); };
  };
  return {
    // Told each view as it is drawn: asks for what it needs, once.
    look: (view) => {
      if (broken || view.k < PLOTS_FROM) return;
      const where = address(), tiles = where && tilesFor(view), key = where && `${where}|${tiles.from}|${tiles.wide}|${tiles.high}`;
      if (!where || key === asked) return;
      if (!worker) start();
      if (!worker) return;
      asked = key;
      clearTimeout(again);
      worker.postMessage({ ask: ask += 1, address: where, ...tiles });
    },
    at: (view, x, y) => (view.k < PLOTS_FROM ? null : plotUnder(plots, x, y)),
    destroy: () => { clearTimeout(again); worker?.terminate(); worker = null; broken = true; plots = []; },
  };
};

const INK = "#10161b", PICKED = "#fff";
// The one he points at, and the one he has open: a white line with a dark one round it, and a little light on the one that is open.
export const paintPlot = (g, view, { rings, box }, { open = false } = {}) => {
  const k = view.k * view.ratio, by = nearTo((box[0] + box[2]) / 2, view.x) - (box[0] + box[2]) / 2;
  g.save();
  g.setTransform(k, 0, 0, k, (view.width / 2) * view.ratio + (by - view.x) * k, (view.height / 2) * view.ratio - view.y * k);
  g.beginPath();
  for (const ring of rings) { for (let at = 0; at < ring.length; at += 2) if (at) g.lineTo(ring[at], ring[at + 1]); else g.moveTo(ring[at], ring[at + 1]); g.closePath(); }
  g.lineJoin = "round";
  if (open) { g.fillStyle = "rgba(255, 192, 74, .38)"; g.fill("evenodd"); }
  g.lineWidth = (open ? 6.5 : 5) / view.k; g.strokeStyle = INK; g.stroke();
  g.lineWidth = (open ? 3 : 2) / view.k; g.strokeStyle = PICKED; g.stroke();
  g.restore();
};
