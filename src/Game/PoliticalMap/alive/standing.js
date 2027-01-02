/*! Open Historia — his people on the map, as little faces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who stands where on the screen: { id, name, kind, x, y } each, x and y in kilometres (geometry.js), put together where they are too near to part.
// The map shows only what fits: one face for a town with a number on it, and the faces part as he goes nearer. Pure.
import { nearTo } from "../round.js";
import { putOn } from "../onBall.js";

// Whose face is on top where several stand together: he himself, then whoever is against him, then those closest to him.
const FIRST = ["you", "enemy", "close", "friend", "work"];
const rank = (kind) => { const at = FIRST.indexOf(kind); return at < 0 ? FIRST.length : at; };
// Half a face, in pixels, from far off and from near; and how high over its place it stands.
export const faceSize = (k) => 15 + 6 * Math.max(0, Math.min(1, Math.log2(k / 0.05) / 4));
export const STEM = 9;

// `things`: what the map draws of his itself ({ x, y } in kilometres, lifeMarks.js); a face with one of those at its foot stands `LIFTED` higher, so that both are seen.
export const LIFTED = 14;
// Gives [{ x, y, r, rows }]: `x`, `y` the middle of the face on the screen, its place `STEM` under it; `rows` who is there, the one on top first.
export const standing = (view, people, { size = faceSize(view.k), things = [] } = {}) => {
  const groups = [], feet = things.map((one) => putOn(view, nearTo(one.x, view.x), one.y));
  for (const one of [...people].sort((a, b) => rank(a.kind) - rank(b.kind))) {
    const [px, py] = putOn(view, nearTo(one.x, view.x), one.y);
    const near = groups.map((group) => [Math.hypot(group.px - px, group.py - py), group]).filter(([far]) => far < size * 2.1).sort((a, b) => a[0] - b[0])[0]?.[1];
    // (They stand where the one on top is, so that he never moves because somebody else came near.)
    if (near) near.rows.push(one); else groups.push({ px, py, rows: [one] });
  }
  return groups.map(({ px, py, rows }) => ({ x: px, y: py - size - STEM - (feet.some(([x, y]) => Math.hypot(x - px, y - py) < LIFTED * 1.5) ? LIFTED : 0), r: size, rows })).filter(({ x, y }) => x > -size && x < view.width + size && y > -size && y < view.height + size * 3);
};
export const faceUnder = (marks, [x, y], slack = 3) => [...marks].reverse().find((one) => Math.hypot(one.x - x, one.y - y) <= one.r + slack) || null;
