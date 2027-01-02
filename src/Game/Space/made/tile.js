/*! Open Historia — made worlds: one square of land as a net of points © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure; the worker runs it. MANY by MANY pieces whatever its size, with a skirt that hides the crack to a coarser neighbour. `low`: how high each point lies
// in the net of the next coarser square, so that one can pass into the other while he comes near.
export const MANY = 64;
const SIDE = MANY + 1, WIDE = SIDE + 2;
const orders = new Map();
/** Which three points make each piece: the same for every square. `each`: only every second point, or fourth. */
export const pieces = (each = 1) => {
  if (orders.has(each)) return orders.get(each); const out = [], at = (i, j) => (j + 1) * WIDE + i + 1, line = [-1]; for (let n = 0; n <= MANY; n += each) line.push(n); line.push(MANY + 1);
  for (let q = 0; q < line.length - 1; q += 1) for (let p = 0; p < line.length - 1; p += 1) { const a = at(line[p], line[q]), b = at(line[p + 1], line[q]), c = at(line[p], line[q + 1]), d = at(line[p + 1], line[q + 1]); if ((p + q) & 1) out.push(a, c, d, a, d, b); else out.push(a, c, b, b, c, d); }
  orders.set(each, new Uint16Array(out)); return orders.get(each);
};
// (A steep edge that is narrower than the net is wide turns into a row of even teeth. So where nobody has built, wider nets carry the land a little softened, each as its width asks.)
// (`even: true` in a description, for a land of sharp crests: softened as much as takes the teeth away altogether.)
const softOf = (step, even) => (even ? (step < 1.5 ? 0 : step < 3 ? 0.7 : 1) : step < 3 ? 0 : step < 6 ? 0.35 : step < 12 ? 0.6 : 0.75), EDGE = 4;
const softened = (from, W, by, reach, out) => { for (let j = reach; j < W - reach; j += 1) for (let i = reach; i < W - reach; i += 1) { const o = j * W + i, r = reach, d = r * W; out[o] = from[o] * (1 - by) + by * (from[o] * 0.25 + (from[o - r] + from[o + r] + from[o - d] + from[o + d]) * 0.125 + (from[o - d - r] + from[o - d + r] + from[o + d - r] + from[o + d + r]) * 0.0625); } return out; };
export const tileOf = (land, x0, z0, size) => {
  const step_ = size / MANY, built = land.say?.towns || land.say?.city, soft = built ? 0 : softOf(step_, land.say?.even), next = built ? 0 : softOf(step_ * 2, land.say?.even), rim = next ? EDGE : 1, G = SIDE + rim * 2, raw = new Float32Array(G * G); let least = Infinity, most = -Infinity;
  for (let j = 0; j < G; j += 1) for (let i = 0; i < G; i += 1) { const y = land.height(x0 + (i - rim) * step_, z0 + (j - rim) * step_); raw[j * G + i] = y; if (y < least) least = y; if (y > most) most = y; }
  const high = soft ? softened(raw, G, soft, 1, raw.slice()) : raw, wide = next ? softened(raw, G, next, 2, raw.slice()) : raw;
  const count = WIDE * WIDE, pos = new Float32Array(count * 4), nor = new Int8Array(count * 4), tint = new Uint8Array(count * 4), level = Math.round(Math.log2(size / MANY)), rgb = [0, 0, 0], laid = [0, 0, 0, 0, 0], skin = new Uint8Array(count * 4), put = (v) => Math.max(0, Math.min(255, Math.round(Math.sqrt(v) * 255)));
  for (let j = -1; j <= SIDE; j += 1) for (let i = -1; i <= SIDE; i += 1) {
    const ii = Math.max(0, Math.min(MANY, i)), jj = Math.max(0, Math.min(MANY, j)), skirt = i !== ii || j !== jj, at = (jj + rim) * G + ii + rim, o = ((j + 1) * WIDE + i + 1) * 4, y = high[at], nx = (high[at - 1] - high[at + 1]) / (2 * step_), nz = (high[at - G] - high[at + G]) / (2 * step_), l = Math.hypot(nx, 1, nz), x = x0 + ii * step_, z = z0 + jj * step_;
    // (Odd points lie on the line between their even neighbours once the square has become coarser; it is cut the same way there.)
    const ox = ii & 1, oz = jj & 1; let low = wide[at]; if (ox && oz && (((ii >> 1) + (jj >> 1)) & 1)) low = (wide[at - G + 1] + wide[at + G - 1]) / 2; else if (ox && oz) low = (wide[at - G - 1] + wide[at + G + 1]) / 2; else if (ox) low = (wide[at - 1] + wide[at + 1]) / 2; else if (oz) low = (wide[at - G] + wide[at + G]) / 2;
    const drop = skirt ? step_ * 1.5 + 0.4 : 0; pos[o] = x - x0; pos[o + 1] = y - drop; pos[o + 2] = z - z0; pos[o + 3] = low - drop; nor[o] = (nx / l) * 127; nor[o + 1] = 127 / l; nor[o + 2] = (nz / l) * 127; nor[o + 3] = level;
    land.paint(x, z, y, 1 / l, rgb, 0, laid); for (let k = 0; k < 4; k += 1) skin[o + k] = laid[k] * 255; tint[o] = put(rgb[0]); tint[o + 1] = put(rgb[1]); tint[o + 2] = put(rgb[2]); tint[o + 3] = laid[4] * 255;
  }
  return { pos, nor, tint, skin, least, most };
};
