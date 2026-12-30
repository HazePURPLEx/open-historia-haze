// SHAPED BY HAND: how far each point of somebody's skin has been moved from where their body has it, and the brushes that move it.
// Pure numbers, no three.js. clay.js uses it on a person as they stand; the page's Shape tool holds the brush.
//   packSculpt(off, n) -> text, "" where nothing is moved       unpackSculpt(text, n, all) -> Float32Array(all * 3), or null
//   mendSculpt(text) -> the sound part of it as text, or null. It never throws.
// `off`: x, y, z for each point, in metres, at rest. `n`: how many points that body has; one made for another body is left alone.
// The text (look.sculpt): base64 of [1][n] and then runs of up to 128 moved points, each with its own check, so that damage costs only the run it is in.
// Tenths of a millimetre; each number is the difference from the point before, as neighbours move much alike.
export const FAR = 5;                       // nothing can be pulled further than this from where it belongs (metres)
const GRAIN = 1e-4, RUN = 128, MOST = 2e5;

const put = (out, v) => { while (v > 127) { out.push(v % 128 + 128); v = Math.floor(v / 128); } out.push(v); }, turn = (v) => (v < 0 ? -v * 2 - 1 : v * 2), back = (v) => (v % 2 ? -(v + 1) / 2 : v / 2);
const sumOf = (b, from, to) => { let x = 1, y = 0; for (let i = from; i < to; i += 1) { x = (x + b[i]) % 251; y = (y + x) % 251; } return [x, y]; };
const write = (n, points) => {
  if (!points.length) return ""; const out = [1]; put(out, n);
  for (let at = 0; at < points.length; at += RUN) { const run = [], was = [0, 0, 0]; let i = 0; points.slice(at, at + RUN).forEach((p, k) => { put(run, p[0] - i - (k ? 1 : 0)); i = p[0]; for (let c = 0; c < 3; c += 1) { put(run, turn(p[c + 1] - was[c])); was[c] = p[c + 1]; } }); put(out, run.length); out.push(...sumOf(run, 0, run.length), ...run); }
  let s = ""; for (let i = 0; i < out.length; i += 8192) s += String.fromCharCode(...out.slice(i, i + 8192)); return btoa(s);
};
const read = (text) => {
  if (typeof text !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(text)) return null; let s = text.replace(/=+$/, ""), b; if (s.length % 4 === 1) s = s.slice(0, -1); try { b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); } catch { return null; }
  let at = 1; const get = (end) => { let v = 0, k = 1; for (let i = 0; i < 5; i += 1) { if (at >= end) return -1; const c = b[at++]; v += (c & 127) * k; if (c < 128) return v; k *= 128; } return -1; };
  if (b[0] !== 1) return null; const n = get(b.length); if (n < 1 || n > MOST) return null; const points = []; let last = -1;
  while (at < b.length) {
    const long = get(b.length); if (long < 1 || at + 2 + long > b.length) break; const [x, y] = sumOf(b, at + 2, at + 2 + long), good = b[at] === x && b[at + 1] === y; at += 2; const end = at + long; if (!good) { at = end; continue; }
    const v = [0, 0, 0]; let i = 0, first = true; while (at < end) { const gap = get(end); if (gap < 0) break; i += gap + (first ? 0 : 1); first = false; let ok = true; for (let c = 0; c < 3; c += 1) { const d = get(end); if (d < 0) ok = false; else v[c] += back(d); } if (!ok || i >= MOST) break; if (i > last && v.every((q) => Math.abs(q) * GRAIN <= FAR + GRAIN) && (v[0] || v[1] || v[2])) { points.push([i, ...v]); last = i; } } at = end;
  }
  return { n, points };
};
export const packSculpt = (off, n) => { const points = []; if (off) for (let i = 0; i < off.length / 3; i += 1) { const x = Math.round(off[i * 3] / GRAIN), y = Math.round(off[i * 3 + 1] / GRAIN), z = Math.round(off[i * 3 + 2] / GRAIN); if ((x || y || z) && Number.isFinite(x + y + z)) points.push([i, x, y, z]); } return write(n, points); };
export const unpackSculpt = (text, n, all = n) => { const got = read(text); if (!got || got.n !== n || !got.points.length) return null; const off = new Float32Array(all * 3); for (const [i, x, y, z] of got.points) if (i < all) { off[i * 3] = x * GRAIN; off[i * 3 + 1] = y * GRAIN; off[i * 3 + 2] = z * GRAIN; } return off; };
export const mendSculpt = (text) => { try { const got = read(text); return got?.points.length ? write(got.n, got.points) : null; } catch { return null; } };

// --- How the skin hangs together ---------------------------------------------------------------------------------------------------------------
export const lists = (n, pairs) => { const start = new Uint32Array(n + 1); for (let i = 0; i < pairs.length; i += 2) start[pairs[i] + 1] += 1; for (let i = 0; i < n; i += 1) start[i + 1] += start[i]; const at = start.slice(), of = new Uint32Array(pairs.length / 2); for (let i = 0; i < pairs.length; i += 2) of[at[pairs[i]]++] = pairs[i + 1]; return { start, of }; };
const CELL = .03, in_ = (v) => Math.floor(v / CELL) + 512, key = (a, b, c) => a * 1048576 + b * 1024 + c;
/** Finds points by where they are. `each(x, y, z, r, f)`: f(point, squared distance) for all within r. */
export const finder = (pos, only = null) => {
  const m = new Map(), n = pos.length / 3; for (let i = 0; i < n; i += 1) { if (only && !only(i)) continue; const k = key(in_(pos[i * 3]), in_(pos[i * 3 + 1]), in_(pos[i * 3 + 2])), l = m.get(k); if (l) l.push(i); else m.set(k, [i]); }
  return (x, y, z, r, f) => { const A = in_(x + r), B = in_(y + r), C = in_(z + r); for (let a = in_(x - r); a <= A; a += 1) for (let b = in_(y - r); b <= B; b += 1) for (let c = in_(z - r); c <= C; c += 1) { const l = m.get(key(a, b, c)); if (l) for (const i of l) { const d = (pos[i * 3] - x) ** 2 + (pos[i * 3 + 1] - y) ** 2 + (pos[i * 3 + 2] - z) ** 2; if (d <= r * r) f(i, d); } } };
};
/** near: which points each is joined to; faces: which triangles are round it; rim: it is on an edge of the skin; twin: the point across the middle (itself in the
    middle, -1 where there's none); across: whose twin each is; riders: loose bits (lashes, teeth) as { i, on, w }, which go wherever the skin round them goes. */
export const knit = (pos, tri, own = pos.length / 3) => {
  const n = pos.length / 3, seen = new Map(), pairs = [], face = []; for (let t = 0; t < tri.length; t += 3) for (let c = 0; c < 3; c += 1) { const a = tri[t + c], b = tri[t + (c + 1) % 3], k = Math.min(a, b) * 1048576 + Math.max(a, b); face.push(a, t / 3); seen.set(k, (seen.get(k) || 0) + 1); }
  const rim = new Uint8Array(n); for (const [k, times] of seen) { const a = Math.floor(k / 1048576), b = k % 1048576; pairs.push(a, b, b, a); if (times === 1) rim[a] = rim[b] = 1; }
  let near = lists(n, pairs); const part = new Int32Array(n).fill(-1), size = []; for (let i = 0; i < n; i += 1) { if (part[i] >= 0) continue; const go = [i], me = size.length; part[i] = me; let many = 0; while (go.length) { const a = go.pop(); many += 1; for (let j = near.start[a]; j < near.start[a + 1]; j += 1) { const b = near.of[j]; if (part[b] < 0) { part[b] = me; go.push(b); } } } size.push(many); }
  const most = Math.max(...size), loose = (i) => i < own && size[part[i]] < Math.min(300, most), riders = [], main = finder(pos, (i) => !loose(i));
  for (let i = 0; i < n; i += 1) if (loose(i)) { const l = []; for (let r = .012; r < .2 && l.length < 3; r *= 2) { l.length = 0; main(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], r, (j, d) => l.push([d, j])); } if (!l.length) continue; l.sort((a, b) => a[0] - b[0]); l.length = Math.min(l.length, 8); const w = l.map(([d]) => 1 / (d + 4e-6)), all = w.reduce((a, b) => a + b, 0); riders.push({ i, on: l.map(([, j]) => j), w: w.map((v) => v / all) }); }
  // Two large pieces that only lie edge to edge count as joined there.
  const edge = finder(pos, (i) => rim[i] && !loose(i)); for (let i = 0; i < n; i += 1) if (rim[i] && !loose(i)) { let best = -1, far = 9; edge(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], .03, (j, d) => { if (part[j] !== part[i] && d < far) { far = d; best = j; } }); if (best >= 0) pairs.push(i, best, best, i); } near = lists(n, pairs);
  const all = finder(pos), twin = new Int32Array(n).fill(-1); for (let i = 0; i < n; i += 1) { let far = 9; for (const r of [.002, .02]) { all(-pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], r, (j, d) => { if (d < far) { far = d; twin[i] = j; } }); if (twin[i] >= 0) break; } }
  const ride = new Uint8Array(n); for (const r of riders) ride[r.i] = 1; return { n, tri, near, faces: lists(n, face), rim, twin, across: lists(n, [...twin].flatMap((o, i) => (o < 0 ? [] : [o, i]))), riders, ride };
};
/** The way the skin faces at some points, from the triangles round them. */
export const facing = (net, pos, ids, nor) => {
  const { tri, faces: F } = net; for (const p of ids) {
    let x = 0, y = 0, z = 0; for (let j = F.start[p]; j < F.start[p + 1]; j += 1) { const t = F.of[j] * 3, a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]; x += uy * vz - uz * vy; y += uz * vx - ux * vz; z += ux * vy - uy * vx; }
    const l = Math.hypot(x, y, z); if (l > 1e-20) { nor[p * 3] = x / l; nor[p * 3 + 1] = y / l; nor[p * 3 + 2] = z / l; }
  }
};

// --- The brush ------------------------------------------------------------------------------------------------------------------------------------
/** What a brush of `size` (radius) held at `at` takes in: every point that can be reached over the skin without leaving the round of it, so never the arm that hangs
    beside a hip. `place`: where the points are now; `from`: the three corners of the triangle that was pressed. { ids, w } with w 0..1. */
export const under = (net, place, at, from, size) => {
  const { near, ride } = net, far = (i) => Math.hypot(place[i * 3] - at[0], place[i * 3 + 1] - at[1], place[i * 3 + 2] - at[2]), seen = (net.seen ||= new Uint32Array(net.n)), mark = (net.mark = (net.mark || 0) + 1), ids = [], w = [];
  const R = Math.max(size, Math.min(...from.map(far)) * 1.7), go = []; for (const i of from) if (seen[i] !== mark) { seen[i] = mark; go.push(i); }   // (where the points lie further apart than the brush is wide, it still has the nearest)
  while (go.length) { const i = go.pop(), d = far(i); if (d < R && !ride[i]) { const t = d / R; ids.push(i); w.push((1 - t * t) ** 2); } if (d < R) for (let j = near.start[i]; j < near.start[i + 1]; j += 1) { const k = near.of[j]; if (seen[k] !== mark) { seen[k] = mark; go.push(k); } } }
  return { ids, w };
};
/** The same on the other side, across the middle: a point both sides have a hand in takes its share of each, and one in the very middle stays there. `D`: x, y, z for each of `ids`. */
export const bothSides = (net, { ids, w }, D) => {
  const at = new Map(), more = (i, x, y, z, v) => { let o = at.get(i); if (!o) at.set(i, o = [0, 0, 0, 0, 0]); o[0] += x; o[1] += y; o[2] += z; o[3] += v; if (v > o[4]) o[4] = v; };
  ids.forEach((i, k) => { const x = D[k * 3], y = D[k * 3 + 1], z = D[k * 3 + 2], { start, of } = net.across; more(i, x, y, z, w[k]); for (let j = start[i]; j < start[i + 1]; j += 1) more(of[j], -x, y, z, w[k]); });
  const all = [...at.keys()], out = new Float32Array(all.length * 3), v = []; all.forEach((i, k) => { const o = at.get(i), s = o[3] > 0 ? o[4] / o[3] : 0; out[k * 3] = o[0] * s; out[k * 3 + 1] = o[1] * s; out[k * 3 + 2] = o[2] * s; v.push(o[4]); }); return { ids: all, w: v, D: out };
};
/** How thick the body is behind some points, up to 8 cm: so that what gets thinner never turns inside out. */
const thick = (pos, nor, ids) => {
  const find = finder(pos), out = new Float32Array(ids.length).fill(9); ids.forEach((i, k) => { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], a = -nor[i * 3], b = -nor[i * 3 + 1], c = -nor[i * 3 + 2]; let best = 9; for (let s = .02; s <= .08 && best > s; s += .02) find(x + a * s, y + b * s, z + c * s, .02, (j) => { const u = pos[j * 3] - x, v = pos[j * 3 + 1] - y, q = pos[j * 3 + 2] - z, along = u * a + v * b + q * c; if (along < 5e-4 || along >= best || nor[j * 3] * a + nor[j * 3 + 1] * b + nor[j * 3 + 2] * c < .1 || u * u + v * v + q * q - along * along > .02 * .02) return; best = along; }); out[k] = best; }); return out;
};
/** What one touch of a brush does, as x, y, z for each of the points under it. `pos`, `nor`: the skin at rest as it is now. `much`: 0..1; `dt`: seconds it was held; `size`: metres. */
export const BRUSHES = {
  swell: (net, pos, nor, { ids, w }, { much, size, dt }, room = null) => {
    const D = new Float32Array(ids.length * 3), { near } = net, by = much * size * 1.6 * dt * (room ? -1 : 1);
    ids.forEach((i, k) => { let x = nor[i * 3] * 2, y = nor[i * 3 + 1] * 2, z = nor[i * 3 + 2] * 2; for (let j = near.start[i]; j < near.start[i + 1]; j += 1) { const o = near.of[j] * 3; x += nor[o]; y += nor[o + 1]; z += nor[o + 2]; } const l = Math.hypot(x, y, z) || 1, go = room ? Math.max(by * w[k], -.2 * Math.max(0, room[k] - .003)) : by * w[k]; D[k * 3] = x / l * go; D[k * 3 + 1] = y / l * go; D[k * 3 + 2] = z / l * go; }); return D;
  },
  // (Skin that is drawn in from every side meets itself in creases, so it is smoothed a little on the way.)
  shrink: (net, pos, nor, took, how) => { const room = thick(pos, nor, took.ids), D = BRUSHES.swell(net, pos, nor, took, how, room), S = BRUSHES.smooth(net, pos, nor, took, { ...how, much: how.much * .35 }); for (let i = 0; i < D.length; i += 1) D[i] += S[i] * Math.min(1, Math.max(0, (room[i / 3 | 0] - .004) / .02)); return D; },
  // Each point goes towards the middle of those round it: all the way in or out, but only a third as far along the skin, so that what is painted on it stays put.
  smooth: (net, pos, nor, { ids, w }, { much, size, dt }) => {
    const { near, rim } = net, D = new Float32Array(ids.length * 3), at = new Map(ids.map((i, k) => [i, k])); let long = 0, many = 0; for (let k = 0; k < ids.length; k += Math.max(1, ids.length >> 6)) { const i = ids[k]; for (let j = near.start[i]; j < near.start[i + 1]; j += 1) { const o = near.of[j]; long += Math.hypot(pos[o * 3] - pos[i * 3], pos[o * 3 + 1] - pos[i * 3 + 1], pos[o * 3 + 2] - pos[i * 3 + 2]); many += 1; } }
    const go = Math.max(1, Math.min(8, Math.round(size / (long / (many || 1) || 1) / 3))), pull = 1 - Math.exp(-much * 14 * dt), next = new Float32Array(D.length);
    for (let g = 0; g < go; g += 1) {
      ids.forEach((i, k) => { let x = 0, y = 0, z = 0, m = 0; for (let j = near.start[i]; j < near.start[i + 1]; j += 1) { const o = near.of[j]; if (rim[i] && !rim[o]) continue; const q = at.get(o); x += pos[o * 3]; y += pos[o * 3 + 1]; z += pos[o * 3 + 2]; if (q !== undefined) { x += D[q * 3]; y += D[q * 3 + 1]; z += D[q * 3 + 2]; } m += 1; } if (!m) return; x = x / m - pos[i * 3] - D[k * 3]; y = y / m - pos[i * 3 + 1] - D[k * 3 + 1]; z = z / m - pos[i * 3 + 2] - D[k * 3 + 2]; const a = nor[i * 3], b = nor[i * 3 + 1], c = nor[i * 3 + 2], out = x * a + y * b + z * c, v = w[k] * pull; next[k * 3] = (x * .35 + a * out * .65) * v; next[k * 3 + 1] = (y * .35 + b * out * .65) * v; next[k * 3 + 2] = (z * .35 + c * out * .65) * v; });
      for (let k = 0; k < D.length; k += 1) D[k] += next[k]; next.fill(0);
    } return D;
  },
  // Onto the plane that lies best through what is under it.
  flatten: (net, pos, nor, { ids, w }, { much, dt }) => {
    const D = new Float32Array(ids.length * 3); let x = 0, y = 0, z = 0; ids.forEach((i, k) => { x += nor[i * 3] * w[k]; y += nor[i * 3 + 1] * w[k]; z += nor[i * 3 + 2] * w[k]; }); const l = Math.hypot(x, y, z); if (l < 1e-6) return D; x /= l; y /= l; z /= l; const v = ids.map((i, k) => w[k] * Math.max(0, nor[i * 3] * x + nor[i * 3 + 1] * y + nor[i * 3 + 2] * z)); let h = 0, all = 0; ids.forEach((i, k) => { h += (pos[i * 3] * x + pos[i * 3 + 1] * y + pos[i * 3 + 2] * z) * v[k]; all += v[k]; }); h /= all || 1;
    const pull = 1 - Math.exp(-much * 10 * dt); ids.forEach((i, k) => { const go = (h - (pos[i * 3] * x + pos[i * 3 + 1] * y + pos[i * 3 + 2] * z)) * v[k] * pull; D[k * 3] = x * go; D[k * 3 + 1] = y * go; D[k * 3 + 2] = z * go; }); return D;
  },
};
