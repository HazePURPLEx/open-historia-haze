/*! Open Historia — the plots he can point at on the Atlas, and how they are drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The page's side of plotWorker.js: which tiles the view needs, the plots it was last given, and the one under the pointer. Nothing is found,
// fetched or kept till he is close enough to see the streets, and nothing is written in the save.
import { inside, scaleOfZoom, WORLD_KM } from "../geometry.js";
import { nearTo } from "../round.js";
import { leftOf } from "./cut.js";
import { TILE_KM } from "./findPlots.js";

// As near as this, plots can be pressed: from here on the streets are far enough apart.
export const PLOTS_FROM = scaleOfZoom(14.5);
// Further than the edge of the screen, in tiles: a plot is found once all of it is in what is looked at. And how long till tiles that didn't come are asked for again.
const NONE = Object.freeze([]), BEYOND = 0.5, AGAIN_MS = 20_000, ADDRESS_MS = 700;

// The tiles round a view: { from: [x, y], wide, high }.
export const tilesFor = ({ x, y, k, width, height }) => {
  const at = (km) => (km + WORLD_KM / 2) / TILE_KM, left = Math.floor(at(x - width / 2 / k) - BEYOND), top = Math.max(0, Math.floor(at(y - height / 2 / k) - BEYOND));
  return { from: [left, top], wide: Math.floor(at(x + width / 2 / k) + BEYOND) - left + 1, high: Math.floor(at(y + height / 2 / k) + BEYOND) - top + 1 };
};
export const plotUnder = (plots, x, y) => plots.find(({ box, rings }) => { const near = nearTo(x, (box[0] + box[2]) / 2); return near >= box[0] && near <= box[2] && y >= box[1] && y <= box[3] && inside(rings, near, y); }) || null;

// `address()`: where the street map's tiles are, "" while it has none. `onFound()`: there are other plots than before.
export const createPlots = ({ address, onFound, make = () => new Worker(new URL("./plotWorker.js", import.meta.url), { type: "module", name: "openhistoria-plots" }) }) => {
  let left = {}, worker = null, broken = false, ask = 0, asked = "", plots = [], places = null, again = 0;
  const forget = () => { asked = ""; };
  const start = () => {
    try { worker = make(); } catch (error) { broken = true; console.warn("[plots] the plots can't be found on this machine.", error); return; }
    worker.onmessage = ({ data }) => {
      if (data.ask !== ask) return;
      plots = data.plots; places = data.missing && !data.places?.length ? places : data.places || NONE;
      clearTimeout(again);
      if (data.missing) again = setTimeout(() => { forget(); onFound(); }, AGAIN_MS);
      onFound();
    };
    worker.onerror = (event) => { event.preventDefault?.(); broken = true; plots = []; places = NONE; worker?.terminate(); worker = null; console.warn("[plots] finding the plots failed.", event.message); };
  };
  return {
    // Told each view as it is drawn: asks for what it needs, once.
    look: (view) => {
      if (broken || view.k < PLOTS_FROM) return;
      const where = address(), tiles = where && tilesFor(view), key = where && `${where}|${tiles.from}|${tiles.wide}|${tiles.high}`;
      // (The street map says where its tiles are a moment after it is put on, and nothing else has this drawn again then.)
      if (!where) { clearTimeout(again); again = setTimeout(onFound, ADDRESS_MS); return; }
      if (key === asked) return;
      if (!worker) start();
      if (!worker) return;
      asked = key;
      clearTimeout(again);
      worker.postMessage({ ask: ask += 1, address: where, ...tiles });
    },
    // `own`: those he has ({ id, rings, box }), which are his whatever the street map says today. Of any other, what is left beside them.
    at: (view, x, y, own = NONE) => {
      if (view.k < PLOTS_FROM) return null;
      const his = plotUnder(own, x, y), plot = his ? null : plotUnder(plots, x, y);
      if (his || !plot || !own.length) return his || plot;
      if (left.own !== own || left.plots !== plots) left = { own, plots, of: new Map() };
      if (!left.of.has(plot.id)) left.of.set(plot.id, leftOf(plot, own));
      const rest = left.of.get(plot.id);
      return rest && plotUnder([rest], x, y);
    },
    // The bars, banks and shops on the same tiles (places/placesIn.js): the same list till there is another, null till there is one.
    places: () => places,
    destroy: () => { clearTimeout(again); worker?.terminate(); worker = null; broken = true; plots = []; places = NONE; },
  };
};

const INK = "#10161b", PICKED = "#fff";
const trace = (g, rings) => { g.beginPath(); for (const ring of rings) { for (let at = 0; at < ring.length; at += 2) if (at) g.lineTo(ring[at], ring[at + 1]); else g.moveTo(ring[at], ring[at + 1]); g.closePath(); } };
const onMap = (g, view, box, draw) => {
  const k = view.k * view.ratio, by = nearTo((box[0] + box[2]) / 2, view.x) - (box[0] + box[2]) / 2;
  g.save();
  g.setTransform(k, 0, 0, k, (view.width / 2) * view.ratio + (by - view.x) * k, (view.height / 2) * view.ratio - view.y * k);
  g.lineJoin = "round";
  draw();
  g.restore();
};
// Those he has, from as far off as a street can be told from the next: gold round each, and what he has built there: homes in brick round a garden,
// offices in blue round a yard; on a big site, block after block of them with streets between. While it goes up, the ground is bare and only parts of it stand.
const OWN_FROM = scaleOfZoom(12), GOLD = "#ffc04a", BUILT = { homes: ["#c4764f", "#7e4429", "#8cab6b"], offices: ["#6f8fa6", "#3e5668", "#d8cfbb"] }, BARE = "#d9c49a", DEEP_KM = 0.016, BLOCK_KM = 0.08, STREET_KM = 0.014;
// The blocks on a site too big for one: [x, y] of each, in the map's kilometres, its four corners on the land. None where it is one.
const laid = new WeakMap();
const blocksOn = (one) => {
  if (laid.has(one)) return laid.get(one);
  const { rings, box, deep } = one, step = BLOCK_KM * deep, half = (step - STREET_KM * deep) / 2, out = [], across = Math.floor((box[2] - box[0]) / step), down = Math.floor((box[3] - box[1]) / step);
  if (across > 1 && down > 1) for (let n = 0; n < across * down; n += 1) {
    const x = (box[0] + box[2]) / 2 + ((n % across) - (across - 1) / 2) * step, y = (box[1] + box[3]) / 2 + (Math.floor(n / across) - (down - 1) / 2) * step;
    if ([[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([a, b]) => inside(rings, x + a * half, y + b * half))) out.push([x, y]);
  }
  laid.set(one, out.length > 3 ? out : NONE);
  return laid.get(one);
};
export const paintOwn = (g, view, own) => {
  if (view.k < OWN_FROM) return;
  const px = 1 / view.k, halfX = view.width / 2 / view.k, halfY = view.height / 2 / view.k;
  for (const one of own) {
    const { rings, box, use, build, deep } = one;
    const x = nearTo((box[0] + box[2]) / 2, view.x), wide = (box[2] - box[0]) / 2;
    if (x + wide < view.x - halfX || x - wide > view.x + halfX || box[3] < view.y - halfY || box[1] > view.y + halfY) continue;
    onMap(g, view, box, () => {
      trace(g, rings);
      const [wall, edge, inner] = BUILT[build?.use || use] || [];
      const blocks = wall ? blocksOn(one) : NONE, side = (BLOCK_KM - STREET_KM - DEEP_KM) * deep;
      if (blocks.length) {
        g.fillStyle = BARE; g.fill("evenodd");
        g.beginPath(); for (const [bx, by] of blocks) g.rect(bx - side / 2, by - side / 2, side, side);
        if (!build) { g.fillStyle = inner; g.fill(); }
        if (build) { g.lineCap = "butt"; g.setLineDash([side * 0.55, side * 0.45]); }
        g.lineWidth = DEEP_KM * deep + 2 * px; g.strokeStyle = edge; g.stroke();
        g.lineWidth = DEEP_KM * deep; g.strokeStyle = wall; g.stroke();
        g.setLineDash([]); trace(g, rings);
      } else if (wall) {
        g.save(); g.clip("evenodd");
        g.fillStyle = build ? BARE : inner; g.fill("evenodd");
        g.lineWidth = 2 * DEEP_KM * deep + 3 * px; g.strokeStyle = edge; if (build) { g.lineCap = "butt"; g.setLineDash([DEEP_KM * deep, DEEP_KM * deep * 0.7]); } g.stroke();
        g.lineWidth = 2 * DEEP_KM * deep; g.strokeStyle = wall; g.stroke();
        g.setLineDash([]); g.restore();
      }
      g.lineWidth = 5 * px; g.strokeStyle = INK; g.stroke();
      g.lineWidth = 2.6 * px; g.strokeStyle = GOLD; g.stroke();
    });
  }
};
// The one he points at, and the one he has open: a white line with a dark one round it, and a little light on the one that is open.
export const paintPlot = (g, view, { rings, box }, { open = false } = {}) => onMap(g, view, box, () => {
  trace(g, rings);
  if (open) { g.fillStyle = "rgba(255, 192, 74, .38)"; g.fill("evenodd"); }
  g.lineWidth = (open ? 6.5 : 5) / view.k; g.strokeStyle = INK; g.stroke();
  g.lineWidth = (open ? 3 : 2) / view.k; g.strokeStyle = PICKED; g.stroke();
});
