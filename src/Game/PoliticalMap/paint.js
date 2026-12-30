/*! Open Historia — the flat Political map, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A dark sea and flat land: one colour a country, its name, and the provinces of the one he has opened, with the one he has picked
// lifted out (HazePURPLEx, 2026-12-23: "a simple sleek design, easy modern, easy to click, clear on the eyes like your example").
// Carried over from Claude A's example (docs/integration/regions/screen/source/page.html). It draws what it is given and keeps
// nothing but the paths it has made; flatMap.js says when.
import { paintTowns, townList, TOWNS_FROM, townsAt } from "./towns.js";
import { badge, dot, fight, holesOf, scar } from "./marks.js";
import { areaShape } from "./model.js";
import { netMarksAt, paintNetMarks } from "./netMarks.js";
import { boxNear, namedRound, turnsOf } from "./round.js";
import { inside, thinned } from "./geometry.js";
import { insideRim, putOn, spotOn, viewAt } from "./onBall.js";

export const PALETTE = Object.freeze(["#4d7ea3", "#3f8a80", "#8a8f4a", "#b98a4e", "#ad6448", "#5f9159", "#7d8b96", "#a4555c"]);
export const SEA = "#10161b", PICKED = "#ffc04a", NOBODY = "#3a444c", UNKNOWN = "#2a333b", DIM = 0.72;
// The sea under the countries, the band along its coasts and the lines between countries (HazePURPLEx's yes, 2026-12-27: docs/integration/map-zoom/report.md). SEA is what the lines are drawn in over the Atlas's ground.
export const WATER = "#1a2a36", COAST = "#2b434f", BORDER = "#0f1a22";
const FONT = "Figtree, system-ui, sans-serif";

const parts = (hex) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
export const mix = (from, to, share) => { const a = parts(from), b = parts(to); return `#${a.map((value, at) => Math.round(value + (b[at] - value) * share).toString(16).padStart(2, "0")).join("")}`; };
const isBright = (hex) => { const [r, g, b] = parts(hex); return r * 0.3 + g * 0.59 + b * 0.11 > 140; };
export const colourOf = (model, name, quiet = 0, sea = WATER) => { const at = model.colour(name); return at < 0 ? NOBODY : quiet ? mix(PALETTE[at], sea, quiet) : PALETTE[at]; };

// A stat's colours: dark to light, or two sides with grey between them, in steps so that a world of provinces is few strokes of the
// brush. `spread`: spreadOf's (model.js).
const STEPS = 24;
const ramp = Array.from({ length: STEPS + 1 }, (_, at) => mix("#4a4230", PICKED, at / STEPS)), LEFT = "#4f9bea", RIGHT = "#f0b23e", LEVEL = "#59636b", OTHER = "#9aa3ab";
const toward = new Map(), sideRamp = (hex) => { if (!toward.has(hex)) toward.set(hex, Array.from({ length: STEPS + 1 }, (_, at) => mix(LEVEL, hex, at / STEPS))); return toward.get(hex); };
export const SIDES = Object.freeze([LEFT, RIGHT]);
// (A vote may have colours of its own: America's are blue and red.)
export const sidesOf = (layer) => (layer?.colours?.length === 2 ? layer.colours : SIDES);
export const shadeOf = (layer, spread) => (province) => {
  const one = spread.of(province);
  if (!one) return UNKNOWN;
  if (layer.kind === "sides") return sideRamp(layer.colours[one.value.side] || OTHER)[Math.round(one.share * STEPS)];
  return layer.kind === "two sides" ? sideRamp(sidesOf(layer)[one.share < 0 ? 0 : 1])[Math.round(Math.abs(one.share) * STEPS)] : ramp[Math.round(one.share * STEPS)];
};
export const RAMP = Object.freeze([0, 0.25, 0.5, 0.75, 1].map((share) => ramp[Math.round(share * STEPS)]));

// --- Paths -----------------------------------------------------------------------------------------------------------------
const drawn = new WeakMap();
const pathsOf = (shape) => { let one = drawn.get(shape); if (!one) { one = {}; drawn.set(shape, one); } return one; };
const ringPath = (rings) => {
  const path = new Path2D();
  for (const ring of rings) { path.moveTo(ring[0], ring[1]); for (let at = 2; at < ring.length; at += 2) path.lineTo(ring[at], ring[at + 1]); path.closePath(); }
  return path;
};
export const linePath = (arcs, list) => {
  const path = new Path2D();
  for (const arc of list) { const points = arcs[arc]; path.moveTo(points[0], points[1]); for (let at = 2; at < points.length; at += 2) path.lineTo(points[at], points[at + 1]); }
  return path;
};
// (Under WHOLE_SCALE he sees all the world, and a line needs no more points than there are pixels. An island too small for that keeps its own.)
const WHOLE_SCALE = 0.06, WHOLE_KM = 14;
const wholePath = (shape) => pathsOf(shape).whole ??= ringPath(shape.far.map((ring) => { const few = thinned(ring, WHOLE_KM); return few.length < 8 ? ring : few; }));
// The whole world by a stat: one path for each colour of it, kept with what was coloured.
const worldPaths = (model, shaded, far, whole = false) => {
  const own = pathsOf(shaded), key = whole ? "whole" : far ? "far" : "near";
  if (own.model !== model) { own.model = model; own.near = own.far = own.whole = null; }
  if (own[key]) return own[key];
  const by = new Map();
  for (const province of model.provinces) { const colour = shaded.shade(province), path = whole ? wholePath(province.shape) : landPath(province.shape, far); if (by.has(colour)) by.get(colour).addPath(path); else { const all = new Path2D(); all.addPath(path); by.set(colour, all); } }
  return (own[key] = by);
};
export const landPath = (shape, far = false) => (far ? pathsOf(shape).far ??= ringPath(shape.far) : pathsOf(shape).near ??= ringPath(shape.near));

// Under this many pixels to a kilometre the borders are drawn from far off, and provinces and small names are left out.
export const FAR_SCALE = 0.085, PROVINCE_LINES = 0.1, PROVINCE_NAMES = 0.16;

// Over the Atlas's ground the countries are a light wash from far off, and none where he has one open or can see its hills: that ground is what he
// is there to look at. A stat keeps its colours as near as a city, and lets the streets through. (Docs: one-map/plan.md, point 4, and its pictures.)
const between = (low, value, high) => Math.max(low, Math.min(high, value));
export const washOf = (k, { land = null, stat = false } = {}) => (stat ? 0.92 - 0.57 * between(0, Math.log2(k / 1.5) / 4, 1) : land ? 0 : 0.4 * between(0, 1 - Math.log2(k / 0.07) / 4, 1));
// The Globe's own: how thick the countries' colours lie over the satellites' ground, from far off and from near, how much of that the others keep beside the one he has open, and the
// borders, light with a dark edge, so that they show on sand, snow and forest alike.
const GLOBE_WASH = 0.4, GLOBE_NEAR = 0.22, GLOBE_STAT = 0.8, GLOBE_QUIET = 0.3, GLOBE_HELD = 0.46, GLOBE_BORDER = [["rgba(8,14,20,.5)", 2.8], ["rgba(240,242,238,.85)", 1]], GLOBE_INNER = "rgba(240,242,238,.45)";
// How strong he is in a place, on the map: a gold edge inside its border, in three steps (runtime/regions/his/hisPlaces.js, hisMark). Pixels wide, a country
// of the whole world and a region; thinner on one that is small on the screen, so that its own colour still shows inside.
export const STRONG_EDGE = Object.freeze({ country: [0, 1, 2, 3.2], region: [0, 1.3, 2.8, 5] });
export const strongEdge = (step, { near = false, small = Infinity } = {}) => Math.max(0.8, (near ? STRONG_EDGE.region : STRONG_EDGE.country)[step] * Math.min(1, small / 85));

// A picked place is gold while he can see it as a place; one that has outgrown the window goes back to its own colour, or there is nothing but gold (B-481).
export const goldOf = (box, { k, width, height }) => 1 - between(0, Math.log2((Math.min(box[2] - box[0], box[3] - box[1]) * k) / Math.min(width, height)), 1);

const seenFlat = (box, { x, y, k, width, height }, margin = 0) => (box[2] - x) * k + width / 2 > -margin && (box[0] - x) * k + width / 2 < width + margin && (box[3] - y) * k + height / 2 > -margin && (box[1] - y) * k + height / 2 < height + margin;

// How quiet the others are beside the country he has open, 0 to QUIET: the more of the screen it fills, and from nearer. From far off, or with that country out of
// sight, they have their own colours: the whole world went dark for one small country.
const QUIET = 0.58, QUIET_LEAST = 0.12;
export const quietOf = (box, view) => {
  const [left, top, right, bottom] = boxNear(box, view.x), wide = view.width / view.k, high = view.height / view.k;
  const share = Math.max(0, Math.min(right, view.x + wide / 2) - Math.max(left, view.x - wide / 2)) / wide, tall = Math.max(0, Math.min(bottom, view.y + high / 2) - Math.max(top, view.y - high / 2)) / high;
  if (!share || !tall) return 0;
  const big = Math.max(share, tall) * Math.min(1, Math.min(share, tall) / 0.05), near = between(0, Math.log2(view.k / 0.04) / 2, 1);
  return QUIET_LEAST * Math.min(1, big / 0.02) + (QUIET - QUIET_LEAST) * near * between(0, Math.log2(big / 0.12) / 2, 1);
};

// Lines of the map in squares of it, so that only those on the screen are drawn: [{ box, path }].
const SQUARE_KM = 2000;
const boxOfLine = (line) => { const box = [Infinity, Infinity, -Infinity, -Infinity]; for (let at = 0; at < line.length; at += 2) { box[0] = Math.min(box[0], line[at]); box[1] = Math.min(box[1], line[at + 1]); box[2] = Math.max(box[2], line[at]); box[3] = Math.max(box[3], line[at + 1]); } return box; };
export const inSquares = (lines) => {
  const squares = new Map();
  for (const line of lines) {
    const box = boxOfLine(line), key = `${Math.floor((box[0] + box[2]) / 2 / SQUARE_KM)},${Math.floor((box[1] + box[3]) / 2 / SQUARE_KM)}`, had = squares.get(key);
    if (had) { had.lines.push(line); had.box = [Math.min(had.box[0], box[0]), Math.min(had.box[1], box[1]), Math.max(had.box[2], box[2]), Math.max(had.box[3], box[3])]; } else squares.set(key, { box, lines: [line] });
  }
  return [...squares.values()].map(({ box, lines: own }) => ({ box, path: linePath(own, own.keys()) }));
};
// The coasts. Their far shapes will do at any zoom, as the land lies over the band's inner half: thinner still the further off he is. Small islands have none.
const COAST_PX = 9, COASTS = [{ name: "coastWhole", below: WHOLE_SCALE, thin: 90, island: 600 }, { name: "coastFar", below: 0.12, thin: 28, island: 200 }, { name: "coast", below: Infinity, thin: 0, island: 120 }];
const coastsOf = (model, { thin, island }) => {
  const lines = [];
  for (const [arc, both] of model.sides) {
    if (both.length > 1) continue;
    const line = model.shapes.far[arc], box = boxOfLine(line);
    if (Math.max(box[2] - box[0], box[3] - box[1]) >= island) lines.push(thin ? thinned(line, thin) : line);
  }
  return inSquares(lines);
};

// A mark on the screen moved off the names, by the least it takes, and never off its own country: `ours(x, y)`. Where there is no room it stays. `taken`: what
// stands there already, [left, top, right, bottom] each; the mark is added to it.
const STEP_PX = 6, STEPS_ROUND = [];
for (let a = -6; a <= 6; a += 1) for (let b = -6; b <= 6; b += 1) STEPS_ROUND.push([a * STEP_PX, b * STEP_PX]);
STEPS_ROUND.sort((one, other) => Math.hypot(...one) - Math.hypot(...other));
const isIn = (country, x, y) => Boolean(country?.provinces.some(({ shape: { box, far } }) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3] && inside(far, x, y)));
export const offNames = (mark, taken, ours) => {
  const s = mark.size + 1, near = taken.filter((one) => one[0] < mark.x + s + 37 && one[2] > mark.x - s - 37 && one[1] < mark.y + s + 37 && one[3] > mark.y - s - 37);
  const free = near.length ? STEPS_ROUND.find(([a, b]) => { const x = mark.x + a, y = mark.y + b; return !near.some((one) => x - s < one[2] && x + s > one[0] && y - s < one[3] && y + s > one[1]) && ((!a && !b) || ours(x, y)); }) : null;
  const x = mark.x + (free?.[0] || 0), y = mark.y + (free?.[1] || 0);
  taken.push([x - s, y - s, x + s, y + s]);
  return { ...mark, x, y };
};

// A name in the space it has: as big as fits, on two lines where that is bigger, and not at all where it would be too small to read.
const nameSize = (text, half, most, least) => {
  let size = Math.min(most, (2 * half * 0.95) / (text.length * 0.58)), lines = [text];
  if (size < least + 2 && text.includes(" ")) {
    const words = text.split(" ");
    let best = null;
    for (let at = 1; at < words.length; at += 1) { const two = [words.slice(0, at).join(" "), words.slice(at).join(" ")], long = Math.max(two[0].length, two[1].length); if (!best || long < best.long) best = { two, long }; }
    const bigger = Math.min(most * 0.8, (2 * half * 1.05) / (best.long * 0.58));
    if (bigger > size) { size = bigger; lines = best.two; }
  }
  return size < least ? null : { size, lines };
};
// `taken`: where names stand already, [left, top, right, bottom] each. One that would run into another is left out, and told so.
const drawName = (g, whole, text, [x, y, half], { most, least, weight, shade = 1, lift = 0, taken = null, edge = false }) => {
  const view = viewAt(whole, x, y);
  const fits = nameSize(text, half * view.k, most, least);
  if (!fits) return false;
  const px = (x - view.x) * view.k + view.width / 2, py = (y - view.y) * view.k + view.height / 2 - lift;
  if (whole.ball) { const wide = Math.max(...fits.lines.map((line) => line.length)) * fits.size * 0.27; shade *= insideRim(whole, px, py, wide); if (shade < 0.25) return true; }
  if (px < -90 || px > view.width + 90 || py < -24 || py > view.height + 24) return true;
  if (taken) {
    const wide = Math.max(...fits.lines.map((line) => line.length)) * fits.size * 0.27, high = fits.lines.length * fits.size * 0.56, box = [px - wide, py - high, px + wide, py + high];
    if (taken.some((other) => box[0] < other[2] && box[2] > other[0] && box[1] < other[3] && box[3] > other[1])) return false;
    taken.push(box);
  }
  g.font = `${weight} ${fits.size.toFixed(1)}px ${FONT}`;
  g.globalAlpha = shade;
  fits.lines.forEach((line, at) => {
    const down = py + (at - (fits.lines.length - 1) / 2) * fits.size * 1.12;
    if (edge) { g.lineWidth = 3; g.strokeStyle = "rgba(16,22,27,.8)"; g.strokeText(line, px, down); }
    g.fillText(line, px, down);
  });
  g.globalAlpha = 1;
  if (view.named && shade > 0.5) view.named.push({ x, y, half: Math.max(...fits.lines.map((line) => line.length)) * fits.size * 0.27, size: fits.lines.length * fits.size * 1.12, up: lift });
  return true;
};
// The name of something too small to carry it, on a label over it: under the pointer, or picked.
const drawTag = (g, whole, text, { box }, lift = 0) => {
  const view = viewAt(whole, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2);
  const px = ((box[0] + box[2]) / 2 - view.x) * view.k + view.width / 2, py = (box[1] - view.y) * view.k + view.height / 2 - 14 - lift;
  g.font = `700 13px ${FONT}`;
  const wide = g.measureText(text).width + 18, x = Math.max(4, Math.min(view.width - wide - 4, px - wide / 2)), y = Math.max(16, py);
  g.fillStyle = "rgba(10,13,16,.92)";
  g.beginPath(); g.roundRect(x, y - 13, wide, 25, 7); g.fill();
  g.fillStyle = "#f3f1ea";
  g.fillText(text, x + wide / 2, y + 0.5);
};

// `view`: { x, y, k (pixels to a kilometre), width, height, ratio }. `state`:
//   home                his own country, by name
//   land, pick, hover   the country opened, by name; a province's id; a province. Each may be null
//   coloured            what a button colours: { layer, spread, shade }, or null
//   hurt                Map(province id → { war, damage }), and `wars`: the button that puts them before everything else
//   him, places         where he is, { x, y }, or null; cities built since the game began: [{ id, name, at? }]
//   robots              Map(province id → those of his there), drawn over all this by squads.js
//   scene               the armies on show (warScene.js), or null. With them: taken, Map(area → who), ground that has changed hands
//                       since the world the model is of; recolour, Map(country → colour); beside, countries lit with the one opened
//   pulse               { ids, light: 0 to 1 }, what has just changed, or null
//   wired               what he holds on the Net, Map(country → { held, whole, caught }), or null: the gold marks (netMarks.js)
//   strong              how strong he is, { regions: Map(id → 1 to 3), countries: Map(name → 1 to 3) }, or null: the gold edges
//   part                on the Globe the two halves are drawn apart: "land", flat, for the ball to wear, and "words", on the screen (onBall.js). There the satellites'
//                       ground is under it, and `ground` is set too
//   noNames             no country's name is written (one under the pointer still is)
//   ground              the Atlas is under it; redraw(), called once the towns' names are here
//   lift                0 to 1, how far the picked one is out; names(country), its name as it is shown; phone
//   off                 what stands over the map, [left, top, right, bottom] each, in pixels: no name is begun under it
//   pointer             where the pointer is on the screen, [x, y], or null
// The map goes round (round.js): what is drawn is drawn for each turn of the world on the screen, all the land first and then what is written on it.
// Gives those turns as views, each with where its names and marks are: `named`, `homeAt`, `netAt`; the first is `view`'s own, which has them too.
const STICKS_OUT = 90;
export const paint = (g, model, view, state) => {
  const { part = "", land, pick, hover, coloured = null, hurt = NONE, wars = false, him = null, places = [], scene = null, ground = false, taken = NONE, recolour = NONE, beside = NOBODY_ELSE, pulse = null, strong = null, wired = null, redraw, lift = 1, phone = false, off = [], bars = [], pointer = null, noNames = false, names = (name) => name } = state;
  const far = view.k < FAR_SCALE, whole = !ground && view.k < WHOLE_SCALE, px = 1 / view.k, k = view.k * view.ratio;
  g.setTransform(1, 0, 0, 1, 0, 0);
  // (`ground`: the Atlas is under it, with a sea of its own.)
  if (ground) g.clearRect(0, 0, view.width * view.ratio, view.height * view.ratio); else { g.fillStyle = WATER; g.fillRect(0, 0, view.width * view.ratio, view.height * view.ratio); }
  const globe = Boolean(part), wash = globe ? (coloured?.shade ? GLOBE_STAT : GLOBE_WASH - (GLOBE_WASH - GLOBE_NEAR) * between(0, Math.log2(view.k / 0.08) / 2, 1)) : ground ? washOf(view.k, { land, stat: Boolean(coloured?.shade) }) : 1;
  const open = land ? model.country.get(land) : null, picked = pick ? model.province.get(pick) : null;
  const shade = coloured?.shade || null, lit = (country) => (open ? country === open || beside.has(country.name) : !wars);
  // (`small`: the country he has open is small on the screen: it has its own name then, and not its regions'.)
  const main = open?.main, small = Boolean(open) && !ground && Math.max(main[2] - main[0], main[3] - main[1]) * view.k < 160;
  const quiet = ground || !open ? DIM : quietOf(main, view), border = ground ? SEA : BORDER, sea = ground ? SEA : WATER;
  const tint = (name, bright = true) => (recolour.has(name) ? (bright ? recolour.get(name) : mix(recolour.get(name), sea, quiet)) : colourOf(model, name, bright ? 0 : quiet, sea));
  const staged = (shade ? null : scene?.staged(view, land)) || NOBODY_ELSE;
  const gold = picked && !shade ? goldOf(picked.shape.box, view) : 1, pickedColour = gold === 1 ? PICKED : gold ? mix(PICKED, tint(picked.holder), 1 - gold) : tint(picked.holder);
  const spaces = [...off], inside = [...off], turns = turnsOf(view, { east: model.shapes.east, past: STICKS_OUT }), middle = (box, view) => ((box[0] + box[2]) / 2 - view.x) * view.k + view.width / 2;
  // (Of a place that is on the screen twice, the one its label is on: the nearest to the pointer, or to the middle.)
  const nearest = (box, view, to) => turns.every((other) => Math.abs(middle(box, view) - to) <= Math.abs(middle(box, other) - to));

  const landOn = (view) => {
    const seen = seenFlat;
    g.setTransform(k, 0, 0, k, (view.width / 2) * view.ratio - view.x * k, (view.height / 2) * view.ratio - view.y * k);
    g.lineJoin = "round"; g.lineCap = "round";
    const hurtOnes = [...hurt.keys()].map((id) => model.province.get(id)).filter((province) => province && seen(province.shape.box, view));

    if (!ground) {
      const size = COASTS.find(({ below }) => view.k < below), kept = pathsOf(model.shapes);
      g.lineJoin = "bevel"; g.lineCap = "butt"; g.strokeStyle = COAST; g.lineWidth = COAST_PX * between(0.55, view.k / 0.06, 1.4) * px;
      for (const { box, path } of kept[size.name] ??= coastsOf(model, size)) if (seen(box, view, 20)) g.stroke(path);
      g.lineJoin = "round"; g.lineCap = "round";
    }

    g.globalAlpha = wash;
    if (!wash || (ground && shade && open)) { /* the ground itself */ } else if (shade && !open) for (const [colour, path] of worldPaths(model, coloured, far, whole)) { g.fillStyle = colour; g.fill(path); }
    else for (const country of model.countries) {
      if (!seen(country.shape.box, view, 60)) continue;
      g.fillStyle = tint(country.name, lit(country) || globe);
      if (globe && open) g.globalAlpha = lit(country) ? wash : wash * GLOBE_QUIET;
      g.fill(whole ? wholePath(country.shape) : landPath(country.shape, far));
    }
    if (wars && !open) for (const province of hurtOnes) { g.fillStyle = tint(province.holder); g.fill(landPath(province.shape)); }
    g.globalAlpha = 1;
    const lines = pathsOf(model);
    g.strokeStyle = border;
    g.lineWidth = (view.k > 0.12 ? 1.6 : 0.9) * px;
    // (Over the ground they are seen through, and one path has no darker spot where two of them meet.)
    const borders = () => { const edge = far ? lines.edgeFar ??= linePath(model.shapes.far, model.between) : lines.edge ??= linePath(model.shapes.near, model.between); for (const [colour, wide] of GLOBE_BORDER) { g.strokeStyle = colour; g.lineWidth = wide * px; g.stroke(edge); } };
    if (globe) borders();
    else if (ground) { g.globalAlpha = 0.8; g.stroke(far ? lines.edgeFar ??= linePath(model.shapes.far, model.between) : lines.edge ??= linePath(model.shapes.near, model.between)); }
    else for (const { box, path } of whole ? lines.squaresWhole ??= inSquares(model.between.map((arc) => thinned(model.shapes.far[arc], WHOLE_KM))) : far ? lines.squaresFar ??= inSquares(model.between.map((arc) => model.shapes.far[arc])) : lines.squares ??= inSquares(model.between.map((arc) => model.shapes.near[arc]))) if (seen(box, view, 2)) g.stroke(path);

    g.globalAlpha = wash;
    if (shade && open) for (const province of open.provinces) if (seen(province.shape.box, view)) { g.fillStyle = shade(province); g.fill(landPath(province.shape)); }
    g.globalAlpha = 1;
    if (!shade) {
      if (ground) g.globalAlpha = 0.5;
      // (On the Globe the holder's own colour goes first, and the borders are drawn again: the land shows through here as everywhere.)
      if (globe && taken.size) {
        const all = new Path2D();
        for (const area of taken.keys()) { const shape = areaShape(model.shapes, area); if (shape && seen(shape.box, view)) all.addPath(landPath(shape)); }
        g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.fill(all); g.globalCompositeOperation = "source-over"; g.save(); g.clip(all); borders(); g.restore(); g.globalAlpha = GLOBE_HELD;
      }
      for (const [area, who] of taken) {
        const shape = areaShape(model.shapes, area);
        if (!shape || !seen(shape.box, view)) continue;
        g.fillStyle = tint(who, !open || who === open.name || beside.has(who)); g.fill(landPath(shape));
        if (view.k > PROVINCE_LINES) { g.strokeStyle = border; g.globalAlpha = 0.35; g.lineWidth = px; g.stroke(landPath(shape)); g.globalAlpha = globe ? GLOBE_HELD : ground ? 0.5 : 1; }
      }
      g.globalAlpha = 1;
      scene?.ground(g, px, globe ? { held: GLOBE_HELD, borders } : undefined);
    }

    if (hover && hover !== picked) {
      const own = hover.holder === (land ?? NaN) || direct(hover, view);
      g.fillStyle = own ? "rgba(255,255,255,.2)" : "rgba(255,255,255,.13)";
      const shape = own ? hover.shape : model.country.get(hover.holder || "")?.shape;
      if (shape) g.fill(landPath(shape, far && !own));
    }

    const inner = (name) => (lines.inner ??= new Map()).get(name) ?? (lines.inner.set(name, linePath(model.shapes.near, model.within.get(name) || [])), lines.inner.get(name));
    g.strokeStyle = globe ? GLOBE_INNER : border;
    g.lineWidth = 1.3 * px;
    if (open) g.stroke(inner(open.name));
    if ((!open || !ground) && view.k > PROVINCE_LINES) {
      g.globalAlpha = Math.min(0.75, (view.k - PROVINCE_LINES) * 6);
      for (const country of model.countries) if (country !== open && seen(country.shape.box, view)) g.stroke(inner(country.name));
      g.globalAlpha = 1;
    }
    if (open && (!ground || globe)) { g.strokeStyle = "#fff"; g.lineWidth = 1.8 * px; g.stroke(landPath(open.shape, far)); }

    // How strong he is: flat gold just inside the border, the countries of the whole world or, nearer, their regions.
    if (strong) {
      const near = Boolean(open) || view.k > PROVINCE_LINES;
      g.strokeStyle = PICKED;
      for (const [id, step] of near ? strong.regions : strong.countries) {
        const one = (near ? model.province : model.country).get(id);
        if (!one || one === picked || (open && one.holder !== land) || !seen(one.shape.box, view)) continue;
        const path = landPath(one.shape, far && !near), box = one.shape.main || one.shape.box;
        g.save(); g.clip(path); g.lineWidth = 2 * strongEdge(step, { near, small: Math.min(box[2] - box[0], box[3] - box[1]) * view.k }) * px; g.stroke(path); g.restore();
        if (near) { g.lineWidth = px; g.stroke(path); } // (no dark thread where two of them meet)
      }
    }

    // A war, and what it has left: over the colours, quieter where he is looking at something else.
    const wounds = (province, path, quiet) => { const { war, damage } = hurt.get(province.id); scar(g, province, path, damage, px, { burning: Boolean(war), quiet, real: globe }); if (war && !(shade && province.holder === land) && !staged.has(province.id)) fight(g, path, px, quiet); };
    for (const province of hurtOnes) if (province !== picked) wounds(province, landPath(province.shape), Boolean(ground && open && province.holder !== land) || Boolean(shade));

    // What a time skip has just changed lights up once.
    if (pulse?.light > 0) {
      g.globalAlpha = pulse.light;
      for (const id of pulse.ids) { const province = model.province.get(id); if (!province || province === picked || !seen(province.shape.box, view) || (open && province.holder !== land)) continue; g.fillStyle = "rgba(255,255,255,.34)"; g.fill(landPath(province.shape)); g.strokeStyle = "#fff"; g.lineWidth = 1.6 * px; g.stroke(landPath(province.shape)); }
      g.globalAlpha = 1;
    }

    if (picked) {
      const up = lift * (phone ? 5 : 8), path = landPath(picked.shape);
      if (ground) { g.strokeStyle = "#05080a"; g.lineWidth = 5 * px; g.stroke(path); }
      else { g.save(); g.translate(0, up * px * 0.8); g.fillStyle = g.strokeStyle = "#05080a"; g.lineWidth = 2 * px; g.fill(path); g.stroke(path); g.restore(); }
      g.save(); if (!ground) { g.translate(0, -up * px * 0.5); g.fillStyle = shade ? shade(picked) : pickedColour; g.fill(path); }
      if (hurt.has(picked.id)) wounds(picked, path, Boolean(shade));
      g.strokeStyle = "#fff"; g.lineWidth = 2.2 * px; g.stroke(path); g.restore();
    }
  };

  const wordsOn = (view) => {
    g.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
    const put = (x, y) => putOn(view, x, y), seen = (box, near) => (view.ball ? putOn(view, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2).every((at, n) => at > -90 && at < (n ? view.height : view.width) + 90) : seenFlat(box, near));
    const unnamed = new Set();
    // (Where the names and marks are, on the map: the counters of a war and his robots keep off them, warScene.js and squads.js.)
    view.named = scene || state.robots?.size || state.life?.length ? [] : null;
    const carried = new Map();
    for (const country of model.countries) {
      if (!country.name || (country === open && !small)) continue;
      const had = spaces.length, [x, y, half] = country.shape.name, text = names(country.name);
      // (Where he is standing on it, it goes just above him. A little smaller than the room it has, so that it stays inside its borders, but where it would be too small to read.)
      const down = him && !ground && (view.k > PROVINCE_LINES || open) ? (him.y - y) * view.k : NaN, over = down > -16 && down < 24 && Math.abs(him.x - x) * view.k < Math.min(half * view.k, 60) + 6 ? 24 - down : 0;
      const how = { most: 26, least: 9.5, weight: 700, shade: !open || country === open ? 0.95 : globe ? 0.65 : ground ? 0.35 : 0.95 - quiet * 0.6, edge: ground || (Boolean(shade) && !open), taken: spaces, lift: over };
      // (Under a bar of the game it goes lower, clear of it, while that is still on its own land.)
      const [nameX, nameY] = put(x, y), under = bars.filter(([l, , r]) => nameX > l - 40 && nameX < r + 40);
      let lower = 0;
      for (const [, t, , b] of [...under].sort((one, two) => one[1] - two[1])) if (nameY + lower > t - 14 && nameY + lower < b + 14) lower = b + 18 - nameY;
      if (lower > 0 && lower < 90 && isIn(country, ...spotOn(view, nameX, nameY + lower))) how.lift = -lower;
      if (noNames || (!(!ground && drawName(g, view, text, [x, y, half * 0.86], how)) && !drawName(g, view, text, [x, y, half], how))) unnamed.add(country);
      else if (spaces.length > had) carried.set(country.name, spaces.at(-1));
    }
    // His own country always has its name, beside it where it is too small to carry it, and a press on that name opens it (flatMap.js).
    const his = !open && state.home ? model.country.get(state.home) : null;
    view.homeAt = null; view.homeName = his?.name || "";
    if (his) {
      const box = his.main, by = viewAt(view, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2), [x, y] = putOn(by, (box[0] + box[2]) / 2, box[1]), [left, , right, low] = [...putOn(by, box[0], box[1]), ...putOn(by, box[2], box[3])], text = names(his.name);
      g.font = `700 11px ${FONT}`;
      const wide = g.measureText(text).width, much = view.ball ? insideRim(view, x - wide / 2 - 6, y, wide / 2) : 1;
      if (unnamed.has(his) && far && much > 0.25 && !noNames) {
        // (On its left where that is free, or else on the right, on itself, under it or over it: "Kenya" stood across the name of South Sudan.)
        const middle = (left + right) / 2, boxAt = ([at, down]) => [at - wide / 2 - 3, down - 9, at + wide / 2 + 3, down + 7], spots = [[x - wide / 2 - 6, y + 2], [right + wide / 2 + 6, (y + low) / 2], [middle, (y + low) / 2], [middle, low + 11], [middle, y - 9]];
        const [nameX, nameY] = spots.find((one) => { const its = boxAt(one); return its[0] > 0 && its[2] < view.width && spaces.every((other) => its[0] >= other[2] || its[2] <= other[0] || its[1] >= other[3] || its[3] <= other[1]); }) || spots[0], its = boxAt([nameX, nameY]);
        g.globalAlpha = much;
        g.lineWidth = 3; g.strokeStyle = "rgba(16,22,27,.85)"; g.strokeText(text, nameX, nameY); g.fillStyle = "#fff"; g.fillText(text, nameX, nameY); g.globalAlpha = 1;
        unnamed.delete(his);
        spaces.push(its);
        view.homeAt = [Math.min(its[0], left - 8), Math.min(its[1], y - 10), Math.max(its[2], right + 8), Math.max(its[3], low + 8)];
      } else view.homeAt = [left - 10, y - 10, right + 10, low + 10];
    }
    // (The picked one's name first, then the ones with the most room: a name that would run into one of those is left for the pointer to tell.)
    if (small) for (const province of open.provinces) unnamed.add(province);
    else if (open) for (const province of [...open.provinces].sort((a, b) => (b === picked) - (a === picked) || b.shape.name[2] - a.shape.name[2])) {
      const mine = province === picked, struck = hurt.get(province.id), under = mine && !shade ? pickedColour : shade ? shade(province) : "#000000", [x, y, half] = province.shape.name;
      // (Where it is too small for its name and its mark both, the mark says more.)
      if (!mine && struck && half * view.k <= 17) { unnamed.add(province); continue; }
      // (Where he is standing on its name, it goes just above him.)
      const down = him ? (y - him.y) * view.k : NaN, over = Math.abs(down) < 17 && Math.abs(him.x - x) * view.k < Math.min(half * view.k, 60) + 6 ? 17 + down : 0;
      // (Over the ground the picked one isn't gold, and where a stat's colour is thin its names are as on the hills.)
      const bare = ground && !(shade && wash > 0.75);
      g.fillStyle = !bare && !over && (shade || mine) && isBright(under) && !(struck && (struck.war || struck.damage > 45)) ? "#12171c" : "#fff";
      if (!drawName(g, view, province.name, [x, y, half * 1.12], { most: 17, least: 8.5, weight: mine ? 800 : 600, lift: (mine && !ground ? lift * 4 : 0) + over, edge: bare || (mine && over > 0), taken: inside })) unnamed.add(province);
    } else if (view.k > PROVINCE_NAMES) for (const province of model.provinces) if (seen(province.shape.box, view)) {
      const [x, y, half] = province.shape.name;
      if (!drawName(g, view, province.name, [x, y, half * 0.8], { most: 13, least: 10, weight: 600, shade: ground ? 0.95 : 0.8, edge: ground || Boolean(shade), taken: spaces })) unnamed.add(province);
    }

    // What he holds on the Net, by the names and off them, and off the marks of a war and where he is (netMarks.js).
    const [hisX, hisY] = him ? put(him.x, him.y) : [0, 0], standing = him ? [[hisX - 9, hisY - 9, hisX + 9, hisY + 9]] : [], stood = [...spaces, ...inside, ...standing], marks = marksOf(model, view, hurt, { open, picked, lift, phone, staged });
    const wounded = ground && !globe ? marks : marks.map((mark) => offNames(view.k < 0.16 ? { ...mark, size: mark.size * 0.78 } : mark, stood, (x, y) => isIn(model.country.get(mark.holder), ...spotOn(view, x, y))));
    const onNet = view.netAt = wired?.size ? netMarksAt(view, model, wired, { named: carried, taken: [...spaces, ...inside, ...standing, ...wounded.map(({ x, y, size }) => [x - size, y - size, x + size, y + size])] }) : [];
    paintNetMarks(g, onNet, (name) => Boolean(open) && name !== land);
    for (const { x, y, r } of onNet) { spaces.push([x - r - 2, y - r - 2, x + r + 2, y + r + 2]); const [mx, my] = spotOn(view, x, y); view.named?.push({ x: mx, y: my, half: r + 2, size: r * 2 + 4 }); }

    // The towns, from near enough, off every name there is (towns.js).
    if (view.k >= TOWNS_FROM) {
      const said = new Map((open ? open.provinces : model.provinces).filter((one) => !unnamed.has(one) && seen(one.shape.box, view)).map(({ name, shape }) => [name, put(shape.name[0], shape.name[1])]));
      paintTowns(g, view, townsAt(view, townList(redraw), { taken: [...spaces, ...inside, ...standing], said }));
      g.textAlign = "center"; g.textBaseline = "middle";
    }

    if (view.k > PROVINCE_LINES || open) {
      for (const { id, name, at } of places) {
        const province = model.province.get(id);
        if (!province || (open && province.holder !== land)) continue;
        const spot = at || (holesOf(province)[1] ? [holesOf(province)[1].x, holesOf(province)[1].y] : province.shape.name), [x, y] = put(spot[0], spot[1]);
        dot(g, x, y);
        g.font = `700 12px ${FONT}`; g.textAlign = "left"; g.lineWidth = 3; g.strokeStyle = "rgba(16,22,27,.8)"; g.strokeText(name, x + 9, y); g.fillStyle = "#fff"; g.fillText(name, x + 9, y); g.textAlign = "center";
      }
      if (him) dot(g, hisX, hisY, { him: true });
    }
    for (const mark of wounded) { g.globalAlpha = open && mark.holder !== land ? (ground ? 0.45 : 1 - quiet * 0.7) : 1; badge(g, mark.x, mark.y, mark.size, mark); const [mx, my] = spotOn(view, mark.x, mark.y); view.named?.push({ x: mx, y: my, half: mark.size, size: mark.size * 2 }); }
    g.globalAlpha = 1;

    if (picked && unnamed.has(picked) && nearest(picked.shape.box, view, view.width / 2)) drawTag(g, view, picked.name, picked.shape, lift * 6);
    if (hover && hover !== picked && nearest(hover.shape.box, view, pointer ? pointer[0] : view.width / 2)) {
      const country = model.country.get(hover.holder || ""), value = shade && (!open || hover.holder === land) ? coloured.spread.of(hover)?.value : undefined, own = Boolean(open) || view.k > PROVINCE_LINES;
      if (value !== undefined) drawTag(g, view, `${own || !country ? hover.name : `${hover.name}, ${names(country.name)}`}: ${coloured.layer.say(value)}`, hover.shape);
      else if (unnamed.has(hover) && own) drawTag(g, view, hover.name, hover.shape);
      else if (country && unnamed.has(country)) drawTag(g, view, names(country.name), { box: country.main });
    }
  };

  if (part !== "words") for (const turn of turns) landOn(turn);
  if (part === "land") return turns;
  for (const turn of turns) wordsOn(turn);
  namedRound(turns);
  const { named, homeAt, homeName, netAt } = turns[0];
  Object.assign(view, { named, homeAt, homeName, netAt });
  return turns;
};
const NONE = new Map(), NOBODY_ELSE = new Set();

// One mark a country from far off, and one a province close up.
const marksOf = (model, view, hurt, { open, picked, lift, phone, staged }) => {
  const by = new Map(), marks = [];
  for (const [id, one] of hurt) { const province = model.province.get(id); if (!province || (one.war && staged.has(id))) continue; if (!by.has(province.holder)) by.set(province.holder, []); by.get(province.holder).push({ province, ...one, war: Boolean(one.war) }); }
  const at = ({ shape: { name: [x, y] } }) => putOn(view, x, y);
  for (const [holder, all] of by) {
    if (holder !== open?.name && view.k < 0.16) {
      const fought = all.filter(({ war }) => war), { province, damage } = (fought.length ? fought : all).reduce((a, b) => (a.province.shape.name[2] > b.province.shape.name[2] ? a : b)), [x, y] = at(province);
      marks.push({ x, y, size: phone ? 9 : 11, war: fought.length > 0, damage, holder });
    } else for (const { province, war, damage } of all) {
      const half = province.shape.name[2] * view.k, size = Math.max(8, Math.min(13, half * 0.5)), [x, y] = at(province);
      marks.push({ x, y: y - (province === picked ? lift * 5 : 0) - (half > 17 ? size + 13 : 0), size, war, damage, holder });
    }
  }
  return marks.filter(({ x, y }) => x > -20 && x < view.width + 20 && y > -20 && y < view.height + 20);
};

// From this near he is looking at a part of the world, and not at all of it.
export const CLOSE_BY = 0.14;
// Whether a province is big enough on the screen to be clicked itself, before its country has been opened.
export const direct = ({ shape: { box } }, view) => view.k > CLOSE_BY && Math.min(box[2] - box[0], box[3] - box[1]) * view.k > 54;
