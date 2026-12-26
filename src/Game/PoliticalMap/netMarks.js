/*! Open Historia — what he holds on the Net, on Political and the Atlas © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "One small gold mark on each country he is in, with the number held" (docs/integration/the-net/plan.md, "On the map"). Dark with a gold edge, solid gold
// where all six are his, and red where he is caught. It stands by the country's name and never on it: under it, or as near as is clear. In a country with no
// room for that, between others that he is in as well, it is a point of gold with no number until he comes nearer.
import { inside } from "./geometry.js";
import { provinceAt } from "./model.js";
import { NET_CAUGHT, NET_GOLD } from "./netSystems.js";

const FONT = "Figtree, system-ui, sans-serif", INK = "#0f1418", TAU = Math.PI * 2;
export const MARK = 8.5, POINT = 4;
// How far from its middle one with no name of its own is looked for, in pixels, and how near it may stand on a neighbour's land.
const RINGS = [11, 18, 26, 34], NEAR = 14, GAP = 2;

const around = [[0, 0], ...RINGS.flatMap((far) => [2, 0, 4, 6, 1, 3, 7, 5].map((turn) => [Math.cos((turn * TAU) / 8) * far, Math.sin((turn * TAU) / 8) * far]))];
const beside = (half, high) => [[0, high], [0, -high], [half, 0], [-half, 0], [half * 0.6, high], [-half * 0.6, high], [half * 0.6, -high], [-half * 0.6, -high], [0, high + 9], [0, -high - 9], [half + 9, 0], [-half - 9, 0]];

// The middle of a country's main land. (The widest place in Denmark is in Greenland.)
const middles = new WeakMap();
const middleOf = (country) => {
  if (!middles.has(country)) {
    const { main, shape, provinces } = country, on = ([x, y]) => x >= main[0] && x <= main[2] && y >= main[1] && y <= main[3], widest = provinces.map((one) => one.shape.name).filter(on).sort((a, b) => b[2] - a[2])[0];
    middles.set(country, on(shape.name) || !widest ? shape.name : widest);
  }
  return middles.get(country);
};

// `held`: Map(country → { held: how many, whole, caught }). `named`: Map(country → its name's box on the screen). `taken`: boxes on the screen to keep clear of.
// Gives [{ name, x, y, r, held, whole, caught, away: it isn't on its own land }], on the screen, the bigger countries first.
export const netMarksAt = (view, model, held, { named = new Map(), taken = [] } = {}) => {
  const { k, width, height } = view, far = k < 0.085, full = [...taken], out = [];
  const clear = (x, y, r) => full.every(([left, top, right, bottom]) => right <= x - r || left >= x + r || bottom <= y - r || top >= y + r);
  const on = (country, x, y) => inside(far ? country.shape.far : country.shape.near, (x - width / 2) / k + view.x, (y - height / 2) / k + view.y);
  const holds = ({ shape: { box, far: rings } }, x, y) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3] && inside(rings, x, y);
  const atSea = (px, py) => { const x = (px - width / 2) / k + view.x, y = (py - height / 2) / k + view.y; return far ? !model.countries.some((country) => holds(country, x, y)) : !provinceAt(model, x, y); };
  const all = [...held].map(([name, one]) => ({ name, one, country: model.country.get(name) })).filter(({ country }) => country).sort((a, b) => b.country.shape.name[2] - a.country.shape.name[2] || (a.name < b.name ? -1 : 1));
  for (const { name, one, country } of all) {
    const middle = middleOf(country), [mx, my] = middle, box = middle === country.shape.name ? named.get(name) : null, x = box ? (box[0] + box[2]) / 2 : (mx - view.x) * k + width / 2, y = box ? (box[1] + box[3]) / 2 : (my - view.y) * k + height / 2;
    if (x < -90 || x > width + 90 || y < -60 || y > height + 60) continue;
    const tries = (r) => (box ? [...beside((box[2] - box[0]) / 2 + r + GAP, (box[3] - box[1]) / 2 + r + GAP), ...around] : around).map(([dx, dy]) => [x + dx, y + dy]), ashore = (r) => tries(r).find((each) => on(country, ...each) && clear(...each, r + GAP));
    // (On its own land, or just off it, or out at sea beside it.)
    const own = ashore(MARK), spot = own || tries(MARK).find(([px, py]) => clear(px, py, MARK + GAP) && (Math.hypot(px - x, py - y) <= NEAR || atSea(px, py)));
    const r = spot ? MARK : POINT, [px, py] = spot || ashore(POINT) || [x, y];
    full.push([px - r, py - r, px + r, py + r]);
    out.push({ name, x: px, y: py, r, ...one, away: !own && !on(country, px, py) });
  }
  return out;
};
export const netMarkUnder = (marks, [x, y], slack = 2) => marks.find((one) => Math.hypot(one.x - x, one.y - y) <= one.r + slack) || null;

const hexagon = (g, x, y, r) => { g.beginPath(); for (let turn = 0; turn < 6; turn += 1) { const at = (turn * TAU) / 6 - TAU / 4; g[turn ? "lineTo" : "moveTo"](x + Math.cos(at) * r, y + Math.sin(at) * r); } g.closePath(); };
// `quiet(name)`: it isn't the country he has open.
export const paintNetMarks = (g, marks, quiet = () => false) => {
  g.save();
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.font = `800 ${MARK * 1.3}px ${FONT}`;
  for (const { name, x, y, r, held, whole, caught } of marks) {
    const colour = caught ? NET_CAUGHT : NET_GOLD, number = r === MARK;
    g.globalAlpha = quiet(name) ? 0.45 : 1;
    // (A dark rim first, so that its gold isn't lost on the gold edge of a country where he is strong.)
    g.fillStyle = INK; hexagon(g, x, y, r + 2); g.fill();
    if (whole || !number) { g.fillStyle = colour; hexagon(g, x, y, r); g.fill(); } else { g.strokeStyle = colour; g.lineWidth = 1.5; hexagon(g, x, y, r - 0.5); g.stroke(); }
    if (number) { g.fillStyle = whole ? INK : colour; g.fillText(String(held), x, y + 0.5); }
  }
  g.restore();
};
