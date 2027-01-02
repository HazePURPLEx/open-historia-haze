/*! Open Historia — the Fate Engine: a thing cut into pieces along cracks, with the faces its inside gets © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure; breakWorker.js runs it beside the page. Every piece is what lies nearest to one of many points strewn through the thing, most of them where it was struck: so it is small bits there and great lumps further off, as in a real
// blast. Cut with flat planes that would look like cut cheese. So the whole thing is first bent a little by a noise (`bend`), cut flat, and bent back: every crack then winds and is rough, and the two sides of it still fit to a hair.
import { Delaunay } from "./mesh.js";

const DIRS = (() => { const out = []; for (let x = -1; x <= 1; x += 1) for (let y = -1; y <= 1; y += 1) for (let z = -1; z <= 1; z += 1) if (x || y || z) { const l = Math.hypot(x, y, z); out.push([x / l, y / l, z / l]); } return out; })();
/** The 26 ways in which a piece is measured: how far it goes in each is what it is for whatever pushes against it (tumble.js). */
export const WAYS = Object.freeze(DIRS);

// ---- Noise in space ----
const lot = (x, y, z, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const even = (x, y, z, s) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w); let sum = 0; for (let n = 0; n < 8; n += 1) { const p = n & 1, q = (n >> 1) & 1, r = n >> 2; sum += lot(i + p, j + q, k + r, s) * (p ? a : 1 - a) * (q ? b : 1 - b) * (r ? c : 1 - c); } return sum - 0.5; };
// How a broken face stands out from the flat: long shells and steps, as where stone gives way along many small planes. -1 to 1.
const stepped = (v, n) => { const t = v * n, i = Math.floor(t), f = t - i; return (i + Math.min(1, Math.max(0, (f - 0.72) / 0.28))) / n; };
const broke_ = (p, f, s) => { const a = even(p[0] * f + 11, p[1] * f + 7, p[2] * f + 5, s), b = even(p[0] * f * 2.7 + 3, p[1] * f * 2.7 + 19, p[2] * f * 2.7 + 23, s + 1); return stepped(a + 0.5, 4) * 2 - 1 + (0.5 - 2 * Math.abs(b)) * 0.55; };
/** A thing is bent before it is cut: `bend([x, y, z])` and `back(...)`. `size`: how large a middling piece is; `rough`: how much the cracks wind. */
export const bender = (size, rough, seed) => {
  const rows = [[1.1 / size, 0.34 * rough * size], [3.1 / size, 0.13 * rough * size], [8.3 / size, 0.045 * rough * size]];
  const off = (p, out) => { out[0] = out[1] = out[2] = 0; rows.forEach(([f, a], n) => { for (let k = 0; k < 3; k += 1) out[k] += even(p[0] * f + 31, p[1] * f + 57, p[2] * f + 83, seed + n * 7 + k) * a; }); return out; }, t = [0, 0, 0];
  return { bend: (p) => { off(p, t); return [p[0] + t[0], p[1] + t[1], p[2] + t[2]]; }, back: (w) => { const p = [...w]; for (let n = 0; n < 7; n += 1) { off(p, t); for (let k = 0; k < 3; k += 1) p[k] = w[k] - t[k]; } return p; } };
};

// ---- Cutting ----
// A thing is a heap of triangles; each corner has: where it is bent [0..2], where it really is [3..5], its normal [6..8], its dye [9..11], where it lies on its picture [12, 13], what it is made of (net.js `stuff`) [14..17] and which surface it has [18], and its name [19]. Corners in one place have one name, so that the
// edge of a cut can be followed round. Each triangle has the number of the face it belongs to: -1 is the old outside, else which plane made it.
const EACH = 20, NAME = 19, TRI = EACH * 3;
/** What stands in place of a surface on a face that was inside once: when a piece is broken again. */
export const INSIDE = -7;
/** `net`: { position, normal, dye, on, stuff, skin, index } as bare numbers, in metres. `most`: no edge longer than this (or the cracks would run straight over large flat sides). */
export const soupOf = ({ position, normal, dye, on, stuff, skin, index }, bend, most) => {
  const names = new Map(), out = [], nameOf = (x, y, z) => { const key = `${Math.round(x * 2e3)},${Math.round(y * 2e3)},${Math.round(z * 2e3)}`; let it = names.get(key); if (it === undefined) { it = names.size; names.set(key, it); } return it; };
  const corner = (v) => [position[v * 3], position[v * 3 + 1], position[v * 3 + 2], normal[v * 3], normal[v * 3 + 1], normal[v * 3 + 2], dye[v * 3], dye[v * 3 + 1], dye[v * 3 + 2], on[v * 2], on[v * 2 + 1], stuff[v * 4], stuff[v * 4 + 1], stuff[v * 4 + 2], stuff[v * 4 + 3], skin[v]], mid = (a, b) => a.map((v, k) => (v + b[k]) / 2), long = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // (An edge is halved by its own length alone: so both its neighbours halve it, and no gap opens.)
  const put = (a, b, c, deep) => {
    const ab = long(a, b) > most, bc = long(b, c) > most, ca = long(c, a) > most; if (deep > 7 || !(ab || bc || ca)) { const na = nameOf(...a), nb = nameOf(...b), nc = nameOf(...c); if (na === nb || nb === nc || nc === na) return; for (const [one, name] of [[a, na], [b, nb], [c, nc]]) out.push(...bend(one), ...one, name); return; }
    if (ab && bc && ca) { const p = mid(a, b), q = mid(b, c), r = mid(c, a); put(a, p, r, deep + 1); put(p, b, q, deep + 1); put(r, q, c, deep + 1); put(p, q, r, deep + 1); return; }
    if (ab && bc) { const p = mid(a, b), q = mid(b, c); put(p, b, q, deep + 1); put(a, p, q, deep + 1); put(a, q, c, deep + 1); return; } if (bc && ca) { put(b, c, a, deep); return; } if (ca && ab) { put(c, a, b, deep); return; }
    if (ab) { const p = mid(a, b); put(a, p, c, deep + 1); put(p, b, c, deep + 1); return; } if (bc) put(b, c, a, deep); else put(c, a, b, deep);
  };
  for (let n = 0; n < index.length; n += 3) put(corner(index[n]), corner(index[n + 1]), corner(index[n + 2]), 0); return { at: Float64Array.from(out), many: out.length / TRI, names: names.size };
};

/** What of it lies on the near side of a plane: n·w < d. `id`: the number the new face gets. Gives { tri, of } or null where nothing is left. */
const halved = (it, [nx, ny, nz], d, id, naming) => {
  // (Triangles are three places in one long list of corners, `pool`: so what stays whole costs three numbers.)
  const { tri, of } = it, { pool } = naming, many = of.length, out = [], faces = [], next = [], names = new Map(), far = [0, 0, 0]; let cuts = false;
  const between = (p, q, fp, fq) => { const s = pool[p + NAME], e = pool[q + NAME], key = s < e ? s * 4194304 + e : e * 4194304 + s; let name = names.get(key); if (name === undefined) { name = naming.next; naming.next += 1; names.set(key, name); } const k = fp / (fp - fq), at = naming.end; for (let n = 0; n < NAME; n += 1) pool[at + n] = pool[p + n] + (pool[q + n] - pool[p + n]) * k; pool[at + NAME] = name; naming.end += EACH; return at; };
  for (let t = 0; t < many; t += 1) {
    const o = t * 3; let under = 0; for (let k = 0; k < 3; k += 1) { const c = tri[o + k]; let f = pool[c] * nx + pool[c + 1] * ny + pool[c + 2] * nz - d; if (f < 1e-9 && f > -1e-9) f = -1e-9; if (f < 0) under += 1; far[k] = f; }
    if (under === 3) { out.push(tri[o], tri[o + 1], tri[o + 2]); faces.push(of[t]); continue; } cuts = true; if (!under) continue;
    // (The corner that is alone on its side first.)
    const lone = under === 1 ? (far[0] < 0 ? 0 : far[1] < 0 ? 1 : 2) : far[0] > 0 ? 0 : far[1] > 0 ? 1 : 2, two = (lone + 1) % 3, three = (lone + 2) % 3, a = tri[o + lone], b = tri[o + two], c = tri[o + three], p = between(a, b, far[lone], far[two]), q = between(a, c, far[lone], far[three]);
    if (under === 1) { out.push(a, p, q); faces.push(of[t]); next.push([q, p]); } else { out.push(p, b, c, p, c, q); faces.push(of[t], of[t]); next.push([p, q]); }
  }
  if (!cuts) return it; if (!faces.length) return null;
  // The new face, flat for now: each ring of the cut, fanned from its middle. (Only its rim counts in the end, so it doesn't matter where the fan overlaps itself.)
  const from = new Map(); for (const [p, q] of next) { const name = pool[p + NAME]; if (!from.has(name)) from.set(name, []); from.get(name).push([p, q]); }
  while (from.size) {
    const [start] = from.keys(), ring = []; let now = start; for (;;) { const list = from.get(now); if (!list) break; const [p, q] = list.pop(); if (!list.length) from.delete(now); ring.push(p); now = pool[q + NAME]; if (now === start) break; } if (ring.length < 3) continue;
    const mid = naming.end; naming.end += EACH; for (let n = 0; n < EACH; n += 1) pool[mid + n] = 0; for (const p of ring) for (let m = 0; m < 6; m += 1) pool[mid + m] += pool[p + m] / ring.length; pool[mid + NAME] = naming.next; naming.next += 1; for (let n = 0; n < ring.length; n += 1) { out.push(ring[n], ring[(n + 1) % ring.length], mid); faces.push(id); }
  }
  return { tri: out, of: faces };
};

// ---- From a cut piece to what is drawn ----
/** Of one piece: its outside as it is, and each new face laid out anew in even triangles, bent back. Gives { pos, nor, dye, on, rim, index } with `rim`: over 0 how far from the next crack a point of the old outside is, under 0 how deep under the old outside a point of an inner face is; and areas: [[with which piece, how large]]. */
const finished = (it, planes, at, { back, grain, wide, me, uneven, seed }) => {
  const { tri, of } = it, many = of.length, pos = [], nor = [], dye = [], on = [], stuff = [], skin = [], rim = [], index = [], known = new Map(), areas = [], add = (p, n, c, u, v, r, made = [0, 0, 0, 0], of_ = -1) => { stuff.push(made[0], made[1], made[2], made[3]); skin.push(of_); pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); dye.push(c[0], c[1], c[2]); on.push(u, v); rim.push(r); return rim.length - 1; };
  const faces = new Map(), edges = new Map(), edge = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a);
  for (let t = 0; t < many; t += 1) {
    const o = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]], id = of[t], names = o.map((c) => at[c + NAME]); for (let k = 0; k < 3; k += 1) { const key = edge(names[k], names[(k + 1) % 3]); if (!edges.has(key)) edges.set(key, []); edges.get(key).push(id); }
    if (id >= 0) { if (!faces.has(id)) faces.set(id, []); faces.get(id).push(o); continue; }
    const three = []; for (let k = 0; k < 3; k += 1) { const c = o[k], key = `${at[c + NAME]},${at[c + 18]},${Math.round(at[c + 12] * 64)},${Math.round(at[c + 6] * 20)},${Math.round(at[c + 7] * 20)},${Math.round(at[c + 8] * 20)}`; let v = known.get(key); if (v === undefined) { let near = 9; for (const { n, d } of planes.values()) near = Math.min(near, d - at[c] * n[0] - at[c + 1] * n[1] - at[c + 2] * n[2]); v = add(at.slice(c + 3, c + 6), at.slice(c + 6, c + 9), at.slice(c + 9, c + 12), at[c + 12], at[c + 13], at[c + 18] === INSIDE ? -Math.max(1e-4, at[c + 12]) : Math.max(0, near), at.slice(c + 14, c + 18), at[c + 18] === INSIDE ? -1 : at[c + 18]); known.set(key, v); } three.push(v); } index.push(...three);
  }
  for (const [id, list] of faces) {
    const { n, with: other } = planes.get(id), px = Math.abs(n[1]) < 0.9 ? [n[2], 0, -n[0]] : [0, n[2], -n[1]], l = Math.hypot(...px), a = px.map((v) => v / l), b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
    // Its rim: the edges only one of its triangles has.
    const count = new Map(); for (const o of list) for (let k = 0; k < 3; k += 1) { const p = at[o[k] + NAME], q = at[o[(k + 1) % 3] + NAME], key = edge(p, q); if (count.has(key)) count.set(key, null); else count.set(key, [o[k], o[(k + 1) % 3]]); }
    const from = new Map(); for (const [key, one] of count) if (one) from.set(at[one[0] + NAME], [one, edges.get(key).some((face) => face < 0)]); const flat = (w) => [w[0] * a[0] + w[1] * a[1] + w[2] * a[2], w[0] * b[0] + w[1] * b[1] + w[2] * b[2]], corner = (c) => [at[c], at[c + 1], at[c + 2]], first = corner(from.size ? from.values().next().value[0][0] : list[0][0]), high = first[0] * n[0] + first[1] * n[1] + first[2] * n[2];
    const rings = []; while (from.size) { const [start] = from.keys(), ring = []; let now = start; while (from.has(now)) { const [[p, q], outside] = from.get(now); from.delete(now); ring.push({ w: corner(p), real: at.slice(p + 3, p + 6), outside }); /* (Between two inner faces the edge is long: it gets points of its own, the same for both.) */ const u = corner(p), v = corner(q), long = Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]), parts = outside ? 1 : Math.min(12, Math.max(1, Math.round(long / grain))); for (let k = 1; k < parts; k += 1) { const w = u.map((c, m) => c + ((v[m] - c) * k) / parts); ring.push({ w, real: null, outside: false }); } now = at[q + NAME]; } if (ring.length > 2) rings.push(ring); }
    if (!rings.length) continue; const laid = Delaunay(rings.map((ring) => ring.map(({ w }) => flat(w))), grain); if (!laid) continue; const rimmed = rings.flat(), outer = rimmed.filter((p) => p.outside).map(({ w }) => flat(w)), flats = laid.points.slice(0, rimmed.length), base = rim.length, normals = [], real = [];
    for (let k = 0; k < laid.points.length; k += 1) { const [x, y] = laid.points[k], own = rimmed[k], w = own ? own.w : n.map((c, m) => c * high + a[m] * x + b[m] * y), at_ = own?.real || back(w); if (!own && uneven > 0) { let in_ = 9e9; for (const [p, q] of flats) { const d = (p - x) ** 2 + (q - y) ** 2; if (d < in_) in_ = d; } /* (Both sides of a break stand out the same way: one way for the two of them, whichever is asked.) */ const k = uneven * Math.min(1, Math.sqrt(in_) / (uneven * 2.6)) * broke_(at_, 0.42 / uneven * 0.3, seed + 40) * (me < other ? 1 : -1); for (let m = 0; m < 3; m += 1) at_[m] += n[m] * k; } real.push(at_); normals.push([0, 0, 0]); }
    let area = 0; for (const t of laid.tris) { const [p, q, r] = t.map((v) => real[v]), u = q.map((v, k) => v - p[k]), v = r.map((c, k) => c - p[k]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; area += Math.hypot(...m) / 2; for (const c of t) for (let k = 0; k < 3; k += 1) normals[c][k] += m[k]; }
    laid.points.forEach(([x, y], k) => { const m = Math.hypot(...normals[k]) || 1; let deep = wide; for (const [p, q] of outer) deep = Math.min(deep, Math.hypot(p - x, q - y)); add(real[k], normals[k].map((v) => v / m), [1, 1, 1], 0, 0, -Math.max(1e-4, deep)); }); for (const t of laid.tris) index.push(...t.map((v) => v + base)); areas.push([other, area]);
  }
  return { pos, nor, dye, on, stuff, skin, rim, index, areas };
};
/** How much there is of it, where its middle is, and how it is spread about that, as [x, y, z]. */
const weighed = (pos, index) => { let all = 0; const mid = [0, 0, 0], two = [0, 0, 0]; for (let n = 0; n < index.length; n += 3) { const [a, b, c] = [index[n] * 3, index[n + 1] * 3, index[n + 2] * 3], v = (pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c])) / 6; all += v; for (let k = 0; k < 3; k += 1) { const p = pos[a + k], q = pos[b + k], r = pos[c + k]; mid[k] += (v * (p + q + r)) / 4; two[k] += (v * (p * p + q * q + r * r + p * q + q * r + r * p)) / 10; } } return { all, mid: mid.map((v) => v / (all || 1)), two: two.map((v) => v / (all || 1)) }; };

// Whether a place is in a closed thing: how often a line straight up from it goes through its skin.
const insideOf = ({ position: at, index }) => ([x, y, z]) => { let odd = false; for (let n = 0; n < index.length; n += 3) { const a = index[n] * 3, b = index[n + 1] * 3, c = index[n + 2] * 3, ux = at[b] - at[a], uz = at[b + 2] - at[a + 2], vx = at[c] - at[a], vz = at[c + 2] - at[a + 2], area = ux * vz - uz * vx; if (Math.abs(area) < 1e-12) continue; const px = x - at[a], pz = z - at[a + 2], u = (px * vz - pz * vx) / area, v = (ux * pz - uz * px) / area; if (u < 0 || v < 0 || u + v >= 1) continue; if (at[a + 1] + (at[b + 1] - at[a + 1]) * u + (at[c + 1] - at[a + 1]) * v > y) odd = !odd; } return odd; };
/** Where the points lie that decide how it breaks. `hit`: where it was struck; `box`: [low, high]; `many`: how many; `gathers`: how much closer together they are where it was struck (1: even); `along`: the grain of the stuff, [x, y, z] stretched so many times as long (wood splits along itself, slate in sheets). */
export const strewn = ({ box: [low, high], hit, many, gathers, dice, along = [1, 1, 1], net = null }) => {
  const inside = net ? insideOf(net) : () => true;
  const size = high.map((v, k) => (v - low[k]) / along[k]), from = low.map((v, k) => v / along[k]), mid = hit.map((v, k) => v / along[k]), far = Math.hypot(...size), all = [];
  for (let n = 0; n < many; n += 1) { let best = null, most = -1; for (let k = 0, tries = 0; k < 9 && tries < 70; tries += 1) { let p = size.map((v, c) => from[c] + dice() * v); if (gathers > 1) { const t = dice() ** (1 - 1 / gathers); const off = p.map((v, c) => v - mid[c]); p = mid.map((v, c) => v + off[c] * t); } if (!inside(p.map((v, c) => v * along[c]))) continue; k += 1; const r = Math.hypot(...p.map((v, c) => v - mid[c])), room = 0.10 * far + r; let near = 9e9; for (const q of all) near = Math.min(near, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); const score = gathers > 1 ? near / room : near; if (score > most) { most = score; best = p; } } if (best) all.push(best); }
  return all;
};
/**
 * Breaks a thing. `net`: { position, normal, dye, on, index }, metres; `points`: strewn's; `along`: as there; `rough`: how much cracks wind (0 to 1). Gives one net for all of it, and its pieces:
 * { position, normal, dye, on, rim, index, piece: whose each point is, pieces: [{ mid, much (m³), two, from, to: its part of `index`, out: how far it goes in each of WAYS, points, touches: [[piece, m²]] }] }.
 */
export const broken = ({ net, points, along = [1, 1, 1], rough = 0.6, seed = 1, grain = null }) => {
  const low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9]; for (let n = 0; n < net.position.length; n += 1) { const k = n % 3; low[k] = Math.min(low[k], net.position[n]); high[k] = Math.max(high[k], net.position[n]); } const size = high.map((v, k) => v - low[k]), each = Math.cbrt((size[0] * size[1] * size[2]) / points.length), fine = grain || Math.max(0.03, each * 0.19), { bend, back } = bender(each, rough, seed);
  // (What is stretched along its grain is pressed together that way, cut, and drawn out again: so its pieces are long.)
  const press = (p) => [p[0] / along[0], p[1] / along[1], p[2] / along[2]], draw = (p) => [p[0] * along[0], p[1] * along[1], p[2] * along[2]], whole = soupOf(net, (p) => press(bend(p)), Math.max(fine * 1.5, Math.hypot(...size) / 26)), pool = new Float64Array(Math.max(4e6, whole.at.length * 3)); pool.set(whole.at); const start = { tri: Int32Array.from({ length: whole.many * 3 }, (_, n) => n * EACH), of: new Int32Array(whole.many).fill(-1) }, naming = { next: whole.names, pool, end: whole.at.length }, first_ = whole.at.length, out = { position: [], normal: [], dye: [], on: [], stuff: [], skin: [], rim: [], index: [], piece: [] }, pieces = [], named = new Map();
  points.forEach((p, me) => {
    const others = points.map((q, n) => [n, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])]).filter(([n, far]) => n !== me && far > 1e-6).sort((a, b) => a[1] - b[1]), planes = new Map(); let it = start; naming.end = first_;
    for (const [n, far] of others) { let reach = 0; for (const c of it.tri) { const x = pool[c] - p[0], y = pool[c + 1] - p[1], z = pool[c + 2] - p[2], r = x * x + y * y + z * z; if (r > reach) reach = r; } if (far / 2 > Math.sqrt(reach)) break; const q = points[n], way = q.map((v, k) => (v - p[k]) / far), d = way.reduce((sum, v, k) => sum + (v * (p[k] + q[k])) / 2, 0), was = it; it = halved(it, way, d, n, naming); if (!it) return; if (it !== was) planes.set(n, { n: way, d, with: n }); }
    const one = finished(it, planes, pool, { back: (w) => back(draw(w)), grain: fine / Math.cbrt(along[0] * along[1] * along[2]), wide: Math.hypot(...size), me, uneven: each * 0.13 * Math.min(1, rough * 1.7), seed }), { all, mid, two } = weighed(one.pos, one.index); if (!(all > 1e-9) || one.index.length < 12) return; const first = out.rim.length, from = out.index.length; named.set(me, pieces.length);
    const reach = DIRS.map(() => -1e9), most = DIRS.map(() => 0); for (let n = 0; n < one.rim.length; n += 1) { const x = one.pos[n * 3] - mid[0], y = one.pos[n * 3 + 1] - mid[1], z = one.pos[n * 3 + 2] - mid[2]; for (let k = 0; k < 26; k += 1) { const d = x * DIRS[k][0] + y * DIRS[k][1] + z * DIRS[k][2]; if (d > reach[k]) { reach[k] = d; most[k] = n; } } }
    const corners = [...new Set(most)].map((n) => [0, 1, 2].map((k) => one.pos[n * 3 + k] - mid[k])); for (const [key, list] of [["position", one.pos], ["normal", one.nor], ["dye", one.dye], ["on", one.on], ["stuff", one.stuff], ["skin", one.skin], ["rim", one.rim]]) for (const v of list) out[key].push(v); for (let n = 0; n < one.rim.length; n += 1) out.piece.push(pieces.length); for (const v of one.index) out.index.push(v + first);
    pieces.push({ mid, much: all, two: two.map((v, k) => Math.max(1e-6, v - mid[k] * mid[k])), from, to: out.index.length, out: reach, points: corners, touches: one.areas });
  });
  for (const one of pieces) one.touches = one.touches.filter(([n]) => named.has(n)).map(([n, area]) => [named.get(n), area]); return { ...out, pieces };
};
