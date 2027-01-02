/*! Open Historia — the boats of the Liss that others drive: up one side of a canal and down the other © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A lane goes round: north on its right side, a wide turn, south on the other, and round again. Whoever drives there keeps his distance, and stops for whatever lies ahead.
const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** `lane`: { x: [the way south, the way north], z: [its north end, its south end], many, speed }. */
export const createLane = ({ x: [west, east], z: [north, south], many = 6, speed = 4.6, level = 0 }) => {
  const r = (east - west) / 2, mid = (east + west) / 2, long = south - north, round = PI * r, whole = 2 * (long + round);
  /** Where one is who has gone `s` metres round it. */
  const at = (s_, to = {}) => { let s = ((s_ % whole) + whole) % whole; if (s < long) return Object.assign(to, { x: east, z: south - s, turn: 0 }); s -= long; if (s < round) { const a = s / r; return Object.assign(to, { x: mid + Math.cos(a) * r, z: north - Math.sin(a) * r, turn: -a }); } s -= round; if (s < long) return Object.assign(to, { x: west, z: north + s, turn: -PI }); s -= long; const a = s / r; return Object.assign(to, { x: mid - Math.cos(a) * r, z: south + Math.sin(a) * r, turn: -PI - a }); };
  const all = Array.from({ length: many }, (_, n) => ({ s: ((n + 0.35 * Math.sin(n * 2.4)) / many) * whole, v: speed, own: speed * (0.85 + 0.3 * ((n * 0.618) % 1)), x: 0, z: 0, turn: 0, level, y: level, lean: 0, nose: 0, luck: (n * 0.382) % 1, fold: 0.35, steer: 0, gone: 0, speed: 0, trails: true, glow: 0.7, n })); for (const one of all) at(one.s, one);
  return {
    all, at, whole,
    /** `others`: what they stop for: [{ x, z }], how far each reaches included in the distance they keep; `wave(x, z)`. */
    step(dt, others, wave) {
      for (const one of all) {
        const s = Math.sin(one.turn), c = Math.cos(one.turn); let free = 40; for (const list of [all, others]) for (const other of list) { if (other === one) continue; const dx = other.x - one.x, dz = other.z - one.z, on = dx * s - dz * c, off = Math.abs(dx * c + dz * s); if (on > 0 && on < free && off < 3.4 + on * 0.04) free = on; }
        const to = Math.min(one.own, Math.max(0, (free - 8.6) * 0.75)); one.v += clamp(to - one.v, -4.5 * dt, 1.3 * dt); one.v = Math.max(0, one.v); one.s += one.v * dt; one.gone += one.v * dt; const was = one.turn; at(one.s, one); let by = one.turn - was; by = Math.atan2(Math.sin(by), Math.cos(by)); one.steer += (clamp(dt > 0 ? (by / dt) * 2.2 : 0, -1, 1) - one.steer) * Math.min(1, dt * 3);
        const h0 = wave(one.x + s * 2.7, one.z - c * 2.7), h1 = wave(one.x - s * 2.7, one.z + c * 2.7), hr = wave(one.x + c * 1.2, one.z + s * 1.2), hl = wave(one.x - c * 1.2, one.z - s * 1.2); one.y = one.level + (h0 + h1) / 2; one.nose = (h0 - h1) / 5.4 + 0.012 * one.v / speed; one.lean = (hr - hl) / 2.4 - one.steer * 0.05; one.speed = one.v;
      }
    },
  };
};
