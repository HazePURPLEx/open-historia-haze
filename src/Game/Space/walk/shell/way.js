/*! Open Historia — what stands in the way of somebody walking through the Ouranth's city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The city lies in storeys, one terrace over the other, so there is no one map of it. What stands somewhere is worked out once for each kind, from the very shapes that are drawn (../solid.js), and asked wherever one of
// that kind stands; rails, and the sides of stairs and bridges, are lines that rise and fall. Pure, metres; it answers what ../solid.js createSolid answers.
import { createSolid, HIGH, WIDE } from "../solid.js";
import { KINDS } from "./built.js";
import { ABOUTS, edgeLamp, porch, post } from "./kit.js";
import { crown, hall, halo, runs } from "./landmarks.js";
import { ABOUT, BRIDGES, CROWN, deckOf, EDGES, FLIGHTS, GATE_HORNS, groundOf, HALL, HALO, NICHES, POSTS, SOUTH, STAIR, STANDING, STEPS, TIERS, TOWERS, up, wallOf } from "./plan.js";

const CELL = 24, RAIL = 9, SHUT = SOUTH - 6, RIM = (TIERS.many - 1) * TIERS.deep + TIERS.street + 34;
// (RAIL: up to how far over a rail nobody gets past it. More than anybody jumps, where the world pulls less too, and less than from one storey to the next. The sides of a stair have nothing over them and hold at any height, for whoever jumps down it flies far.)
/** Which heights of the crown and of the halo somebody can stand beside: each floor and terrace that they rise through. */
const CROWNS = [HALL.floor, ...[1, 2, 3, 4, 5, 6].map((t) => t * TIERS.step)], HALOS = [HALO.y + 1.2, HALO.y + TIERS.step, HALO.y + TIERS.step * 2];
/** `drawn`: the nets of a kind by its name, if somebody has made them already. */
export const solidOf = (drawn = {}) => {
  const things = new Map(), lines = new Map(), cell = (v) => Math.floor(v / CELL), put = (all, x0, z0, x1, z1, one) => { for (let i = cell(x0); i <= cell(x1); i += 1) for (let j = cell(z0); j <= cell(z1); j += 1) { const key = i * 4096 + j; if (!all.has(key)) all.set(key, []); all.get(key).push(one); } }, at = (all, x, z) => all.get(cell(x) * 4096 + cell(z)) || [];
  /** Things of one kind, none wider than `wide` to each side: of its nets what lies `from` metres up and higher counts. They are gone through when somebody first comes near one. */
  const kind = (name, make, wide, rows, from = 0) => {
    let solid = null; const made = () => { if (!solid) { solid = createSolid(); for (const { attributes, index } of drawn[name] || make().shapes) { const position = Float32Array.from(attributes.position.array); if (from) for (let n = 1; n < position.length; n += 3) position[n] -= from; solid.add({ position, stuff: attributes.stuff.array, index: index.array }); } } return solid; };
    for (const { x, y = 0, z, turn = 0, s = 1 } of rows) { const far = wide * s + 1; put(things, x - far, z - far, x + far, z + far, { x, y: y + from, z, c: Math.cos(turn), s: Math.sin(turn), k: s, far, made }); }
  };
  for (const [name, make] of Object.entries(KINDS)) kind(name, () => make(1), 48, STANDING.filter((one) => one.kind === name)); for (const [name, make] of Object.entries(ABOUTS)) kind(name, () => make(true), 6, ABOUT.filter((one) => one.kind === name)); kind("post", () => post(true), 4, POSTS); kind("lamp", () => edgeLamp(true), 3, EDGES); kind("porch", porch, 5, NICHES);
  { const middle = [{ x: 0, z: CROWN.z }]; for (const y of CROWNS) kind("crown", () => crown(1), 480, middle, y); kind("hall", hall, HALL.r + 2, middle, HALL.floor); for (const y of HALOS) kind("halo", () => halo(1), 100, [{ ...HALO, y: 0 }], y - HALO.y); }
  /** From a to b [x, y, z], `thick` metres to each side, from `foot` up to `top` metres over the line. */
  const bar = (a, b, thick, foot, top = RAIL) => put(lines, Math.min(a[0], b[0]) - thick - 1, Math.min(a[2], b[2]) - thick - 1, Math.max(a[0], b[0]) + thick + 1, Math.max(a[2], b[2]) + thick + 1, { a, dx: b[0] - a[0], dy: b[1] - a[1], dz: b[2] - a[2], l: (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2, thick, foot, top }), stand = (p, r, high) => bar(p, p, r, p[1] - 0.5, high);
  for (let t = 1; t <= TIERS.many; t += 1) { const wall = wallOf(t), y = t * TIERS.step; for (const [u0, u1] of runs(t)) { const row = [u0, ...wall.long.filter((u) => u > u0 && u < u1), u1].map((u) => { const [x, z, ox, oz] = wall.at(u); return [x + ox * 0.1, y, z + oz * 0.1]; }); for (let n = 1; n < row.length; n += 1) bar(row[n - 1], row[n], 0.2, y - 0.5); } }
  for (const { x, y, z, ox, oz, arms } of FLIGHTS) {
    const { long, half, landing: L, arm, wide: W } = STAIR, p = (along, out, h) => [x - oz * along - ox * out, y + h, z + ox * along - oz * out], high = TIERS.step;
    if (!arms) { for (const s of [-1, 1]) { bar(p(s * (half + 0.4), long + 0.4, 0.3), p(s * (half + 0.4), 0, high + 0.5), 0.4, y - 0.5, Infinity); stand(p(s * (half + 0.4), long + 1.2, 0), 0.75, 6); } continue; }
    bar(p(-L, W, high), p(L, W, high), 0.4, y - 0.5, Infinity); for (const s of [-1, 1]) { bar(p(s * (L + arm), W, 0), p(s * L, W, high), 0.4, y - 0.5, Infinity); stand(p(s * (L + arm + 0.8), W, 0), 0.75, 7); stand(p(s * 4.0, W + 1.0, 0), 0.85, 13); } stand(p(0, W + 1.6, 0), 1.95, 2.6);
  }
  for (const one of BRIDGES) { const n = 40, on = (k, s) => { const x = one.half * ((2 * k) / n - 1), y = deckOf(one, x); return [x, y, one.z + s * 5.2]; }; for (const s of [-1, 1]) for (let k = 0; k < n; k += 1) bar(on(k, s), on(k + 1, s), 0.45, Math.min(on(k, s)[1], on(k + 1, s)[1]) - 2); }
  // (The two great horns, where the steps to the hall go round them.)
  for (const s of [-1, 1]) for (const [x, y, r] of [[99, 0, 38], [105, 6, 38]]) stand([s * x, y, CROWN.z], r, STEPS.high);
  // (The towers of the wall across the valley, and the horns before the gate. The gate itself, always shut, and the wall lie behind where the city ends.)
  for (const { x, y, z, s } of TOWERS) stand([x, y, z], 19 * s, Infinity); for (const { x, z, r } of GATE_HORNS) stand([x, 0, z], r, Infinity);
  const inside = (one, x, z) => { const dx = x - one.x, dz = z - one.z; return [(dx * one.c + dz * one.s) / one.k, (dz * one.c - dx * one.s) / one.k]; }, close = (one, x, z, y) => y > one.y - HIGH && y < one.y + 8 * one.k && Math.abs(x - one.x) < one.far && Math.abs(z - one.z) < one.far;
  // (What there is to run into on this line for somebody whose feet are at y: how far off, and which way out.)
  const beside = ({ a, dx, dy, dz, l, thick, foot, top }, x, z, y) => { const t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / l)) : 0; if (y + HIGH < foot || y > a[1] + dy * t + top) return null; const ox = x - a[0] - dx * t, oz = z - a[2] - dz * t, d = Math.hypot(ox, oz); return d < 1e-6 ? null : { off: d - thick, x: ox / d, z: oz / d }; };
  return {
    clear(x, z, r = WIDE, y = 0, loose = false) {
      for (let again = 0; again < 4; again += 1) {
        const fromX = x, fromZ = z; for (const one of at(things, x, z)) { if (!close(one, x, z, y)) continue; const [px, pz] = inside(one, x, z), h = (y - one.y) / one.k, to = one.made().clear(px, pz, r / one.k, h, loose || Math.abs(h) > 0.25), dx = (to.x - px) * one.k, dz = (to.z - pz) * one.k; if (dx || dz) { x += dx * one.c - dz * one.s; z += dx * one.s + dz * one.c; } }
        for (const one of at(lines, x, z)) { const by = beside(one, x, z, y); if (by && by.off < r) { x += by.x * (r - by.off + 1e-4); z += by.z * (r - by.off + 1e-4); } }
        // (Behind the last houses and at the mouth of the valley the city ends. The first wall is the ground's to hold, but those who walk about on the avenue don't say how high they are.)
        if (z > SHUT) z = SHUT; const off = up(x, z), over = off > RIM ? off - RIM : y < 1 && off < 1 ? off + r + 0.1 : 0; if (over > 0) { const back = Math.min(0, z - CROWN.z), l = Math.hypot(x, back); x -= (x / l) * over; z -= (back / l) * over; }
        if (Math.hypot(x - fromX, z - fromZ) < 1e-3) break;
      } return { x, z };
    },
    taken: (x, z, y = groundOf(x, z)) => at(things, x, z).some((one) => close(one, x, z, y) && one.made().taken(...inside(one, x, z))) || at(lines, x, z).some((one) => (beside(one, x, z, y)?.off ?? 1) < 0),
    floor(x, z, y) { let best = -Infinity; for (const one of at(things, x, z)) if (close(one, x, z, y)) best = Math.max(best, one.y + one.k * one.made().floor(...inside(one, x, z), (y - one.y) / one.k)); return best; },
    over: (x, z, y) => at(things, x, z).some((one) => close(one, x, z, y) && one.made().over(...inside(one, x, z), (y - one.y) / one.k)),
    wet: () => false,
  };
};
