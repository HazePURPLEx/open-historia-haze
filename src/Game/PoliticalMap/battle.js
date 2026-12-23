/*! Open Historia — the line a war is fought on, and where each side stands along it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "war doesnt look great" (HazePURPLEx, 2026-12-23 12:48, with a film of it): an army was one square at one point of its front, as big
// from far off as close up, and Ukraine's stood in Belarus. A front is a line, so an army stands along the whole of it, by companies,
// behind it if it attacks and before it if it holds; and only on ground its own side has. Pure.
import { inside } from "./geometry.js";
import { areaShape } from "./model.js";

const GRID = 30, SEGMENTS = 90;
const between = (low, value, high) => Math.max(low, Math.min(high, value));

// How far every part of an area is from the border it was crossed over, once for a front: the line itself is wherever that is as far
// as they have got. { line(km) → [{ x, y, dx, dy }], in order along it and each pointing the way they are going; away(x, y) → km }.
export const groundOf = (shapes, front) => {
  const { near: rings, box } = areaShape(shapes, front.area), parts = [];
  for (const arc of front.arcs) { const every = Math.max(1, Math.floor(arc.length / 2 / SEGMENTS)) * 2; for (let at = 0; at + 2 < arc.length; at += every) { const to = Math.min(arc.length - 2, at + every); parts.push([arc[at], arc[at + 1], arc[to], arc[to + 1]]); } }
  const away = (x, y) => {
    let least = Infinity;
    for (const [ax, ay, bx, by] of parts) { const ex = bx - ax, ey = by - ay, t = between(0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 1); least = Math.min(least, (x - ax - ex * t) ** 2 + (y - ay - ey * t) ** 2); }
    return Math.sqrt(least);
  };
  const step = Math.max(box[2] - box[0], box[3] - box[1]) / GRID || 1, wide = Math.ceil((box[2] - box[0]) / step) + 1, high = Math.ceil((box[3] - box[1]) / step) + 1;
  const field = new Float32Array(wide * high);
  for (let row = 0; row < high; row += 1) for (let col = 0; col < wide; col += 1) field[row * wide + col] = away(box[0] + col * step, box[1] + row * step);
  const slope = (x, y) => { const e = step * 0.5, dx = away(x + e, y) - away(x - e, y), dy = away(x, y + e) - away(x, y - e), long = Math.hypot(dx, dy); return long > 1e-6 ? [dx / long, dy / long] : [front.dx, front.dy]; };
  const line = (km) => {
    const far = Math.max(km, step * 0.4), found = [];
    const cross = (a, b, ax, ay, bx, by) => { if ((a < far) === (b < far)) return; const t = (far - a) / (b - a), x = ax + (bx - ax) * t, y = ay + (by - ay) * t; if (inside(rings, x, y)) { const [dx, dy] = slope(x, y); found.push({ x, y, dx, dy }); } };
    for (let row = 0; row < high; row += 1) for (let col = 0; col < wide; col += 1) {
      const here = field[row * wide + col], x = box[0] + col * step, y = box[1] + row * step;
      if (col + 1 < wide) cross(here, field[row * wide + col + 1], x, y, x + step, y);
      if (row + 1 < high) cross(here, field[(row + 1) * wide + col], x, y, x, y + step);
    }
    return inOrder(found, step);
  };
  return { line, away, rings, box, step };
};

// The points of a line one after another: from one of its ends, always on to the nearest not yet passed. A gap is where it breaks off.
const inOrder = (found, step) => {
  if (found.length < 3) return found;
  const gap = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2, furthest = (from) => found.reduce((best, one) => (gap(one, from) > gap(best, from) ? one : best));
  const left = new Set(found), end = furthest(found[0]), out = [end];
  left.delete(end);
  while (left.size) {
    const last = out[out.length - 1];
    let next = null, least = Infinity;
    for (const one of left) { const far = gap(one, last); if (far < least) { least = far; next = one; } }
    left.delete(next);
    out.push(least > (step * 3) ** 2 ? { ...next, breaks: true } : next);
  }
  return out;
};
const walked = (line) => { let sum = 0; return line.map((one, at) => { if (at && !one.breaks) sum += Math.hypot(one.x - line[at - 1].x, one.y - line[at - 1].y); return sum; }); };
export const longOf = (line) => (line.length ? walked(line)[line.length - 1] : 0);
// `n` places evenly along a line.
export const along = (line, n) => {
  if (!line.length) return [];
  const sums = walked(line), whole = sums[sums.length - 1];
  return Array.from({ length: n }, (_, at) => {
    const to = ((at + 0.5) / n) * whole;
    let on = sums.findIndex((sum) => sum >= to);
    if (on <= 0) return line[Math.max(0, on)];
    const a = line[on - 1], b = line[on], t = b.breaks ? 1 : (to - sums[on - 1]) / (sums[on] - sums[on - 1] || 1), dx = a.dx + (b.dx - a.dx) * t, dy = a.dy + (b.dy - a.dy) * t, long = Math.hypot(dx, dy) || 1;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dx: dx / long, dy: dy / long };
  });
};

// How many thousand soldiers one mark is, the same for both sides of a war, so that the bigger army looks it.
const EACH = [1, 2, 3, 5, 10, 20, 50], MARKS = 260;
export const eachOf = (armies) => { const most = Math.max(0, ...[0, 1].map((side) => (armies || []).filter((one) => one.side === side).reduce((sum, one) => sum + one.thousands, 0))); return EACH.find((each) => most / each <= MARKS) ?? EACH[EACH.length - 1]; };

// Companies for `marks` of them, shared among lines `longs` px long: [{ line, at (0 to 1 along it), row (0 the nearest) }], and how
// much smaller they are drawn where there is too little room for them all. Past `rows` deep the rest aren't drawn: its number says
// how many it is.
export const FILES = 5, RANKS = 3;
export const companiesOn = (longs, marks, { wide, rows = 3, least = 0.7, most = 1 }) => {
  const many = Math.max(1, Math.round(marks / (FILES * RANKS))), whole = longs.reduce((sum, one) => sum + one, 0);
  if (!(whole > 0)) return { size: 1, places: [] };
  // (Somebody everywhere there is fighting, and the rest where the line is longest.)
  const counts = longs.map((one) => (one > 0 ? 1 : 0));
  for (let left = many - counts.reduce((sum, one) => sum + one, 0); left > 0; left -= 1) { let to = 0; for (let at = 1; at < longs.length; at += 1) if (longs[at] / (counts[at] || Infinity) > longs[to] / (counts[to] || Infinity)) to = at; counts[to] += 1; }
  const fits = (size) => longs.every((one, at) => counts[at] <= rows * Math.max(1, Math.floor(one / (wide * size))));
  let size = most;
  while (size > least && !fits(size)) size -= 0.06;
  size = Math.max(least, size);
  const places = counts.flatMap((count, line) => {
    const abreast = Math.max(1, Math.floor(longs[line] / (wide * size))), out = [];
    // (As many abreast as there is room for, the rest behind them.)
    for (let left = Math.min(count, rows * abreast), row = 0; left > 0; row += 1) { const now = Math.min(left, abreast); for (let n = 0; n < now; n += 1) out.push({ line, at: (n + 0.5) / now, row }); left -= now; }
    return out;
  });
  return { size, places };
};
