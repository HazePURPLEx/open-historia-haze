/*! Open Historia — a finished shape made simple, for somebody who sees it from far off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Corners that lie closer together than the eye can tell apart become one, and what is left without a surface goes. Pure but for three's shapes.
import { BufferAttribute, BufferGeometry } from "three";

/** `shapes`: rows of shapes with the same kinds of numbers for each corner, all with `position` and `normal`; `cell`: how close together two corners become one, in metres. One shape comes out. */
export const coarse = (shapes, cell) => {
  const names = Object.keys(shapes[0].attributes), out = Object.fromEntries(names.map((name) => [name, []])), index = [], seen = new Map(), many = []; let count = 0;
  for (const shape of shapes) {
    const at = shape.attributes.position.array, way = shape.attributes.normal.array, kind = shape.attributes.stuff?.array, to = new Int32Array(at.length / 3), from = shape.index.array;
    // (Two sides of a thin thing stay two, and so do two stuffs that meet.)
    for (let n = 0; n < to.length; n += 1) {
      const a = Math.abs(way[n * 3]), b = Math.abs(way[n * 3 + 1]), c = Math.abs(way[n * 3 + 2]), side = b >= a && b >= c ? (way[n * 3 + 1] > 0 ? 0 : 1) : a >= c ? (way[n * 3] > 0 ? 2 : 3) : way[n * 3 + 2] > 0 ? 4 : 5, key = `${Math.round(at[n * 3] / cell)},${Math.round(at[n * 3 + 1] / cell)},${Math.round(at[n * 3 + 2] / cell)},${side},${kind ? Math.round(kind[n * 4]) : 0}`;
      let one = seen.get(key); if (one === undefined) { one = count; count += 1; seen.set(key, one); many.push(0); for (const name of names) { const its = shape.attributes[name], size = its.itemSize; for (let k = 0; k < size; k += 1) out[name].push(name === "position" || name === "normal" ? 0 : its.array[n * size + k]); } }
      many[one] += 1; for (let k = 0; k < 3; k += 1) { out.position[one * 3 + k] += at[n * 3 + k]; out.normal[one * 3 + k] += way[n * 3 + k]; } to[n] = one;
    }
    for (let n = 0; n < from.length; n += 3) { const a = to[from[n]], b = to[from[n + 1]], c = to[from[n + 2]]; if (a !== b && b !== c && c !== a) index.push(a, b, c); }
  }
  for (let n = 0; n < count; n += 1) { const l = Math.hypot(out.normal[n * 3], out.normal[n * 3 + 1], out.normal[n * 3 + 2]) || 1; for (let k = 0; k < 3; k += 1) { out.position[n * 3 + k] /= many[n]; out.normal[n * 3 + k] /= l; } }
  // (The same three corners in a row twice over are one.)
  const had = new Set(), left = []; for (let n = 0; n < index.length; n += 3) { const [a, b, c] = [index[n], index[n + 1], index[n + 2]], least = Math.min(a, b, c), key = least === a ? `${a}/${b}/${c}` : least === b ? `${b}/${c}/${a}` : `${c}/${a}/${b}`; if (had.has(key)) continue; had.add(key); left.push(a, b, c); }
  const made = new BufferGeometry(); for (const name of names) made.setAttribute(name, new BufferAttribute(new Float32Array(out[name]), shapes[0].attributes[name].itemSize)); made.setIndex(left); return made;
};
