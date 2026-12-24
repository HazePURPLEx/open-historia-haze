// Glasses and earrings, made for the face they sit on.
import { BufferGeometry, BufferAttribute, CatmullRomCurve3, TubeGeometry, SphereGeometry, ShapeGeometry, Shape, Vector3 } from "three";

const merge = (list) => {
  const n = list.reduce((a, g) => a + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = []; let at = 0;
  for (const g of list) { P.set(g.attributes.position.array, at * 3); N.set(g.attributes.normal.array, at * 3); for (const i of g.index.array) I.push(i + at); at += g.attributes.position.count; g.dispose(); }
  const o = new BufferGeometry(); o.setAttribute("position", new BufferAttribute(P, 3)); o.setAttribute("normal", new BufferAttribute(N, 3)); o.setAttribute("uv", new BufferAttribute(new Float32Array(n * 2), 2)); o.setIndex(I); return o;
};
const tube = (pts, r, n, closed) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), closed), n, r, 6, closed);
/** at: eyes, ears and nose in the head's own space. kind: round or square. Gives { frame, lens }. */
export const glasses = (at, kind) => {
  const { left: L, right: R, earL, earR, nose } = at, gap = L[0] - R[0], a = kind === "round" ? .0222 : .0245, b = kind === "round" ? .0208 : .0170, p = kind === "round" ? 2 : 3.4, r = kind === "round" ? .00095 : .0014, y = (L[1] + R[1]) / 2 - .0015, z = Math.max(L[2], R[2]) + .0245, c = gap / 2 + .0012, all = [], glass = [];
  const rim = (s, k = 1) => Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 6.2831853, C = Math.cos(t), S = Math.sin(t), x = Math.sign(C) * Math.abs(C) ** (2 / p) * a * k, h = Math.sign(S) * Math.abs(S) ** (2 / p) * b * k; return [s * c + x, y + h, z - Math.max(0, s * x) * .26 - Math.abs(x) * .05]; });
  for (const s of [1, -1]) {
    all.push(tube(rim(s), r, 56, true)); const e = s > 0 ? earL : earR, ox = s * (c + a), oz = z - a * .31;
    all.push(tube([[ox, y + b * .55, oz], [s * (Math.abs(e[0]) * .5 + (c + a) * .5 + .004), y + b * .6, oz * .72 + e[2] * .28], [e[0] + s * .0045, e[1] + .004, e[2] + .004], [e[0] + s * .003, e[1] - .012, e[2] - .017], [e[0] + s * .001, e[1] - .030, e[2] - .022]], r * 1.05, 26, false));
    const q = rim(s, .985), g = new ShapeGeometry(new Shape(q.map(([x, h]) => ({ x, y: h })))), v = g.attributes.position; for (let i = 0; i < v.count; i++) { const x = v.getX(i) - s * c; v.setZ(i, z - Math.max(0, s * x) * .26 - Math.abs(x) * .05); } g.computeVertexNormals(); glass.push(g);
  }
  all.push(tube([[-c + a * .93, y + b * .30, z - .001], [0, y + b * .52, Math.max(z + .002, nose[2] - .018)], [c - a * .93, y + b * .30, z - .001]], r * 1.1, 14, false));
  return { frame: merge(all), lens: merge(glass) };
};
export const earrings = ({ lobeL, lobeR }) => merge([lobeL, lobeR].map((p) => { const g = new SphereGeometry(.0026, 12, 9); g.translate(p[0] + Math.sign(p[0]) * .0016, p[1] + .0035, p[2] + .001); return g; }));
