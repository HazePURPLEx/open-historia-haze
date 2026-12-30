/*! Open Historia — made worlds: heaped clouds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each is one flat square that turns to him, with a soft heap drawn on it (look.js cloudLook). The farthest are drawn first, as they lie over each other.
import { BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh } from "three";
import { hash, mix } from "./noise.js";

/** `clouds`: { many, high: [from, to], wide: [from, to], ring: [nearest, farthest], tall }. They go with him, for they are far. */
export const createClouds = ({ many = 30, high = [620, 1500], wide = [420, 1500], ring = [2600, 11000], tall = 0.42 } = {}, look, seed = 1) => {
  const group = new Group(), g = new InstancedBufferGeometry(), rows = [];
  for (let n = 0; n < many; n += 1) { const a = (n * 2.39996 + hash(n, 1, seed) * 1.4) % (Math.PI * 2), t = (n + 0.5) / many, d = mix(ring[0], ring[1], t), s = mix(wide[0], wide[1], hash(n, 2, seed) * 0.55 + t * 0.45); rows.push([Math.cos(a) * d, mix(high[0], high[1], hash(n, 3, seed)), Math.sin(a) * d, hash(n, 4, seed) * 40, s, s * tall * (0.7 + 0.6 * hash(n, 5, seed)), d]); }
  rows.sort((a, b) => b[6] - a[6]); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("dyeAt", new InstancedBufferAttribute(new Float32Array(rows.flatMap((row) => row.slice(0, 4))), 4)); g.setAttribute("sizes", new InstancedBufferAttribute(new Float32Array(rows.flatMap((row) => row.slice(4, 6))), 2)); g.instanceCount = many;
  const mesh = new Mesh(g, look); mesh.frustumCulled = false; mesh.renderOrder = 6; group.add(mesh); return { group, dispose() { g.dispose(); } };
};
