// What some hairstyles carry that is no hair: gems, chains, ribbons. A style says which, and where on the head it was made for (tools/scene-maker-hair/fine.py, `jewels`);
// each keeps its own colour, whatever the hair has.
//   jewels([{ kind, at, out, up?, to?, size?, drop?, sag? }]) -> [[a shape, what it is made of], ...]
import { BufferGeometry, BufferAttribute, CatmullRomCurve3, Matrix4, SphereGeometry, TubeGeometry, Vector3 } from "three";

/** One shape of several. Each keeps its own corners, so that a cut stone has flat faces. */
const merge = (list) => {
  const n = list.reduce((a, g) => a + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = []; let at = 0;
  for (const g of list) { P.set(g.attributes.position.array, at * 3); N.set(g.attributes.normal.array, at * 3); const c = g.attributes.position.count; if (g.index) for (const i of g.index.array) I.push(i + at); else for (let i = 0; i < c; i++) I.push(i + at); at += c; g.dispose(); }
  const o = new BufferGeometry(); o.setAttribute("position", new BufferAttribute(P, 3)); o.setAttribute("normal", new BufferAttribute(N, 3)); o.setAttribute("uv", new BufferAttribute(new Float32Array(n * 2), 2)); o.setIndex(I); return o;
};
const flat = (tris) => { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(tris.flat(2)), 3)); g.computeVertexNormals(); return g; };
const wire = (pts, r, n = pts.length * 4, closed = false) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), closed), n, r, 5, closed);
const bead = (r, x, y, z) => { const g = new SphereGeometry(r, 8, 6); g.translate(x, y, z); return g; };
/** A stone cut to a point above and below. */
const stone = (x, y, z, r, high, low) => { const ring = Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * Math.PI / 3) * r, y, z + Math.sin(i * Math.PI / 3) * r]), a = [x, y + high, z], b = [x, y - low, z]; return flat(ring.flatMap((p, i) => { const q = ring[(i + 1) % 6]; return [[a, q, p], [b, p, q]]; })); };
/** A pointed leaf in the flat, from `c` outwards by angle `a`: its face, a little raised along the middle, and its rim. */
const petal = (c, a, long, wide, z = 0) => {
  const at = (u, v, h) => [c[0] + Math.cos(a) * u * long - Math.sin(a) * v * wide, c[1] + Math.sin(a) * u * long + Math.cos(a) * v * wide, z + h], side = (s) => [[.10, 0], [.30, .42], [.55, .50], [.80, .27], [1, 0]].map(([u, v]) => at(u, s * v, 0)), L = side(1), R = side(-1), mid = [.10, .30, .55, .80, 1].map((u) => at(u, 0, u === 1 || u === .10 ? 0 : wide * .20));
  const face = []; for (let i = 0; i < 4; i++) face.push([mid[i], mid[i + 1], L[i]], [mid[i + 1], L[i + 1], L[i]], [mid[i], R[i], mid[i + 1]], [mid[i + 1], R[i], R[i + 1]]); return { face: flat(face), rim: [...L, ...R.slice(1, -1).reverse()] };
};

export const jewels = (list) => {
  const made = { gold: [], gem: [], silk: [], green: [], leaf: [], twig: [], bloom: [] };
  for (const { kind, at, out, up = [0, 1, 0], to, size: k = 1, drop = 0, sag = .012 } of list) {
    const z = new Vector3(...out).normalize(), x = new Vector3(...up).cross(z).normalize(), y = z.clone().cross(x), here = new Matrix4().makeBasis(x, y, z).setPosition(...at), gold = [], gem = [], silk = [], leaf = [], twig = [], bloom = [];
    /** What hangs, hangs straight down: beads on a wire and a stone at the end. (In the head's own space, not the piece's.) */
    const hang = (from, long, stuff = "gem") => { const [a, b, c] = from; made.gold.push(wire([[a, b, c], [a, b - long * .5, c], [a, b - long, c]], .00035, 3)); for (let i = 1; i < 5; i++) made.gold.push(bead(i % 2 ? .0011 : .0016, a, b - long * i / 5, c)); made.gold.push(bead(.0017, a, b - long, c)); made[stuff].push(stone(a, b - long - .0048, c, .0030, .0040, .0088)); };
    const placed = (p) => new Vector3(...p).applyMatrix4(here).toArray();
    if (kind === "star") {   // (six leaves of crystal in gold rims, round a stone)
      for (let i = 0; i < 6; i++) { const p = petal([0, 0], Math.PI / 2 + i * Math.PI / 3, (i % 3 ? .0165 : .0215) * k, .0095 * k, .0016); gem.push(p.face); gold.push(wire(p.rim, .00055 * k, 24, true)); const t = Math.PI / 2 + (i + .5) * Math.PI / 3; gold.push(bead(.0011 * k, Math.cos(t) * .0095 * k, Math.sin(t) * .0095 * k, .0010)); }
      gem.push(stone(0, 0, .0030, .0030 * k, .0030 * k, .0030 * k)); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; gold.push(bead(.0009 * k, Math.cos(t) * .0040 * k, Math.sin(t) * .0040 * k, .0030)); } if (drop) hang(placed([0, -.021 * k, .002]), drop);
    } else if (kind === "crest") {   // (a low band over the crown, with a leaf of gold and crystal standing on it)
      const band = [-.040, -.026, -.012, 0, .012, .026, .040].map((a) => [a * k, (-.0045 + .0085 * Math.cos(a * 38)) * k * .7, -a * a * 8.5]); gold.push(wire(band, .0011 * k, 30));
      for (const [a, long, wide, c] of [[Math.PI / 2, .026, .0125, 0], [Math.PI / 2 + .62, .0165, .0088, -.0040], [Math.PI / 2 - .62, .0165, .0088, .0040], [Math.PI - .30, .0170, .0075, -.0105], [.30, .0170, .0075, .0105]]) { const p = petal([c * k, .0015 * k], a, long * k, wide * k, 0); gem.push(p.face); gold.push(wire(p.rim, .00062 * k, 24, true)); }
      gem.push(stone(0, .0010 * k, .0026, .0038 * k, .0050 * k, .0055 * k)); for (const s of [1, -1]) for (const [a, r] of [[.0200, .0016], [.0270, .0013], [.0335, .0011]]) gold.push(bead(r * k, s * a * k, (.0024 - a * .05) * k, -a * a * 8.5 + .0008));
    } else if (kind === "swag") {   // (a chain of beads from here to there, hanging a little, with a stone under it)
      const A = new Vector3(...at), B = new Vector3(...to), n = 17, p = (t) => { const v = A.clone().lerp(B, t).addScaledVector(z, Math.sin(t * Math.PI) * .010); v.y -= Math.sin(t * Math.PI) * sag; return v.toArray(); }; for (let i = 0; i <= n; i++) made.gold.push(bead(i % 3 ? .0011 : .0016, ...p(i / n))); made.gold.push(wire(Array.from({ length: 9 }, (_, i) => p(i / 8)), .0004, 20)); if (drop) hang(p(.55), drop);
    } else if (kind === "bow") {   // (two loops and two tails of thin silk with gold along the edges)
      const strip = (line, wide, tail) => {   // line: [x, y, z] and how it leans; a band across it
        const c = new CatmullRomCurve3(line.map((p) => new Vector3(...p).multiplyScalar(k))), n = 18, rows = []; for (let i = 0; i <= n; i++) { const t = i / n, q = c.getPoint(t), d = c.getTangent(t), a = new Vector3(0, 0, 1).cross(d).normalize(), w = wide * k * (tail ? .55 + .6 * t : .35 + .75 * Math.sin(Math.PI * Math.min(1, t * 1.02))), b = new Vector3(0, 0, 1).applyAxisAngle(d, .5).multiplyScalar(w * .55); rows.push([q.clone().addScaledVector(a, w * .6).add(b).toArray(), q.clone().addScaledVector(a, -w * .6).sub(b).toArray()]); }
        const P = new Float32Array(rows.flat(2)), I = []; for (let i = 0; i < n; i++) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } if (tail) { const [l, r] = rows[n], m = l.map((v, e) => (v + r[e]) / 2 * .30 + (rows[n - 3][0][e] + rows[n - 3][1][e]) / 2 * .70); rows.push([m, m]); }
        const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); silk.push(g); for (const s of [0, 1]) gold.push(wire(rows.slice(0, n + 1).filter((_, i) => i % 2 === 0).map((r) => r[s]), .00045 * k, 30)); if (tail) gold.push(wire([rows[n][0], rows[n][1]], .00045 * k, 4)); return rows[n];
      };
      strip([[0, 0, 0], [.010, .017, .008], [.004, .031, .014], [-.008, .026, .010], [0, 0, .001]], .010); strip([[0, 0, 0], [-.014, .008, .007], [-.027, .002, .012], [-.020, -.008, .008], [0, 0, .001]], .009);
      const ends = [strip([[0, 0, .001], [-.006, -.016, .006], [-.002, -.034, .005], [-.009, -.056, .008]], .012, true), strip([[0, 0, .001], [.007, -.014, .005], [.005, -.028, .008], [.012, -.044, .005]], .011, true)]; gold.push(bead(.0036 * k, 0, 0, .003)); gem.push(stone(0, 0, .0058 * k, .0026 * k, .0026 * k, .0026 * k)); if (drop) hang(placed(ends[0][0]), drop);
    }
    else if (kind === "leaves") {   // (three leaves on a twig)
      for (const [a, long, wide, c] of [[Math.PI * .80, .030, .0150, [0, 0]], [Math.PI * .22, .024, .0125, [.002, -.004]], [-Math.PI * .42, .027, .0135, [-.001, -.008]]]) { const p = petal(c.map((v) => v * k), a, long * k, wide * k, .0020), q = p.face.attributes.position; for (let i = 0; i < q.count; i++) { const d = Math.hypot(q.getX(i), q.getY(i)); q.setZ(i, q.getZ(i) + .0045 * k * Math.sin(d / k * 70) - d * d * 6); } p.face.computeVertexNormals(); leaf.push(p.face); }
      twig.push(wire([[-.012 * k, .012 * k, -.002], [0, 0, .001], [.002 * k, -.016 * k, -.001], [-.003 * k, -.028 * k, -.004]], .0008 * k, 14));
    } else if (kind === "blossom") {   // (five white petals and a yellow heart)
      for (let i = 0; i < 5; i++) { const p = petal([0, 0], i * Math.PI * .4 + .3, .0150 * k, .0165 * k, .0030), q = p.face.attributes.position; for (let v = 0; v < q.count; v++) { const d = Math.hypot(q.getX(v), q.getY(v)); q.setZ(v, q.getZ(v) + d * d * 26 / k); } p.face.computeVertexNormals(); bloom.push(p.face); } for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; gold.push(bead(.0010 * k, Math.cos(t) * .0024 * k, Math.sin(t) * .0024 * k, .0055)); } gold.push(bead(.0015 * k, 0, 0, .0055));
    } else if (kind === "ring") {   // (a ring of gold with another in it, and a green stone hanging from it)
      const round = (r) => Array.from({ length: 14 }, (_, i) => [Math.cos(i / 14 * 6.2832) * r, Math.sin(i / 14 * 6.2832) * r, 0]); gold.push(wire(round(.0105 * k), .0011 * k, 36, true), wire(round(.0062 * k), .0007 * k, 28, true)); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; gold.push(bead(.0010 * k, Math.cos(t) * .0083 * k, Math.sin(t) * .0083 * k, .0004)); } gold.push(bead(.0024 * k, 0, 0, .001)); if (drop) hang(placed([0, -.0105 * k, 0]), drop, "green");
    } else if (kind === "band") {   // (a band round a tendril that runs along `out`)
      for (const [h, r] of [[-.0032, .0098], [0, .0104], [.0032, .0098]]) gold.push(wire(Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * 6.2832) * r * k, Math.sin(i / 12 * 6.2832) * r * k, h * k]), .0019 * k, 24, true));
    } else if (kind === "pendant") hang(at, drop, "green");
    for (const [l, what] of [[gold, "gold"], [gem, "gem"], [silk, "silk"], [leaf, "leaf"], [twig, "twig"], [bloom, "bloom"]]) for (const g of l) made[what].push(g.applyMatrix4(here));
  }
  return Object.entries(made).filter(([, l]) => l.length).map(([what, l]) => [merge(l), what]);
};
