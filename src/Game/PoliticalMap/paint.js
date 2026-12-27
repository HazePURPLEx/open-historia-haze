/*! Open Historia — the flat Political map, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A dark sea and flat land: one colour a country, its name, and the provinces of the one he has opened, with the one he has picked
// lifted out (HazePURPLEx, 2026-12-23: "a simple sleek design, easy modern, easy to click, clear on the eyes like your example").
// Carried over from Claude A's example (docs/integration/regions/screen/source/page.html). It draws what it is given and keeps
// nothing but the paths it has made; flatMap.js says when.
import { paintTowns, townList, TOWNS_FROM, townsAt } from "./towns.js";
import { badge, dot, fight, holesOf, scar } from "./marks.js";
import { areaShape } from "./model.js";
import { netMarksAt, paintNetMarks } from "./netMarks.js";
import { namedRound, turnsOf } from "./round.js";

export const PALETTE = Object.freeze(["#4d7ea3", "#3f8a80", "#8a8f4a", "#b98a4e", "#ad6448", "#5f9159", "#7d8b96", "#a4555c"]);
export const SEA = "#10161b", PICKED = "#ffc04a", NOBODY = "#3a444c", UNKNOWN = "#2a333b", DIM = 0.72;
const FONT = "Figtree, system-ui, sans-serif";

const parts = (hex) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
export const mix = (from, to, share) => { const a = parts(from), b = parts(to); return `#${a.map((value, at) => Math.round(value + (b[at] - value) * share).toString(16).padStart(2, "0")).join("")}`; };
const isBright = (hex) => { const [r, g, b] = parts(hex); return r * 0.3 + g * 0.59 + b * 0.11 > 140; };
const DARK = PALETTE.map((colour) => mix(colour, SEA, DIM));
export const colourOf = (model, name, lit = true) => { const at = model.colour(name); return at < 0 ? NOBODY : (lit ? PALETTE : DARK)[at]; };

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
// The whole world by a stat: one path for each colour of it, kept with what was coloured.
const worldPaths = (model, shaded, far) => {
  const own = pathsOf(shaded), key = far ? "far" : "near";
  if (own.model !== model) { own.model = model; own.near = own.far = null; }
  if (own[key]) return own[key];
  const by = new Map();
  for (const province of model.provinces) { const colour = shaded.shade(province), path = landPath(province.shape, far); if (by.has(colour)) by.get(colour).addPath(path); else { const all = new Path2D(); all.addPath(path); by.set(colour, all); } }
  return (own[key] = by);
};
export const landPath = (shape, far = false) => (far ? pathsOf(shape).far ??= ringPath(shape.far) : pathsOf(shape).near ??= ringPath(shape.near));

// Under this many pixels to a kilometre the borders are drawn from far off, and provinces and small names are left out.
export const FAR_SCALE = 0.085, PROVINCE_LINES = 0.1, PROVINCE_NAMES = 0.16;

// Over the Atlas's ground the countries are a light wash from far off, and none where he has one open or can see its hills: that ground is what he
// is there to look at. A stat keeps its colours as near as a city, and lets the streets through. (Docs: one-map/plan.md, point 4, and its pictures.)
const between = (low, value, high) => Math.max(low, Math.min(high, value));
export const washOf = (k, { land = null, stat = false } = {}) => (stat ? 0.92 - 0.57 * between(0, Math.log2(k / 1.5) / 4, 1) : land ? 0 : 0.4 * between(0, 1 - Math.log2(k / 0.07) / 4, 1));
// How strong he is in a place, on the map: a gold edge inside its border, in three steps (runtime/regions/his/hisPlaces.js, hisMark). Pixels wide, a country
// of the whole world and a region; thinner on one that is small on the screen, so that its own colour still shows inside.
export const STRONG_EDGE = Object.freeze({ country: [0, 1, 2, 3.2], region: [0, 1.3, 2.8, 5] });
export const strongEdge = (step, { near = false, small = Infinity } = {}) => Math.max(0.8, (near ? STRONG_EDGE.region : STRONG_EDGE.country)[step] * Math.min(1, small / 85));

// A picked place is gold while he can see it as a place; one that has outgrown the window goes back to its own colour, or there is nothing but gold (B-481).
export const goldOf = (box, { k, width, height }) => 1 - between(0, Math.log2((Math.min(box[2] - box[0], box[3] - box[1]) * k) / Math.min(width, height)), 1);

const seen = (box, { x, y, k, width, height }, margin = 0) => (box[2] - x) * k + width / 2 > -margin && (box[0] - x) * k + width / 2 < width + margin && (box[3] - y) * k + height / 2 > -margin && (box[1] - y) * k + height / 2 < height + margin;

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
const drawName = (g, view, text, [x, y, half], { most, least, weight, shade = 1, lift = 0, taken = null, edge = false }) => {
  const fits = nameSize(text, half * view.k, most, least);
  if (!fits) return false;
  const px = (x - view.x) * view.k + view.width / 2, py = (y - view.y) * view.k + view.height / 2 - lift;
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
const drawTag = (g, view, text, { box }, lift = 0) => {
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
//   ground              the Atlas is under it; redraw(), called once the towns' names are here
//   lift                0 to 1, how far the picked one is out; names(country), its name as it is shown; phone
//   off                 what stands over the map, [left, top, right, bottom] each, in pixels: no name is begun under it
//   pointer             where the pointer is on the screen, [x, y], or null
// The map goes round (round.js): what is drawn is drawn for each turn of the world on the screen, all the land first and then what is written on it.
// Gives those turns as views, each with where its names and marks are: `named`, `homeAt`, `netAt`; the first is `view`'s own, which has them too.
const STICKS_OUT = 90;
export const paint = (g, model, view, state) => {
  const { land, pick, hover, coloured = null, hurt = NONE, wars = false, him = null, places = [], scene = null, ground = false, taken = NONE, recolour = NONE, beside = NOBODY_ELSE, pulse = null, strong = null, wired = null, redraw, lift = 1, phone = false, off = [], pointer = null, names = (name) => name } = state;
  const far = view.k < FAR_SCALE, px = 1 / view.k, k = view.k * view.ratio;
  g.setTransform(1, 0, 0, 1, 0, 0);
  // (`ground`: the Atlas is under it, with a sea of its own.)
  if (ground) g.clearRect(0, 0, view.width * view.ratio, view.height * view.ratio); else { g.fillStyle = SEA; g.fillRect(0, 0, view.width * view.ratio, view.height * view.ratio); }
  const wash = ground ? washOf(view.k, { land, stat: Boolean(coloured?.shade) }) : 1;
  const open = land ? model.country.get(land) : null, picked = pick ? model.province.get(pick) : null;
  const shade = coloured?.shade || null, lit = (country) => (open ? country === open || beside.has(country.name) : !wars);
  const tint = (name, bright = true) => (recolour.has(name) ? (bright ? recolour.get(name) : mix(recolour.get(name), SEA, DIM)) : colourOf(model, name, bright));
  const staged = (shade ? null : scene?.staged(view, land)) || NOBODY_ELSE;
  const gold = picked && !shade ? goldOf(picked.shape.box, view) : 1, pickedColour = gold === 1 ? PICKED : gold ? mix(PICKED, tint(picked.holder), 1 - gold) : tint(picked.holder);
  const spaces = [...off], inside = [...off], turns = turnsOf(view, { east: model.shapes.east, past: STICKS_OUT }), middle = (box, view) => ((box[0] + box[2]) / 2 - view.x) * view.k + view.width / 2;
  // (Of a place that is on the screen twice, the one its label is on: the nearest to the pointer, or to the middle.)
  const nearest = (box, view, to) => turns.every((other) => Math.abs(middle(box, view) - to) <= Math.abs(middle(box, other) - to));

  const landOn = (view) => {
    g.setTransform(k, 0, 0, k, (view.width / 2) * view.ratio - view.x * k, (view.height / 2) * view.ratio - view.y * k);
    g.lineJoin = "round"; g.lineCap = "round";
    const hurtOnes = [...hurt.keys()].map((id) => model.province.get(id)).filter((province) => province && seen(province.shape.box, view));

    g.globalAlpha = wash;
    if (!wash || (ground && shade && open)) { /* the ground itself */ } else if (shade && !open) for (const [colour, path] of worldPaths(model, coloured, far)) { g.fillStyle = colour; g.fill(path); }
    else for (const country of model.countries) {
      if (!seen(country.shape.box, view, 60)) continue;
      g.fillStyle = tint(country.name, lit(country));
      g.fill(landPath(country.shape, far));
    }
    if (wars && !open) for (const province of hurtOnes) { g.fillStyle = tint(province.holder); g.fill(landPath(province.shape)); }
    g.globalAlpha = 1;
    const lines = pathsOf(model);
    g.strokeStyle = SEA;
    g.lineWidth = (view.k > 0.12 ? 1.6 : 0.9) * px;
    if (ground) g.globalAlpha = 0.8;
    g.stroke(far ? lines.edgeFar ??= linePath(model.shapes.far, model.between) : lines.edge ??= linePath(model.shapes.near, model.between));

    g.globalAlpha = wash;
    if (shade && open) for (const province of open.provinces) if (seen(province.shape.box, view)) { g.fillStyle = shade(province); g.fill(landPath(province.shape)); }
    g.globalAlpha = 1;
    if (!shade) {
      if (ground) g.globalAlpha = 0.5;
      for (const [area, who] of taken) {
        const shape = areaShape(model.shapes, area);
        if (!shape || !seen(shape.box, view)) continue;
        g.fillStyle = tint(who, !open || who === open.name || beside.has(who)); g.fill(landPath(shape));
        if (view.k > PROVINCE_LINES) { g.strokeStyle = SEA; g.globalAlpha = 0.35; g.lineWidth = px; g.stroke(landPath(shape)); g.globalAlpha = ground ? 0.5 : 1; }
      }
      g.globalAlpha = 1;
      scene?.ground(g, px);
    }

    if (hover && hover !== picked) {
      const own = hover.holder === (land ?? NaN) || direct(hover, view);
      g.fillStyle = own ? "rgba(255,255,255,.2)" : "rgba(255,255,255,.13)";
      const shape = own ? hover.shape : model.country.get(hover.holder || "")?.shape;
      if (shape) g.fill(landPath(shape, far && !own));
    }

    const inner = (name) => (lines.inner ??= new Map()).get(name) ?? (lines.inner.set(name, linePath(model.shapes.near, model.within.get(name) || [])), lines.inner.get(name));
    g.strokeStyle = SEA;
    g.lineWidth = 1.3 * px;
    if (open) g.stroke(inner(open.name));
    else if (view.k > PROVINCE_LINES) {
      g.globalAlpha = Math.min(0.75, (view.k - PROVINCE_LINES) * 6);
      for (const country of model.countries) if (seen(country.shape.box, view)) g.stroke(inner(country.name));
      g.globalAlpha = 1;
    }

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
    const wounds = (province, path, quiet) => { const { war, damage } = hurt.get(province.id); scar(g, province, path, damage, px, { burning: Boolean(war), quiet }); if (war && !(shade && province.holder === land) && !staged.has(province.id)) fight(g, path, px, quiet); };
    for (const province of hurtOnes) if (province !== picked) wounds(province, landPath(province.shape), Boolean(open && province.holder !== land) || Boolean(shade));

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
    const X = (x) => (x - view.x) * view.k + view.width / 2, Y = (y) => (y - view.y) * view.k + view.height / 2;
    const unnamed = new Set();
    // (Where the names and marks are, on the map: the counters of a war and his robots keep off them, warScene.js and squads.js.)
    view.named = scene || state.robots?.size || state.life?.length ? [] : null;
    const carried = new Map();
    for (const country of model.countries) {
      if (!country.name || country === open) continue;
      const had = spaces.length;
      if (!drawName(g, view, names(country.name), country.shape.name, { most: 26, least: 9.5, weight: 700, shade: open ? 0.35 : 0.95, edge: ground || (Boolean(shade) && !open), taken: spaces })) unnamed.add(country);
      else if (spaces.length > had) carried.set(country.name, spaces.at(-1));
    }
    // His own country always has its name, beside it where it is too small to carry it, and a press on that name opens it (flatMap.js).
    const his = !open && state.home ? model.country.get(state.home) : null;
    view.homeAt = null; view.homeName = his?.name || "";
    if (his) {
      const box = his.main, x = X((box[0] + box[2]) / 2), y = Y(box[1]), text = names(his.name);
      if (unnamed.has(his) && far) {
        g.font = `700 11px ${FONT}`;
        const wide = g.measureText(text).width;
        g.lineWidth = 3; g.strokeStyle = "rgba(16,22,27,.85)"; g.strokeText(text, x - wide / 2 - 6, y + 2); g.fillStyle = "#fff"; g.fillText(text, x - wide / 2 - 6, y + 2);
        unnamed.delete(his);
        spaces.push([x - wide - 9, y - 7, x - 3, y + 9]);
        view.homeAt = [Math.min(x - wide - 12, X(box[0]) - 8), y - 10, Math.max(x, X(box[2])) + 8, Y(box[3]) + 8];
      } else view.homeAt = [X(box[0]) - 10, y - 10, X(box[2]) + 10, Y(box[3]) + 10];
    }
    // (The picked one's name first, then the ones with the most room: a name that would run into one of those is left for the pointer to tell.)
    if (open) for (const province of [...open.provinces].sort((a, b) => (b === picked) - (a === picked) || b.shape.name[2] - a.shape.name[2])) {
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
    const wounded = marksOf(model, view, hurt, { open, picked, lift, phone, staged }), standing = him ? [[X(him.x) - 9, Y(him.y) - 9, X(him.x) + 9, Y(him.y) + 9]] : [];
    const onNet = view.netAt = wired?.size ? netMarksAt(view, model, wired, { named: carried, taken: [...spaces, ...inside, ...standing, ...wounded.map(({ x, y, size }) => [x - size, y - size, x + size, y + size])] }) : [];
    paintNetMarks(g, onNet, (name) => Boolean(open) && name !== land);
    for (const { x, y, r } of onNet) { spaces.push([x - r - 2, y - r - 2, x + r + 2, y + r + 2]); view.named?.push({ x: (x - view.width / 2) / view.k + view.x, y: (y - view.height / 2) / view.k + view.y, half: r + 2, size: r * 2 + 4 }); }

    // The towns, from near enough, off every name there is (towns.js).
    if (view.k >= TOWNS_FROM) {
      const said = new Map((open ? open.provinces : model.provinces).filter((one) => !unnamed.has(one) && seen(one.shape.box, view)).map(({ name, shape }) => [name, [X(shape.name[0]), Y(shape.name[1])]]));
      paintTowns(g, view, townsAt(view, townList(redraw), { taken: [...spaces, ...inside, ...standing], said }));
      g.textAlign = "center"; g.textBaseline = "middle";
    }

    if (view.k > PROVINCE_LINES || open) {
      for (const { id, name, at } of places) {
        const province = model.province.get(id);
        if (!province || (open && province.holder !== land)) continue;
        const spot = at || (holesOf(province)[1] ? [holesOf(province)[1].x, holesOf(province)[1].y] : province.shape.name), x = X(spot[0]), y = Y(spot[1]);
        dot(g, x, y);
        g.font = `700 12px ${FONT}`; g.textAlign = "left"; g.lineWidth = 3; g.strokeStyle = "rgba(16,22,27,.8)"; g.strokeText(name, x + 9, y); g.fillStyle = "#fff"; g.fillText(name, x + 9, y); g.textAlign = "center";
      }
      if (him) dot(g, X(him.x), Y(him.y), { him: true });
    }
    for (const mark of wounded) { g.globalAlpha = open && mark.holder !== land ? 0.45 : 1; badge(g, mark.x, mark.y, mark.size, mark); view.named?.push({ x: (mark.x - view.width / 2) / view.k + view.x, y: (mark.y - view.height / 2) / view.k + view.y, half: mark.size, size: mark.size * 2 }); }
    g.globalAlpha = 1;

    if (picked && unnamed.has(picked) && nearest(picked.shape.box, view, view.width / 2)) drawTag(g, view, picked.name, picked.shape, lift * 6);
    if (hover && hover !== picked && nearest(hover.shape.box, view, pointer ? pointer[0] : view.width / 2)) {
      const country = model.country.get(hover.holder || ""), value = shade && (!open || hover.holder === land) ? coloured.spread.of(hover)?.value : undefined, own = Boolean(open) || view.k > PROVINCE_LINES;
      if (value !== undefined) drawTag(g, view, `${own || !country ? hover.name : `${hover.name}, ${names(country.name)}`}: ${coloured.layer.say(value)}`, hover.shape);
      else if (unnamed.has(hover) && own) drawTag(g, view, hover.name, hover.shape);
      else if (country && unnamed.has(country)) drawTag(g, view, names(country.name), { box: country.main });
    }
  };

  for (const turn of turns) landOn(turn);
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
  const at = ({ shape: { name: [x, y] } }) => [(x - view.x) * view.k + view.width / 2, (y - view.y) * view.k + view.height / 2];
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
