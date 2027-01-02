/*! Open Historia — the Fate Engine: craters in the ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What harms the ground anywhere on a made world is told here, once: then it is lower there for whoever walks, drives or falls, and is drawn so. The land's nets are a metre wide near by, far too wide for a crater: so the metres it touches are
// taken out of the net and a finely cut piece is laid in, that meets the rest at its edge. (From about a hundred metres off the land is drawn in wider nets, and the crater has gone over into even ground on the way there.)
import { BufferAttribute, BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, Mesh, Sphere, Vector3 } from "three";
import { soft } from "../noise.js";
import { MANY } from "../tile.js";

const WIDE = MANY + 3, FINE = 8, EDGE = 1.62, LINE = MANY + 2, MOST = 400;
/** How much lower it is at a part `t` of its width (1: its rim), and how high its rim is. */
const bowl = (t) => (t < 1 ? -1 + t * t * (1.9 - 0.65 * t * t) * 0.985 : 0.232 * Math.max(0, 1 - (t - 1) / (EDGE - 1)) ** 2);
export const createDents = () => {
  const all = []; const at = (one, x, z) => { const dx = x - one.x, dz = z - one.z, d = Math.hypot(dx, dz); if (d > one.wide * EDGE) return null; const a = Math.atan2(dz, dx), worn = 1 + 0.26 * (soft(Math.cos(a) * 1.7 + 9, Math.sin(a) * 1.7 + 9, one.seed) - 0.5) + 0.12 * (soft(x * 2.3 + 51, z * 2.3 + 51, one.seed + 1) - 0.5), t = Math.min(EDGE, d / (one.wide * worn)), out = Math.max(0, 1 - d / (one.wide * EDGE)); return { t, y: one.deep * (bowl(t) + 0.16 * (soft(x * 3.7 + 90, z * 3.7 + 90, one.seed + 2) - 0.5) * Math.min(1, out * 4)) }; };
  /** How much lower (or, on a rim, higher) the ground is there. */
  const off = (x, z) => { let sum = 0; for (const one of all) { if (Math.abs(x - one.x) > one.wide * EDGE || Math.abs(z - one.z) > one.wide * EDGE) continue; const got = at(one, x, z); if (got) sum = got.y < 0 && sum < 0 ? Math.min(sum, got.y) - 0.35 * Math.min(-sum, -got.y) : sum + got.y; } return sum; };
  return {
    all, off,
    /** `wide`: half as wide as it is, rim to rim; `deep`; `burnt`: how black its middle is, 0 to 1. Of a great many the oldest go. */
    add({ x, z, wide, deep, burnt = 0.6 }) { const one = { x, z, wide, deep, burnt, seed: Math.floor(soft(x, z, 5) * 9000) + 1 }; all.push(one); if (all.length > MOST) all.shift(); return one; },
    touches: (x, z, size) => all.some((one) => one.x + one.wide * EDGE > x && one.x - one.wide * EDGE < x + size && one.z + one.wide * EDGE > z && one.z - one.wide * EDGE < z + size),
    /** Lays the craters into a square of the finest net: gives { index: which of its pieces are left, patch: the piece laid in }. `g`: the square's net, at `x0`, `z0`. */
    lays(g, whole, x0, z0) {
      const index = whole.slice(), cells = []; for (let j = 0; j < MANY; j += 1) for (let i = 0; i < MANY; i += 1) if (all.some((one) => { const nx = Math.max(x0 + i, Math.min(one.x, x0 + i + 1)) - one.x, nz = Math.max(z0 + j, Math.min(one.z, z0 + j + 1)) - one.z; return Math.hypot(nx, nz) < one.wide * EDGE; })) { cells.push([i, j]); const o = ((j + 1) * LINE + i + 1) * 6; for (let k = 0; k < 6; k += 1) index[o + k] = index[o]; }
      const side = FINE + 1, count = cells.length * side * side, pos = new Float32Array(count * 4), nor = new Int8Array(count * 4), dye = new Uint8Array(count * 4), skin = new Uint8Array(count * 4), faces = new Uint32Array(cells.length * FINE * FINE * 6), from = g.attributes.position.data.array, lean = g.attributes.normal.data.array, hue = g.attributes.dye.array, laid = g.attributes.skin.array; let v = 0, f = 0, least = 1e9, most = -1e9;
      cells.forEach(([i, j]) => {
        const a = ((j + 1) * WIDE + i + 1) * 4, b = a + 4, c = a + WIDE * 4, d = c + 4, odd = (i + 1 + j + 1) & 1, first = v;
        for (let q = 0; q < side; q += 1) for (let p = 0; p < side; p += 1) {
          // (As the piece it stands for was cut: along one or the other of its slants.)
          const s = p / FINE, t = q / FINE, w = odd ? (t > s ? [1 - t, 0, t - s, s] : [1 - s, s - t, 0, t]) : s + t < 1 ? [1 - s - t, s, t, 0] : [0, 1 - t, 1 - s, s + t - 1], mix = (list, k) => list[a + k] * w[0] + list[b + k] * w[1] + list[c + k] * w[2] + list[d + k] * w[3], x = x0 + i + s, z = z0 + j + t, o = v * 4, down = off(x, z), e = 0.06, gx = (off(x + e, z) - off(x - e, z)) / (2 * e), gz = (off(x, z + e) - off(x, z - e)) / (2 * e), ny = Math.max(1, mix(lean, 1)), nx = mix(lean, 0) / ny - gx, nz = mix(lean, 2) / ny - gz, l = Math.hypot(nx, 1, nz);
          pos[o] = i + s; pos[o + 1] = mix(from, 1) + down; pos[o + 2] = j + t; pos[o + 3] = mix(from, 3); nor[o] = (nx / l) * 127; nor[o + 1] = 127 / l; nor[o + 2] = (nz / l) * 127; nor[o + 3] = lean[a + 3]; least = Math.min(least, pos[o + 1]); most = Math.max(most, pos[o + 1]);
          let burnt = 0, open = 0; for (const one of all) { const got = at(one, x, z); if (!got) continue; const speck = soft(x * 5 + 7, z * 5 + 7, one.seed + 3) - 0.5; burnt = Math.max(burnt, one.burnt * Math.max(0, Math.min(1, 1.25 - got.t * 1.15 + speck * 0.7))); open = Math.max(open, Math.max(0, Math.min(1, (1.32 - got.t) * 2.2 + speck))); }
          const k = (1 + 0.10 * open) * (1 - 0.62 * burnt); for (let n = 0; n < 3; n += 1) dye[o + n] = Math.min(255, mix(hue, n) * k); dye[o + 3] = mix(hue, 3); for (let n = 0; n < 4; n += 1) skin[o + n] = mix(laid, n) * (n === 1 ? 1 : 1 - 0.75 * open) + (n === 1 ? 0.75 * open * 255 * (1 - mix(laid, 1) / 255) : 0); v += 1;
        }
        for (let q = 0; q < FINE; q += 1) for (let p = 0; p < FINE; p += 1) { const A = first + q * side + p, B = A + 1, C = A + side, D = C + 1; if (odd) { faces[f] = A; faces[f + 1] = C; faces[f + 2] = D; faces[f + 3] = A; faces[f + 4] = D; faces[f + 5] = B; } else { faces[f] = A; faces[f + 1] = C; faces[f + 2] = B; faces[f + 3] = B; faces[f + 4] = C; faces[f + 5] = D; } f += 6; }
      });
      const patch = new BufferGeometry(), p = new InterleavedBuffer(pos, 4), n = new InterleavedBuffer(nor, 4); patch.setAttribute("position", new InterleavedBufferAttribute(p, 3, 0)); patch.setAttribute("low", new InterleavedBufferAttribute(p, 1, 3)); patch.setAttribute("normal", new InterleavedBufferAttribute(n, 3, 0, true)); patch.setAttribute("level", new InterleavedBufferAttribute(n, 1, 3)); patch.setAttribute("dye", new BufferAttribute(dye, 4, true)); patch.setAttribute("skin", new BufferAttribute(skin, 4, true)); patch.setIndex(new BufferAttribute(faces, 1));
      patch.boundingSphere = new Sphere(new Vector3(MANY / 2, (least + most) / 2, MANY / 2), MANY * 0.72 + most - least); return { index, patch };
    },
  };
};
/** The square `it` of scene.js, as the craters have left it. `look`: the land's. */
export const dentInto = (dents, it, whole, look) => { it.worn?.geometry.dispose(); it.worn?.removeFromParent(); const { index, patch } = dents.lays(it.g, whole, it.x, it.z); it.g.setIndex(new BufferAttribute(index, 1)); const mesh = new Mesh(patch, look); mesh.userData.land = true; mesh.receiveShadow = true; mesh.castShadow = it.mesh.castShadow; mesh.matrixAutoUpdate = false; it.mesh.add(mesh); mesh.updateMatrixWorld(true); it.worn = mesh; };
