/*! Open Historia — the flat Political map, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A dark sea and flat land: one colour a country, its name, and the provinces of the one he has opened, with the one he has picked
// lifted out (HazePURPLEx, 2026-12-23: "a simple sleek design, easy modern, easy to click, clear on the eyes like your example").
// Carried over from Claude A's example (docs/integration/regions/screen/source/page.html). It draws what it is given and keeps
// nothing but the paths it has made; flatMap.js says when.

export const PALETTE = Object.freeze(["#4d7ea3", "#3f8a80", "#8a8f4a", "#b98a4e", "#ad6448", "#5f9159", "#7d8b96", "#a4555c"]);
export const SEA = "#10161b", PICKED = "#ffc04a", NOBODY = "#3a444c", UNKNOWN = "#2a333b", DIM = 0.72;
const FONT = "Figtree, system-ui, sans-serif";

const parts = (hex) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
export const mix = (from, to, share) => { const a = parts(from), b = parts(to); return `#${a.map((value, at) => Math.round(value + (b[at] - value) * share).toString(16).padStart(2, "0")).join("")}`; };
const isBright = (hex) => { const [r, g, b] = parts(hex); return r * 0.3 + g * 0.59 + b * 0.11 > 140; };
const DARK = PALETTE.map((colour) => mix(colour, SEA, DIM));
export const colourOf = (model, name, lit = true) => { const at = model.colour(name); return at < 0 ? NOBODY : (lit ? PALETTE : DARK)[at]; };

// A stat's colours over the provinces it is known for: dark to light, or two sides with grey between them. `value`: a province's id
// to a number, or null. The reader of a colour: a province → its colour.
export const shadeOf = (layer, provinces) => {
  const known = provinces.map(({ id }) => layer.value(id)).filter(Number.isFinite), low = Math.min(...known), high = Math.max(...known);
  return ({ id }) => {
    const value = layer.value(id);
    if (!Number.isFinite(value)) return UNKNOWN;
    if (layer.kind === "two sides") { const to = Math.max(-1, Math.min(1, (value - (layer.middle ?? 50)) / (layer.spread ?? 12))); return to < 0 ? mix("#59636b", "#4f9bea", -to) : mix("#59636b", "#f0b23e", to); }
    return mix("#4a4230", PICKED, high > low ? Math.sqrt((value - low) / (high - low)) : 0.5);
  };
};

// --- Paths -----------------------------------------------------------------------------------------------------------------
const drawn = new WeakMap();
const pathsOf = (shape) => { let one = drawn.get(shape); if (!one) { one = {}; drawn.set(shape, one); } return one; };
const ringPath = (rings) => {
  const path = new Path2D();
  for (const ring of rings) { path.moveTo(ring[0], ring[1]); for (let at = 2; at < ring.length; at += 2) path.lineTo(ring[at], ring[at + 1]); path.closePath(); }
  return path;
};
const linePath = (arcs, list) => {
  const path = new Path2D();
  for (const arc of list) { const points = arcs[arc]; path.moveTo(points[0], points[1]); for (let at = 2; at < points.length; at += 2) path.lineTo(points[at], points[at + 1]); }
  return path;
};
export const landPath = (shape, far = false) => (far ? pathsOf(shape).far ??= ringPath(shape.far) : pathsOf(shape).near ??= ringPath(shape.near));

// Under this many pixels to a kilometre the borders are drawn from far off, and provinces and small names are left out.
export const FAR_SCALE = 0.085, PROVINCE_LINES = 0.1, PROVINCE_NAMES = 0.16;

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
const drawName = (g, view, text, [x, y, half], { most, least, weight, shade = 1, lift = 0 }) => {
  const fits = nameSize(text, half * view.k, most, least);
  if (!fits) return false;
  const px = (x - view.x) * view.k + view.width / 2, py = (y - view.y) * view.k + view.height / 2 - lift;
  if (px < -90 || px > view.width + 90 || py < -24 || py > view.height + 24) return true;
  g.font = `${weight} ${fits.size.toFixed(1)}px ${FONT}`;
  g.globalAlpha = shade;
  fits.lines.forEach((line, at) => g.fillText(line, px, py + (at - (fits.lines.length - 1) / 2) * fits.size * 1.12));
  g.globalAlpha = 1;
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

// `view`: { x, y, k (pixels to a kilometre), width, height, ratio }. `state`: { land: the country opened, by name, or null; pick: a
// province's id or null; hover: a province or null; layer: a stat to colour by, or null; lift: 0 to 1, how far the picked one is out;
// names: a country's name as it is shown; phone }.
export const paint = (g, model, view, state) => {
  const { land, pick, hover, layer, lift = 1, phone = false, names = (name) => name } = state;
  const far = view.k < FAR_SCALE, px = 1 / view.k, k = view.k * view.ratio;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = SEA;
  g.fillRect(0, 0, view.width * view.ratio, view.height * view.ratio);
  g.setTransform(k, 0, 0, k, (view.width / 2) * view.ratio - view.x * k, (view.height / 2) * view.ratio - view.y * k);
  g.lineJoin = "round"; g.lineCap = "round";
  const open = land ? model.country.get(land) : null, picked = pick ? model.province.get(pick) : null;

  for (const country of model.countries) {
    if (!seen(country.shape.box, view, 60)) continue;
    g.fillStyle = colourOf(model, country.name, !open || country === open);
    g.fill(landPath(country.shape, far));
  }
  const lines = pathsOf(model);
  g.strokeStyle = SEA;
  g.lineWidth = (view.k > 0.12 ? 1.6 : 0.9) * px;
  g.stroke(far ? lines.edgeFar ??= linePath(model.shapes.far, model.between) : lines.edge ??= linePath(model.shapes.near, model.between));

  const shade = open && layer ? shadeOf(layer, open.provinces) : null;
  if (shade) for (const province of open.provinces) if (seen(province.shape.box, view)) { g.fillStyle = shade(province); g.fill(landPath(province.shape)); }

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

  if (picked) {
    const up = lift * (phone ? 5 : 8), path = landPath(picked.shape);
    g.save(); g.translate(0, up * px * 0.8); g.fillStyle = g.strokeStyle = "#05080a"; g.lineWidth = 2 * px; g.fill(path); g.stroke(path); g.restore();
    g.save(); g.translate(0, -up * px * 0.5); g.fillStyle = shade ? shade(picked) : PICKED; g.fill(path); g.strokeStyle = "#fff"; g.lineWidth = 2.2 * px; g.stroke(path); g.restore();
  }

  g.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
  const unnamed = new Set();
  for (const country of model.countries) if (country.name && country !== open && !drawName(g, view, names(country.name), country.shape.name, { most: 26, least: 9.5, weight: 700, shade: open ? 0.35 : 0.95 })) unnamed.add(country);
  if (open) for (const province of open.provinces) {
    const mine = province === picked, under = mine && !shade ? PICKED : shade ? shade(province) : "#000000", [x, y, half] = province.shape.name;
    g.fillStyle = (shade || mine) && isBright(under) ? "#12171c" : "#fff";
    if (!drawName(g, view, province.name, [x, y, half * 1.12], { most: 17, least: 8.5, weight: mine ? 800 : 600, lift: mine ? lift * 4 : 0 })) unnamed.add(province);
  } else if (view.k > PROVINCE_NAMES) for (const province of model.provinces) if (seen(province.shape.box, view)) {
    const [x, y, half] = province.shape.name;
    drawName(g, view, province.name, [x, y, half * 0.8], { most: 13, least: 10, weight: 600, shade: 0.8 });
  }
  if (picked && unnamed.has(picked)) drawTag(g, view, picked.name, picked.shape, lift * 6);
  if (hover && hover !== picked) {
    const country = model.country.get(hover.holder || "");
    if (unnamed.has(hover)) drawTag(g, view, hover.name, hover.shape); else if (country && unnamed.has(country)) drawTag(g, view, names(country.name), country.shape);
  }
};

// Whether a province is big enough on the screen to be clicked itself, before its country has been opened.
export const direct = ({ shape: { box } }, view) => view.k > 0.14 && Math.min(box[2] - box[0], box[3] - box[1]) * view.k > 54;
