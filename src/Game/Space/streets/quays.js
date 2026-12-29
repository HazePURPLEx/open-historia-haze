/*! Open Historia — the walls a town has along its rivers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The edge of the water is a line on the map. Where it runs through a town it is a wall of stone from under the water up to the land, with a low wall on top that people lean on. In open land there is none.
import { areaOf } from "./pieces.js";
import { inset, lid, lot, MADE, sidesUp } from "./houses.js";

const STONE = [128, 116, 92], TOP = [150, 138, 112], HIGH = 1.05, THICK = 0.55, STEP = 9;
/** How a basin lies: `foot`: as high as the ground is anywhere in it, so that no ground looks out of the water; `least`: as low as it is. */
export const layOf = (ring, high) => { let foot = -Infinity, least = Infinity, x = 0, z = 0; const many = ring.length / 2; for (let n = 0; n < many; n += 1) { x += ring[n * 2] / many; z += ring[n * 2 + 1] / many; } for (const s of [0, 0.5, 1]) for (let n = 0; n < many; n += 1) { const h = high(x + (ring[n * 2] - x) * s, z + (ring[n * 2 + 1] - z) * s); foot = Math.max(foot, h); least = Math.min(least, h); } return { foot: Math.min(foot, least + 1.5), least }; };
/** The quays of a piece, or null: `at(x, z)`: open/real.js `at` there. */
export const quaysOf = (piece, { i, j, wide, radius, at, full = true }) => {
  const b = lot(); for (const { rings } of piece.waters) for (const [n, ring] of rings.entries()) {
    if (Math.abs(areaOf(ring)) < 2500) continue; const many = ring.length / 2, on = areaOf(ring) > 0 === (n === 0); let gone = 0;
    for (let k = 0; k < many; k += 1) {
      const a = on ? k : many - 1 - k, c = on ? (k + 1) % many : (2 * many - 2 - k) % many, x0 = ring[a * 2], z0 = ring[a * 2 + 1], dx = ring[c * 2] - x0, dz = ring[c * 2 + 1] - z0, long = Math.hypot(dx, dz); if (long < 0.05) continue;
      // (Where a piece of the map ends the water goes on: no wall there.)
      const past = (v) => v <= 0.5 || v >= wide - 0.5; if ((past(x0) && past(x0 + dx) && Math.abs(dx) < 0.5) || (past(z0) && past(z0 + dz) && Math.abs(dz) < 0.5)) continue; const nx = -dz / long, nz = dx / long, parts = Math.ceil(long / STEP); let was = null;
      for (let m = 0; m <= parts; m += 1) {
        const t = m / parts, x = x0 + dx * t, z = z0 + dz * t; if (x < -1 || z < -1 || x > wide + 1 || z > wide + 1) { was = null; continue; }
        // The land lies on the other side of the wall from the water. (Further off than he is in the street only the wall itself is to be seen.)
        const { high, water } = at(x - nx * 3.2, z - nz * 3.2), now = high - water > 1.2 && water > -1e8 ? { x, z, top: high, low: water - 2.5, u: gone + long * t } : null;
        if (was && now) { const put = (p, q, kind, colour, facing) => { const id = [p, q].flatMap((o, s) => { const one = s ? now : was; return [b.point(...o[0], ...facing, colour, kind, 0.3, one.u, o[0][1]), b.point(...o[1], ...facing, colour, kind, 0.3, one.u, o[1][1])]; }); b.three(id[0], id[2], id[1]); b.three(id[1], id[2], id[3]); b.three(id[0], id[1], id[2]); b.three(id[1], id[3], id[2]); }, up = (o, s, y) => [o.x - nx * s, y, o.z - nz * s];
          put([up(was, 0, was.low), up(was, 0, was.top + 0.02)], [up(now, 0, now.low), up(now, 0, now.top + 0.02)], MADE.stone, STONE, [nx, 0, nz]); if (full) { put([up(was, 0, was.top), up(was, 0, was.top + HIGH)], [up(now, 0, now.top), up(now, 0, now.top + HIGH)], MADE.stone, TOP, [nx, 0, nz]); put([up(was, THICK, was.top - 1.5), up(was, THICK, was.top + HIGH)], [up(now, THICK, now.top - 1.5), up(now, THICK, now.top + HIGH)], MADE.stone, TOP, [-nx, 0, -nz]); put([up(was, -0.06, was.top + HIGH), up(was, THICK + 0.06, was.top + HIGH)], [up(now, -0.06, now.top + HIGH), up(now, THICK + 0.06, now.top + HIGH)], MADE.stone, TOP, [0, 1, 0]); put([up(was, THICK, was.top + 0.03), up(was, 3.4, was.top + 0.03)], [up(now, THICK, now.top + 0.03), up(now, 3.4, now.top + 0.03)], MADE.paved, TOP, [0, 1, 0]); } }
        was = now;
      } gone += long;
    }
  }
  // A fountain or a small pond: a low rim of stone with the water a hand under it.
  for (const { rings: [ring] } of piece.basins) { const inner = inset(ring, 0.45); if (!inner) continue; const { foot, least } = layOf(ring, (x, z) => at(x, z).high); if (!Number.isFinite(foot)) continue; sidesUp(b, ring, least - 1, foot + 0.55, MADE.stone, TOP); sidesUp(b, inner, foot, foot + 0.55, MADE.stone, TOP, true); lid(b, [ring, inner], foot + 0.55, MADE.stone, TOP, 0.3); lid(b, [inner], foot + 0.38, 10, TOP, 0.3); }
  return b.points ? b.done(i, j, wide, radius) : null;
};
