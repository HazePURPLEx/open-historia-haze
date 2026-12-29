/*! Open Historia — what the screens of the government's command room show © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One picture for all of them: the town as it stands, seen from above, and beside it what a town looks after. There are no words on them. human/command.js hangs them up.
import { cloudy } from "../ground/land.js";
import { hexagon, housesOn, plotMiddle } from "../walk/plan.js";

export const WIDE = 2048, HIGH = 2048, MAP = 1152, SMALL = [512, 448];
const NIGHT = "#04101a", DEEP = "#0a2434", LINE = "#1c5872", BLUE = "#4fbdf5", PALE = "#cfeeff", GOLD = "#ffb545", GREEN = "#6fe0a0", RED = "#ff6a4d", FULL = Math.PI * 2;
/** Where a small one (0 to 7) lies in the picture, and the great one: [x, y, w, h]. */
export const spotOf = (n) => (n === "map" ? [0, 0, WIDE, MAP] : [(n % 4) * SMALL[0], MAP + Math.floor(n / 4) * SMALL[1], ...SMALL]);

const soft = (x, y) => cloudy(x, y, 3.7, 3), luckOf = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const line = (pen, points, tint, wide = 2, { fill = null, shut = false } = {}) => { pen.beginPath(); points.forEach(([x, y], n) => (n ? pen.lineTo(x, y) : pen.moveTo(x, y))); if (shut) pen.closePath(); if (fill) { pen.fillStyle = fill; pen.fill(); } if (tint) { pen.strokeStyle = tint; pen.lineWidth = wide; pen.stroke(); } };
const ring = (pen, x, y, r, tint, wide = 2, from = 0, to = FULL) => { pen.beginPath(); pen.arc(x, y, r, from, to); pen.strokeStyle = tint; pen.lineWidth = wide; pen.stroke(); };
const lit = (pen, tint, much, draw) => { pen.save(); pen.shadowColor = tint; pen.shadowBlur = much; draw(); pen.restore(); };

// The lie of the land as lines of one height.
const heights = (pen, w, h, seed) => {
  const step = 16, nx = Math.ceil(w / step) + 1, ny = Math.ceil(h / step) + 1, at = (i, j) => { const x = i * step, y = j * step, off = Math.hypot((x - w / 2) / 620, (y - h / 2) / 420); return soft(x / 210 + seed, y / 210 + seed * 0.7) * 0.72 + soft(x / 70 + 40, y / 70 + seed) * 0.2 + Math.min(0.35, off * 0.16); };
  const all = Array.from({ length: ny }, (_, j) => Array.from({ length: nx }, (__, i) => at(i, j)));
  for (let n = 0; n < 22; n += 1) { const level = 0.12 + n * 0.045, strong = n % 5 === 0; pen.beginPath(); for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) { const c = [all[j][i], all[j][i + 1], all[j + 1][i + 1], all[j + 1][i]], p = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cut = []; for (let e = 0; e < 4; e += 1) { const f = (e + 1) % 4; if (c[e] < level !== c[f] < level) { const t = (level - c[e]) / (c[f] - c[e]); cut.push([(p[e][0] + (p[f][0] - p[e][0]) * t) * step, (p[e][1] + (p[f][1] - p[e][1]) * t) * step]); } } for (let k = 0; k + 1 < cut.length; k += 2) { pen.moveTo(...cut[k]); pen.lineTo(...cut[k + 1]); } } pen.strokeStyle = strong ? "#1f6480" : "#123c50"; pen.lineWidth = strong ? 2.4 : 1.4; pen.stroke(); }
};
// The town itself: every plot where it stands, and the houses on those people live on.
const TINTS = { homes: "#2a86b4", park: "#2f8f63", farm: "#2f8f63", water: "#2b9fc4", power: GOLD, mine: "#c98a3a", port: PALE, garrison: RED };
const town = (pen, w, h, { plots, seed }) => {
  pen.fillStyle = NIGHT; pen.fillRect(0, 0, w, h); heights(pen, w, h, seed);
  for (let x = 0; x <= w; x += 128) line(pen, [[x, 0], [x, h]], "rgba(60,150,190,.16)", 1); for (let y = 0; y <= h; y += 128) line(pen, [[0, y], [w, y]], "rgba(60,150,190,.16)", 1);
  const far = plots.reduce((most, { at }) => { const { x, z } = plotMiddle(at); return Math.max(most, Math.abs(z) + 70, (Math.abs(x) + 70) * 0.62); }, 200), k = (h * 0.45) / far, to = ([x, z]) => [w / 2 + x * k, h / 2 + z * k];
  for (const { at, what } of plots) {
    const tint = TINTS[what] || "#3a7fa0", edge = hexagon(at, 0.93).map(to); line(pen, edge, null, 0, { shut: true, fill: "rgba(8,34,50,.82)" }); lit(pen, tint, 14, () => line(pen, edge, tint, 3, { shut: true }));
    const mid = to(Object.values(plotMiddle(at))); if (what === "homes") for (const one of housesOn(at, { domed: false })) { const [x, y] = to([one.x, one.z]); pen.fillStyle = one.luck > 0.55 ? "#bfe6fa" : "#69b6da"; pen.fillRect(x - one.w * k, y - one.d * k, one.w * 2 * k, one.d * 2 * k); }
    else if (what === "park" || what === "farm") for (let n = -3; n <= 3; n += 1) line(pen, [[mid[0] - 26 * k, mid[1] + n * 9 * k], [mid[0] + 26 * k, mid[1] + n * 9 * k]], tint, 2.4);
    else if (what === "port") for (const r of [14, 25, 36]) ring(pen, ...mid, r * k, tint, 2.4);
    else if (what === "power") for (let n = 0; n < 12; n += 1) { pen.fillStyle = tint; pen.fillRect(mid[0] + ((n % 4) - 2) * 17 * k + 2, mid[1] + (Math.floor(n / 4) - 1.5) * 17 * k + 2, 12 * k, 12 * k); }
    else for (let n = 0; n < 7; n += 1) { const x = (luckOf(at * 9 + n) - 0.5) * 62, y = (luckOf(at * 7 + n + 50) - 0.5) * 62, a = 5 + luckOf(at + n * 3) * 9, b = 4 + luckOf(at * 3 + n) * 9; pen.fillStyle = tint; pen.globalAlpha = 0.85; pen.fillRect(mid[0] + (x - a) * k, mid[1] + (y - b) * k, a * 2 * k, b * 2 * k); pen.globalAlpha = 1; }
  }
  // (How ships come in, and how far the guns of the garrison see.)
  const port = plots.find(({ what }) => what === "port"), guard = plots.find(({ what }) => what === "garrison");
  if (port) { const [x, y] = to(Object.values(plotMiddle(port.at))); for (const [dx, dy] of [[-1250, -520], [1180, -640], [900, 700]]) { pen.save(); pen.setLineDash([22, 14]); pen.beginPath(); pen.moveTo(x + dx, y + dy); pen.quadraticCurveTo(x + dx * 0.35, y + dy * 0.75, x, y); pen.strokeStyle = GOLD; pen.lineWidth = 3; pen.stroke(); pen.restore(); const px = x + dx * 0.4225, py = y + dy * 0.625; lit(pen, GOLD, 18, () => line(pen, [[px, py - 14], [px + 12, py + 10], [px - 12, py + 10]], null, 0, { shut: true, fill: GOLD })); } }
  if (guard) { const mid = to(Object.values(plotMiddle(guard.at))); for (const r of [190, 330]) ring(pen, ...mid, r, "rgba(255,106,77,.5)", 2); }
  for (const [x, y, a, b] of [[24, 24, 1, 1], [w - 24, 24, -1, 1], [24, h - 24, 1, -1], [w - 24, h - 24, -1, -1]]) line(pen, [[x + a * 70, y], [x, y], [x, y + b * 70]], BLUE, 5);
};

const graph = (pen, x, y, w, h, seed, tint) => { const points = Array.from({ length: 41 }, (_, n) => [x + (w * n) / 40, y + h * (0.86 - 0.66 * soft(n / 6 + seed, seed * 3) - 0.1 * luckOf(n + seed * 9))]); line(pen, [...points, [x + w, y + h], [x, y + h]], null, 0, { shut: true, fill: `${tint}2b` }); lit(pen, tint, 10, () => line(pen, points, tint, 4)); };
const DRAWS = [
  // A world and what goes round it.
  (pen, w, h) => { const x = w / 2, y = h / 2; for (const [r, a] of [[118, 0.7], [160, 2.9], [200, 4.6]]) { pen.beginPath(); pen.ellipse(x, y, r * 1.12, r * 0.5, -0.3, 0, FULL); pen.strokeStyle = LINE; pen.lineWidth = 2.5; pen.stroke(); const c = Math.cos(a) * r * 1.12, s = Math.sin(a) * r * 0.5; lit(pen, GOLD, 16, () => ring(pen, x + c * Math.cos(-0.3) - s * Math.sin(-0.3), y + c * Math.sin(-0.3) + s * Math.cos(-0.3), 5, GOLD, 6)); } pen.beginPath(); pen.arc(x, y, 78, 0, FULL); pen.fillStyle = "#0c3247"; pen.fill(); for (let n = -2; n <= 2; n += 1) { pen.beginPath(); pen.ellipse(x, y, Math.abs(n) * 30 + 1, 78, -0.3, 0, FULL); pen.strokeStyle = "#2f7ea2"; pen.lineWidth = 2; pen.stroke(); } lit(pen, BLUE, 16, () => ring(pen, x, y, 78, BLUE, 4)); },
  (pen, w, h) => { for (let n = 0; n < 3; n += 1) { const y = 28 + n * 134; pen.fillStyle = DEEP; pen.fillRect(26, y, w - 52, 116); graph(pen, 26, y, w - 52, 116, 3 + n * 5.3, [BLUE, GREEN, GOLD][n]); } },
  (pen, w, h) => { for (let n = 0; n < 15; n += 1) { const tall = 60 + luckOf(n + 3) * 270, x = 34 + n * 30; pen.fillStyle = DEEP; pen.fillRect(x, 50, 20, h - 96); pen.fillStyle = n === 11 ? GOLD : BLUE; pen.fillRect(x, h - 46 - tall, 20, tall); } },
  // What flies near by.
  (pen, w, h) => { const x = w / 2, y = h / 2; for (const r of [60, 120, 185]) ring(pen, x, y, r, LINE, 2.5); line(pen, [[x - 200, y], [x + 200, y]], LINE); line(pen, [[x, y - 200], [x, y + 200]], LINE); for (let n = 0; n < 26; n += 1) { pen.beginPath(); pen.moveTo(x, y); pen.arc(x, y, 185, -0.9 - n * 0.03, -0.87 - n * 0.03); pen.fillStyle = `rgba(111,224,160,${0.5 * (1 - n / 26)})`; pen.fill(); } for (const [a, r, tint] of [[-1.2, 90, GREEN], [0.6, 150, GREEN], [2.4, 128, GOLD], [3.6, 60, GREEN], [4.4, 168, GREEN]]) lit(pen, tint, 14, () => ring(pen, x + Math.cos(a) * r, y + Math.sin(a) * r, 5, tint, 7)); },
  (pen, w) => { for (let n = 0; n < 8; n += 1) { const y = 36 + n * 50, tint = n === 2 ? GOLD : n === 6 ? RED : GREEN; pen.fillStyle = n % 2 ? NIGHT : DEEP; pen.fillRect(20, y - 10, w - 40, 44); ring(pen, 46, y + 12, 6, tint, 8); pen.fillStyle = "#7fc4e2"; pen.fillRect(76, y + 6, 90 + luckOf(n) * 110, 12); pen.fillStyle = LINE; pen.fillRect(320, y + 6, 160, 12); pen.fillStyle = tint; pen.fillRect(320, y + 6, 50 + luckOf(n + 20) * 100, 12); } },
  // The country round about, hill behind hill.
  (pen, w, h) => { for (let n = 0; n < 17; n += 1) { const y = 120 + n * 19; line(pen, [...Array.from({ length: 65 }, (_, i) => [(i * w) / 64, y - (soft(i / 9 + n * 0.23, n * 0.31 + 8) - 0.25) * (190 - n * 6) * Math.max(0.1, Math.abs(i / 32 - 1) ** 0.7)]), [w, h], [0, h]], n % 4 ? "#2c7c9d" : BLUE, n % 4 ? 2 : 3, { shut: true, fill: NIGHT }); } },
  (pen, w, h) => { [[0.82, GREEN], [0.64, BLUE], [0.91, GREEN], [0.38, GOLD]].forEach(([much, tint], n) => { const x = w * (n % 2 ? 0.73 : 0.27), y = h * (n < 2 ? 0.27 : 0.75); ring(pen, x, y, 70, DEEP, 22); lit(pen, tint, 12, () => ring(pen, x, y, 70, tint, 18, -Math.PI / 2, -Math.PI / 2 + FULL * much)); ring(pen, x, y, 46, LINE, 3); }); },
  // The pipes and cables under the town.
  (pen, w, h) => { const dots = Array.from({ length: 11 }, (_, n) => [60 + luckOf(n + 4) * (w - 120), 50 + ((n + 0.5) / 11) * (h - 100)]); dots.forEach(([x, y], n) => { for (const m of [n + 1, n + 3]) if (dots[m]) line(pen, [[x, y], [x, dots[m][1]], dots[m]], m === n + 1 ? BLUE : LINE, m === n + 1 ? 4 : 3); }); dots.forEach(([x, y], n) => { pen.fillStyle = n === 4 ? GOLD : PALE; pen.fillRect(x - 10, y - 10, 20, 20); }); },
];

/** Draws them all. `town`: { plots: [{ at, what }], seed }. */
export const drawScreens = (canvas, about) => {
  canvas.width = WIDE; canvas.height = HIGH; const pen = canvas.getContext("2d"); town(pen, WIDE, MAP, about);
  DRAWS.forEach((draw, n) => { const [x, y, w, h] = spotOf(n); pen.save(); pen.beginPath(); pen.rect(x, y, w, h); pen.clip(); pen.translate(x, y); pen.fillStyle = NIGHT; pen.fillRect(0, 0, w, h); draw(pen, w, h); pen.strokeStyle = LINE; pen.lineWidth = 8; pen.strokeRect(0, 0, w, h); pen.restore(); }); return canvas;
};
