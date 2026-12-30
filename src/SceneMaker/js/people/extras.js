// Glasses and earrings, made for the face they sit on, and a clasp for hair.
import { BufferGeometry, BufferAttribute, CatmullRomCurve3, TubeGeometry, Matrix4, SphereGeometry, TorusGeometry, Vector3 } from "three";

const merge = (list) => {
  const n = list.reduce((a, g) => a + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = []; let at = 0;
  for (const g of list) { P.set(g.attributes.position.array, at * 3); N.set(g.attributes.normal.array, at * 3); for (const i of g.index.array) I.push(i + at); at += g.attributes.position.count; g.dispose(); }
  const o = new BufferGeometry(); o.setAttribute("position", new BufferAttribute(P, 3)); o.setAttribute("normal", new BufferAttribute(N, 3)); o.setAttribute("uv", new BufferAttribute(new Float32Array(n * 2), 2)); o.setIndex(I); return o;
};
const tube = (pts, r, n, closed) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), closed), n, r, 6, closed);
/** The skin of a face for glasses to sit on: `each(put)` gives every point of it, in the head's own space. `front(x, y)`: how far forward it is there; `side(s, y, z)`: how far out, on the left (s 1) or the right (-1); `ear(s)`: where an arm lies, in the corner between the top of the ear and the head. Where there is nothing, -9. */
export const faceOf = (each, { left: L, lobeL, lobeR }) => {
  // (kept by where they are, in little squares, so that only the points near a place are asked: a head of his has 60,000)
  const CELL = .0045, cell = (a, b) => Math.floor(a / CELL) * 4096 + Math.floor(b / CELL), keep = (m, a, b, v) => { const k = cell(a, b), l = m.get(k); if (l) l.push(a, b, v); else m.set(k, [a, b, v]); };
  const most = (m, a, b, by) => { const r = Math.ceil(by / CELL); let far = -9; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const l = m.get(cell(a + i * CELL, b + j * CELL)); if (l) for (let q = 0; q < l.length; q += 3) if (l[q + 2] > far && Math.abs(l[q] - a) < by && Math.abs(l[q + 1] - b) < by) far = l[q + 2]; } return far; };
  const near = new Map(), out = { 1: new Map(), "-1": new Map() }, by = { 1: [], "-1": [] }, low = Math.min(lobeL[1], L[1] - .035) - .01;
  each((x, y, z) => { if (y < low || y > L[1] + .065) return; if (z > L[2] - .03 && Math.abs(x) < .07) keep(near, x, y, z); if (Math.abs(x) < .035 || z < lobeL[2] - .045) return; const s = x > 0 ? 1 : -1, a = Math.abs(x); keep(out[s], y, z, a); if (y > lobeL[1] + .022 && y < lobeL[1] + .072 && z < lobeL[2] + .012 && z > lobeL[2] - .036) by[s].push([a, y, z]); });
  const front = (x, y, r = CELL) => most(near, x, y, r), side = (s, y, z, r = .006) => most(out[s], y, z, r), ears = {};
  const ear = (s) => ears[s] ??= (() => {   // (the ear is what stands out from the head just before it; its top is the highest of that)
    const lobe = s > 0 ? lobeL : lobeR, l = by[s].sort((p, q) => q[1] - p[1]); let head = 0; const stands = (p) => { head = side(s, p[1], lobe[2] + .024, .008); return head > 0 && p[0] > head + .0055; };
    const high = l.find(stands); if (high && high[1] > L[1] + .045) return [side(s, L[1] + .014, lobe[2] + .022, .005), L[1] + .014, lobe[2] + .012];   // (no ear stands so high over the eyes: a crest or spikes of a head that isn't human. The arms go level along its side, and in behind the fin)
    // (a wide skull over the ear stands out from the temple too: an ear also stands out from the skin just above it)
    const top = l.find((p) => { if (!stands(p)) return false; const over = side(s, p[1] + .009, p[2], .008); return over > 0 && p[0] > over + .002; }) ?? l.find(stands);
    if (!top || top[1] < lobe[1] + .036) return [top ? head : Math.abs(lobe[0]) - .004, lobe[1] + .046, lobe[2] - .004];   // (under hair of its own)
    return [head, top[1], l.reduce((z, p) => (p[1] > top[1] - .008 && p[0] > head + .003 ? Math.max(z, p[2]) : z), top[2])];
  })();
  return { front, side, ear };
};
/** Glasses made for a face: eyes in the head's own space (`left`, `right`) and its skin (faceOf). They rest on the nose, as near to the eyes as nose, brows and cheeks let them, and their arms run beside the head and over the ears. kind: round, square, shades or aviator. Gives { frame, lens }. */
export const glasses = ({ left: L, right: R, face }, kind) => {
  const gap = L[0] - R[0], k = Math.min(1.09, Math.max(.93, gap / .0572)), [a, b, p, r] = ({ round: [.0214, .0202, 2, .0009], aviator: [.0246, .0222, 2.3, .0009], shades: [.0246, .0186, 3, .0020] }[kind] ?? [.0230, .0162, 3.4, .0013]).map((v, i) => (i < 2 ? v * k : v)), pear = kind === "aviator" ? .10 : 0;
  // (between the two there is room for a nose, more of it lower down, where a nose is wider)
  const y = (L[1] + R[1]) / 2 - .0012, c = Math.max(gap / 2 + .0010, a + .0082 * k), skin = Math.max(face.front(L[0], L[1]), face.front(R[0], R[1]), L[2]), all = [], glass = []; let z = skin + .0065;
  const at = (s, x, h) => { const X = s * x < 0 && h < 0 ? x * (1 + (p > 2.6 ? .20 : .10) * h / b) : x; return [s * (c + pear * .012) + X * (1 + pear * (h / b)) - s * pear * .010 * (h / b), y + h - pear * .02, z + h * .13 - Math.max(0, s * x) * .24 - Math.abs(x) * .05]; };
  const edge = (t, m = 1) => { const C = Math.cos(t), S = Math.sin(t); return [Math.sign(C) * Math.abs(C) ** (2 / p) * a * m, Math.sign(S) * Math.abs(S) ** (2 / p) * b * m]; }, rim = (s, m) => Array.from({ length: 32 }, (_, i) => at(s, ...edge(i / 32 * 6.2831853, m)));
  { let off = 0; for (const s of [1, -1]) for (const [x, h, d] of rim(s)) off = Math.max(off, face.front(x, h, .0038) + r + .0003 - d); z += Math.min(.016, off); }
  for (const s of [1, -1]) {
    all.push(tube(rim(s), r, 60, true)); const h = b * (kind === "round" ? .30 : .52), [ex, ey, ez] = face.ear(s), [hx, hy, hz] = at(s, s * a * (1 - (h / b) ** p) ** (1 / p), h), over = ey + r + .0006, from = [Math.abs(hx) + .0026, hy, hz - .0045], rest = Math.max(ex, 0) + r + .0008;
    const along = [.25, .5, .75].map((t) => { const Y = from[1] + (over - from[1]) * t * t, Z = from[2] + (ez - from[2]) * t, x = from[0] + (rest - from[0]) * t; return [s * Math.min(x + .005, Math.max(x, face.side(s, Y, Z) + r + .0006)), Y, Z]; });
    all.push(tube([[hx, hy, hz], [s * from[0], from[1], from[2]], ...along, [s * rest, over, ez], [s * (rest - .0004), over - .0035, ez - .010], [s * (rest - .001), over - .013, ez - .0185], [s * (rest - .002), over - .027, ez - .0225]], r * 1.05, 44, false));
    const ring = rim(s, .985), mid = at(s, 0, 0), g = new BufferGeometry(), v = [mid[0], mid[1], mid[2] + .0014, ...ring.flat()]; g.setAttribute("position", new BufferAttribute(new Float32Array(v), 3)); g.setIndex(ring.flatMap((_, i) => [0, i + 1, (i + 1) % 32 + 1])); g.computeVertexNormals(); glass.push(g);
  }
  const on = (x, h, d) => [x, h, Math.max(d, face.front(x, h) + r * 1.1 + .0004)], joint = (s) => at(s, -s * a * .955, b * .40), half = (s) => { const j = joint(s); return on(j[0] * .55, y + b * .50, j[2] + .0008); }, top = joint(1)[2] + .0016;
  all.push(tube([joint(-1), half(-1), on(0, y + b * .55, top), half(1), joint(1)], r * 1.1, 20, false));
  return { frame: merge(all), lens: merge(glass) };
};
/** [[a shape, "metal" or "pearl"], ...] */
export const earrings = ({ lobeL, lobeR }, kind) => {
  const metal = [], pearl = []; for (const p of [lobeL, lobeR]) {
    const s = Math.sign(p[0]), x = p[0] + s * .0016, y = p[1] + .0035, z = p[2] + .001, ball = (r, a, b, c, k = 1) => { const g = new SphereGeometry(r, 12, 9); g.scale(1, k, 1); g.computeVertexNormals(); g.translate(a, b, c); return g; };
    if (kind === "hoops" || kind === "smallhoops") { const r = kind === "hoops" ? .0150 : .0068, g = new TorusGeometry(r, kind === "hoops" ? .00095 : .00115, 7, 36); g.rotateY(Math.PI / 2 - s * (kind === "hoops" ? .45 : .25)); g.translate(x + s * (kind === "hoops" ? .0015 : -.0006), y - r + .0010, z); metal.push(g); continue; }
    if (kind === "pearls") { pearl.push(ball(.0042, x + s * .0016, y - .0002, z)); continue; }
    if (kind === "long") { metal.push(ball(.0018, x, y, z), tube([[x, y, z], [x + s * .0006, y - .012, z], [x + s * .001, y - .022, z]], .00042, 5, false), tube([[x + s * .001, y - .022, z], [x + s * .0012, y - .031, z], [x + s * .0013, y - .040, z]], .00125, 5, false), ball(.00125, x + s * .001, y - .022, z), ball(.00125, x + s * .0013, y - .040, z)); continue; }
    if (kind !== "drops") { metal.push(ball(.0026, x, y, z)); continue; }
    const drop = new SphereGeometry(1, 12, 10), v = drop.attributes.position; for (let i = 0; i < v.count; i++) { const h = v.getY(i), k = h > 0 ? 1 - h * .55 : 1; v.setXYZ(i, v.getX(i) * .0034 * k, h * .0085, v.getZ(i) * .0034 * k); } drop.computeVertexNormals(); drop.translate(x + s * .001, y - .0215, z);
    metal.push(ball(.0020, x, y, z), tube([[x, y, z], [x + s * .0006, y - .007, z], [x + s * .001, y - .0135, z]], .00045, 4, false), drop);
  } return [[metal, "metal"], [pearl, "pearl"]].filter(([l]) => l.length).map(([l, way]) => [merge(l), way]);
};
/** A clasp that holds hair back at the side: three small flowers of beads on two bent bars. It sits at `at` in the head's own space and faces `out`. */
export const clasp = ({ at, out }) => {
  const z = new Vector3(...out).normalize(), x = new Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), all = [], to = new Matrix4().makeBasis(x, y, z).setPosition(...at), ball = (r, a, b, c) => { const g = new SphereGeometry(r, 10, 8); g.translate(a, b, c); all.push(g); }, round = (a) => -a * a * 9;   // (it bends with her head)
  for (const [a, b, r] of [[0, 0, 1], [-.0135, -.0022, .72], [.0135, .0022, .72]]) { ball(.0030 * r, a, b, .0030 + round(a)); for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3 + r; ball(.0026 * r, a + Math.cos(t) * .0056 * r, b + Math.sin(t) * .0056 * r, .0018 + round(a)); } }
  for (const s of [1, -1]) all.push(tube([-.021, -.011, 0, .011, .021].map((a) => [a, s * (.0082 - Math.abs(a) * .28) + a * .16, .0006 + round(a)]), .0010, 24, false));
  return merge(all).applyMatrix4(to);
};
