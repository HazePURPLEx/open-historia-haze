/*! Open Historia — made worlds: how high a stone is at every spot, so that one can stand on it, climb over it or drive into it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A shape of kit.js is looked at once from straight above and kept as a small sheet of heights. What stands on a foot thinner than itself is only solid from above; round its foot the ring of kit.js stops him as before.
const MANY = 40, SIDE = MANY + 1;
/** Stone and ice with walls that go down to the ground: solid from every side, just as it is drawn. */
const WHOLE = /^(crag|block|rock|needle|columns|pave|prism|slabs|serac|iceblock|ice|shard|halite|domes|vent|split|meteor|malachite|raft|eggs|swell|glass|faced|mound|chimney|spout|cairn|crate|fin|fangs|orbs|plate)\d*$/;
/** Wider above than at their foot. */
const CAPPED = /^(balanced|hoodoo|snowcap|table|sagged|tufa)\d+$/;
export const solidAs = (name) => (WHOLE.test(name) ? "whole" : CAPPED.test(name) ? "capped" : "");

/** `net`: a shape with `attributes.position` and `index`, one metre wide and high. Gives { r: how far out it goes, high, at(x, z): how high it is there, -Infinity beside it }. */
export const topOf = (net) => {
  const p = net.attributes.position.array, step_ = net.attributes.position.itemSize, index = net.index.array; let r = 0, high = -Infinity; for (let n = 0; n < p.length; n += step_) { r = Math.max(r, Math.hypot(p[n], p[n + 2])); high = Math.max(high, p[n + 1]); }
  const cell = (r * 2) / MANY, sheet = new Float32Array(SIDE * SIDE).fill(-Infinity), of = (v) => (v + r) / cell;
  for (let n = 0; n < index.length; n += 3) {
    const [a, b, c] = [index[n] * step_, index[n + 1] * step_, index[n + 2] * step_], ax = of(p[a]), az = of(p[a + 2]), bx = of(p[b]), bz = of(p[b + 2]), cx = of(p[c]), cz = of(p[c + 2]), d = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
    // (Upright pieces have no width from above: their upper corners are enough.)
    if (Math.abs(d) < 1e-6) { for (const q of [a, b, c]) { const o = Math.round(of(p[q + 2])) * SIDE + Math.round(of(p[q])); if (p[q + 1] > sheet[o]) sheet[o] = p[q + 1]; } continue; }
    for (let j = Math.max(0, Math.ceil(Math.min(az, bz, cz) - 1e-6)); j <= Math.min(MANY, Math.floor(Math.max(az, bz, cz) + 1e-6)); j += 1) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 1e-6)); i <= Math.min(MANY, Math.floor(Math.max(ax, bx, cx) + 1e-6)); i += 1) {
      const u = ((i - ax) * (cz - az) - (cx - ax) * (j - az)) / d, v = ((bx - ax) * (j - az) - (i - ax) * (bz - az)) / d; if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue; const y = p[a + 1] + u * (p[b + 1] - p[a + 1]) + v * (p[c + 1] - p[a + 1]), o = j * SIDE + i; if (y > sheet[o]) sheet[o] = y;
    }
  }
  // (A gap one spot wide between two pieces is none.)
  const was = sheet.slice(); for (let j = 1; j < MANY; j += 1) for (let i = 1; i < MANY; i += 1) { const o = j * SIDE + i; if (was[o] > -1e9) continue; let sum = 0, all = 0; for (const d of [1, -1, SIDE, -SIDE, SIDE + 1, SIDE - 1, -SIDE + 1, -SIDE - 1]) if (was[o + d] > -1e9) { sum += was[o + d]; all += 1; } if (all > 5) sheet[o] = sum / all; }
  return { r, high, at(x, z) {
    const u = of(x), v = of(z), i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= MANY || j >= MANY) return -Infinity; const f = u - i, g = v - j; let sum = 0, all = 0;
    for (let k = 0; k < 4; k += 1) { const y = sheet[(j + (k >> 1)) * SIDE + i + (k & 1)], w = (k & 1 ? f : 1 - f) * (k >> 1 ? g : 1 - g); if (y > -1e9) { sum += y * w; all += w; } } return all < 0.5 ? -Infinity : sum / all;
  } };
};
