// A lock of hair is a strip of flat pieces, and where it waves the outline had corners in it. Here the pieces that turn most are halved as a style is opened, each new point put where the curve would run
// (its ends and the way the hair runs at them say where). So waves are round, and what hangs straight costs nothing more.
const TURNS = 10, COILS = 30, MORE = .25, MOST = 65000, SIDE = 40, INNER = 90, SHORT = .27, EVEN = .6, OPEN = 150;   // (degrees between the ends of a piece from which it is halved; what turns more than that much, in coils and small plaits, was made that way; how many points more a style may have, and how many in all; how far apart in the picture of strands two points along one line of a lock may be; how open, of 255, a lock lies that is under the others, where no corner is seen; how tall a style is, in metres, that is all on the head; and how much of its light goes by the head, and how open the deepest of it lies)
const unit = (a, i) => { const l = Math.hypot(a[i], a[i + 1], a[i + 2]) || 1; return [a[i] / l, a[i + 1] / l, a[i + 2] / l]; };

/** An opened style (data.js) with its bends made round: the same arrays, with points added at the end. What has no bends to speak of, or is all coils, comes back as it is. */
export const rounded = (d) => {
  if (d.meta?.ropes) return d;   // (locs, cornrows, tendrils: closed round bodies, whose rows lie close enough already)
  const n = d.pos.length / 3, { I, uv, tan, pos } = d, key = (a, b) => (a < b ? a * n + b : b * n + a), seen = new Set(), bent = []; let coils = 0;
  const along = (a, b) => Math.abs(uv[a * 2] - uv[b * 2]) <= SIDE && uv[a * 2 + 1] !== uv[b * 2 + 1];
  for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = I[t + e], b = I[t + (e + 1) % 3], k = key(a, b); if (seen.has(k)) continue; seen.add(k); if (!along(a, b)) continue;
    const p = unit(tan, a * 3), q = unit(tan, b * 3), turn = Math.acos(Math.min(1, Math.max(-1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))) * 57.29578; if (turn > COILS) coils++; if (turn > TURNS && Math.max(d.ha[a * 4 + 1], d.ha[b * 4 + 1]) > INNER) bent.push([turn, a, b, k]);
  }
  const room = Math.min(Math.floor(n * MORE), MOST - n); if (!bent.length || coils > n * .05 || room <= 0) return d;
  if (bent.length > room) { bent.sort((a, b) => b[0] - a[0] || a[3] - b[3]); bent.length = room; }
  const mid = new Map(bent.map(([, , , k], i) => [k, n + i])), N = n + bent.length, out = { ...d, plain: I, ends: Uint32Array.from(bent.flatMap(([, a, b]) => [a, b])) };
  const grow = (name, wide, value) => { const a = d[name], g = new a.constructor(N * wide); g.set(a); bent.forEach(([, i, j], m) => { const v = value(i, j); for (let c = 0; c < wide; c++) g[(n + m) * wide + c] = v[c]; }); out[name] = g; }, half = (a, wide) => (i, j) => Array.from({ length: wide }, (_, c) => (a[i * wide + c] + a[j * wide + c]) / 2);
  const run = (i, j) => { const s = [0, 1, 2].map((c) => pos[j * 3 + c] - pos[i * 3 + c]), p = unit(tan, i * 3), q = unit(tan, j * 3), long = Math.hypot(...s), way = s[0] * (p[0] + q[0]) + s[1] * (p[1] + q[1]) + s[2] * (p[2] + q[2]) < 0 ? -long : long; return { s, p, q, way }; };
  grow("pos", 3, (i, j) => { const { p, q, way } = run(i, j); return [0, 1, 2].map((c) => (pos[i * 3 + c] + pos[j * 3 + c]) / 2 + (p[c] - q[c]) * way / 8); });
  grow("tan", 3, (i, j) => { const { s, p, q, way } = run(i, j), v = [0, 1, 2].map((c) => 1.5 * s[c] / (way || 1) - .25 * (p[c] + q[c])), l = Math.hypot(...v) || 1; return v.map((x) => Math.round(x / l * 127)); });
  grow("nor", 3, (i, j) => { const v = half(d.nor, 3)(i, j), l = Math.hypot(...v) || 1; return v.map((x) => Math.round(x / l * 127)); });
  for (const [name, wide] of [["uv", 2], ["ha", 4], ["sw", 4]]) grow(name, wide, half(d[name], wide)); grow("si", 4, (i) => d.si.subarray(i * 4, i * 4 + 4));
  { const a = out.sw; for (let i = n; i < N; i++) a[i * 4] += 255 - a[i * 4] - a[i * 4 + 1] - a[i * 4 + 2] - a[i * 4 + 3]; }   // (four shares of one whole)
  // Two halves of a piece that share its slant are taken together, so that it is cut across and not only at its sides.
  // A short cut's tufts lie every way, and lit one by one, in fair hair, they are flakes stuck on a head: each is lit more as the round of the head lies there.
  { const P = out.pos, H = out.nor; let top = -9, low = 9, back = 9, front = -9; for (let i = 0; i < P.length; i += 3) { top = Math.max(top, P[i + 1]); low = Math.min(low, P[i + 1]); back = Math.min(back, P[i + 2]); front = Math.max(front, P[i + 2]); }
    if (top - low < SHORT) for (let i = 0; i < P.length; i += 3) { const v = [P[i], P[i + 1] - top + .12, P[i + 2] - (back + front) / 2], l = Math.hypot(...v) || 1, m = unit(H, i), s = m[0] * v[0] + m[1] * v[1] + m[2] * v[2] < 0 ? -1 : 1, q = v.map((x, c) => m[c] * (1 - EVEN) + s * x / l * EVEN), k = Math.hypot(...q) || 1; for (let c = 0; c < 3; c++) H[i + c] = Math.round(q[c] / k * 127); }
    if (top - low < SHORT) { out.short = true; const a = out.ha = Uint8Array.from(out.ha); for (let i = 1; i < a.length; i += 4) a[i] = Math.max(a[i], OPEN); } }   // (and nothing in it lies so deep that it is a black hole)
  const slant = new Map(), T = [], cut = (t) => { for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3], m = mid.get(key(a, b)); if (m !== undefined) return { a, b, c: I[t + (e + 2) % 3], m }; } return null; };
  for (let t = 0; t < I.length; t += 3) {
    const h = cut(t); if (!h) { T.push(I[t], I[t + 1], I[t + 2]); continue; } const { a, b, c, m } = h, across = (i) => Math.abs(uv[i * 2 + 1] - uv[c * 2 + 1]), over = across(a) > across(b) ? key(a, c) : key(b, c), was = slant.get(over);
    if (was && (was.c === a || was.c === b) && (c === was.a || c === was.b)) { slant.delete(over); T.push(...pair(was, h)); } else if (was) T.push(a, m, c, m, b, c); else slant.set(over, h);
  }
  for (const { a, b, c, m } of slant.values()) T.push(a, m, c, m, b, c); out.I = Uint32Array.from(T); return out;
};
/** The two halves of a piece, each with one long side a-b that is cut at m, and its far corner c on the other's side: four triangles, cut across from middle to middle, facing as they did. */
const pair = (g, h) => {
  const from = h.c === g.a ? g.b : g.a, end = g.c === h.a ? h.b : h.a, T = [from, g.m, g.c, g.m, h.m, g.c, g.m, h.c, h.m, h.c, end, h.m];   // (across at one end: from, g.c; at the other: h.c, end)
  if (from === g.b) for (let i = 0; i < 12; i += 3) [T[i + 1], T[i + 2]] = [T[i + 2], T[i + 1]]; return T;
};

/** Where a style's points for round bends come to be when only those it was made with have been moved (hair that lies on a pillow, whose locks are found by the order of their points): each on the curve between its two
 *  neighbours again. `ends`: those two, for every new point; `lies`: { pos, nor, tan, open } of the points it was made with. Gives back the same for all of them. */
export const between = (ends, { pos, nor, tan, open }) => {
  const n = pos.length / 3, N = n + ends.length / 2, more = (a, wide) => { const g = new a.constructor(N * wide); g.set(a); return g; }, out = { pos: more(pos, 3), nor: more(nor, 3), tan: more(tan, 3), open: more(open, 1) };
  for (let m = n; m < N; m++) {
    const i = ends[(m - n) * 2] * 3, j = ends[(m - n) * 2 + 1] * 3, o = m * 3, p = unit(tan, i), q = unit(tan, j); let long = 0, way = 0; for (let c = 0; c < 3; c++) { const s = pos[j + c] - pos[i + c]; long += s * s; way += s * (p[c] + q[c]); } long = Math.sqrt(long) * (way < 0 ? -1 : 1);
    for (let c = 0; c < 3; c++) { out.pos[o + c] = (pos[i + c] + pos[j + c]) / 2 + (p[c] - q[c]) * long / 8; out.nor[o + c] = (nor[i + c] + nor[j + c]) / 2; out.tan[o + c] = (tan[i + c] + tan[j + c]) / 2; } out.open[m] = (open[i / 3] + open[j / 3]) / 2;
  }
  return out;
};

const NEAR = 1.4; let at;
/** Draws hair with its points for round bends only where those are seen: near by. Its shadow, and hair further off than NEAR metres, are drawn from the points it was made with (`I`, which are still there). */
export const plainFar = (mesh, I) => {
  const head = mesh.skeleton.bones.find((o) => o.name === "head") ?? mesh, g = mesh.geometry, full = g.index, plain = new full.constructor(Uint16Array.from(I), 1), swap = () => { if (g.index === full) g.index = plain; }, back = () => { if (g.index === plain) g.index = full; };   // (under a hat, or with part of them out of the picture, it has an index of its own: that is left alone)
  mesh.onBeforeShadow = swap; mesh.onAfterShadow = back; mesh.onAfterRender = back;
  mesh.onBeforeRender = (r, s, camera) => { at ??= camera.position.clone(); const m = camera.matrixWorld.elements;
    const e = head.matrixWorld.elements, far = at.set(e[12] - m[12], e[13] - m[13], e[14] - m[14]).length(); if (far > NEAR || camera.near > far - .3) swap(); };   // (the second: what lies behind a face seen close is drawn first and out of focus, close.js; next to nothing of the hair is in that)
};
