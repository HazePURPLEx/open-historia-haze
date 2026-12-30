/*! Open Historia — made worlds: heaped clouds as shapes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BufferAttribute, BufferGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh } from "three";
import { hash, mix, soft } from "./noise.js";

const heapOf = (seed) => {
  const pos = [], nor = [], index = [], many = 9 + Math.floor(hash(seed, 1, 50) * 8), U = 14, V = 9;
  for (let k = 0; k < many; k += 1) {
    const t = k / many, a = k * 2.4, o = Math.sqrt(t) * (0.95 + 0.4 * hash(k, seed, 51)), r = mix(0.52, 0.22, t) * (0.8 + 0.5 * hash(k, seed, 52)), x = Math.cos(a) * o * 1.25, z = Math.sin(a) * o * 0.62, y = r * 0.62 + (1 - t) ** 1.5 * 0.42 * hash(k, seed, 53), first = pos.length / 3;
    for (let j = 0; j <= V; j += 1) for (let i = 0; i <= U; i += 1) { const u = -(i / U) * Math.PI * 2, e = (j / V - 0.5) * Math.PI, nx = Math.cos(u) * Math.cos(e), ny = Math.sin(e), nz = Math.sin(u) * Math.cos(e), s = r * (0.82 + 0.42 * soft(nx * 2.2 + 7 + k, nz * 2.2 + ny * 2 + 7, 60 + seed)); let py = y + ny * s; if (py < 0) py *= 0.12; pos.push(x + nx * s, py, z + nz * s); nor.push(nx, py <= 0 ? -1 : ny, nz); }
    for (let j = 0; j < V; j += 1) for (let i = 0; i < U; i += 1) { const p = first + j * (U + 1) + i; index.push(p, p + U + 1, p + 1, p + 1, p + U + 1, p + U + 2); }
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), index: new Uint16Array(index) };
};
/** `clouds`: { many, high: [from, to], wide: [from, to], ring: [nearest, farthest] }. They go with him, for they are far. */
export const createClouds = ({ many = 50, high = [700, 1300], wide = [260, 900], ring = [1500, 10500], tall = 0.62 } = {}, look, seed = 1) => {
  const group = new Group(), KINDS = 5, held = [];
  for (let k = 0; k < KINDS; k += 1) {
    const { pos, nor, index } = heapOf(seed + k), g = new InstancedBufferGeometry(), at = [], size = []; g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("normal", new BufferAttribute(nor, 3)); g.setIndex(new BufferAttribute(index, 1));
    for (let n = k; n < many; n += KINDS) { const a = (n * 2.39996 + hash(n, 1, seed)) % (Math.PI * 2), t = Math.sqrt((n + 0.5) / many), d = mix(ring[0], ring[1], t), s = mix(wide[0], wide[1], hash(n, 2, seed) * 0.5 + t * 0.5); at.push(Math.cos(a) * d, mix(high[0], high[1], hash(n, 3, seed)), Math.sin(a) * d, hash(n, 4, seed) * 6.28); size.push(s, s * tall * (0.7 + 0.8 * hash(n, 5, seed))); }
    g.setAttribute("dyeAt", new InstancedBufferAttribute(new Float32Array(at), 4)); g.setAttribute("sizes", new InstancedBufferAttribute(new Float32Array(size), 2)); g.instanceCount = at.length / 4; const mesh = new Mesh(g, look); mesh.frustumCulled = false; group.add(mesh); held.push(g);
  }
  return { group, dispose() { for (const one of held) one.dispose(); } };
};
export { BufferGeometry };
