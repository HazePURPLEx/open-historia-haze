// Their hands, finer than the body's own (his keep their breadth, and a flatter, squarer nail): the same bones and the same place, with round fingertips, a nail that is a nail, and a slimmer palm for her. The body keeps the hands it has for
// everything that asks where a hand is (move/drawn.js, move/cover.js): these are only what is drawn. Pure sums, no three.js. Metres throughout.
//   handsOf(data) -> { I, V, n, uv, nail, palm, from, gone, uses, si, sw }, once for each body;   placed(hands, pos, out) -> where its points are now
// Every point of theirs is a mix of points of the body's hand, so whatever moves that (height, weight, bones) moves them.

const soft = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), key = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** One round of making it finer (Loop's rules). `split(a, b)`: whether that edge is halved; where one isn't, the triangle beside it is cut to fit, so there is never a gap. `crease`: edges that stay an edge. */
const finer = (mesh, split, crease) => {
  const { T, C, P } = mesh, edges = new Map(), beside = P.map(() => new Set()), kept = new Set(), bend = new Map();
  T.forEach((t) => { for (let e = 0; e < 3; e++) { const a = C[t.c[e]].p, b = C[t.c[(e + 1) % 3]].p, o = C[t.c[(e + 2) % 3]].p, k = key(a, b), x = edges.get(k); if (x) x.o.push(o); else edges.set(k, { a, b, o: [o] }); beside[a].add(b); beside[b].add(a); } });
  for (const [k, x] of edges) { x.cut = x.o.length === 2 && split(x.a, x.b); if (!x.cut) { kept.add(x.a); kept.add(x.b); } else if (crease.has(k)) for (const [a, b] of [[x.a, x.b], [x.b, x.a]]) { const l = bend.get(a); if (l) l.push(b); else bend.set(a, [b]); } }
  const mix = (list) => { const m = new Map(); for (const [i, w] of list) for (const [q, v] of P[i]) m.set(q, (m.get(q) || 0) + v * w); return m; };
  const next = P.map((p, i) => { if (kept.has(i)) return p; const l = bend.get(i); if (l) return l.length === 2 ? mix([[i, .75], [l[0], .125], [l[1], .125]]) : p; const n = beside[i].size, b = (.625 - (.375 + .25 * Math.cos(6.2831853 / n)) ** 2) / n; return mix([[i, 1 - n * b], ...[...beside[i]].map((j) => [j, b])]); });
  const creased = new Set(); for (const [k, x] of edges) if (x.cut) { x.m = next.length; const c = crease.has(k); next.push(c ? mix([[x.a, .5], [x.b, .5]]) : mix([[x.a, .375], [x.b, .375], [x.o[0], .125], [x.o[1], .125]])); if (c) { creased.add(key(x.a, x.m)); creased.add(key(x.m, x.b)); } }
  const corners = C.slice(), halves = new Map(), half = (a, b) => { const x = edges.get(key(C[a].p, C[b].p)); if (!x.cut) return -1; const k = key(a, b); let v = halves.get(k); if (v === undefined) { v = corners.length; corners.push({ p: x.m, u: (C[a].u + C[b].u) / 2, v: (C[a].v + C[b].v) / 2, palm: (C[a].palm + C[b].palm) / 2 }); halves.set(k, v); } return v; }, out = [];
  for (const t of T) { const [a, b, c] = t.c, x = half(a, b), y = half(b, c), z = half(c, a), put = (...l) => { for (let i = 0; i < l.length; i += 3) out.push({ ...t, c: [l[i], l[i + 1], l[i + 2]] }); }, many = (x >= 0) + (y >= 0) + (z >= 0);
    if (many === 3) put(a, x, z, x, b, y, z, y, c, x, y, z); else if (!many) put(a, b, c); else if (many === 1) { if (x >= 0) put(a, x, c, x, b, c); else if (y >= 0) put(a, b, y, a, y, c); else put(a, b, z, z, b, c); }
    else if (x < 0) put(a, b, y, a, y, z, z, y, c); else if (y < 0) put(a, x, z, x, b, c, x, c, z); else put(a, x, c, x, b, y, x, y, c); }
  return { mesh: { T: out, C: corners, P: next }, creased };
};

export const handsOf = (data, who = "her") => {
  if (data.hands) return data.hands; const his = who === "him", slim = his ? .2 : 1, { pos, bodyV: V, bodyI: I, bodyUv: uv, bodyPalm, si, sw, joints: J } = data, B = data.meta.bones, top = (v) => { let q = 0; for (let j = 1; j < 4; j++) if (sw[v * 4 + j] > sw[v * 4 + q]) q = j; return B[si[v * 4 + q]]; }, at = (v) => [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]], joint = (n) => { const o = B.indexOf(n) * 6; return [[J[o], J[o + 1], J[o + 2]], [J[o + 3], J[o + 4], J[o + 5]]]; };
  // which of the body's triangles: a hand and a few centimetres of the arm, where it is round and even, so that nobody sees where the finer part begins
  const from = {}; for (const S of ["L", "R"]) { const [w] = joint("wrist." + S), mid = [2, 3, 4, 5].map((f) => joint(`finger${f}-1.${S}`)[0]).reduce((a, p) => a.map((x, i) => x + p[i] / 4), [0, 0, 0]); from[S] = { w, along: unit(sub(mid, w)), long: Math.hypot(...sub(mid, w)) }; }
  const part = new Map(), of = (v) => { let r = part.get(v); if (r === undefined) { const n = top(v), S = n.slice(-1); r = null; if (/^(lowerarm|wrist|finger)/.test(n)) { const q = dot(sub(at(v), from[S].w), from[S].along) / from[S].long; if (q > -.55 || /^finger/.test(n)) r = { S, n, q }; } part.set(v, r); } return r; };
  const T = [], C = [], cs = new Map(), gone = [], ps = new Map(), P = [], coarse = []; const point = (v) => { let i = ps.get(v); if (i === undefined) { ps.set(v, i = P.length); P.push(new Map([[i, 1]])); coarse.push(v); } return i; }, corner = (c) => { let i = cs.get(c); if (i === undefined) { cs.set(c, i = C.length); C.push({ p: point(V[c]), u: uv[c * 2] / 65535, v: uv[c * 2 + 1] / 65535, palm: bodyPalm[c] }); } return i; };
  for (let t = 0; t < I.length; t += 3) { const l = [I[t], I[t + 1], I[t + 2]]; if (!l.every((c) => of(V[c]))) continue; gone.push(t / 3); const c = l.map(corner), nail = c.every((i) => C[i].v < .03); T.push({ c, nail, from: t / 3 }); }
  const n0 = P.length, base = coarse.map(at), go = base.map(() => [0, 0, 0]), info = coarse.map(of), nailed = new Set(), crease = new Set(), rim = new Map();
  for (const t of T) for (let e = 0; e < 3; e++) { const a = C[t.c[e]].p, b = C[t.c[(e + 1) % 3]].p, k = key(a, b), r = rim.get(k) ?? [0, 0]; r[t.nail ? 0 : 1]++; rim.set(k, r); if (t.nail) { nailed.add(a); nailed.add(b); } }
  for (const [k, r] of rim) if (r[0] === 1) crease.add(k);
  const outer = new Set(); for (const [k, r] of rim) if (r[0] + r[1] === 1) { outer.add(Math.floor(k / 4194304)); outer.add(k % 4194304); }
  // slimmer: each finger towards its own line, most at its end; the palm towards the line down its middle, not at the wrist
  const line = (a, b, p) => { const d = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), d) / dot(d, d))); return sub(p, [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t]); };
  for (let i = 0; i < n0; i++) { if (outer.has(i)) continue; const v = coarse[i], p = base[i], S = info[i].S, F = from[S], across = unit(sub(joint("finger2-1." + S)[0], joint("finger5-1." + S)[0])), side = unit(sub(across, F.along.map((x) => x * dot(across, F.along)))); let all = 0; const d = [0, 0, 0];
    for (let j = 0; j < 4; j++) { const w = sw[v * 4 + j], n = B[si[v * 4 + j]]; if (!w) continue; all += w; const m = /^finger(\d)-(\d)/.exec(n); if (m) { const [a, b] = joint(n), o = line(a, b, p), k = ((m[1] === "1" ? .05 : .055) + .03 * (+m[2] - 1)) * slim; for (let c = 0; c < 3; c++) d[c] -= o[c] * k * w; } else { const o = sub(p, F.w), k = .15 * slim * soft((info[i].q - .06) / .5) * dot(o, side); for (let c = 0; c < 3; c++) d[c] -= side[c] * k * w; } }
    if (all) for (let c = 0; c < 3; c++) go[i][c] = d[c] / all; }
  // the nails: an oval end that goes a little past the finger, lying in it at the sides
  const frames = []; { const left = new Set(nailed), near = new Map(); for (const t of T) if (t.nail) for (const c of t.c) { const a = C[c].p; const s = near.get(a) ?? new Set(); t.c.forEach((x) => s.add(C[x].p)); near.set(a, s); }
    while (left.size) { const list = [], stack = [left.values().next().value]; while (stack.length) { const x = stack.pop(); if (!left.delete(x)) continue; list.push(x); for (const y of near.get(x)) if (left.has(y)) stack.push(y); }
      let bone = "", best = 0; const many = {}; for (const i of list) { const n = info[i].n; if ((many[n] = (many[n] || 0) + 1) > best) { best = many[n]; bone = n; } } const [a, b] = joint(bone), L = unit(sub(b, a)); let N = [0, 0, 0]; const inside = new Set(list); for (const t of T) if (t.nail && inside.has(C[t.c[0]].p)) { const q = t.c.map((c) => base[C[c].p]), x = cross(sub(q[1], q[0]), sub(q[2], q[0])); N = N.map((v, c) => v + x[c]); }
      N = unit(N); const D = unit(sub(L, N.map((x) => x * dot(L, N)))), W = cross(N, D), mid = list.reduce((m, i) => m.map((x, c) => x + base[i][c] / list.length), [0, 0, 0]); let lo = 9, hi = -9, wide = 0; for (const i of list) { const q = sub(base[i], mid); lo = Math.min(lo, dot(q, D)); hi = Math.max(hi, dot(q, D)); wide = Math.max(wide, Math.abs(dot(q, W))); }
      frames.push({ list, inside, bone, D, N, W, mid, lo, hi, wide }); } }
  for (const f of frames) { const short = !his && /^finger1/.test(f.bone) ? .17 : 0, round = his ? .20 : .36, thin = his ? .15 : 1; for (const i of f.list) { const q = sub(base[i], f.mid), v = (dot(q, f.D) - f.lo) / (f.hi - f.lo), u = dot(q, f.W) / f.wide, end = soft((v - .45) / .55), back = (f.hi - f.lo) * ((v - (1 - round * u * u)) * soft((v - .62) / .16) + short * end), narrow = f.wide * u * (.10 + .10 * end) * thin; for (let c = 0; c < 3; c++) go[i][c] -= f.D[c] * back + f.W[c] * narrow; } f.hi -= (f.hi - f.lo) * short; }   // (the thumb's stood out in a point: shorter)
  // finer: once all over, and once more at the fingertips
  let r = finer({ T, C, P }, () => true, crease); const last = (i) => { let s = 0; for (const [q, w] of r.mesh.P[i]) if (/-3\.[LR]$/.test(info[q].n)) s += w; return s > .5; }; r = finer(r.mesh, (a, b) => last(a) && last(b), r.creased); const { mesh } = r, n = mesh.P.length;
  const start = new Uint32Array(n + 1), to = [], much = [], add = new Float32Array(n * 3), SI = new Uint8Array(n * 4), SW = new Uint8Array(n * 4);
  mesh.P.forEach((m, i) => { const w = new Map(); for (const [q, k] of m) { if (Math.abs(k) < 1e-5) continue; to.push(coarse[q]); much.push(k); for (let c = 0; c < 3; c++) add[i * 3 + c] += go[q][c] * k; for (let j = 0; j < 4; j++) { const b = si[coarse[q] * 4 + j], x = sw[coarse[q] * 4 + j] * k; if (x) w.set(b, (w.get(b) || 0) + x); } } start[i + 1] = to.length;
    const four = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), all = four.reduce((s, x) => s + x[1], 0); let rest = 255; for (let j = 3; j >= 0; j--) { const x = j ? Math.round((four[j]?.[1] ?? 0) / all * 255) : rest; SI[i * 4 + j] = four[j]?.[0] ?? 0; SW[i * 4 + j] = x; rest -= x; } });
  const ends = Uint32Array.from([...outer].flatMap((i) => [i, coarse[i]]));   // (where it meets the body: there it faces as the body does)
  const hands = data.hands = { n, ends, start, to: Uint32Array.from(to), much: Float32Array.from(much), add, si: SI, sw: SW, V: Uint32Array.from(mesh.C, (c) => c.p), I: Uint32Array.from(mesh.T.flatMap((t) => t.c)), from: Uint32Array.from(mesh.T, (t) => t.from), gone: Uint32Array.from(gone), uv: Float32Array.from(mesh.C.flatMap((c) => [c.u, c.v])), palm: Uint8Array.from(mesh.C, (c) => c.palm) };
  hands.uses = new Uint8Array(pos.length / 3); for (const i of to) hands.uses[i] = 1;
  // how far along its nail and across it each corner is (nail.x: on one at all)
  const out = placed(hands, pos, new Float32Array(n * 3)), nail = hands.nail = new Float32Array(mesh.C.length * 3), own = hands.own = new Uint8Array(mesh.T.length), whose = new Map(); for (const f of frames) for (const i of f.list) whose.set(i, f);
  mesh.T.forEach((t, k) => { if (!t.nail) return; own[k] = 1; for (const c of t.c) { const p = mesh.C[c].p; let f = null; for (const q of mesh.P[p].keys()) if (whose.has(q)) { f = whose.get(q); if (t.near?.inside.has(q)) break; } if (!f) continue; const q = sub([out[p * 3], out[p * 3 + 1], out[p * 3 + 2]], f.mid); nail[c * 3] = 1; nail[c * 3 + 1] = (dot(q, f.D) - f.lo) / (f.hi - f.lo); nail[c * 3 + 2] = dot(q, f.W) / f.wide; } });
  return hands;
};
/** Where their points are, for the body as it is shaped now. */
export const placed = ({ n, start, to, much, add }, pos, out) => { for (let i = 0; i < n; i++) { let x = add[i * 3], y = add[i * 3 + 1], z = add[i * 3 + 2]; for (let k = start[i]; k < start[i + 1]; k++) { const o = to[k] * 3, w = much[k]; x += pos[o] * w; y += pos[o + 1] * w; z += pos[o + 2] * w; } out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z; } return out; };
/** How far each corner is drawn in under the edge of a sleeve, from what the body's own corners are (`tuck`): the arm goes on without a step. */
export const drawnIn = ({ n, V, uses, start, to, much }, bodyV, tuck, out) => {
  const most = new Uint8Array(uses.length), at = new Float32Array(n); for (let c = 0; c < tuck.length; c++) if (tuck[c] > most[bodyV[c]]) most[bodyV[c]] = tuck[c];
  for (let i = 0; i < n; i++) { let s = 0; for (let k = start[i]; k < start[i + 1]; k++) s += most[to[k]] * much[k]; at[i] = Math.round(Math.max(0, Math.min(255, s))); } for (let c = 0; c < V.length; c++) out[c] = at[V[c]]; return out;
};
/** Which way each corner faces: a nail by itself, the skin round it by itself, so that the edge between them is one. */
export const facing = (hands, P, out, nor = null) => {
  const { I, V, own, n, ends } = hands, T = hands.flat ??= Uint32Array.from(I, (c, t) => (V[c] + (own[(t / 3) | 0] ? n : 0)) * 3), C = hands.turns ??= (() => { const at = new Uint32Array(V.length); I.forEach((c, t) => { at[c] = T[t]; }); return at; })(), N = hands.sum ??= new Float32Array(n * 6), k = n * 3;   // (first the skin's sums, then the nails')
  N.fill(0); for (let t = 0; t < T.length; t += 3) { const a = T[t], b = T[t + 1], c = T[t + 2], p = a < k ? a : a - k, q = b < k ? b : b - k, r = c < k ? c : c - k, ax = P[p], ay = P[p + 1], az = P[p + 2], ux = P[q] - ax, uy = P[q + 1] - ay, uz = P[q + 2] - az, vx = P[r] - ax, vy = P[r + 1] - ay, vz = P[r + 2] - az, x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; }
  if (nor) for (let e = 0; e < ends.length; e += 2) for (let c = 0; c < 3; c++) N[ends[e] * 3 + c] = nor[ends[e + 1] * 3 + c];
  for (let i = 0, o = 0; i < C.length; i++, o += 3) { const p = C[i], x = N[p], y = N[p + 1], z = N[p + 2], l = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); out[o] = x * l; out[o + 1] = y * l; out[o + 2] = z * l; } return out;
};
