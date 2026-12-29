/*! Open Historia — the floor of the sea round the city of the Naiun, in one net © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BufferAttribute, BufferGeometry, Color } from "three";
import { DEEP, HUES } from "./look.js";
import { silt } from "./plan.js";

const FINE = 170, MANY = 170, OUT = 16, FARTHEST = 900;
export const createBed = () => {
  const line = [], grow = (FARTHEST / FINE) ** (1 / OUT); for (let n = OUT; n > 0; n -= 1) line.push(-FINE * grow ** n); for (let n = 0; n <= MANY; n += 1) line.push(-FINE + (2 * FINE * n) / MANY); for (let n = 1; n <= OUT; n += 1) line.push(FINE * grow ** n);
  const side = line.length, pos = new Float32Array(side * side * 3), index = new Uint32Array((side - 1) ** 2 * 6), stuff = new Float32Array(side * side * 4), tint = new Float32Array(side * side * 3), c = new Color(HUES.silt); let o = 0; for (const z of line) for (const x of line) { pos.set([x, silt(x, z), z], o * 3); stuff.set([DEEP.silt, 0, x, z], o * 4); tint.set([c.r, c.g, c.b], o * 3); o += 1; } o = 0;
  for (let j = 0; j < side - 1; j += 1) for (let i = 0; i < side - 1; i += 1) { const a = j * side + i, b = a + 1, d = a + side, e = d + 1; index.set([a, d, b, b, d, e], o); o += 6; }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("stuff", new BufferAttribute(stuff, 4)); g.setAttribute("tint", new BufferAttribute(tint, 3)); g.setIndex(new BufferAttribute(index, 1)); g.computeVertexNormals(); return g;
};
