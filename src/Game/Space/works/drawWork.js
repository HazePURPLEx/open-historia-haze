/*! Open Historia — what each great work looks like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One way of drawing each (runtime/space/age/works.js), for its picture on a card and for the map beside its star (zoom/worksOn.js). Flat colours only: light is
// a few shapes laid over one another. `turn` is where it stands in its own movement, from 0 to 1; under Reduce motion it is always the same.
//
//   DRAWS[key](g, { x, y, size, turn, built, star })    `x`, `y` its middle on the canvas; `size` half its height in pixels; `built` 0 to 1: how much of it stands
//
// Those of ROUND go round their star or down into it: `x`, `y` is the middle of the star and `size` how large the star is; `star` whether they draw it as well.
//
const TAU = Math.PI * 2, STEEL = "#aeb7be", DARK = "#59636c", DEEP = "#2b3238", LAMP = "#fff3d2", GOLD = "#e9b85c";
const shape = (g, colour, points) => { g.fillStyle = colour; g.beginPath(); points.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const dot = (g, colour, x, y, r) => { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
// A light that falls off: so many discs, each fainter and wider.
export const glow = (g, tint, x, y, r, much = 1) => { for (const [wide, by] of [[3.4, 0.06], [2.5, 0.08], [1.8, 0.14], [1.35, 0.24]]) dot(g, `rgba(${tint},${by * much})`, x, y, r * wide); };

const oval = (g, colour, x, y, w, h, wide = 0, from = 0, to = TAU) => { g.beginPath(); g.ellipse(x, y, Math.max(0.1, w), Math.max(0.1, h), 0, from, to); if (wide) { g.strokeStyle = colour; g.lineWidth = wide; g.stroke(); } else { g.fillStyle = colour; g.fill(); } };
const line = (g, colour, wide, points) => { g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); points.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const box = (g, colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
// The same dice for the same thing each time, so that nothing jumps about.
const cast = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const ownStar = (g, x, y, r) => { glow(g, "255,206,120", x, y, r, 1.2); dot(g, "#ffe6ae", x, y, r); };
// Only outside the star: for what goes behind it.
const behind = (g, x, y, r, draw) => { g.save(); g.beginPath(); g.rect(x - r * 20, y - r * 20, r * 40, r * 40); g.arc(x, y, r, 0, TAU, true); g.clip("evenodd"); draw(); g.restore(); };
// What is not there yet, as its builders have it before them.
const PLAN = "rgba(214,165,75,.55)", planned = (g, draw) => { g.save(); g.setLineDash([3, 4]); draw(); g.restore(); };
const raised = (g, { x, y, size, built }, wide, draw) => { const up = y + size - 2 * size * built; g.save(); g.beginPath(); g.rect(x - size * wide, up, size * wide * 2, size * 3); g.clip(); draw(); g.restore(); if (built < 1) for (const side of [-0.8, 0.8]) { dot(g, GOLD, x + side * size, up, Math.max(1, size * 0.02)); planned(g, () => line(g, PLAN, 1, [[x + side * size, up], [x + side * size, up - size * 0.22]])); } };

export const ROUND = Object.freeze({ ring: 3.1, well: 3.4, cage: 2.2, crown: 3.4 });
export const DRAWS = Object.freeze({
  // A tower with neither ground nor top: one long spindle hung with rings, and the lamp in a cage at its head, throwing a beam each way.
  lighthouse: (g, { x, y, size, turn, built }) => {
    const top = y - size, foot = y + size, w = size * 0.11, lamp = top + size * 0.24, up = foot - (foot - top) * built, whole = built >= 1;
    // (Its beams turn about it: long where they go across, short and wide as they swing towards him.)
    if (whole) for (const side of [0, Math.PI]) { const at = turn * TAU + side, long = Math.cos(at) * size * 5.2, wide = size * (0.34 + 0.5 * Math.abs(Math.sin(at))), low = Math.sin(at) * size * 0.5; for (const [k, much] of [[1, 0.09], [0.66, 0.13], [0.32, 0.2]]) shape(g, `rgba(255,236,190,${much * Math.min(1, Math.abs(Math.cos(at)) * 1.6)})`, [[x, lamp - w * 0.4], [x + long, lamp + low - wide * k], [x + long, lamp + low + wide * k], [x, lamp + w * 0.4]]); }
    g.save(); g.beginPath(); g.rect(x - size * 2, up, size * 4, foot - up + size); g.clip();
    shape(g, STEEL, [[x - w * 0.42, lamp], [x + w * 0.1, lamp], [x + w * 0.34, foot - size * 0.3], [x, foot], [x - w, foot - size * 0.3]]);
    shape(g, DARK, [[x + w * 0.1, lamp], [x + w * 0.42, lamp], [x + w, foot - size * 0.3], [x, foot], [x + w * 0.34, foot - size * 0.3]]);
    // (Windows all the way up it: thousands of people keep it.)
    for (let n = 0; n < 15; n += 1) { const h = lamp + size * (0.2 + n * 0.09); for (const k of [-0.42, -0.12, 0.42]) if ((n * 7 + k * 100) % 3 > -1.2) { g.fillStyle = k > 0.2 ? "rgba(233,184,92,.55)" : GOLD; g.fillRect(x + k * w * (0.6 + n * 0.055), h, Math.max(0.7, size * 0.012), Math.max(1, size * 0.026)); } }
    for (const [h, r] of [[0.5, 2.6], [1.02, 3.6], [1.42, 2.4]]) for (const [colour, dy, thick] of [[DEEP, size * 0.022, 0.05], [STEEL, 0, 0.032]]) { g.strokeStyle = colour; g.lineWidth = Math.max(0.8, size * thick); g.beginPath(); g.ellipse(x, lamp + size * h + dy, w * r, w * r * 0.24, 0, 0, TAU); g.stroke(); }
    shape(g, DEEP, [[x - w * 0.95, lamp + w * 0.9], [x + w * 0.95, lamp + w * 0.9], [x + w * 0.5, lamp + w * 1.7], [x - w * 0.5, lamp + w * 1.7]]);
    shape(g, STEEL, [[x - w * 0.9, lamp - w * 0.9], [x + w * 0.9, lamp - w * 0.9], [x, top]]);
    g.restore();
    if (whole) { glow(g, "255,230,170", x, lamp, w * 1.1); dot(g, LAMP, x, lamp, w * 0.86); }
    else { g.strokeStyle = "rgba(214,165,75,.6)"; g.lineWidth = 1; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(x - w, up); g.lineTo(x - w * 0.9, lamp); g.lineTo(x, top); g.lineTo(x + w * 0.9, lamp); g.lineTo(x + w, up); g.stroke(); g.setLineDash([]); dot(g, GOLD, x - w * 1.5, up, Math.max(1, size * 0.02)); dot(g, GOLD, x + w * 1.4, up + size * 0.05, Math.max(1, size * 0.02)); }
  },
  // A band of land right round a star: its inside, with seas and fields, on the far side of it, and the back of it, with its lights, on this side.
  ring: (g, { x, y, size: r, turn, built, star }) => {
    const wide = r * 2.9, flat = 0.3, high = r * 0.5, all = 72, there = Math.round(all * built), at = (n) => { const a = (n / all + turn) * TAU; return [x + Math.cos(a) * wide, y + Math.sin(a) * wide * flat, Math.sin(a)]; };
    const part = (far) => { for (let n = 0; n < there; n += 1) { const [ax, ay, a] = at(n), [bx, by, b] = at(n + 1.06); if ((a + b < 0) !== far) continue; const up = high * (far ? 0.92 : 1.06);
      if (far) { const land = cast(n >> 2) > 0.45; shape(g, land ? "#7d9b57" : "#3f7f96", [[ax, ay - up / 2], [bx, by - up / 2], [bx, by + up / 2], [ax, ay + up / 2]]); if (land) { const k = up * (0.12 + 0.3 * cast(n)); shape(g, cast(n + 40) > 0.5 ? "#a9a566" : "#5d8049", [[ax, ay - k], [bx, by - k * 0.6], [bx, by + k], [ax, ay + k * 0.5]]); } if (n % 5 === 0) line(g, "rgba(240,246,248,.55)", Math.max(0.6, up * 0.06), [[ax, ay - up * 0.2], [bx, by - up * 0.24]]); }
      else { shape(g, n % 6 ? "#59636c" : "#6d7881", [[ax, ay - up / 2], [bx, by - up / 2], [bx, by + up / 2], [ax, ay + up / 2]]); for (let k = 0; k < 3; k += 1) if (cast(n * 3 + k) > 0.35) box(g, GOLD, ax + (bx - ax) * 0.4, ay - up * 0.3 + k * up * 0.24, Math.max(0.7, r * 0.035), Math.max(0.7, r * 0.035)); }
      line(g, far ? "#dfe6ea" : "#aeb7be", Math.max(0.7, r * 0.045), [[ax, ay - up / 2], [bx, by - up / 2]]); line(g, far ? "#aeb7be" : "#2b3238", Math.max(0.7, r * 0.045), [[ax, ay + up / 2], [bx, by + up / 2]]); } };
    if (built < 1) planned(g, () => oval(g, PLAN, x, y, wide, wide * flat, 1)); behind(g, x, y, r, () => part(true)); if (star) ownStar(g, x, y, r); part(false);
  },
  // Rings of iron, one under the other, let down from a collar of tanks into the star, with the fuel coming up through them.
  well: (g, { x, y, size: r, turn, built, star }) => {
    if (star) ownStar(g, x, y, r);
    const top = y - r * 3.1, foot = y - r * 0.42, all = 9, there = Math.ceil(all * built), wideAt = (t) => r * (0.62 - 0.34 * t), colour = (t) => (t > 0.8 ? "#8a5a3a" : t > 0.6 ? "#7a6a5c" : STEEL);
    for (const side of [-1, 1]) line(g, built < 1 ? PLAN : DARK, Math.max(0.8, r * 0.06), [[x + side * wideAt(0), top], [x + side * wideAt(1), foot]]);
    for (let n = 0; n < there; n += 1) { const t = n / (all - 1), h = top + (foot - top) * t; oval(g, DEEP, x, h + r * 0.05, wideAt(t), wideAt(t) * 0.3, r * 0.13, Math.PI, TAU); }
    if (built >= 1) { shape(g, "rgba(255,214,130,.34)", [[x - wideAt(0) * 0.5, top], [x + wideAt(0) * 0.5, top], [x + wideAt(1) * 0.7, foot], [x - wideAt(1) * 0.7, foot]]); shape(g, "rgba(255,240,205,.75)", [[x - r * 0.05, top], [x + r * 0.05, top], [x + r * 0.09, foot], [x - r * 0.09, foot]]); for (let n = 0; n < 7; n += 1) { const t = 1 - ((n / 7 + turn * 5) % 1); dot(g, LAMP, x + (cast(n) - 0.5) * wideAt(t) * 0.7, top + (foot - top) * t, r * 0.055); } }
    for (let n = 0; n < there; n += 1) { const t = n / (all - 1), h = top + (foot - top) * t; oval(g, colour(t), x, h, wideAt(t), wideAt(t) * 0.3, r * 0.1, 0, Math.PI); }
    for (const [k, w] of [[-1.5, 0.26], [-0.95, 0.32], [0.95, 0.32], [1.5, 0.26]]) { box(g, DARK, x + k * r - w * r * 0.5, top - r * 0.42, w * r, r * 0.62); oval(g, STEEL, x + k * r, top - r * 0.42, w * r * 0.5, w * r * 0.18); oval(g, DARK, x + k * r, top + r * 0.2, w * r * 0.5, w * r * 0.18); dot(g, GOLD, x + k * r, top - r * 0.1, Math.max(0.7, r * 0.04)); }
    line(g, STEEL, Math.max(1, r * 0.09), [[x - r * 1.5, top], [x - r * 0.6, top]]); line(g, STEEL, Math.max(1, r * 0.09), [[x + r * 0.6, top], [x + r * 1.5, top]]);
  },
  // From door to door to door, each further off than the last, and people going through.
  bridge: (g, { x, y, size, turn, built }) => {
    const all = 7, there = Math.ceil(all * built), at = (t) => { const k = 1 / (1 + t * 3.4); return { x: x - size * 1.7 + size * 4.1 * (1 - k) * 1.18, y: y + size * 0.34 - size * 1.02 * (1 - k), k }; };
    for (const [wide, much] of [[0.34, 0.1], [0.18, 0.2], [0.05, 0.7]]) { const a = at(0), b = at(((there - 1) / (all - 1)) * 1.3); if (there > 1) shape(g, `rgba(127,223,227,${much})`, [[a.x, a.y - size * wide * a.k], [b.x, b.y - size * wide * b.k], [b.x, b.y + size * wide * b.k], [a.x, a.y + size * wide * a.k]]); }
    for (let n = all - 1; n >= 0; n -= 1) {
      const p = at((n / (all - 1)) * 1.3), h = size * 0.86 * p.k, w = h * 0.5; if (n >= there) { planned(g, () => oval(g, PLAN, p.x, p.y, w, h, 1)); continue; }
      oval(g, "rgba(127,223,227,.1)", p.x, p.y, w, h); oval(g, DEEP, p.x + w * 0.09, p.y, w, h, Math.max(1, h * 0.17)); oval(g, STEEL, p.x, p.y, w, h, Math.max(0.8, h * 0.1)); oval(g, "#7fdfe3", p.x, p.y, w * 0.88, h * 0.9, Math.max(0.7, h * 0.03));
      for (let k = 0; k < 8; k += 1) { const a = (k / 8) * TAU + 0.2; dot(g, k % 2 ? GOLD : DARK, p.x + Math.cos(a) * w * 1.03, p.y + Math.sin(a) * h * 1.02, Math.max(0.7, h * 0.055)); }
    }
    if (built >= 1) for (let n = 0; n < 12; n += 1) { const p = at(((n / 12 + turn * 2) % 1) * 1.3); dot(g, LAMP, p.x, p.y + (cast(n) - 0.5) * size * 0.3 * p.k, Math.max(0.7, size * 0.03 * p.k)); }
  },
  // Plates all round a star, their insides bright with it, and light only in the gaps.
  cage: (g, { x, y, size: r, turn, built, star }) => {
    const all = 230, wide = r * 1.75, plates = Array.from({ length: Math.round(all * built) }, (_, n) => { const up = 1 - (2 * n + 1) / all, a = n * 2.39996 + turn * TAU, flat = Math.sqrt(1 - up * up); return { x: Math.cos(a) * flat, y: up, z: Math.sin(a) * flat, n }; });
    const plate = ({ x: px, y: py, z, n }, far) => { const lit = Math.abs(z), a = Math.atan2(py, px), w = r * 0.145; g.save(); g.translate(x + px * wide, y - py * wide); g.rotate(-a); g.beginPath(); for (let k = 0; k < 6; k += 1) { const c = (k / 6) * TAU; g.lineTo(Math.cos(c) * w * Math.max(0.16, lit), Math.sin(c) * w); } g.closePath(); g.fillStyle = far ? (n % 3 ? "#e3a94a" : "#f0c77a") : n % 7 === 0 ? "#7d6336" : n % 2 ? "#4a3d28" : "#5a4a2e"; g.fill(); if (!far) { g.strokeStyle = "rgba(255,206,120,.55)"; g.lineWidth = Math.max(0.5, r * 0.015); g.stroke(); } g.restore(); };
    if (built < 1) planned(g, () => oval(g, PLAN, x, y, wide, wide, 1)); behind(g, x, y, r, () => plates.filter(({ z }) => z < 0).forEach((one) => plate(one, true))); if (star) ownStar(g, x, y, r); if (built >= 1) dot(g, "rgba(255,190,90,.16)", x, y, wide * 1.16); plates.filter(({ z }) => z >= 0).forEach((one) => plate(one, false));
  },
  // A moon cut open: floor under floor of books, with lamps, and a hole at the top that readers come in by.
  library: (g, { x, y, size, turn, built }) => {
    const r = size * 0.92; dot(g, "#8b9298", x, y, r); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); dot(g, "#6b7278", x + r * 0.34, y + r * 0.16, r); for (let n = 0; n < 16; n += 1) { const a = cast(n) * TAU, d = r * (0.62 + 0.34 * cast(n + 30)); dot(g, n % 2 ? "#5d646a" : "#7b8288", x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.04 + 0.08 * cast(n + 60))); } g.restore();
    const w = r * 0.68, h = r * 0.72, floors = 7, there = Math.ceil(floors * built); g.save(); g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.clip(); box(g, "#1d1712", x - w, y - h, w * 2, h * 2);
    for (let n = 0; n < there; n += 1) {
      const tall = (h * 2) / floors, top = y - h + n * tall; box(g, "#3b2a1b", x - w, top, w * 2, tall); box(g, "rgba(255,206,120,.16)", x - w, top, w * 2, tall * 0.4);
      for (let k = 0; k < 44; k += 1) if (cast(n * 50 + k) > 0.1) box(g, ["#a4503c", "#c7a05a", "#4d7a6b", "#3f6683", "#d8cba8", "#7a4630"][Math.floor(cast(n * 70 + k) * 6)], x - w + (k * w * 2) / 44, top + tall * (0.3 + 0.18 * cast(n * 90 + k)), (w * 2) / 44 - 0.4, tall * 0.62);
      box(g, "#c9a263", x - w, top + tall * 0.9, w * 2, tall * 0.1); for (const k of [-0.55, 0, 0.55]) dot(g, LAMP, x + k * w, top + tall * 0.17, Math.max(0.8, r * 0.022));
    }
    box(g, "#1d1712", x - w * 0.07, y - h, w * 0.14, h * 2); if (built >= 1) for (let n = 0; n < 4; n += 1) dot(g, LAMP, x, y - h + (((n / 4 + turn * 3) % 1) * h * 2), Math.max(0.8, r * 0.022)); g.restore();
    oval(g, "#c9a263", x, y, w, h, Math.max(1, r * 0.035)); for (const [k, w2, tall] of [[0, 0.2, 0.07], [0, 0.1, 0.16]]) box(g, "#c9a263", x + (k - w2 / 2) * r, y - r * (0.98 + tall), w2 * r, r * (tall + 0.03));
    for (let n = 0; n < 5; n += 1) { const a = (n / 5 + turn * 2) * TAU, py = y - r * 1.08 - size * 0.1 * Math.sin(a); if (built >= 1) dot(g, LAMP, x + Math.cos(a) * r * 1.5, py + r * 0.4, Math.max(0.8, r * 0.02)); }
  },
  // Rib after rib, longer than a planet is wide, and in them the ship: a hull with a city on its back.
  yard: (g, { x, y, size, turn, built }) => {
    const long = size * 2, there = built >= 1 ? 0.62 : built; dot(g, "#31505f", x + long * 1.02, y - size * 0.52, size * 0.42); g.save(); g.beginPath(); g.arc(x + long * 1.02, y - size * 0.52, size * 0.42, 0, TAU); g.clip(); dot(g, "#24404d", x + long * 1.1, y - size * 0.42, size * 0.42); dot(g, "#8fae9f", x + long * 0.92, y - size * 0.66, size * 0.12); g.restore();
    for (let n = 0; n <= 10; n += 1) { const px = x - long + (n / 10) * long * 1.86; oval(g, "#3a434a", px, y, size * 0.2, size * 0.8, Math.max(1, size * 0.045), Math.PI * 0.5, Math.PI * 1.5); }
    // (The hull, laid from the bow; and its towers after it.)
    const from = x - long * 0.8, to = from + long * 1.46 * Math.max(0.08, there), deck = y - size * 0.06; g.save(); g.beginPath(); g.rect(from - size, y - size * 2, to - from + size, size * 4); g.clip();
    shape(g, "#77828a", [[from - size * 0.26, deck + size * 0.1], [from + size * 0.1, deck], [from + long * 1.46, deck], [from + long * 1.52, deck + size * 0.16], [from + long * 1.4, deck + size * 0.42], [from + size * 0.5, deck + size * 0.42]]); shape(g, "#4b555c", [[from - size * 0.26, deck + size * 0.1], [from + long * 1.52, deck + size * 0.16], [from + long * 1.4, deck + size * 0.42], [from + size * 0.5, deck + size * 0.42]]);
    for (let n = 0; n < 34; n += 1) { const px = from + size * 0.2 + n * size * 0.082, tall = size * (0.1 + 0.42 * cast(n + 5) * Math.sin(((n + 2) / 37) * Math.PI)); box(g, n % 3 ? "#aeb7be" : "#8e999f", px, deck - tall, size * 0.06, tall); if (cast(n) > 0.3) box(g, GOLD, px + size * 0.018, deck - tall * 0.7, Math.max(0.7, size * 0.018), tall * 0.4); }
    for (let n = 0; n < 40; n += 1) if (cast(n + 9) > 0.3) box(g, GOLD, from + n * size * 0.074, deck + size * (0.2 + 0.08 * (n % 2)), Math.max(0.8, size * 0.02), Math.max(0.8, size * 0.02)); g.restore();
    for (let n = 0; n <= 10; n += 1) { const px = x - long + (n / 10) * long * 1.86; oval(g, n % 5 ? STEEL : "#d2d9dd", px, y, size * 0.2, size * 0.8, Math.max(1, size * 0.05), -Math.PI * 0.5, Math.PI * 0.5); dot(g, GOLD, px + size * 0.2, y, Math.max(0.8, size * 0.026)); }
    for (const side of [-1, 1]) line(g, STEEL, Math.max(1, size * 0.06), [[x - long, y + side * size * 0.8], [x + long * 0.86, y + side * size * 0.8]]);
    for (const [k, side] of [[0.2, -1], [0.55, 1], [0.8, -1]]) { const px = x - long + long * 1.86 * (0.5 + 0.46 * Math.sin((turn * 2 + k) * TAU)); line(g, DARK, Math.max(0.8, size * 0.03), [[px, y + side * size * 0.8], [px, y + side * size * 0.5]]); dot(g, LAMP, px, y + side * size * 0.5, Math.max(0.9, size * 0.035)); }
  },
  // A cloud of gas between two hands of light, and new stars where they press it.
  cradle: (g, { x, y, size, turn, built }) => {
    for (let n = 0; n < 46; n += 1) { const a = cast(n) * TAU + turn * TAU * (n % 2 ? 0.25 : 0.4), d = size * 1.15 * Math.sqrt(cast(n + 100)); oval(g, ["rgba(64,132,140,.13)", "rgba(176,96,60,.12)", "rgba(205,160,96,.12)", "rgba(48,96,120,.15)"][n % 4], x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d * 0.52, size * (0.2 + 0.36 * cast(n + 200)), size * (0.14 + 0.2 * cast(n + 300))); }
    // (Four fingers and a thumb each side, bent round it.)
    const there = Math.ceil(5 * built); for (const side of [-1, 1]) for (let n = 0; n < 5; n += 1) {
      const low = (n - 2) * size * 0.3, reach = [0.42, 0.24, 0.16, 0.24, 0.46][n], points = Array.from({ length: 13 }, (_, k) => { const t = k / 12; return [x + side * size * (2.1 - (2.1 - reach - 0.42) * t), y + low * (0.35 + 1.5 * Math.sin(t * 2.2)) + size * 0.1 * (1 - t)]; });
      if (n >= there) { planned(g, () => line(g, PLAN, 1, points)); continue; } g.lineCap = "round"; line(g, "rgba(255,232,180,.13)", size * 0.2, points); line(g, "rgba(255,236,190,.3)", size * 0.1, points); line(g, "rgba(255,246,224,.9)", Math.max(1, size * 0.032), points); g.lineCap = "butt"; dot(g, LAMP, ...points.at(-1), Math.max(1, size * 0.04));
    }
    const stars = Math.round(13 * built); for (let n = 0; n < stars; n += 1) { const a = n * 2.4, d = size * 0.62 * Math.sqrt((n + 0.4) / 13), px = x + Math.cos(a) * d * 1.25, py = y + Math.sin(a) * d * 0.7, r = size * (0.024 + 0.034 * cast(n + 7)); glow(g, n % 3 ? "255,226,170" : "170,214,235", px, py, r, 1.1); dot(g, "#fff8e8", px, py, r); }
  },
  // Threads of silver from a wide foot to one point, held by hoops, and what is said there going out from it in rings.
  voice: (g, { x, y, size, turn, built }) => {
    const top = y - size, foot = y + size, wideAt = (t) => size * (0.04 + 0.5 * t ** 2.4), head = top + size * 0.1;
    if (built >= 1) for (let n = 0; n < 5; n += 1) { const t = (n / 5 + turn * 3) % 1; oval(g, `rgba(205,222,232,${0.6 * (1 - t) * Math.min(1, t * 8)})`, x, head, size * (0.12 + 2.6 * t), size * (0.05 + 0.9 * t), Math.max(0.8, size * 0.02)); }
    raised(g, { x, y, size, built }, 1.2, () => {
      for (let n = 0; n < 14; n += 1) { const a = (n / 14) * TAU, points = Array.from({ length: 25 }, (_, k) => { const t = k / 24; return [x + Math.cos(a + t * 2.6) * wideAt(t), head + (foot - head) * t + Math.sin(a + t * 2.6) * wideAt(t) * 0.24]; }); line(g, Math.sin(a) > 0 ? "#dbe3e8" : "#76838c", Math.max(0.6, size * 0.012), points); }
      for (const t of [0.2, 0.42, 0.62, 0.8, 0.97]) oval(g, "#eef3f5", x, head + (foot - head) * t, wideAt(t) * 1.04, wideAt(t) * 0.25, Math.max(0.8, size * 0.022));
      line(g, "#eef3f5", Math.max(1, size * 0.03), [[x, top - size * 0.1], [x, foot - size * 0.5]]);
    });
    if (built >= 1) { glow(g, "205,226,238", x, head, size * 0.06, 1.2); dot(g, "#ffffff", x, head, size * 0.055); }
  },
  // Lamp after lamp down a road that bends away, each in its own cage.
  lanterns: (g, { x, y, size, turn, built }) => {
    const all = 9, there = Math.ceil(all * built), at = (n) => { const k = 1 / (1 + n * 0.42); return { x: x - size * 1.5 + size * 3.5 * (1 - k) + size * 0.34 * Math.sin(n * 0.75), y: y + size * 0.3 - size * 1.05 * (1 - k), k }; };
    const road = Array.from({ length: 41 }, (_, n) => { const p = at((n / 40) * (all - 1)); return [p.x, p.y + size * 0.5 * p.k]; }); planned(g, () => line(g, "rgba(233,184,92,.5)", Math.max(1, size * 0.018), road));
    for (let n = all - 1; n >= 0; n -= 1) {
      const p = at(n), r = size * 0.24 * p.k, low = p.y + r * 1.25, high = p.y - r * 1.25; if (n >= there) { planned(g, () => oval(g, PLAN, p.x, p.y, r, r * 1.3, 1)); continue; }
      glow(g, "255,190,96", p.x, p.y, r * 0.95, 0.95); shape(g, "#ffd48a", [[p.x - r * 0.62, high + r * 0.2], [p.x + r * 0.62, high + r * 0.2], [p.x + r * 0.84, p.y], [p.x + r * 0.62, low - r * 0.2], [p.x - r * 0.62, low - r * 0.2], [p.x - r * 0.84, p.y]]); oval(g, "#fff3d2", p.x, p.y, r * 0.34, r * 0.62);
      for (const k of [-0.84, -0.3, 0.3, 0.84]) line(g, "#4a3520", Math.max(0.6, r * 0.09), [[p.x + k * r * 0.72, high + r * 0.2], [p.x + k * r, p.y], [p.x + k * r * 0.72, low - r * 0.2]]);
      shape(g, "#6d4e2c", [[p.x - r * 0.8, high + r * 0.25], [p.x + r * 0.8, high + r * 0.25], [p.x + r * 0.2, high - r * 0.35], [p.x - r * 0.2, high - r * 0.35]]); shape(g, "#6d4e2c", [[p.x - r * 0.8, low - r * 0.25], [p.x + r * 0.8, low - r * 0.25], [p.x + r * 0.3, low + r * 0.2], [p.x - r * 0.3, low + r * 0.2]]);
    }
    if (built >= 1) for (let n = 0; n < 5; n += 1) { const p = at(((n / 5 + turn * 2) % 1) * (all - 1)); dot(g, LAMP, p.x, p.y + size * 0.5 * p.k, Math.max(0.8, size * 0.03 * p.k)); }
  },
  // A palace on its own round of rock: a great dome, halls stepping down on both sides, and towers with lights.
  house: (g, { x, y, size, turn, built }) => {
    const floor = y + size * 0.36; oval(g, "#3d3a35", x, floor + size * 0.1, size * 1.9, size * 0.3); shape(g, "#57524a", [[x - size * 1.9, floor + size * 0.1], [x + size * 1.9, floor + size * 0.1], [x + size * 1.1, floor + size * 0.5], [x + size * 0.3, floor + size * 0.66], [x - size * 0.5, floor + size * 0.6], [x - size * 1.3, floor + size * 0.42]]); oval(g, "#6f7a55", x, floor, size * 1.9, size * 0.27); oval(g, "#b9ab8a", x, floor + size * 0.04, size * 0.5, size * 0.19);
    raised(g, { x, y: y - size * 0.3, size: size * 0.98, built }, 2.4, () => {
      const hall = (k, w, h, colour) => { const px = x + k * size, top = floor - h * size; box(g, colour, px - (w * size) / 2, top, w * size, h * size); box(g, "#efe2c2", px - (w * size) / 2 - size * 0.02, top, w * size + size * 0.04, Math.max(1, size * 0.03)); for (let a = 0; a < Math.round(w * 12); a += 1) for (let b = 0; b < Math.round(h * 7); b += 1) if (cast(a * 9 + b * 31 + k * 13) > 0.25) box(g, "#e9b85c", px - (w * size) / 2 + ((a + 0.35) / Math.round(w * 12)) * w * size, top + size * (0.07 + b * 0.13), Math.max(0.7, size * 0.022), Math.max(0.9, size * 0.055)); };
      const tower = (k, w, h, colour) => { hall(k, w, h, colour); shape(g, "#8a5a34", [[x + (k - w * 0.62) * size, floor - h * size], [x + (k + w * 0.62) * size, floor - h * size], [x + k * size, floor - (h + w * 1.7) * size]]); };
      for (const side of [-1, 1]) { tower(side * 1.42, 0.13, 0.72, "#a3957a"); hall(side * 1.12, 0.5, 0.3, "#a99b7f"); hall(side * 0.74, 0.42, 0.48, "#b8aa8c"); tower(side * 0.5, 0.13, 1.02, "#a99b7f"); } hall(0, 0.94, 0.56, "#c9bb9b");
      for (let n = 0; n < 9; n += 1) box(g, n % 2 ? "#8f8268" : "#e6d9ba", x + (n - 4.5) * size * 0.09, floor - size * 0.34, size * 0.045, size * 0.34);
      g.beginPath(); g.arc(x, floor - size * 0.6, size * 0.38, Math.PI, TAU); g.fillStyle = "#c08a3e"; g.fill(); g.beginPath(); g.arc(x, floor - size * 0.6, size * 0.38, Math.PI * 1.5, TAU); g.lineTo(x, floor - size * 0.6); g.fillStyle = "#96682c"; g.fill(); for (const k of [-0.24, -0.1, 0.1, 0.24]) line(g, "#e9c584", Math.max(0.6, size * 0.014), [[x + k * size, floor - size * 0.6], [x + k * size * 0.4, floor - size * 0.94]]);
      box(g, "#efe2c2", x - size * 0.07, floor - size * 1.12, size * 0.14, size * 0.16); shape(g, "#e9b85c", [[x - size * 0.09, floor - size * 1.12], [x + size * 0.09, floor - size * 1.12], [x, floor - size * 1.42]]);
    });
    if (built >= 1) for (let n = 0; n < 9; n += 1) { const t = (n / 9 + turn * 2) % 1, side = n % 2 ? 1 : -1; dot(g, LAMP, x + side * size * (2.4 - 2.1 * t), floor - size * (0.25 + 1.1 * cast(n) * (1 - t)), Math.max(0.8, size * 0.022)); }
  },
  // A ring of light round the heart of the galaxy, with nine points to it.
  crown: (g, { x, y, size: r, turn, built, star }) => {
    const wide = r * 2.7, flat = 0.34, all = 9, there = Math.ceil(all * built), band = r * 0.34, at = (a) => [x + Math.cos(a) * wide, y + Math.sin(a) * wide * flat];
    const part = (far) => {
      const [from, to] = far ? [Math.PI, TAU] : [0, Math.PI], end = built >= 1 ? to : from + (to - from) * Math.min(1, built); for (const [thick, colour] of [[band * 2.6, "rgba(255,224,160,.1)"], [band * 1.7, "rgba(255,224,160,.16)"], [band, far ? "#c99a48" : "#e9b85c"], [band * 0.34, "#fff3d2"]]) oval(g, colour, x, y, wide, wide * flat, thick, from, end);
      for (let n = 0; n < there; n += 1) { const a = (((n + 0.5) / all + turn) % 1) * TAU, [px, py] = at(a); if (Math.sin(a) < 0 !== far) continue; const w = r * 0.42 * (0.45 + 0.55 * Math.abs(Math.sin(a))), h = r * (far ? 1.2 : 1.4); shape(g, "rgba(255,224,160,.16)", [[px - w * 1.5, py], [px + w * 1.5, py], [px, py - h * 1.25]]); shape(g, far ? "#c99a48" : "#e9b85c", [[px - w, py - band * 0.3], [px, py - h], [px, py - band * 0.3]]); shape(g, far ? "#e9b85c" : "#fff3d2", [[px, py - h], [px + w, py - band * 0.3], [px, py - band * 0.3]]); dot(g, "#ffffff", px, py - h, r * 0.085); }
    };
    if (built < 1) planned(g, () => oval(g, PLAN, x, y, wide, wide * flat, 1)); behind(g, x, y, r, () => part(true)); if (star) { glow(g, "255,226,170", x, y, r * 1.1, 1.3); dot(g, "#fff3d2", x, y, r); } part(false);
  },
});
