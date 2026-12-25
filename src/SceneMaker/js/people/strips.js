// STRIPS: bands of another colour on clothes and skin, and streaks in hair. Kept with the person as look.strips = { [slot]: [{ id, at, width, angle, soft, colour }] }.
//   On cloth and skin a strip is a band round the body as it stands at rest, so it stays where it was put however they move:
//     at: { part, along, round, off }   part: of PARTS; along: how far down it (0..1, a little past either end is allowed); round: from which side of it he pressed, in degrees
//         (0 the front); off: how far to the side of that, as a part of the part's own length.
//   In hair it is a streak: the locks that grow near one place, from their root to their tip.
//     at: { root: [x, y, z], mid: [x, y, z] }   where the lock he pressed begins, and its middle, as the hair is drawn at rest.
//   width in metres; angle in degrees (0: round the body; 90: along it); soft 0..1; colour "#rrggbb".
// No three.js in here: the page and the tests read it as it is.
export const SLOTS = ["hair", "skin", "top", "bottom", "onepiece", "shoes", "under", "over"], MOST = 8;
export const SLIDERS = [["width", "Width", .01, .8, .05], ["angle", "Direction", -90, 90, 0], ["soft", "Softness", 0, 1, .1]].map(([key, label, min, max, start]) => ({ key, label, min, max, default: start }));
// name: [whose cloth and skin it may colour (0 the trunk and head, 1 left arm, 2 right arm, 3 left leg, 4 right leg), from this bone, to that one]
const PARTS = { low: [0, "foot", "upperleg01"], trunk: [0, "upperleg01", "neck01"], head: [0, "neck01", "head", true] };
for (const [i, q] of ["L", "R"].entries()) Object.assign(PARTS, { [`upperarm.${q}`]: [1 + i, `upperarm01.${q}`, `lowerarm01.${q}`], [`forearm.${q}`]: [1 + i, `lowerarm01.${q}`, `wrist.${q}`], [`hand.${q}`]: [1 + i, `wrist.${q}`, `finger3-1.${q}`], [`thigh.${q}`]: [3 + i, `upperleg01.${q}`, `lowerleg01.${q}`], [`shin.${q}`]: [3 + i, `lowerleg01.${q}`, `foot.${q}`], [`foot.${q}`]: [3 + i, `foot.${q}`, `toe.${q}`] });

const num = (v, lo, hi, or) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or), thing = (o) => (o && typeof o === "object" && !Array.isArray(o) ? o : null);
const point = (p) => (Array.isArray(p) && p.length === 3 && p.every((v) => typeof v === "number" && Number.isFinite(v)) ? p.map((v) => num(v, -3, 3, 0)) : null);
const soundAt = (slot, a) => {
  if (!thing(a)) return null; if (slot === "hair") { const root = point(a.root); return root && { root, mid: point(a.mid) || [...root] }; }
  return typeof a.part === "string" && Object.hasOwn(PARTS, a.part) && typeof a.along === "number" && Number.isFinite(a.along) ? { part: a.part, along: num(a.along, -1, 2, .5), round: num(a.round, -360, 360, 0), off: num(a.off, -2, 2, 0) } : null;
};
export const mendStrips = (raw) => {
  const out = {}, seen = new Set(); if (!thing(raw)) return out;
  for (const slot of SLOTS) {
    const list = (Array.isArray(raw[slot]) ? raw[slot] : []).map((r) => {
      const at = thing(r) && soundAt(slot, r.at); if (!at || !/^#[0-9a-f]{6}$/i.test(r.colour)) return null;
      let id = (typeof r.id === "string" || typeof r.id === "number" ? String(r.id).slice(0, 20) : "") || `${slot}1`; while (seen.has(id)) id = `${id.slice(0, 12)}-${seen.size + 1}`; seen.add(id);
      return { id, at, ...Object.fromEntries(SLIDERS.map((s) => [s.key, num(r[s.key], s.min, s.max, s.default)])), colour: r.colour.toLowerCase() };
    }).filter(Boolean).slice(0, MOST);
    if (list.length) out[slot] = list;
  }
  return out;
};

// --- Where a band lies on this very body ------------------------------------------------------------------------------------------------------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, RAD = Math.PI / 180;
const frame = (rest, part) => {
  const [limb, a, b, tail] = PARTS[part]; if (!limb) { const L = (n) => rest[n] ?? rest[`${n}.L`], A = L(a).head, B = tail ? L(b).tail : L(b).head, long = Math.max(.05, B[1] - A[1]); return { limb, A: [0, A[1], A[2]], axis: [0, 1, 0], long, lean: (B[2] - A[2]) / long, front: [0, 0, 1], side: [1, 0, 0] }; }
  const A = rest[a].head, d = sub(rest[b].head, A), axis = unit(d), up = /^foot/.test(part) ? [0, 1, 0] : [0, 0, 1], front = unit(sub(up, axis.map((v) => v * dot(up, axis)))); return { limb, A, axis, long: Math.max(.02, Math.hypot(...d)), lean: 0, front, side: cross(axis, front) };
};
const middle = (f, along) => { const l = along * f.long; return [f.A[0] + f.axis[0] * l, f.A[1] + f.axis[1] * l, f.A[2] + f.axis[2] * l + f.lean * l]; };
/** The place of a new band: `q`, a point of the skin or the cloth at rest, on this limb (0..4). */
export const bandAt = (rest, limb, q) => {
  let best = null; for (const [part, [l]] of Object.entries(PARTS)) { if (l !== limb) continue; const f = frame(rest, part), t = dot(sub(q, f.A), f.axis) / f.long, out = Math.max(0, -t, t - 1) * f.long; if (!best || out < best.out - 1e-6) best = { part, f, t, out }; }
  const { part, f, t } = best, r = sub(q, middle(f, t)); let x = dot(r, f.side), z = dot(r, f.front);
  // The trunk has a front, a back and two sides; an arm or a leg is simply round.
  if (!limb) [x, z] = Math.abs(x) / 1.45 > Math.abs(z) ? [Math.sign(x), 0] : [0, Math.sign(z) || 1];
  const round = Math.atan2(x, z), face = f.side.map((v, i) => v * Math.sin(round) + f.front[i] * Math.cos(round)), k = (v) => Math.round(v * 1e4) / 1e4; return { part, along: k(t), round: k(round / RAD), off: k(dot(r, cross(f.axis, face)) / f.long) };
};
const light = (c) => [1, 3, 5].map((i) => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v < .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
/** The numbers the graphics card needs, 16 for each band: which way it faces and where, its one side (when it runs along the body), its colour and limb, and how wide and soft (a wide one's edge is no softer than a narrow one's until it is asked to be). */
export const packBands = (rest, list, out = new Float32Array(MOST * 16)) => {
  let n = 0; for (const r of list || []) {
    if (n >= MOST) break; const f = frame(rest, r.at.part), a = r.angle * RAD, round = r.at.round * RAD, face = f.side.map((v, i) => v * Math.sin(round) + f.front[i] * Math.cos(round)), t = cross(f.axis, face), c = middle(f, r.at.along), way = f.axis.map((v, i) => v * Math.cos(a) + t[i] * Math.sin(a)), at = c.map((v, i) => v + t[i] * r.at.off * f.long), one = Math.abs(r.angle) >= 75;
    out.set([...way, dot(way, at), ...(one ? [...face, dot(face, c)] : [0, 0, 0, -1]), ...light(r.colour), f.limb, r.width / 2, r.soft * Math.min(1, r.soft + .08 / r.width), 0, 0], n * 16); n += 1;
  } return n;
};
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1e-6))); return t * t * (3 - 2 * t); };
const share = (limbs, l) => (l ? limbs[l - 1] : 1 - limbs[0] - limbs[1] - limbs[2] - limbs[3]);
/** How much of band `i` there is at a point at rest: the very sum of the shader below, for pressing on one. */
export const bandOn = (U, i, q, limbs) => { const o = i * 16, e = Math.abs(dot(q, U.subarray(o, o + 3)) - U[o + 3]), h = U[o + 12], s = U[o + 13]; if (share(limbs, U[o + 11]) < .5 || dot(q, U.subarray(o + 4, o + 7)) < U[o + 7]) return 0; return 1 - smooth(h * (1 - s) - .0004, h * (1 + s * .6) + .0004, e); };
/** Which limb each point of a mesh belongs to: how much, of 255, to the left arm, the right arm, the left leg, the right leg. `whole`: a skirt or a dress, which has no legs. */
export const limbsOf = (names, I, W, whole) => {
  const of = names.map((n) => (/^(upperarm|lowerarm|wrist|finger)/.test(n) ? 0 : !whole && /^(upperleg|lowerleg|foot|toe)/.test(n) ? 2 : -9) + (n.endsWith(".R") ? 1 : 0)), n = I.length / 4, out = new Uint8Array(n * 4), k = W.BYTES_PER_ELEMENT === 1 ? 1 : 255;
  for (let i = 0; i < n * 4; i++) { const l = of[I[i]]; if (l >= 0 && W[i]) { const o = i - i % 4 + l; out[o] = Math.min(255, out[o] + W[i] * k); } } return out;
};

// --- Streaks ------------------------------------------------------------------------------------------------------------------------------------
/** The locks of a style, once for each: which lock every point is in, and where each begins and has its middle. A braid's many small pieces are one lock. */
export const locksOf = (d) => {
  if (d.locks) return d.locks; const P = d.pos, n = P.length / 3, up = Int32Array.from({ length: n }, (_, i) => i), find = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, far = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
  for (let i = 0; i < d.I.length; i += 3) { up[find(d.I[i])] = find(d.I[i + 1]); up[find(d.I[i + 1])] = find(d.I[i + 2]); }
  const ends = new Map(); for (let i = 0; i < n; i++) { const r = find(i), v = d.uv[i * 2 + 1], e = ends.get(r); if (!e) ends.set(r, { a: i, b: i, lo: v, hi: v, short: 0 }); else { if (v < e.lo) { e.lo = v; e.a = i; } if (v > e.hi) { e.hi = v; e.b = i; } } }
  const same = new Map(); for (const e of ends.values()) if (e.hi - e.lo < 16000) { const k = d.ha[e.a * 4 + 2]; (same.get(k) ?? same.set(k, []).get(k)).push(e); }
  for (const l of same.values()) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (Math.min(far(l[i].a, l[j].a), far(l[i].a, l[j].b), far(l[i].b, l[j].a), far(l[i].b, l[j].b)) < .014) up[find(l[i].a)] = find(l[j].a);
  // What lies under all the locks (one cap over the whole head, the heart of a bun) is no lock: each point of it goes with the lock that is nearest.
  const size = new Map(); for (let i = 0; i < n; i++) { const r = find(i); size.set(r, (size.get(r) || 0) + 1); } const most = d.meta?.lock ?? 100, cap = (i) => size.get(find(i)) > most,   // (a style says how many points its largest lock may have)
    under = [], over = []; for (let i = 0; i < n; i++) (cap(i) ? under : over).push(i); if (!over.length) under.length = 0;
  const of = new Uint16Array(n), known = new Map(), locks = []; for (const i of over.length ? over : Array.from({ length: n }, (_, i) => i)) { const r = find(i); let k = known.get(r); if (k === undefined) { known.set(r, k = locks.length); locks.push({ n: 0, m: [0, 0, 0], v: Infinity, r: 0 }); } of[i] = k; const l = locks[k]; l.n++; for (let c = 0; c < 3; c++) l.m[c] += P[i * 3 + c]; const v = d.uv[i * 2 + 1] / 32767 - P[i * 3 + 1] * 4; if (v < l.v) { l.v = v; l.r = i; } }   // (the root: the beginning of it, and of a braid the highest beginning)
  for (const i of under) { let best = Infinity, x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; for (let q = 0; q < over.length; q += 3) { const j = over[q], a = P[j * 3] - x, b = P[j * 3 + 1] - y, c = P[j * 3 + 2] - z, e = a * a + b * b + c * c; if (e < best) { best = e; of[i] = of[j]; } } }
  return d.locks = { of, list: locks.map((l) => ({ root: Array.from(P.subarray(l.r * 3, l.r * 3 + 3)), mid: l.m.map((v) => v / l.n) })) };
};
export const streakAt = (d, v) => { const { of, list } = locksOf(d), l = list[of[v]], k = (p) => p.map((x) => Math.round(x * 1e4) / 1e4); return { root: k(l.root), mid: k(l.mid) }; };
/** How much of a streak each lock has. Its roots lie in a small oval on the head, longest down the head unless it is turned. In another style than the one it was put in, it goes to the one lock that is nearest, and is measured from there. */
const streak = (locks, r) => {
  let { root, mid } = r.at, near = Infinity, home = null; for (const l of locks.list) { const a = sub(l.root, root), b = sub(l.mid, mid), e = dot(a, a) + dot(b, b) * .4; if (e < near) { near = e; home = l; } } if (home) ({ root, mid } = home);
  const top = locks.top ??= locks.list.reduce((a, l) => (l.root[1] > a[1] ? l.root : a), [0, -9, 0]), out = unit(sub(root, [0, top[1] - .09, .03])), across = unit(cross(Math.abs(out[1]) > .97 ? [0, 0, 1] : [0, 1, 0], out)), down = cross(out, across), a = r.angle * RAD, long = down.map((v, i) => v * Math.cos(a) + across[i] * Math.sin(a));
  const e = locks.list.map((l) => { const d = sub(l.root, root), m = sub(l.mid, mid), t = dot(d, long); return Math.sqrt(Math.max(0, dot(d, d) - t * t) + t * t * .16 + dot(m, m) * .4); }), h = r.width / 2; return e.map((x) => 1 - smooth(h * (1 - r.soft) - 1e-4, h * (1 + r.soft * .6) + 1e-4, x));
};
/** The colour each point of the hair is dyed: how much, then the square root of red, green and blue (so that dark ones keep their steps). Null when nothing is. */
export const dyeOf = (d, list) => {
  if (!list?.length) return null; const L = locksOf(d), mix = L.list.map(() => [0, 0, 0, 0]);
  for (const r of list) { const c = light(r.colour); streak(L, r).forEach((k, i) => { if (!k) return; const m = mix[i], all = k + m[0] * (1 - k); for (let q = 0; q < 3; q++) m[q + 1] = (c[q] * k + m[q + 1] * m[0] * (1 - k)) / all; m[0] = all; }); }
  const rows = mix.map((m) => m.map((v, i) => Math.round(255 * (i ? Math.sqrt(v) : v)))), out = new Uint8Array(L.of.length * 4); for (let i = 0; i < L.of.length; i++) out.set(rows[L.of[i]], i * 4); return out;
};
/** The strip on top at this point: of hair by its lock, else by the band. Its place in the list, or -1. */
export const streakOn = (d, list, v) => { const L = locksOf(d); for (let i = (list?.length || 0) - 1; i >= 0; i--) if (streak(L, list[i])[L.of[v]] > .5) return i; return -1; };

// --- The same for the graphics card. Put round a material that is already made: every colour named in `names` is swapped for one that has been through the strips. ----------
const swap = (shader, names, head, main) => {
  let s = shader; for (const n of names) s = s.replace(new RegExp(`\\b${n}\\b`, "g"), `${n}Dyed`);
  s = s.replace(/uniform\s+vec3\s+[^;]+;/g, (u) => u.replace(/(\w+)Dyed\b/g, (_, n) => (names.includes(n) ? n : `${n}Dyed`)));
  return s.replace(/void\s+main\s*\(\s*\)\s*\{/, `${names.map((n) => `vec3 ${n}Dyed;`).join(" ")}\n${head}\nvoid main() {\n${main}`);
};
const wrap = (mat, key, change) => { if (mat.userData.dyed) return; mat.userData.dyed = true; const was = mat.onBeforeCompile, old = mat.customProgramCacheKey(); mat.onBeforeCompile = (sh, r) => { was.call(mat, sh, r); change(sh); }; mat.customProgramCacheKey = () => `${old}-${key}`; mat.needsUpdate = true; };
const vary = (sh, decl, set) => { sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>\n${decl}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${set}`); };
export const newBands = () => ({ stripN: { value: 0 }, stripU: { value: new Float32Array(MOST * 16) } });
/** Cloth (names: tint, tint2) and skin (tone). `bands`: from newBands; two materials may share one. The points need `limbs`. */
export const bandsOn = (mat, names, bands) => wrap(mat, "bands", (sh) => {
  Object.assign(sh.uniforms, bands); vary(sh, "attribute vec4 limbs; varying vec4 vLimbs; varying vec3 vAtRest;", "vLimbs = limbs; vAtRest = position;");
  sh.fragmentShader = swap(sh.fragmentShader, names, /* glsl */`varying vec4 vLimbs; varying vec3 vAtRest; uniform int stripN; uniform vec4 stripU[${MOST * 4}];`, /* glsl */`
    ${names.map((n) => `${n}Dyed = ${n};`).join(" ")}
    if (stripN > 0) { vec3 fine_ = fwidth(vAtRest); float thin_ = max(max(fine_.x, fine_.y), fine_.z) * .6 + .0002;
      for (int i = 0; i < ${MOST}; i++) { if (i >= stripN) break; vec4 a_ = stripU[i * 4], b_ = stripU[i * 4 + 1], c_ = stripU[i * 4 + 2], d_ = stripU[i * 4 + 3]; int l_ = int(c_.w + .5);
        float e_ = abs(dot(vAtRest, a_.xyz) - a_.w), on_ = l_ == 0 ? 1. - dot(vLimbs, vec4(1.)) : vLimbs[l_ - 1], k_ = 1. - smoothstep(d_.x * (1. - d_.y) - thin_, d_.x * (1. + d_.y * .6) + thin_, e_);
        k_ *= smoothstep(.47, .53, on_) * smoothstep(-thin_, thin_, dot(vAtRest, b_.xyz) - b_.w); ${names.map((n) => `${n}Dyed = mix(${n}Dyed, c_.rgb, k_);`).join(" ")} } }`);
});
/** Hair: any material whose colour is called `tint`. The points may have `dye` (dyeOf); without it nothing is dyed. */
export const dyeOn = (mat) => wrap(mat, "dye", (sh) => { vary(sh, "attribute vec4 dye; varying vec4 vDye;", "vDye = dye;"); sh.fragmentShader = swap(sh.fragmentShader, ["tint"], "varying vec4 vDye;", "tintDyed = mix(tint, vDye.yzw * vDye.yzw, vDye.x);"); });
