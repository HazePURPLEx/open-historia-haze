// Glasses and earrings, made for the face they sit on.
import { BufferGeometry, BufferAttribute, CatmullRomCurve3, TubeGeometry, SphereGeometry, TorusGeometry, ShapeGeometry, Shape, Vector3 } from "three";

const merge = (list) => {
  const n = list.reduce((a, g) => a + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = []; let at = 0;
  for (const g of list) { P.set(g.attributes.position.array, at * 3); N.set(g.attributes.normal.array, at * 3); for (const i of g.index.array) I.push(i + at); at += g.attributes.position.count; g.dispose(); }
  const o = new BufferGeometry(); o.setAttribute("position", new BufferAttribute(P, 3)); o.setAttribute("normal", new BufferAttribute(N, 3)); o.setAttribute("uv", new BufferAttribute(new Float32Array(n * 2), 2)); o.setIndex(I); return o;
};
const tube = (pts, r, n, closed) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), closed), n, r, 6, closed);
/** at: eyes, ears and nose in the head's own space. kind: round or square. Gives { frame, lens }. */
export const glasses = (at, kind) => {
  const { left: L, right: R, earL, earR, nose } = at, gap = L[0] - R[0], [a, b, p, r] = { round: [.0222, .0208, 2, .00095], aviator: [.0262, .0232, 2.3, .00095], shades: [.0268, .0200, 3.0, .0021] }[kind] ?? [.0245, .0170, 3.4, .0014], pear = kind === "aviator" ? .10 : 0, y = (L[1] + R[1]) / 2 - .0015, z = Math.max(L[2], R[2]) + .0245, c = gap / 2 + .0012, all = [], glass = [];
  const rim = (s, k = 1) => Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 6.2831853, C = Math.cos(t), S = Math.sin(t), x = Math.sign(C) * Math.abs(C) ** (2 / p) * a * k, h = Math.sign(S) * Math.abs(S) ** (2 / p) * b * k; return [s * (c + pear * .012) + x * (1 + pear * (h / b)) + s * pear * .010 * -(h / b), y + h - pear * .02, z - Math.max(0, s * x) * .26 - Math.abs(x) * .05]; });
  for (const s of [1, -1]) {
    all.push(tube(rim(s), r, 56, true)); const e = s > 0 ? earL : earR, ox = s * (c + a), oz = z - a * .31;
    all.push(tube([[ox, y + b * .55, oz], [s * (Math.abs(e[0]) * .5 + (c + a) * .5 + .004), y + b * .6, oz * .72 + e[2] * .28], [e[0] + s * .0045, e[1] + .004, e[2] + .004], [e[0] + s * .003, e[1] - .012, e[2] - .017], [e[0] + s * .001, e[1] - .030, e[2] - .022]], r * 1.05, 26, false));
    const q = rim(s, .985), g = new ShapeGeometry(new Shape(q.map(([x, h]) => ({ x, y: h })))), v = g.attributes.position; for (let i = 0; i < v.count; i++) { const x = v.getX(i) - s * c; v.setZ(i, z - Math.max(0, s * x) * .26 - Math.abs(x) * .05); } g.computeVertexNormals(); glass.push(g);
  }
  all.push(tube([[-c + a * .93, y + b * .30, z - .001], [0, y + b * .52, Math.max(z + .002, nose[2] - .018)], [c - a * .93, y + b * .30, z - .001]], r * 1.1, 14, false));
  return { frame: merge(all), lens: merge(glass) };
};
export const earrings = ({ lobeL, lobeR }, kind) => merge([lobeL, lobeR].flatMap((p) => {
  const s = Math.sign(p[0]), x = p[0] + s * .0016, y = p[1] + .0035, z = p[2] + .001;
  if (kind === "hoops") { const g = new TorusGeometry(.0150, .00095, 7, 36); g.rotateY(Math.PI / 2 - s * .45); g.translate(x + s * .0015, y - .0140, z); return [g]; }
  const stud = new SphereGeometry(kind === "drops" ? .0020 : .0026, 12, 9); stud.translate(x, y, z); if (kind !== "drops") return [stud];
  const drop = new SphereGeometry(1, 12, 10), v = drop.attributes.position; for (let i = 0; i < v.count; i++) { const h = v.getY(i), k = h > 0 ? 1 - h * .55 : 1; v.setXYZ(i, v.getX(i) * .0034 * k, h * .0085, v.getZ(i) * .0034 * k); } drop.computeVertexNormals(); drop.translate(x + s * .001, y - .0215, z);
  return [stud, tube([[x, y, z], [x + s * .0006, y - .007, z], [x + s * .001, y - .0135, z]], .00045, 4, false), drop];
}));
