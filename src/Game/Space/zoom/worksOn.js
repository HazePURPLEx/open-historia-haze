/*! Open Historia — the great works on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Over the zoom, with the ships (shipsOn.js, which gives the pen): from far off what a work does to the galaxy, lying on its ground; from near by the work
// itself, beside its star. Where each stands is a star's own spot, in light years. The Lighthouse's beam goes round once in 26 seconds, and stands still under Reduce motion.
import { REGION_WIDE } from "../../../runtime/space/age/galaxyShape.js";
import { DRAWS } from "../works/drawWork.js";
import { clamp, ln, REACH, smooth } from "./levels.js";

// The one he is reading about on a card, so that what it would reach shows on the map before he begins it: a row of worksOf's with the star it would stand at.
let planned = null;
export const planWork = (one) => { planned = one ? { ...one, status: "planned" } : null; };
export const plannedWork = () => planned;

const TAU = Math.PI * 2, TURN = 26, GOLD = "214,165,75";
// How it looks from far off, once it stands: ({ g, on(dx, dy): a spot beside it in light years → on the canvas, much, turn }).
const FAR = Object.freeze({
  lighthouse: ({ g, on, much, turn }) => {
    const wide = REGION_WIDE * 1.5, ring = Array.from({ length: 73 }, (_, n) => on(wide * Math.cos((n / 72) * TAU), wide * Math.sin((n / 72) * TAU))); if (ring.some(({ deep }) => deep < 0.1)) return;
    const path = (points) => { g.beginPath(); points.forEach((p, n) => (n ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); };
    path(ring); g.fillStyle = `rgba(255,232,180,${0.055 * much})`; g.fill(); g.strokeStyle = `rgba(255,232,180,${0.5 * much})`; g.lineWidth = 1.2; g.stroke();
    for (const side of [0, Math.PI]) for (const [open, by] of [[0.2, 0.1], [0.12, 0.13], [0.05, 0.2]]) { const at = -turn * TAU + side; path([on(0, 0), ...Array.from({ length: 9 }, (_, n) => { const a = at + (n / 4 - 1) * open; return on(wide * Math.cos(a), wide * Math.sin(a)); })]); g.closePath(); g.fillStyle = `rgba(255,236,190,${by * much})`; g.fill(); }
  },
});
// Drawn under the roads and the ships. `works`: works.js's rows that stand somewhere. Gives back what can be pressed: [{ x, y, r, star }].
export const drawWorks = (works, { g, view, seen, spotOf, H, inside, say, seconds, rest }) => {
  const l = ln(view.far), near = smooth(ln(0.75), ln(0.28), l) * smooth(ln(0.02), ln(0.05), l), far = smooth(ln(900), ln(2600), l), between = smooth(ln(0.75), ln(1.6), l) * (1 - far), turn = seconds === null ? 0.06 : (seconds / TURN + 0.06) % 1, hits = [];
  for (const [n, one] of works.entries()) {
    const spot = spotOf(one.at); if (!spot) continue; const plan = one.status === "planned", done = one.status === "done", at = seen(spot), built = done ? 1 : (one.paid || 0) / one.months;
    if (far > 0.02 && (done || plan)) FAR[one.key]?.({ g, on: (dx, dy) => seen({ x: spot.x + dx, y: spot.y + dy }), much: far * rest * (plan ? 0.8 : 1), turn: plan ? 0.06 : turn });
    if (plan) continue;
    if (far > 0.02 && inside(at)) { g.fillStyle = `rgba(${done ? "255,243,210" : GOLD},${far * rest})`; g.beginPath(); g.arc(at.x, at.y, done ? 3 : 2.2, 0, TAU); g.fill(); if (view.far < 30000) say(one.name, at.x, at.y - 13, { colour: "#f0cd8b", size: 13, alpha: far * rest }); hits.push({ x: at.x, y: at.y, r: 12, star: one.at }); }
    if (between > 0.02 && inside(at)) say(one.name, at.x, at.y - 20 - n * 0.01, { colour: "#f0cd8b", size: 13, alpha: between * rest });
    // (Beside its star, on the far side of the worlds that go round it.)
    if (near > 0.02) {
      const angle = 0.95 + n * 0.8, by = seen({ x: spot.x + REACH * 1.05 * Math.cos(angle), y: spot.y + REACH * 1.05 * Math.sin(angle) }), size = clamp((0.019 / view.far) * by.k, 24, H * 0.22); if (!inside(by, size * 5)) continue;
      g.save(); g.globalAlpha = near * rest; DRAWS[one.key]?.(g, { x: by.x, y: by.y, size, turn, built }); g.restore();
      say(done ? one.name : `${one.name}, ${Math.round(built * 100)}% built`, by.x, by.y + size + 13, { colour: "#f0cd8b", bold: 700, size: 13, alpha: near * rest });
    }
  }
  return hits;
};
