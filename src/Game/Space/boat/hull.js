/*! Open Historia — how a boat of the Liss moves: its weight in the water, its way through a turn, how it rises on its blades and what stops it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no picture, no keys. Metres and seconds; `turn` 0 looks north (-z) and grows to the right, as everywhere.
export const CRUISE = 13, RUSH = 32, BACK = 5;
/** The rounds it is made of for what it can hit: [ahead of its middle, how wide]. */
export const ROUNDS = [[3.0, 0.62], [1.5, 1.12], [-0.2, 1.36], [-1.9, 1.2], [-2.9, 0.8]];
const SPIN = 4.6, SOFT = 0.24, STEP = 1 / 120, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** `clear(x, z, r)`: where a round of `r` that would be there comes to be, { x, z }; `wave(x, z)`: how high the water lies there over its rest; `level`: its rest. */
export const createHull = ({ x, z, turn = 0, level = 0, clear = (a, b) => ({ x: a, z: b }), wave = () => 0 }) => {
  const it = { x, z, y: level, turn, vx: 0, vz: 0, spin: 0, wheel: 0, power: 0, lean: 0, nose: 0, lift: 0, vy: 0, /** How hard it has just struck something, metres a second; the one who asks sets it back. */ knock: 0, level, /** How fast it goes ahead, and to its side. */ ahead: 0, aside: 0, rush: 0 };
  let vLean = 0, vNose = 0, was = 0;
  const once = (dt, held) => {
    const s = Math.sin(it.turn), c = Math.cos(it.turn); let u = it.vx * s - it.vz * c, w = it.vx * c + it.vz * s;
    const want = (held.ahead ? 1 : 0) - (held.back ? 1 : 0), to = (held.right ? 1 : 0) - (held.left ? 1 : 0); it.power += (want - it.power) * (1 - Math.exp(-dt * 3.2)); it.wheel += (to - it.wheel) * (1 - Math.exp(-dt * (to ? 3.6 : 5))); it.rush += ((held.fast && want > 0 ? 1 : 0) - it.rush) * (1 - Math.exp(-dt * 1.6));
    // (Water holds it back the more the faster it goes; on its blades far less.)
    const most = it.power > 0 ? CRUISE + (RUSH - CRUISE) * it.rush : BACK, push = it.power > 0 ? 5.2 + 5.6 * it.rush : 3.6, up = soft(15, 24, u), brake = want < 0 && u > 1 ? 5.5 : 0;
    u += (it.power * push - (push * u * Math.abs(u)) / (most * most) * (Math.abs(it.power) > 0.05 ? Math.min(1, Math.abs(it.power) + 0.2) : 0.32) - 0.22 * u * (1 - Math.min(1, Math.abs(it.power))) - brake * Math.sign(u)) * dt; if (!want && Math.abs(u) < 0.05) u *= Math.exp(-dt * 2);
    w *= Math.exp(-dt * (1.5 + 1.3 * up + 0.05 * Math.abs(u)));
    // (At rest it can be turned slowly on the spot; at speed the bow swings and the stern follows out.)
    const swings = Math.abs(u) < 10 ? 0.50 + 0.055 * Math.abs(u) : 1.05 - 0.55 * soft(10, 32, Math.abs(u)), spin = it.wheel * swings * (u < -0.6 ? -1 : 1); it.spin += (spin - it.spin) * (1 - Math.exp(-dt * 2.6));
    it.vx = u * s + w * c; it.vz = -u * c + w * s; it.x += it.vx * dt; it.z += it.vz * dt; it.turn += it.spin * dt;
    // What it runs into: each of its rounds is pushed out, and the blow turns it as well.
    for (const [on, r] of ROUNDS) {
      const s_ = Math.sin(it.turn), c_ = Math.cos(it.turn), px = s_ * on, pz = -c_ * on, at = clear(it.x + px, it.z + pz, r), dx = at.x - it.x - px, dz = at.z - it.z - pz, far = Math.hypot(dx, dz); if (far < 1e-7) continue; const nx = dx / far, nz = dz / far;
      it.x += dx; it.z += dz; const arm = px * nz - pz * nx, into = (it.vx - it.spin * pz) * nx + (it.vz + it.spin * px) * nz; if (into >= 0) continue;
      const blow = (-(1 + SOFT) * into) / (1 + (arm * arm) / SPIN); it.vx += nx * blow; it.vz += nz * blow; it.spin += (arm * blow) / SPIN; it.knock = Math.max(it.knock, -into);
    }
    it.ahead = it.vx * s - it.vz * c; it.aside = it.vx * c + it.vz * s;
    // How it lies: on the waves under its bow, its stern and its two sides, out of the water on its blades, into the turn, and its nose with what drives it.
    const rise = 0.52 * up + 0.05 * soft(5, 14, it.ahead) * (1 - up), S = Math.sin(it.turn), C = Math.cos(it.turn), h0 = wave(it.x + S * 2.8, it.z - C * 2.8), h1 = wave(it.x - S * 2.6, it.z + C * 2.6), hr = wave(it.x + C * 1.3, it.z + S * 1.3), hl = wave(it.x - C * 1.3, it.z - S * 1.3), calm = 1 - 0.7 * up, gain = (it.ahead - was) / dt; was = it.ahead;
    const y = level_() + ((h0 + h1 + hr + hl) / 4) * calm + rise; it.vy += ((y - it.y) * 34 - it.vy * 7.5) * dt; it.y += it.vy * dt; it.lift = up;
    const nose = Math.atan2(h0 - h1, 5.4) * calm * 1.4 + 0.075 * soft(3, 11, it.ahead) * (1 - 0.75 * up) + clamp(gain * 0.011, -0.09, 0.07), lean = Math.atan2(hr - hl, 2.6) * calm - clamp(it.spin * Math.max(0, it.ahead) * 0.022, -0.42, 0.42);
    vNose += ((nose - it.nose) * 26 - vNose * 6.4) * dt; it.nose += vNose * dt; vLean += ((lean - it.lean) * 24 - vLean * 6) * dt; it.lean += vLean * dt;
  };
  const level_ = () => it.level; let left = 0;
  return {
    it, /** Where it is put, at rest. */ put(at) { Object.assign(it, { vx: 0, vz: 0, spin: 0, wheel: 0, power: 0, rush: 0, vy: 0, knock: 0, ...at }); it.y = it.level + (at.lift ? 0.5 : 0); was = it.ahead = at.ahead || 0; left = 0; vLean = vNose = 0; if (at.ahead) { it.vx = Math.sin(it.turn) * at.ahead; it.vz = -Math.cos(it.turn) * at.ahead; } },
    step(dt, held = {}) { left = Math.min(left + dt, 0.12); while (left >= STEP) { once(STEP, held); left -= STEP; } return it; },
  };
};
