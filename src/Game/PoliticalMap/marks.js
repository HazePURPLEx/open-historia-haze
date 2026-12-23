/*! Open Historia — damage, warzones and marks on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a war leaves on a province: burnt ground, stripes while it is fought over, and a small mark that is seen from far off.
// Carried over from Claude A's example (docs/integration/regions/screen/source/page.html: scar, fight, badge). Each takes the canvas
// with the map's own scale on it (`px`: how many km a pixel is), but for `badge` and `dot`, which take places on the screen.
import { areaOf, inside } from "./geometry.js";

export const RED = "#d9483b";
const HOLES = 34;
// Always the same marks for the same province: numbers from its own number.
const drawn = (seed) => { let at = seed | 0; return () => { at = (Math.imul(at ^ (at >>> 15), 2246822519) + 0x9e3779b9) | 0; return ((at ^ (at >>> 13)) >>> 0) / 4294967296; }; };

// A soft mark, thick in the middle and gone at the edge, made once: { size, r, g, b, thick(0 at the middle to 1 at the edge) }.
const stamps = new Map();
const stampOf = (key, [red, green, blue], middle) => {
  if (stamps.has(key)) return stamps.get(key);
  const size = 64, canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d"), image = g.createImageData(size, size);
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const far = Math.hypot(x - 31.5, y - 31.5) / 32, thick = far >= 1 ? 0 : far < middle ? 1 - (far / middle) * 0.5 : 0.5 * (1 - (far - middle) / (1 - middle)), at = (y * size + x) * 4;
    image.data[at] = red; image.data[at + 1] = green; image.data[at + 2] = blue; image.data[at + 3] = Math.round(thick * 255);
  }
  g.putImageData(image, 0, 0);
  stamps.set(key, canvas);
  return canvas;
};
export const soot = () => stampOf("soot", [8, 10, 12], 0.45);
export const fire = () => stampOf("fire", [255, 150, 50], 0.3);
export const flash = () => stampOf("flash", [255, 238, 200], 0.25);
export const smoke = () => stampOf("smoke", [70, 76, 82], 0.5);

// Places inside a province where its marks go: { x, y, size, glow }, kept with its shape.
const holes = new WeakMap();
export const holesOf = (province) => {
  const { shape } = province;
  if (holes.has(shape)) return holes.get(shape);
  const { box, near } = shape, wide = box[2] - box[0], high = box[3] - box[1], next = drawn(province.index * 7919 + 17), out = [];
  // (As big as the ground it has: a long thin province has small ones.)
  const reach = Math.max(4, Math.min(shape.name[2] || Infinity, Math.sqrt(Math.abs(near.reduce((sum, ring) => sum + areaOf(ring), 0)) / 2) * 0.6));
  for (let tries = 0; tries < 600 && out.length < HOLES; tries += 1) { const x = box[0] + next() * wide, y = box[1] + next() * high; if (inside(near, x, y)) out.push({ x, y, size: reach * (0.1 + next() * next() * 0.34), glow: next() }); }
  holes.set(shape, out);
  return out;
};

// Burnt ground, `damage` 0 to 100. `quiet`: behind something else he is looking at.
export const scar = (g, province, path, damage, px, { burning = false, quiet = false } = {}) => {
  if (!(damage > 0)) return;
  g.save();
  g.clip(path);
  g.globalAlpha = (quiet ? 0.5 : 1) * (0.06 + (damage / 100) * 0.22);
  g.fillStyle = "#0a0d10";
  g.fill(path);
  for (const { x, y, size, glow } of holesOf(province).slice(0, Math.ceil((damage / 100) * HOLES))) {
    g.globalAlpha = quiet ? 0.35 : 0.72;
    g.drawImage(soot(), x - size, y - size * 0.8, size * 2, size * 1.6);
    if (quiet || glow <= 0.62 || !(burning || damage > 55)) continue;
    const lit = Math.max(size * 0.16, 2.2 * px);
    g.globalAlpha = 0.75;
    g.drawImage(fire(), x - lit, y - lit, lit * 2, lit * 2);
  }
  g.restore();
};

// Red stripes and a red edge on land being fought over.
let tile = null;
const stripes = (g) => {
  if (!tile) {
    tile = document.createElement("canvas"); tile.width = tile.height = 16;
    const t = tile.getContext("2d");
    t.strokeStyle = RED; t.lineWidth = 5.6;
    for (const at of [-16, 0, 16]) { t.beginPath(); t.moveTo(at - 2, 18); t.lineTo(at + 18, -2); t.stroke(); }
  }
  return g.createPattern(tile, "repeat");
};
export const fight = (g, path, px, quiet = false) => {
  const pattern = stripes(g);
  pattern.setTransform(new DOMMatrix().scale(px * 0.8));
  g.save();
  g.globalAlpha = quiet ? 0.55 : 0.95;
  g.fillStyle = pattern;
  g.fill(path);
  g.restore();
  g.strokeStyle = RED;
  g.lineWidth = 1.8 * px;
  g.stroke(path);
};

// Crossed swords for a warzone; a ring, as full as it is damaged, for one the war has left.
export const badge = (g, x, y, size, { war = false, damage = 60 } = {}) => {
  g.save();
  g.translate(x, y); g.scale(size / 12, size / 12);
  g.beginPath(); g.arc(0, 0, 12, 0, 6.3); g.fillStyle = war ? "#b9352a" : "#20272d"; g.fill();
  g.lineWidth = 1.8; g.strokeStyle = "#fff"; g.stroke();
  g.lineCap = "round"; g.lineJoin = "round";
  if (war) for (const side of [1, -1]) { g.save(); g.scale(side, 1); g.lineWidth = 2.1; g.beginPath(); g.moveTo(-6, -6); g.lineTo(5.6, 5.6); g.moveTo(1.4, 5.2); g.lineTo(5.2, 1.4); g.stroke(); g.restore(); }
  else { g.lineWidth = 3.2; g.strokeStyle = "#4a545c"; g.beginPath(); g.arc(0, 0, 6.6, 0, 6.3); g.stroke(); g.strokeStyle = "#ff9a3c"; g.beginPath(); g.arc(0, 0, 6.6, -1.571, -1.571 + 6.283 * Math.max(0.06, damage / 100)); g.stroke(); }
  g.restore();
};
// A place: him, in gold, or a city built since the game began, in white.
export const dot = (g, x, y, { him = false } = {}) => {
  g.beginPath(); g.arc(x, y, him ? 7.5 : 5.5, 0, 6.3); g.fillStyle = him ? "#10161b" : "#fff"; g.fill();
  if (him) { g.lineWidth = 2; g.strokeStyle = "#fff"; g.stroke(); }
  g.beginPath(); g.arc(x, y, him ? 4.2 : 2.6, 0, 6.3); g.fillStyle = him ? "#ffc04a" : "#12171c"; g.fill();
};
