/*! Open Historia — what each great work looks like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One way of drawing each (runtime/space/age/works.js), for its picture on a card and for the map beside its star (zoom/worksOn.js). Flat colours only: light is
// a few shapes laid over one another. `turn` is where it stands in its own movement, from 0 to 1; under Reduce motion it is always the same.
//
//   DRAWS[key](g, { x, y, size, turn, built })    `x`, `y` its middle on the canvas; `size` half its height in pixels; `built` 0 to 1: how much of it stands
//
const TAU = Math.PI * 2, STEEL = "#aeb7be", DARK = "#59636c", DEEP = "#2b3238", LAMP = "#fff3d2", GOLD = "#e9b85c";
const shape = (g, colour, points) => { g.fillStyle = colour; g.beginPath(); points.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const dot = (g, colour, x, y, r) => { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
// A light that falls off: so many discs, each fainter and wider.
export const glow = (g, tint, x, y, r, much = 1) => { for (const [wide, by] of [[3.4, 0.06], [2.5, 0.08], [1.8, 0.14], [1.35, 0.24]]) dot(g, `rgba(${tint},${by * much})`, x, y, r * wide); };

export const DRAWS = Object.freeze({
  // A tower with neither ground nor top: one long spindle hung with rings, and the lamp in a cage at its head, throwing a beam each way.
  lighthouse: (g, { x, y, size, turn, built }) => {
    const top = y - size, foot = y + size, w = size * 0.11, lamp = top + size * 0.24, up = foot - (foot - top) * built, whole = built >= 1;
    // (Its beams turn about it: long where they go across, short and wide as they swing towards him.)
    if (whole) for (const side of [0, Math.PI]) { const at = turn * TAU + side, long = Math.cos(at) * size * 5.2, wide = size * (0.34 + 0.5 * Math.abs(Math.sin(at))), low = Math.sin(at) * size * 0.5; for (const [k, much] of [[1, 0.09], [0.66, 0.13], [0.32, 0.2]]) shape(g, `rgba(255,236,190,${much})`, [[x, lamp - w * 0.4], [x + long, lamp + low - wide * k], [x + long, lamp + low + wide * k], [x, lamp + w * 0.4]]); }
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
});
