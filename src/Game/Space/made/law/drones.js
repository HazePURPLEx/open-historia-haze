/*! Open Historia — made worlds: how the guard's drones fly © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. They come down over the roofs, keep a ring round whoever they look for, apart from each other and out of the walls, and lean into their flight. What they see and shoot is watch.js.
const FAST = 15, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** `clear(x, z, wide, y)`: out of whatever stands there; `ground(x, z)`. */
export const createDrones = ({ clear, ground, health, dice = Math.random }) => {
  const all = []; let count = 0;
  return {
    all, get many() { return all.reduce((n, one) => n + (one.state === "flies" ? 1 : 0), 0); },
    /** `n` more, from over the roofs round a point. */
    come(n, { x, z }) { for (let k = 0; k < n; k += 1) { const a = dice() * Math.PI * 2, r = 90 + 30 * dice(); count += 1; all.push({ id: count, x: x + Math.sin(a) * r, y: ground(x, z) + 62 + 14 * dice(), z: z + Math.cos(a) * r, vx: 0, vy: 0, vz: 0, turn: 0, up: 0, tilt: 0, roll: 0, ring: dice() * Math.PI * 2, wide: 9 + 6 * dice(), high: 4.6 + 2.6 * dice(), way: dice() < 0.5 ? -1 : 1, health, state: "flies", age: 0, next: 0.6 + dice(), sees: false, lit: 0, spin: 0 }); } },
    /** That one is hit: true if it falls. */
    hurt(one, harm) { if (one.state !== "flies") return false; one.health -= harm; one.lit = 1; if (one.health > 0) return false; one.state = "falls"; one.age = 0; one.spin = (dice() - 0.5) * 14; return true; },
    /** They fly off. */ leave() { for (const one of all) if (one.state === "flies") one.state = "leaves"; }, clear() { all.length = 0; },
    /** `goal`: { x, y, z } whom or where they look for. Gives those that have come down on the ground just now. */
    step(dt, goal) {
      const down = [];
      for (let n = all.length - 1; n >= 0; n -= 1) {
        const one = all[n]; one.age += dt; one.lit = Math.max(0, one.lit - dt * 5); if (one.state === "falls") { one.vy -= 9.8 * dt; one.x += one.vx * dt; one.z += one.vz * dt; one.y += one.vy * dt; one.turn += one.spin * dt; one.tilt += one.spin * 0.6 * dt; if (one.y < ground(one.x, one.z) + 0.25) { one.y = ground(one.x, one.z) + 0.2; one.state = "lies"; one.age = 0; down.push(one); } continue; } if (one.state === "lies") { if (one.age > 25) all.splice(n, 1); continue; }
        let tx, ty, tz; if (one.state === "leaves") { tx = one.x + one.vx; tz = one.z + one.vz; ty = one.y + 30; if (one.age > 60 || one.y > ground(one.x, one.z) + 90) { all.splice(n, 1); continue; } } else { one.ring += one.way * dt * 0.32; tx = goal.x + Math.sin(one.ring) * one.wide; tz = goal.z + Math.cos(one.ring) * one.wide; ty = (goal.y || 0) + one.high + 0.35 * Math.sin(one.age * 1.3 + one.id); const far = Math.hypot(tx - one.x, tz - one.z); if (far > 26) ty += Math.min(30, (far - 26) * 0.8); }
        let ax = tx - one.x, ay = ty - one.y, az = tz - one.z; const l = Math.hypot(ax, ay, az) || 1, want = Math.min(FAST, l * 1.5); ax = (ax / l) * want; ay = (ay / l) * want; az = (az / l) * want; for (const it of all) if (it !== one && it.state === "flies") { const dx = one.x - it.x, dy = one.y - it.y, dz = one.z - it.z, d = Math.hypot(dx, dy, dz) || 1; if (d < 3.4) { const k = ((3.4 - d) / d) * 4; ax += dx * k; ay += dy * k; az += dz * k; } }
        const k = 1 - Math.exp(-dt * 2.2), was = [one.vx, one.vz]; one.vx += (ax - one.vx) * k; one.vy += (ay - one.vy) * k; one.vz += (az - one.vz) * k; one.x += one.vx * dt; one.y = Math.max(ground(one.x, one.z) + 2.2, one.y + one.vy * dt); one.z += one.vz * dt; const to = clear(one.x, one.z, 0.7, one.y); if (Math.hypot(to.x - one.x, to.z - one.z) > 0.01) { one.vy += 14 * dt; one.x = to.x; one.z = to.z; }
        // (Its eye stays on him; its body leans the way it is pushed.)
        const face = one.state === "leaves" ? Math.atan2(one.vx, -one.vz) : Math.atan2(goal.x - one.x, -(goal.z - one.z)); one.turn += Math.atan2(Math.sin(face - one.turn), Math.cos(face - one.turn)) * (1 - Math.exp(-dt * 6)); const px = (one.vx - was[0]) / Math.max(dt, 1e-3), pz = (one.vz - was[1]) / Math.max(dt, 1e-3), s = Math.sin(one.turn), c = Math.cos(one.turn), e = 1 - Math.exp(-dt * 5);
        one.tilt += (clamp((px * s - pz * c) * 0.02 + (one.vx * s - one.vz * c) * 0.025, -0.5, 0.5) - one.tilt) * e; one.roll += (clamp((px * c + pz * s) * 0.02 + (one.vx * c + one.vz * s) * 0.025, -0.5, 0.5) - one.roll) * e; one.up += (Math.atan2(goal.y + 1.3 - one.y, Math.hypot(goal.x - one.x, goal.z - one.z)) - one.up) * e;
      }
      return down;
    },
    /** The first a shot meets: { one, far } or null. */
    met(from, way, far) { let best = null; for (const one of all) { if (one.state !== "flies") continue; const x = one.x - from[0], y = one.y - from[1], z = one.z - from[2], along = x * way[0] + y * way[1] + z * way[2]; if (along < 0 || along > far || (best && along > best.far)) continue; if (x * x + y * y + z * z - along * along < 0.42 ** 2) best = { one, far: along }; } return best; },
  };
};
