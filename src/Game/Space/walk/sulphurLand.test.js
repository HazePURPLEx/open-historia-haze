/*! Open Historia — the lakes of lava round a city on the moon of sulphur © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { BufferAttribute, BufferGeometry } from "three";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { SULPHUR } from "../../../runtime/space/age/sulphurMoon.js";
import { soilOf } from "../ground/soils.js";
import { createSulphurLand } from "./sulphurLand.js";

const line = Array.from({ length: 281 }, (_, n) => (n - 140) * 16), side = line.length, high = (x, z) => 30 + 18 * Math.sin(x / 190) * Math.cos(z / 230), bars = { air: 0.02, warmth: 0.02, water: 0.45, life: 0 };
const landOf = () => {
  const p = new Float32Array(side * side * 3), index = []; for (let j = 0; j < side; j += 1) for (let i = 0; i < side; i += 1) { p.set([line[i], high(line[i], line[j]), line[j]], (j * side + i) * 3); if (i < side - 1 && j < side - 1) { const a = j * side + i, b = a + 1, c = a + side; index.push(a, c, b, b, c, c + 1); } }
  const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(p, 3)); shape.setIndex(index); return { shape, at: high, beside: (x, z) => Math.max(0, Math.hypot(x, z) - 400) };
};
const it = createSulphurLand({ land: landOf(), sea: -500, all: {}, soil: soilOf(SULPHUR), bars, theme: themeOf(SULPHUR, bars), highOf: (v) => v }), [far, ...rings] = it.group.children;

test("round every lake near a city lies fine ground, face up, that runs into the coarse land", () => {
  assert.ok(rings.length > 0);
  for (const { geometry } of rings) {
    const P = geometry.attributes.position, N = geometry.attributes.normal; let least = 1e9, most = -1e9; for (let n = 0; n < P.count; n += 1) { assert.ok(Number.isFinite(P.getY(n)) && N.getY(n) > 0, `${n}: ${N.getY(n)}`); least = Math.min(least, P.getY(n)); most = Math.max(most, P.getY(n)); }
    assert.ok(most - least > 40, "a lake lies deep"); assert.ok(P.count < 60000, `${P.count}`);
  }
});
test("nowhere is there a hole: under every place is the coarse land or a ring, and he stands on it", () => {
  const meshes = [far, ...rings].map(({ geometry }) => ({ P: geometry.attributes.position, I: geometry.index.array ?? geometry.index }));
  // (A grid of boxes, each with the triangles that reach into it.)
  const boxes = new Map(), BOX = 40, key = (a, b) => `${a},${b}`; for (const { P, I } of meshes) for (let n = 0; n < I.length; n += 3) { const xs = [0, 1, 2].map((k) => P.getX(I[n + k])), zs = [0, 1, 2].map((k) => P.getZ(I[n + k])), ys = [0, 1, 2].map((k) => P.getY(I[n + k])); for (let a = Math.floor(Math.min(...xs) / BOX); a <= Math.floor(Math.max(...xs) / BOX); a += 1) for (let b = Math.floor(Math.min(...zs) / BOX); b <= Math.floor(Math.max(...zs) / BOX); b += 1) { const at = key(a, b); if (!boxes.has(at)) boxes.set(at, []); boxes.get(at).push([xs, zs, ys]); } }
  const under = (x, z) => { let best = null; for (const [xs, zs, ys] of boxes.get(key(Math.floor(x / BOX), Math.floor(z / BOX))) || []) { const d = (zs[1] - zs[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (zs[0] - zs[2]); if (!d) continue; const s = ((zs[1] - zs[2]) * (x - xs[2]) + (xs[2] - xs[1]) * (z - zs[2])) / d, t = ((zs[2] - zs[0]) * (x - xs[2]) + (xs[0] - xs[2]) * (z - zs[2])) / d; if (s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6) continue; best = Math.max(best ?? -1e9, s * ys[0] + t * ys[1] + (1 - s - t) * ys[2]); } return best; };
  let off = 0, many = 0; for (let x = -2100; x < 2100; x += 23) for (let z = -2100; z < 2100; z += 23) { const y = under(x, z); assert.ok(y !== null, `a hole at ${x} ${z}`); off += Math.abs(y - it.at(x, z)); many += 1; } assert.ok(off / many < 0.4, `${off / many}`);
});
