/*! Open Historia — the pools round a city on the world of hot springs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { BufferAttribute, BufferGeometry } from "three";
import { soilOf } from "../ground/soils.js";
import { createSpringLand } from "./springLand.js";

const line = Array.from({ length: 161 }, (_, n) => (n - 80) * 10), ASIDE = 70, side = line.length, high = (x, z) => 30 + 18 * Math.sin(x / 190) * Math.cos(z / 230) + z * 0.03;
const landOf = () => {
  const p = new Float32Array(side * side * 3), index = []; for (let j = 0; j < side; j += 1) for (let i = 0; i < side; i += 1) { p.set([line[i], high(line[i], line[j] + ASIDE), line[j] + ASIDE], (j * side + i) * 3); if (i < side - 1 && j < side - 1) { const a = j * side + i, b = a + 1, c = a + side; index.push(a, c, b, b, c, c + 1); } }
  const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(p, 3)); shape.setIndex(index); return { shape, at: high, beside: (x, z) => Math.max(0, Math.hypot(x, z) - 100) };
};
const made = (sea = -50) => createSpringLand({ land: landOf(), sea, all: {}, soil: soilOf("p:procyon:4"), bars: { air: 0.42, warmth: 0.6, water: 0.92, life: 0 }, highOf: (v) => v });

// (Its points lie further along one way than the other, as those of scene.js do.)
test("the fine land round him runs into the coarse land at its edge, wherever he goes, and is the same however he got there", () => {
  const it = made(), [far] = it.group.children, near = it.group.children.find((mesh) => !mesh.frustumCulled), P = near.geometry.attributes.position, C = far.geometry.attributes.position, row = Math.sqrt(P.count);
  it.near(200, -300); it.near(208, -300); it.near(260, -310); let worst = 0; const first = P.array.slice();
  for (let n = 0; n < P.count; n += 1) { const i = n % row, j = (n - i) / row; if (i && j && i < row - 1 && j < row - 1) continue; const x = P.getX(n), z = P.getZ(n); if (x % 10 || z % 10) continue; worst = Math.max(worst, Math.abs(P.getY(n) - C.getY(((z - ASIDE) / 10 + 80) * side + x / 10 + 80))); }
  assert.ok(worst < 0.01, `${worst}`); const other = made(); other.near(260, -310); assert.deepEqual(other.group.children.find((mesh) => !mesh.frustumCulled).geometry.attributes.position.array, first); it.dispose(); other.dispose();
});
