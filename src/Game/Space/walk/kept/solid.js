/*! Open Historia — what stands in one's way in the Ordin's city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The city is far too big to work all of it out beforehand: each block is done when somebody first comes near it. Pure but for three.js's geometry.
import { createSolid } from "../solid.js";
import { core, KINDS } from "./built.js";
import { marchAt } from "./march.js";
import { BLOCK, CORE, HALL, lotAt, MARCH, PITCH, ROADS, SPIRE, STAIR, STANDING, TERRACE } from "./plan.js";
import { HALF } from "./spire.js";
import { bastion } from "./terrace.js";

const NEAR = 40, BODY = 0.62, cuts = new Map();
/** Where a net is cut by a level plane, as lines [ax, az, bx, bz]. */
const cutAt = (net, y) => { const p = net.attributes.position.array, index = net.index.array, out = []; for (let n = 0; n < index.length; n += 3) { const on = []; for (let k = 0; k < 3; k += 1) { const a = index[n + k] * 3, b = index[n + ((k + 1) % 3)] * 3; if (p[a + 1] < y !== p[b + 1] < y) { const t = (y - p[a + 1]) / (p[b + 1] - p[a + 1]); on.push(p[a] + (p[b] - p[a]) * t, p[a + 2] + (p[b + 2] - p[a + 2]) * t); } } if (on.length === 4) out.push(on); } return out; };
const cutOf = (kind) => { if (!cuts.has(kind)) { const { shapes } = (kind === "obelisk" ? bastion : KINDS[kind])(true); cuts.set(kind, shapes.flatMap((net) => cutAt(net, 1))); for (const net of shapes) net.dispose(); } return cuts.get(kind); };
/** `seconds()`: the city's clock. */
export const createWays = (seconds = () => 0) => {
  const made = createSolid(), done = new Set(), key = (x, z) => `${Math.round(x)},${Math.round(z)}`, on = new Map(); for (const one of STANDING) { const lot = lotAt(one.x, one.z), at = key(lot.x, lot.z); if (!on.has(at)) on.set(at, []); on.get(at).push(one.kind === "obelisk" ? { ...one, x: lot.x, z: lot.z } : one); }
  // A wall from `y` up, as high as somebody can jump.
  const wall = (ax, az, bx, bz, y = 0, high = 4) => made.add({ position: [ax, y, az, bx, y, bz, bx, y + high, bz, ax, y + high, az], stuff: new Float32Array(16), index: [0, 1, 2, 0, 2, 3] }, y + 0.3, y + 1.85), box = (x, z, w, d, y, high) => { wall(x - w, z - d, x + w, z - d, y, high); wall(x + w, z - d, x + w, z + d, y, high); wall(x + w, z + d, x - w, z + d, y, high); wall(x - w, z + d, x - w, z - d, y, high); };
  const block = (lot) => {
    const at = key(lot.x, lot.z); if (done.has(at)) return; done.add(at); const h = BLOCK / 2, out = (u, d) => [lot.side * (Math.abs(lot.x) - d), lot.z + u], side = (u0, d0, u1, d1, y, high) => wall(...out(u0, d0), ...out(u1, d1), y, high);
    for (const one of on.get(at) || []) { const c = Math.cos(one.turn), s = Math.sin(one.turn), put = (x, z) => [one.x + x * c - z * s, one.z + x * s + z * c]; for (const [ax, az, bx, bz] of cutOf(one.kind)) wall(...put(ax, az), ...put(bx, bz), TERRACE, 3); }
    // The walls of the block itself, of the steps, and of the niches.
    side(-h, h - 6, -h, 6 - h, 0, TERRACE); side(h, h - 6, h, 6 - h, 0, TERRACE); side(6 - h, -h, h - 6, -h, 0, TERRACE); for (const k of [-1, 1]) { side(k * h, h - 6, k * (h - 6), h, 0, TERRACE); side(k * h, 6 - h, k * (h - 6), -h, 0, TERRACE); side(k * (STAIR.wide + 0.02), h - 0.8, k * (STAIR.wide + 0.02), h + STAIR.long, 0, TERRACE + 0.9); side(k * (STAIR.wide + 1.8), h, k * (STAIR.wide + 1.8), h + STAIR.long + 0.7, 0, TERRACE + 0.9); side(k * STAIR.wide, h + STAIR.long + 0.7, k * (STAIR.wide + 1.8), h + STAIR.long + 0.7, 0, TERRACE); }
    // (Whoever waits in a niche fills it, so along the avenue the front is closed like any other.)
    for (const k of [-1, 1]) side(k * (STAIR.wide + 1.8), h, k * (h - 6), h, 0, TERRACE);
    for (let z = lot.z - PITCH / 2; lot.i === 1 && z < lot.z + PITCH / 2; z += 1) { const n = (ROADS.from - z) / ROADS.by - 0.5, pillar = ROADS.from - (Math.round(n) + 0.5) * ROADS.by; if (Math.abs(pillar - z) <= 0.5 && pillar < ROADS.from && pillar > ROADS.to) box(lot.side * ROADS.x, pillar, 1, 2.4, 0, 8); }
  };
  const tower = () => {
    const { half: w, wall: from, well, deep } = HALL, r = HALF, flat = (q, u, d) => { const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][q]; return [u * c + d * s, SPIRE.z + u * s - d * c]; }, side = (q, u0, d0, u1, d1, high = 8) => wall(...flat(q, u0, d0), ...flat(q, u1, d1), 0, high);
    for (let q = 0; q < 4; q += 1) { for (const k of [-1, 1]) { side(q, k * w, r - 5, k * r, r - 5); side(q, k * (w + 0.4), r, k * r, r); side(q, k * w, r, k * w, well); side(q, k * w, well, k * well, well); } } side(2, -w, from, w, from); box(0, SPIRE.z, 3.7, 3.7, 0, 8);
  };
  const foot = () => { const { shapes } = core(CORE.r, CORE.y); for (const net of shapes) { for (const [ax, az, bx, bz] of cutAt(net, 1)) wall(ax, CORE.z + az, bx, CORE.z + bz, 0, 8); net.dispose(); } };
  // Whoever is up on a block or on its steps stays there, on foot and in a jump: he leaves it only by the foot of the steps.
  const held = (x, z, r) => {
    const lot = lotAt(x, z); if (!lot) return { x, z }; const h = BLOCK / 2, far = h - r, { wide, long } = STAIR, k = Math.sign(lot.u) || 1; let u = Math.abs(lot.u), { d } = lot; // (The low walls beside the steps: whoever leaps down past them comes to stand before or beside them, never in them.)
    const front = h + long + 0.7 + r, beside = wide + 1.8 + r; if (d >= h && d < front && u >= wide && u < beside) { if (front - d < beside - u) d = front; else u = beside; return { x: lot.x - lot.side * d, z: lot.z + k * u }; }
    if (d >= h + long || (d >= h && u >= wide) || d <= -h || u >= h || u + Math.abs(d) >= h * 2 - 6) return { x, z };
    if (d > far && u < wide) u = Math.min(u, wide - r); else { d = Math.max(-far, Math.min(far, d)); u = Math.min(u, far); const over = (u + Math.abs(d) - (h * 2 - 6 - r * Math.SQRT2)) / 2; if (over > 0) { u -= over; d -= Math.sign(d) * over; } }
    return { x: lot.x - lot.side * d, z: lot.z + k * u };
  };
  const near = (x, z) => { for (const dx of [-NEAR, 0, NEAR]) for (const dz of [-NEAR, 0, NEAR]) { const lot = lotAt(x + dx, z + dz); if (lot) block(lot); } if (!done.has("tower") && Math.hypot(x, z - SPIRE.z) < 260) { done.add("tower"); tower(); } if (!done.has("core") && Math.hypot(x, z - CORE.z) < 560) { done.add("core"); foot(); } };
  const clear = (x, z, r, y = 0, loose = false) => {
    near(x, z); let to = made.clear(x, z, r, y, loose); const back = held(to.x, to.z, r); if (Math.hypot(back.x - to.x, back.z - to.z) > 1e-6) { to = made.clear(back.x, back.z, r, y, loose); to = held(to.x, to.z, r); }
    // (Nobody walks through one of those that march: they push him aside.)
    if (y < 2.4 && Math.abs(Math.abs(to.x) - (MARCH.files[0] + MARCH.files[1]) / 2) < 3) marchAt(seconds(), (mx, mz) => { const dx = to.x - mx, dz = to.z - mz, far = Math.hypot(dx, dz); if (far < BODY + r && far > 1e-4) { to.x = mx + (dx / far) * (BODY + r); to.z = mz + (dz / far) * (BODY + r); } });
    return to;
  };
  return { ...made, get size() { return made.size; }, clear, near };
};

