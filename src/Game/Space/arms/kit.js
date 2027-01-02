/*! Open Historia — the parts a weapon is built of: plates, bars and turned pieces with worn edges © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Millimetres while building, metres when done. f runs forwards (to the muzzle), y up, x to the right; three.js looks along -z, so z = -f. Each point
// says what it is made of: its colour, and `stuff` = how rough, how much metal, which grain (KIND), and whether it is an edge that hands have rubbed.
import { BufferAttribute, BufferGeometry, Matrix4, MeshStandardMaterial, ShapeUtils, Vector2 } from "three";
import { FAR, SKY } from "../walk/air.js";

export const KIND = Object.freeze({ metal: 0, polymer: 1, grip: 2, cloth: 3, shell: 4, glow: 5, pearl: 6, ember: 7, tile: 8, wood: 9, vein: 10, crystal: 11, shard: 12, /** A suit's glove and sleeve (handShape.js): where a point lies on the flat hand, and not its colour, is what it is given. */ glove: 13 });
// What each grain is: `ember` is black iron with cracks that glow in its colour, `tile` small stones of its colour between brass, `vein` dark glass with threads of its colour in it, `crystal` clear stone with light standing in it, `shard` the same for something that stands up, as a blade does.
const paint = (color, rough, metal, kind = KIND.metal, wear = 0) => Object.freeze({ color, rough, metal, kind, wear });
const rgb = (hex) => [1, 3, 5].map((k) => { const v = parseInt(hex.slice(k, k + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
export const PAINT = Object.freeze({
  black: paint("#2a2b2d", 0.44, 0.72, KIND.metal, 0.75), dark: paint("#1c1d1f", 0.55, 0.55, KIND.metal, 0.5), steel: paint("#8d9094", 0.3, 0.95, KIND.metal, 0.2), bore: paint("#050506", 0.9, 0.2), polymer: paint("#232425", 0.62, 0, KIND.polymer, 0.08), grip: paint("#1b1c1d", 0.8, 0, KIND.grip),
  rubber: paint("#141415", 0.9, 0, KIND.polymer), tan: paint("#8a765a", 0.6, 0.05, KIND.polymer, 0.35), brass: paint("#c08a3a", 0.28, 1), copper: paint("#b06a3c", 0.32, 1, KIND.metal, 0.2), red: paint("#8e1f1a", 0.5, 0, KIND.polymer), white: paint("#c9c8c2", 0.42, 0.05, KIND.polymer, 0.25), grey: paint("#5b6066", 0.45, 0.35, KIND.metal, 0.5), slate: paint("#383d43", 0.5, 0.3, KIND.metal, 0.45), glass: paint("#0a1016", 0.04, 0.6), mark: paint("#d8d8d2", 0.6, 0), amber: paint("#d9902a", 0.5, 0),
});
/** An outline with its corners rounded by `r`. */
export const soft = (points, r, many = 3) => points.flatMap((p, n) => {
  const a = points[(n + points.length - 1) % points.length], b = points[(n + 1) % points.length], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(p[2] ?? r, la * 0.48, lb * 0.48); if (k < 0.05) return [[p[0], p[1]]];
  const from = [p[0] + ((a[0] - p[0]) / la) * k, p[1] + ((a[1] - p[1]) / la) * k], to = [p[0] + ((b[0] - p[0]) / lb) * k, p[1] + ((b[1] - p[1]) / lb) * k];
  return Array.from({ length: many + 1 }, (_, i) => { const t = i / many, s = 1 - t; return [s * s * from[0] + 2 * s * t * p[0] + t * t * to[0], s * s * from[1] + 2 * s * t * p[1] + t * t * to[1]]; });
});
export const oblong = (a0, a1, b0, b1, r = 0) => (r ? soft([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], r) : [[a0, b0], [a1, b0], [a1, b1], [a0, b1]]);
// Where a bevel is wider than a corner is round, the drawn-in outline would cross itself there: those points all go to where the edges beside them meet.
export const whole = (inset, ring, sides) => {
  const many = ring.length, bad = (n) => { const m = (n + 1) % many, s = sides[n]; return (inset[m][0] - inset[n][0]) * -s[1] + (inset[m][1] - inset[n][1]) * s[0] < -1e-6; }, turned = ring.map((_, n) => bad(n)); if (!turned.includes(true) || !turned.includes(false)) return inset;
  const out = inset.map((p) => [...p]), first = turned.indexOf(false);
  for (let i = 1; i < many; i += 1) { const a = (first + i) % many; if (!turned[a]) continue; let run = 1; while (turned[(a + run) % many]) run += 1; const c = (a + run) % many, s = sides[(a + many - 1) % many], t = sides[c], p = inset[a], q = inset[c], d = s[0] * t[1] - s[1] * t[0], x = Math.abs(d) < 0.05 ? [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] : [((p[0] * s[0] + p[1] * s[1]) * t[1] - (q[0] * t[0] + q[1] * t[1]) * s[1]) / d, ((q[0] * t[0] + q[1] * t[1]) * s[0] - (p[0] * s[0] + p[1] * s[1]) * t[0]) / d]; for (let k = 0; k <= run; k += 1) out[(a + k) % many] = x; i += run; }
  return out;
};
const area = (o) => o.reduce((sum, p, n) => { const q = o[(n + 1) % o.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0);
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((n) => n / l); };
// Which way each of the three measures of a piece runs.
const SIDE = (u, v, t) => [t, v, -u], ALONG = (u, v, t) => [u, v, -t], TOP = (u, v, t) => [u, t, -v];

const SHINING = [KIND.glow, KIND.ember, KIND.crystal, KIND.shard], shareOf = (kind) => (kind === KIND.ember ? 0.3 : kind === KIND.crystal || kind === KIND.shard ? 0.6 : 1);
/** Which of five sorts something is made of: "light", "skin" (pearl, shell, lacquer over it), or metal by how bright it is: "plate", "frame", "dark". Anything else: "". */
export const sortOf = (one) => { const { kind, color } = typeof one === "string" ? PAINT[one] : one; if (SHINING.includes(kind)) return "light"; if (kind === KIND.pearl || kind === KIND.shell) return "skin"; if (kind !== KIND.metal) return ""; const [r, g, b] = rgb(color), bright = r * 0.3 + g * 0.6 + b * 0.1; return bright > 0.15 ? "plate" : bright > 0.04 ? "frame" : "dark"; };
export const builder = () => {
  const position = [], normal = [], tint = [], stuff = [], worns = [], lamps = [], pieces = []; let now = PAINT.black, colour = rgb(now.color), move = null, zero = [0, 0, 0], tag = "";
  // Where each piece begins, and what it is made of: so that one weapon can take over pieces of another.
  const begin = () => pieces.push({ from: worns.length, lamp: lamps.length, of: now, tag });
  const point = (p, n, worn) => { let q = p, x = n[0], y = n[1], z = n[2]; if (move) { q = move(p); const o = zero, m = move(n); x = m[0] - o[0]; y = m[1] - o[1]; z = m[2] - o[2]; const l = Math.sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l; } position.push(q[0] / 1000, q[1] / 1000, q[2] / 1000); normal.push(x, y, z); tint.push(colour[0], colour[1], colour[2]); stuff.push(now.rough, now.metal, now.kind, worn * now.wear); worns.push(worn); };
  // (Wound so that its front is the way its normals point. A point that says no way faces as its triangle does; one without any width isn't drawn.)
  const tri = (a, b, c) => {
    const [p, n] = a, [q, m] = b, [r, o] = c, ex = q[0] - p[0], ey = q[1] - p[1], ez = q[2] - p[2], gx = r[0] - p[0], gy = r[1] - p[1], gz = r[2] - p[2], x = ey * gz - ez * gy, y = ez * gx - ex * gz, z = ex * gy - ey * gx, size = Math.sqrt(x * x + y * y + z * z); if (size < 1e-7) return;
    const back = x * (n[0] + m[0] + o[0]) + y * (n[1] + m[1] + o[1]) + z * (n[2] + m[2] + o[2]) < 0, k = (back ? -1 : 1) / size, put = ([at, way, worn]) => point(at, way[0] * way[0] + way[1] * way[1] + way[2] * way[2] < 0.01 ? [x * k, y * k, z * k] : way, worn); put(a); put(back ? c : b); put(back ? b : c);
  };
  const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  // What glows also shines on what lies beside it: kept as a line from a to b, `r` thick, in metres. Weapons are the same on both sides, so only the right one is kept.
  const shines = (a, b, r) => { if (!SHINING.includes(now.kind)) return; const [p, q] = [a, b].map((v) => (move ? move(v) : v).map((n) => n / 1000)); if (p[0] + q[0] < -1e-6) return; lamps.push({ a: [Math.abs(p[0]), p[1], p[2]], b: [Math.abs(q[0]), q[1], q[2]], r: r / 1000, colour: colour.map((v) => v * shareOf(now.kind)), big: Math.hypot(...a.map((v, k) => v - b[k])) * r + r * r * 3 }); };
  const piece = (way) => (outline, t0, t1, { b = 0.8, holes = [], ends = true } = {}) => {
    begin();
    if (SHINING.includes(now.kind)) { let far = [outline[0], outline[0], 0]; for (const p of outline) for (const q of outline) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > far[2]) far = [p, q, d]; } const [p, q, d] = far, t = Math.abs(way(...p, t0)[0]) > Math.abs(way(...p, t1)[0]) ? t0 : t1, half = Math.min(d / 2, Math.abs(area(outline)) / (4 * d || 1)), k = half / (d || 1), to = (m, n) => way(m[0] + (n[0] - m[0]) * k, m[1] + (n[1] - m[1]) * k, t); shines(to(p, q), to(q, p), half); }
    const rings = [outline, ...holes].map((ring, k) => ((area(ring) > 0) === (k === 0) ? ring : [...ring].reverse())), at = (p, t) => way(p[0], p[1], t), to = (n, t) => unit(way(n[0], n[1], t)), e = Math.min(b, (t1 - t0) * 0.45), insets = [];
    for (const ring of rings) {
      const many = ring.length, sides = ring.map((p, n) => { const q = ring[(n + 1) % many]; return unit([q[1] - p[1], p[0] - q[0]]); });
      const inset = whole(ring.map((p, n) => { const m = sides[(n + many - 1) % many], s = sides[n], k = Math.min(4, 1 / Math.max(0.2, 1 + m[0] * s[0] + m[1] * s[1])); return [p[0] - e * (m[0] + s[0]) * k, p[1] - e * (m[1] + s[1]) * k]; }), ring, sides); insets.push(inset);
      for (let n = 0; n < many; n += 1) {
        const m = (n + 1) % many, s = sides[n], near = (o) => (o[0] * s[0] + o[1] * s[1] > 0.72 ? unit([o[0] + s[0], o[1] + s[1]]) : s), na = near(sides[(n + many - 1) % many]), nb = near(sides[m]), a = ring[n], c = ring[m];
        quad([at(a, t0 + e), to(na, 0), 0], [at(c, t0 + e), to(nb, 0), 0], [at(c, t1 - e), to(nb, 0), 0], [at(a, t1 - e), to(na, 0), 0]);
        if (e > 0.05) for (const [edge, end, sign] of [[t0 + e, t0, -1], [t1 - e, t1, 1]]) quad([at(a, edge), to(na, sign * 0.4), 1], [at(c, edge), to(nb, sign * 0.4), 1], [at(inset[m], end), to([nb[0] * 0.4, nb[1] * 0.4], sign), 1], [at(inset[n], end), to([na[0] * 0.4, na[1] * 0.4], sign), 1]);
      }
    }
    if (ends) { const flat = insets.map((ring) => ring.map(([x, y]) => new Vector2(x, y))), all = insets.flat(); for (const face of ShapeUtils.triangulateShape(flat[0], flat.slice(1))) for (const [t, sign] of [[t0, -1], [t1, 1]]) tri(...face.map((k) => [at(all[k], t), way(0, 0, sign), 0])); }
    return made;
  };
  const made = {
    /** What the next pieces are made of. */
    of(one) { now = typeof one === "string" ? PAINT[one] : one; colour = rgb(now.color); return made; },
    /** Seen from the side: an outline [f, y], from x0 to x1. */
    side: piece(SIDE), /** Seen from the front: [x, y], from f0 to f1. */ along: piece(ALONG), /** Seen from above: [x, f], from y0 to y1. */ top: piece(TOP),
    /** Something turned: [f, radius], ... round a line that runs forwards at x, y. */
    turn(profile, { x = 0, y = 0, many = 28, worn = 0 } = {}) {
      begin();
      if (SHINING.includes(now.kind)) { const fs = profile.map((p) => p[0]); shines([x, y, -Math.min(...fs)], [x, y, -Math.max(...fs)], Math.max(...profile.map((p) => p[1]))); }
      const slope = profile.slice(1).map((p, n) => unit([-(p[1] - profile[n][1]), p[0] - profile[n][0]])), near = (a, b) => (b && a[0] * b[0] + a[1] * b[1] > 0.8 ? unit([a[0] + b[0], a[1] + b[1]]) : a);
      for (let n = 0; n < slope.length; n += 1) { const s = slope[n], na = near(s, slope[n - 1]), nb = near(s, slope[n + 1]), [fa, ra] = profile[n], [fb, rb] = profile[n + 1], edge = Math.abs(fb - fa) < 2.5 && Math.abs(rb - ra) < 2.5 && Math.abs(s[0]) > 0.3 ? 1 : worn;
        for (let k = 0; k < many; k += 1) { const a = (k / many) * Math.PI * 2, c = ((k + 1) / many) * Math.PI * 2, put = (f, r, m, w) => [[x + Math.cos(w) * r, y + Math.sin(w) * r, -f], [Math.cos(w) * m[1], Math.sin(w) * m[1], -m[0]], edge]; quad(put(fa, ra, na, a), put(fb, rb, nb, a), put(fb, rb, nb, c), put(fa, ra, na, c)); } }
      return made;
    },
    /** Triangles as they are given: each three of [point, the way it faces, how worn]. */
    faces(all) { begin(); for (const [p, q, o] of all) tri(p, q, o); return made; },
    /** A line of light for what glows and has no shape of its own here: from a to b, r thick. */
    lit(a, c, r) { shines(a, c, r); return made; },
    /** A block, by its two corners. */
    block(x0, x1, y0, y1, f0, f1, b = 0.6) { return made.along(oblong(x0, x1, y0, y1), f0, f1, { b }); },
    /** A rail to clamp things to, y the top of what it lies on. */
    rail(f0, f1, y, w = 10.5) { made.along([[-w * 0.62, y], [w * 0.62, y], [w, y + 3], [w * 0.75, y + 5], [-w * 0.75, y + 5], [-w, y + 3]], f0, f1, { b: 0.3 }); for (let f = f0 + 2; f + 6 < f1; f += 10) made.along([[-w, y + 5], [w, y + 5], [w * 0.8, y + 8], [-w * 0.8, y + 8]], f, f + 5.4, { b: 0.5 }); return made; },
    /** A net of points: at(i, k) and which way it faces there, `along` by `around` squares. */
    net(one, along, around, at, way) { made.of(one); begin(); const p = Array.from({ length: along + 1 }, (_, i) => Array.from({ length: around + 1 }, (_n, k) => [at(i, k), way(i, k), 0])); for (let i = 0; i < along; i += 1) for (let k = 0; k < around; k += 1) quad(p[i][k], p[i + 1][k], p[i + 1][k + 1], p[i][k + 1]); return made; },
    /** Flat faces from one cross-section to the next: [{ f, ring: [[x, y], ...] }, ...], every ring with as many corners, closed at both ends. */
    skin(stations) {
      begin();
      const spot = ({ f, ring }, k) => [ring[k % ring.length][0], ring[k % ring.length][1], -f], middle = ({ f, ring }) => [0, 1].map((n) => ring.reduce((sum, p) => sum + p[n], 0) / ring.length).concat(-f), away = (a, c, d, from) => { const e = c.map((v, k) => v - a[k]), g = d.map((v, k) => v - a[k]), n = unit([e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]); return n.reduce((sum, v, k) => sum + v * (a[k] - from[k]), 0) < 0 ? n.map((v) => -v) : n; };
      for (let n = 1; n < stations.length; n += 1) { const a = stations[n - 1], c = stations[n], mid = middle(a).map((v, k) => (v + middle(c)[k]) / 2); for (let k = 0; k < a.ring.length; k += 1) { const p = [spot(a, k), spot(c, k), spot(c, k + 1), spot(a, k + 1)], way = away(p[0], p[2], Math.hypot(...p[1].map((v, i) => v - p[3][i])) > 0.01 ? [0, 1, 2].map((i) => p[0][i] + p[1][i] - p[3][i]) : p[1], mid); quad(...p.map((q) => [q, way, 0])); } }
      for (const [one, sign] of [[stations[0], -Math.sign(stations[1].f - stations[0].f)], [stations.at(-1), Math.sign(stations.at(-1).f - stations.at(-2).f)]]) { const flat = one.ring.map(([x, y]) => new Vector2(x, y)); for (const face of ShapeUtils.triangulateShape(flat, [])) tri(...face.map((k) => [spot(one, k), [0, 0, -sign], 0])); }
      return made;
    },
    /** Something that turns every following piece: (point) => point, or null. */
    moved(way, work) { const was = move, from = zero; move = was ? (p) => was(way(p)) : way; zero = move([0, 0, 0]); work(made); move = was; zero = from; return made; },
    /** What is drawn in `work` belongs together under this name. */
    as(name, work) { const was = tag; tag = name; work(made); tag = was; return made; },
    /** Its pieces: { from, to (points), lamp, lamps, of, tag }. */
    get pieces() { return pieces.map((one, n) => ({ ...one, to: pieces[n + 1]?.from ?? worns.length, lamps: pieces[n + 1]?.lamp ?? lamps.length })); }, get raw() { return { position, normal, worns, lamps }; },
    /** Takes over pieces of another one: those that `keep` says yes to ({ f0, f1, y0, y1, f, y, w, of, tag }, millimetres, before they are moved), `k` times as large, moved by f and y, of what `paint` makes of their stuff. */
    join(other, { keep = () => true, k = 1, f = 0, y = 0, paint = (one) => one } = {}) {
      const { raw } = other; for (const one of other.pieces) {
        const box = { f0: Infinity, f1: -Infinity, y0: Infinity, y1: -Infinity, w: 0, of: one.of, tag: one.tag }; for (let n = one.from; n < one.to; n += 1) { const [px, py, pz] = [0, 1, 2].map((i) => raw.position[n * 3 + i] * 1000); box.f0 = Math.min(box.f0, -pz); box.f1 = Math.max(box.f1, -pz); box.y0 = Math.min(box.y0, py); box.y1 = Math.max(box.y1, py); box.w = Math.max(box.w, Math.abs(px)); } box.f = (box.f0 + box.f1) / 2; box.y = (box.y0 + box.y1) / 2; if (one.to === one.from || !keep(box)) continue;
        made.of(paint(one.of)); tag = one.tag; begin(); tag = ""; for (let n = one.from; n < one.to; n += 1) { position.push(raw.position[n * 3] * k, raw.position[n * 3 + 1] * k + y / 1000, raw.position[n * 3 + 2] * k - f / 1000); normal.push(raw.normal[n * 3], raw.normal[n * 3 + 1], raw.normal[n * 3 + 2]); tint.push(...colour); stuff.push(now.rough, now.metal, now.kind, raw.worns[n] * now.wear); worns.push(raw.worns[n]); }
        if (SHINING.includes(now.kind)) for (const lamp of raw.lamps.slice(one.lamp, one.lamps)) { const to = (p) => [p[0] * k, p[1] * k + y / 1000, p[2] * k - f / 1000]; lamps.push({ a: to(lamp.a), b: to(lamp.b), r: lamp.r * k, colour: colour.map((v) => v * shareOf(now.kind)), big: lamp.big }); }
      }
      return made;
    },
    done() { const g = new BufferGeometry(); for (const [name, data, size] of [["position", position, 3], ["normal", normal, 3], ["tint", tint, 3], ["stuff", stuff, 4]]) g.setAttribute(name, new BufferAttribute(Float32Array.from(data), size)); g.computeBoundingSphere(); g.userData.lamps = lamps; return g; },
  };
  return made;
};

// How far a spot is from the edge of its cell, and that cell's own number: cracks, small stones and threads are drawn with it.
const CELLS = `vec2 luckOf(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
vec2 cells(vec2 x){vec2 n=floor(x),f=fract(x),mg,mr;float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 h=vec2(float(i),float(j)),r=h+luckOf(n+h)*.8+.1-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=h;}}md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 h=mg+vec2(float(i),float(j)),r=h+luckOf(n+h)*.8+.1-f;vec2 e=r-mr;if(dot(e,e)>1e-5)md=min(md,dot(.5*(mr+r),normalize(e)));}return vec2(md,luckOf(n+mg).x);}`;

const LAMPS = 40;
// The light that falls on a spot from what glows near it: a line of light each, folded over from the left side to the right.
const BESIDE = `uniform vec4 lampA[${LAMPS}],lampB[${LAMPS}];uniform vec3 lampC[${LAMPS}];uniform int lampMany;uniform mat4 toGun;
vec3 beside(vec3 n,vec3 c,float rough,float metal){vec3 q=(toGun*vec4(vAt,1.)).xyz,m=mat3(toGun)*inverseTransformDirection(n,viewMatrix),v=mat3(toGun)*normalize(cameraPosition-vAt),sum=vec3(0.);if(q.x<0.){q.x=-q.x;m.x=-m.x;v.x=-v.x;}float gloss=mix(90.,5.,rough);vec3 f0=mix(vec3(.05),c,metal);
for(int i=0;i<${LAMPS};i++){if(i>=lampMany)break;vec3 a=lampA[i].xyz,ba=lampB[i].xyz-a,l=a+ba*clamp(dot(q-a,ba)/max(dot(ba,ba),1e-9),0.,1.)-q;float d=length(l),x=max(d-lampA[i].w,0.)/lampB[i].w,fall=max(0.,1.06/(1.+x*x)-.06);if(fall<=0.)continue;l/=max(d,1e-6);sum+=lampC[i]*fall*(c*(.30+.70*max(dot(m,l),0.))+f0*pow(max(dot(m,normalize(l+v)),0.),gloss)*(gloss+2.)*.10);}return sum*glow*1.5;}`;

/** One material for everything he holds. `all`: the sky and grain of the walk (walk/scene.js); `glow`: how bright what glows is, and its colour. */
// `lamps`: whether what glows shines on the parts beside it (kept by the builder; `shineFrom` sets whose, `standsAt` where that weapon is). At most as many as LAMPS.
// Under a black sky nothing lights what is in the shade but the street itself: what its walls and its lamps throw back on the weapon in one's hands, a wide pale light from over one's shoulder. (Where there is air the sky does it.)
const THROWN = "vec3 thrownBack(vec3 n,vec3 v,vec3 c,float rough,float metal){vec3 r=reflect(-v,n);float wide=.06+.5*rough,box=smoothstep(-wide,wide,r.y-.25)*smoothstep(-wide,wide,r.x+.62)*smoothstep(-wide,wide,.55-r.x),low=smoothstep(-.9,.6,-r.y)*.25,f=pow(1.-max(dot(n,v),0.),5.);vec3 f0=mix(vec3(.04),c,metal);return vec3(1.,.95,.87)*((f0+(1.-rough)*f*.5)*(.05+.42*box+low*.35)+c*(1.-metal)*(.10+.12*max(0.,n.y*.7+n.z*.5)));}";
export const createArmStuff = (all, { size = 1, far = false, lamps = false } = {}) => {
  const m = new MeshStandardMaterial(), glow = { value: new Float32Array([1, 0.35, 0.1]) }; m.envMapIntensity = 1.5; const near = { lampA: { value: new Float32Array(LAMPS * 4) }, lampB: { value: new Float32Array(LAMPS * 4) }, lampC: { value: new Float32Array(LAMPS * 3) }, lampMany: { value: 0 }, toGun: { value: new Matrix4() } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, { glow }, lamps ? near : {});
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 tint;attribute vec4 stuff;varying vec3 vAt,vOwn,vTint,vN;varying vec4 vStuff;").replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvAt=(modelMatrix*q).xyz;}vOwn=position;vN=normal;vTint=tint;vStuff=stuff;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vOwn,vTint,vN;varying vec4 vStuff;uniform sampler2D grain;uniform vec3 glow;vec3 lit;${SKY}${FAR}${CELLS}${lamps ? BESIDE + THROWN : ""}`)
      .replace("#include <color_fragment>", `vec3 an=abs(vN);vec3 o=vOwn*${(1 / size).toFixed(3)};vec2 g=an.y>max(an.x,an.z)?o.xz:an.x>an.z?o.zy:o.xy;vec3 gu=an.x>max(an.y,an.z)?vec3(0.,0.,1.):vec3(1.,0.,0.),gv=an.y>max(an.x,an.z)?vec3(0.,0.,1.):vec3(0.,1.,0.);
      float k=floor(vStuff.z+.5);vec4 fine=texture2D(grain,g*9.),mid=texture2D(grain,g*2.3+.31),wide=texture2D(grain,g*.7+.57);vec3 c=vTint;float rough_=vStuff.x,metal_=vStuff.y;vec2 lean=vec2(0.);lit=vec3(0.);float relief=0.,shade=1.;
      if(k<.5){float bright=smoothstep(.10,.40,dot(vTint,vec3(.3,.6,.1)))*step(.8,vStuff.y),line=(texture2D(grain,g*vec2(2.3,190.)).r*.6+texture2D(grain,g*vec2(1.1,83.)).r*.4-.5)*mix(1.,.30,bright);vec2 s1=vec2(g.x*.94+g.y*.34,g.y*.94-g.x*.34),s2=vec2(g.x*.77-g.y*.64,g.y*.77+g.x*.64);float cut=smoothstep(.70,.80,texture2D(grain,s1*vec2(2.3,120.)).r)*smoothstep(.52,.64,texture2D(grain,g*5.3+.2).g)+smoothstep(.72,.82,texture2D(grain,s2*vec2(3.1,140.)+.4).r)*smoothstep(.54,.66,texture2D(grain,g*4.1+.7).r);
      rough_+=.07*(mid.r-.5)+.10*(fine.r-.5)+.26*line*metal_-.10*cut;c*=mix(.93,.97,bright)+mix(.14,.06,bright)*mid.r+.16*line*metal_;c=mix(c,c*1.7+.03,min(1.,cut)*mix(.55,.22,bright)*step(.001,vStuff.w));lean=(fine.ba-.5)*.05+vec2(0.,line*.10*metal_+cut*.06);}
      else if(k<1.5){c*=.86+.28*fine.r;lean=(fine.ba-.5)*.34;rough_+=.12*(mid.r-.5);}
      else if(k<2.5){vec2 q=g*vec2(420.);q=vec2(q.x+q.y,q.x-q.y)*.5;vec2 w=fract(q)-.5;float near=1.-smoothstep(.25,.7,max(fwidth(q.x),fwidth(q.y)));lean=-w*1.3*near;c*=1.-.35*smoothstep(.2,.5,max(abs(w.x),abs(w.y)))*near;rough_+=.1*fine.r;}
      else if(k<3.5){vec2 q=g*900.;float near=1.-smoothstep(.3,.9,max(fwidth(q.x),fwidth(q.y)));lean=vec2(cos(q.x*6.28),cos(q.y*6.28))*.22*near+(mid.ba-.5)*.5+(wide.ba-.5)*.5;c*=.82+.36*mid.r;}
      else if(k<4.5){lean=(mid.ba-.5)*1.1+(fine.ba-.5)*.5;c*=.6+.7*mid.r;rough_+=.35*(wide.r-.4);}
      else if(k<5.5){float f=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));lit=glow*vTint*mix(2.2,.6,smoothstep(.1,.95,f))*(.78+.44*fine.r);}
      else if(k<6.5){float f=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));float lay=texture2D(grain,g*vec2(3.1,9.)+mid.rg*.05).r-.5;c*=.95+.08*mid.r;c*=mix(vec3(1.),.88+.2*cos(6.283*(f*1.4+lay*.45+wide.g*.35+vec3(.0,.33,.67))),.16+.5*smoothstep(.05,.7,f));lean=(mid.ba-.5)*.05;rough_+=.14*lay;}
      else if(k<7.5){vec2 e=cells(g*46.+(mid.rg-.5)*.35);float w=fwidth(e.x)+.012,hot=smoothstep(.30,.62,wide.r*.7+mid.g*.35);c=vec3(.028,.025,.024)*(.6+.8*e.y);lean=(fine.ba-.5)*.5;rough_+=.12*(fine.r-.5);lit=glow*vTint*((1.-smoothstep(.035,.035+w,e.x))*(.35+2.4*hot)+.16*hot*exp(-e.x*9.));}
      else if(k<8.5){vec2 e=cells(g*96.);float w=fwidth(e.x)+.01,line=1.-smoothstep(.055,.055+w,e.x);c=mix(vTint*(.55+.9*e.y),vec3(.62,.42,.15),line);metal_=line;rough_=mix(rough_+.1*e.y,.28,line);lean=vec2(e.y-.5)*.10*(1.-line);}
      else if(k<9.5){float r=g.y*330.+4.*(texture2D(grain,g*vec2(.9,3.)).r-.5)*3.+7.*(wide.r-.5),ring=abs(fract(r*.5)-.5)*2.,pore=texture2D(grain,g*vec2(7.,90.)).r;c*=.62+.5*ring+.35*(pore-.5);rough_+=.2*(pore-.5);lean=vec2(0.,(pore-.5)*.25);}
      else if(k<10.5){vec2 e=cells(g*17.+(mid.rg-.5)*.9+(fine.rg-.5)*.22);float w=fwidth(e.x)+.004,near=smoothstep(.42,.66,wide.g*.6+mid.b*.45);c=mix(vec3(.019),vTint/max(max(vTint.r,vTint.g),max(vTint.b,.001))*.027,.45);lit=glow*vTint*((1.-smoothstep(.008,.008+w,e.x))*2.6+.22*exp(-e.x*22.))*near;}
      else if(k>12.5){
        // vTint: where it lies on the flat hand, in tenths of a metre; x: 1 on its back to -1 inside; y: how far along a finger, 0 to 3 (0: no finger, -5: the sleeve); w: how open it lies to the light.
        vec3 p=vTint*100.;float side=vStuff.x,part=vStuff.y,a_=fwidth(side)*.75+.004,ap=fwidth(part)*.75+.002,mm=length(fwidth(p))+1e-4,near=1.-smoothstep(.25,.9,mm);vec2 u=p.xz+vec2(p.y*.6,p.y*.35);metal_=0.;
        vec4 fold=texture2D(grain,u*.0075),skin_=texture2D(grain,u*.045),hair=texture2D(grain,u*.19);float weave=(sin(u.x*7.)*sin(u.y*7.))*near;
        if(part<-1.){relief=(fold.r-.5)*1.3+(skin_.g-.5)*.22+weave*.03;c=vec3(.245,.236,.212)*(.84+.32*fold.g)*(1.+weave*.06);rough_=.93;}
        else{
          float cap=smoothstep(2.44-ap,2.44+ap,part),in_=max(smoothstep(a_,-a_,side+.04),cap)*smoothstep(7.,5.,p.z),d=(side+.04)*9.5;
          // Cloth on its back.
          vec3 cloth=vec3(.205,.198,.180)*(.82+.36*fold.g)*(1.+weave*.07);float h=(fold.r-.5)*.9+(skin_.g-.5)*.16+weave*.03;
          // Leather inside it: pores, and the lines a hand folds along.
          vec3 hide=vec3(.047,.039,.032)*(.72+.6*skin_.r);float lines=exp(-pow((p.z+74.+p.x*.28)/1.5,2.))*step(0.,-side)+exp(-pow((p.z+58.-p.x*.42)/1.5,2.))*step(0.,-side);h=mix(h,(skin_.r-.5)*.30+(hair.r-.5)*.12*near-lines*.5,in_);c=mix(cloth,hide,in_);rough_=mix(.92,.60+.18*(skin_.g-.5),in_);
          // The seam between them and round the caps of the fingers, with its stitches.
          /* (Between two fingers the place along a finger leaps from one to the other: nothing is sewn there.) */ float one_=smoothstep(.13,.07,fwidth(part)/mm),hand=smoothstep(-1.,-6.,p.z)*smoothstep(26.,36.,length(p-vec3(-31.,-4.,-62.))),cut=exp(-pow(d/.55,2.))*(1.-cap)*hand+exp(-pow((part-2.44)*20./.55,2.))*step(-.04,side)*one_,run=abs(p.z)+abs(p.x)*.6,sew=(smoothstep(.45,.15,abs(abs(d)-1.7))*(1.-cap)*hand)*smoothstep(-.2,.2,sin(run*2.2))*near;h-=cut*.55;c*=1.-.62*cut;c=mix(c,vec3(.30,.285,.25),sew*.75);
          // Three seams along the back of the hand, and folds across the joints.
          float back=smoothstep(.45,.75,side)*(1.-step(.3,part)),fan=p.x*(1.+(p.z+20.)*-.0035),rib=(exp(-pow((fan+9.)/.6,2.))+exp(-pow((fan-8.)/.6,2.))+exp(-pow((fan-25.)/.6,2.)))*back*smoothstep(-80.,-74.,p.z)*smoothstep(-18.,-24.,p.z);h-=rib*.5;c*=1.-.45*rib;
          float q=min(abs(part-1.02),abs(part-2.)),bends=smoothstep(.20,.03,q)*step(.3,part)*one_,crease=pow(.5+.5*sin(part*40.+fold.r*5.+p.x*.15),3.);h-=bends*crease*.42*(1.-.4*in_);c*=1.-.30*bends*crease;
          // One guard over the knuckles, of hard rubber, with an edge.
          float gz=(p.z+98.-.0055*(p.x-3.)*(p.x-3.))/14.,gx=(p.x-9.)/40.,g1=min(1.-gz*gz*gz*gz,1.-pow(abs(gx),6.)),ag=fwidth(g1)*.75+.01,gum=smoothstep(.22-ag,.22+ag,g1)*step(.2,side)*step(p.x,48.)*(1.-step(1.,part));c=mix(c,vec3(.024,.025,.027)*(.8+.4*skin_.r),gum);rough_=mix(rough_,.48+.15*(skin_.g-.5),gum);h=mix(h,(skin_.r-.5)*.10,gum);c*=1.-.5*exp(-pow((g1-.20)/.06,2.))*step(.2,side)*step(part,1.);
          // The strap round the wrist.
          float az=fwidth(p.z)*.75+.05,strap=smoothstep(8.+az,8.-az,abs(p.z));c=mix(c,vec3(.033,.034,.037)*(1.+.25*sin(p.z*3.4)*near),strap);rough_=mix(rough_,.72,strap);h=mix(h,sin(p.z*3.4)*.06*near,strap);c*=1.-.45*exp(-pow((abs(p.z)-8.6)/.7,2.));
          relief=h;
        }
        // (Dust of the places he walks in, and what one finger takes of the light of another.)
        c=mix(c,vec3(.20,.13,.09),.16*smoothstep(.45,.8,fold.b*.6+skin_.b*.5));shade=vStuff.w;c*=shade;
      }
      else{vec3 n=normalize(vNormal),v=normalize(vViewPosition);float f=abs(dot(n,v));vec2 q=k>11.5?vec2(o.y*.8+.5*o.z,o.z*.62-.9*abs(o.x)-.10*o.y):vec2(o.z+.3*o.x,o.y-.8*abs(o.x)),off=(v.xy-n.xy*f)*.35,e=cells(q*vec2(15.,42.)+off*1.6+(mid.rg-.5)*.5),d=cells(q*vec2(34.,70.)+off*3.+7.);c=vTint*(.10+.12*e.y);lean=vec2(e.y-.5,d.y-.5)*.07;lit=glow*vTint*(.30+1.15*e.y*e.y+1.3*exp(-e.x*26.)+.35*exp(-d.x*30.)+1.1*pow(1.-f,3.));lit+=glow*.35*pow(e.y,6.);if(k>11.5)lit*=.62;}
      float worn=k>12.5?0.:vStuff.w*smoothstep(.56,.74,texture2D(grain,g*31.).r*.5+fine.r*.3+mid.r*.25);if(k<.5){c=mix(c,vec3(.34,.34,.335),worn*.75);rough_=mix(rough_,.36,worn);metal_=mix(metal_,.95,worn);}else c=mix(c,c*1.5+.015,worn*.5);
      float dirt=smoothstep(.52,.80,wide.r*.6+mid.g*.5);if(k<4.5||k>8.5&&k<9.5){c=mix(c,vec3(.20,.13,.09),dirt*.05);rough_=mix(rough_,.9,dirt*mix(.2,.03,metal_));}
      diffuseColor.rgb=c;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=clamp(rough_,.04,1.);").replace("#include <metalnessmap_fragment>", "float metalnessFactor=metal_;")
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal-normalMatrix_(gu*lean.x+gv*lean.y));if(k>12.5){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float to=length(sx)/max(1e-5,length(dFdx(vTint))*100.),det=dot(sx,r1);vec2 dh=clamp(vec2(dFdx(relief),dFdy(relief))*to,-length(sx)*1.2,length(sx)*1.2);normal=normalize(abs(det)*normal-sign(det)*(dh.x*r1+dh.y*r2));}").replace("#include <emissivemap_fragment>", `totalEmissiveRadiance+=lit;${lamps ? "if(k<4.5||k>5.5)totalEmissiveRadiance+=beside(normal,diffuseColor.rgb,roughnessFactor,metalnessFactor)+thrownBack(normal,normalize(vViewPosition),diffuseColor.rgb,roughnessFactor,metalnessFactor)*(1.-.85*airy.x);" : ""}`)
      .replace("void main() {", "uniform mat3 normalMatrix;vec3 normalMatrix_(vec3 v){return normalMatrix*v;}\nvoid main() {");
    if (far) s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => `arm-stuff-13-${size}-${far}-${lamps}`; m.glow = glow;
  m.shineFrom = (list) => { const mid = ({ a, b }) => a.map((v, k) => (v + b[k]) / 2), kept = []; for (const one of [...list].sort((a, b) => b.big - a.big)) { const at = mid(one); if (kept.length < LAMPS && !kept.some((had) => Math.hypot(...mid(had).map((v, k) => v - at[k])) < 0.012 + Math.min(0.02, had.r * 0.6))) kept.push(one); } near.lampMany.value = kept.length; kept.forEach(({ a, b, r, colour }, n) => { near.lampA.value.set([...a, r], n * 4); near.lampB.value.set([...b, 0.005 + r * 1.3], n * 4); near.lampC.value.set(colour, n * 3); }); };
  m.standsAt = (group) => near.toGun.value.copy(group.matrixWorld).invert(); return m;
};
