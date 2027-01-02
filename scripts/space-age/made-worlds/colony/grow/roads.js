/*! Open Historia — the roads of a grown colony: found over the ground itself, one net that holds together © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. Pure. A road looks for the gentlest way over the land, goes round hills and domes, and joins a road that is already there rather than run beside it. So whatever is joined to the net can be reached from everywhere on it.
/** How wide to each side a road is, by its class: a lane, a street, a road from town to town. In metres. */
export const HALF = [0, 3.2, 6, 11];
const AROUND = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];

/** A net over `box` [x0, z0, x1, z1], looked at every `cell` metres. `high(x, z)`: the ground; `sea`: how high water stands, which only a road that has to be built crosses. */
export const makeNet = ({ box: [x0, z0, x1, z1], cell = 40, high, sea = -Infinity }) => {
  const W = Math.ceil((x1 - x0) / cell) + 1, H = Math.ceil((z1 - z0) / cell) + 1, many = W * H, ground = new Float32Array(many), shut = new Uint8Array(many), on = new Uint8Array(many), edges = new Map(), cost = new Float64Array(many), from = new Int32Array(many), seen = new Int32Array(many); let turn = 0;
  const X = (i) => x0 + (i % W) * cell, Z = (i) => z0 + Math.floor(i / W) * cell, at = (x, z) => Math.min(W - 1, Math.max(0, Math.round((x - x0) / cell))) + W * Math.min(H - 1, Math.max(0, Math.round((z - z0) / cell))), key = (a, b) => (a < b ? a * many + b : b * many + a);
  for (let i = 0; i < many; i += 1) ground[i] = high(X(i), Z(i));
  const near = (x, z, r, each) => { const i0 = Math.max(0, Math.ceil((x - r - x0) / cell)), i1 = Math.min(W - 1, Math.floor((x + r - x0) / cell)), j0 = Math.max(0, Math.ceil((z - r - z0) / cell)), j1 = Math.min(H - 1, Math.floor((z + r - z0) / cell)); for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) { const d = Math.hypot(x0 + i * cell - x, z0 + j * cell - z); if (d <= r) each(j * W + i, d); } };
  /** How steep the land is about a cell. */
  const lean = (i) => { const x = i % W, z = Math.floor(i / W), a = ground[x ? i - 1 : i], b = ground[x < W - 1 ? i + 1 : i], c = ground[z ? i - W : i], d = ground[z < H - 1 ? i + W : i]; return Math.hypot(b - a, d - c) / (2 * cell); };
  /** The cheapest way from some cells to where `done(cell)` holds; [] when there is none. */
  const way = (starts, done, most = 0.24) => {
    turn += 1; const heap = [], push = (i, c) => { let n = heap.length; heap.push([c, i]); while (n) { const up = (n - 1) >> 1; if (heap[up][0] <= heap[n][0]) break; [heap[up], heap[n]] = [heap[n], heap[up]]; n = up; } }, pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let n = 0; for (;;) { let m = n; for (const k of [2 * n + 1, 2 * n + 2]) if (k < heap.length && heap[k][0] < heap[m][0]) m = k; if (m === n) break; [heap[m], heap[n]] = [heap[n], heap[m]]; n = m; } } return top; };
    for (const i of starts) { seen[i] = turn; cost[i] = 0; from[i] = -1; push(i, 0); }
    while (heap.length) { const [c, i] = pop(); if (c > cost[i]) continue; if (done(i)) { const out = []; for (let k = i; k >= 0; k = from[k]) out.push(k); return out.reverse(); } const x = i % W, z = Math.floor(i / W);
      for (const [dx, dz] of AROUND) { const u = x + dx, v = z + dz; if (u < 0 || v < 0 || u >= W || v >= H) continue; const j = v * W + u; if (shut[j]) continue; /* (Two roads never cross between the cells.) */ if (dx && dz && edges.has(key(z * W + u, v * W + x))) continue;
        const d = cell * Math.hypot(dx, dz), steep = Math.abs(ground[j] - ground[i]) / d + 0.5 * lean(j), have = edges.has(key(i, j)); const wet = ground[j] < sea + 1.5; if ((Math.abs(ground[j] - ground[i]) / d > most && !wet) || (wet && most < 0.3)) continue; let step = wet ? d * 7 : d * (1 + (steep / 0.1) ** 3); if (have) step *= 0.3; else if (on[j] && on[i]) step *= 3; else if (!on[j] && AROUND.some(([a, b]) => { const p = u + a, q = v + b; return p >= 0 && q >= 0 && p < W && q < H && on[q * W + p] && q * W + p !== i; })) step *= 1.5;
        if (seen[j] !== turn || c + step < cost[j]) { seen[j] = turn; cost[j] = c + step; from[j] = i; push(j, c + step); } } } return [];
  };
  const lay = (cells, kind) => { for (let n = 1; n < cells.length; n += 1) { const k = key(cells[n - 1], cells[n]); edges.set(k, Math.max(kind, edges.get(k) || 0)); } if (cells.length > 1) for (const i of cells) on[i] = 1; return cells.length > 1; };
  /** The flattest open cell near a point. */
  const good = (x, z, r = cell * 2.2) => { let best = -1, least = Infinity; near(x, z, r, (i, d) => { if (shut[i] || ground[i] < sea + 1.5) return; const v = lean(i) * 400 + d * 0.25; if (v < least) { least = v; best = i; } }); return best; };
  const net = {
    /** Nothing may run through here. */
    shut(x, z, r) { near(x, z, r, (i) => { shut[i] = 1; }); },
    /** A road past these points, [[x, z], …]. Where the gentlest way between two of them is more than `round` times as long as the straight one, there is none. `must`: it is built however steep the land, over bridges if need be. */
    road(points, kind, loose, { round = Infinity, must = false } = {}) { const cells = points.map(([x, z]) => good(x, z, loose)).filter((i) => i >= 0); for (let n = 1; n < cells.length; n += 1) if (cells[n] !== cells[n - 1]) { const to = (i) => i === cells[n], [a, b] = [cells[n - 1], cells[n]], far = Math.hypot(X(a) - X(b), Z(a) - Z(b)); let line = way([a], to); if (must) for (const most of [0.45, 9]) if (!line.length) line = way([a], to, most); if (line.length * cell * 1.1 <= far * round + cell * 3) lay(line, kind); } },
    /** Joins a place to the net: from open ground between `r` and a little more round it. True when it is joined. With `far`: over steep land too if need be, but by no longer road than that. */
    join(x, z, r, kind, { far = Infinity } = {}) { const starts = []; near(x, z, r + cell * 1.5, (i, d) => { if (d >= r && !shut[i] && ground[i] > sea + 1.5) starts.push(i); }); if (starts.some((i) => on[i])) return true; let line = starts.length ? way(starts, (i) => on[i]) : []; if (far < Infinity && (!line.length || line.length * cell > far)) line = way(starts, (i) => on[i], 0.5); return line.length * cell <= far ? lay(line, kind) : false; },
    /** Joins every loose piece to the net that (x, z) belongs to. A piece nothing leads to, or only a much longer way than it is worth, is taken away. */
    whole(x, z) {
      const to = new Map(); for (const k of edges.keys()) { const a = Math.floor(k / many), b = k % many; for (const [p, q] of [[a, b], [b, a]]) { if (!to.has(p)) to.set(p, []); to.get(p).push(q); } } const part = new Map(), parts = []; for (const a of to.keys()) { if (part.has(a)) continue; const own = [a]; part.set(a, parts.length); for (const i of own) for (const j of to.get(i)) if (!part.has(j)) { part.set(j, parts.length); own.push(j); } parts.push(own); }
      let first = -1, least = Infinity; for (const a of to.keys()) { const d = Math.hypot(X(a) - x, Z(a) - z); if (d < least) { least = d; first = part.get(a); } } const main = new Set(parts[first]); parts.map((own, n) => [own, n]).filter(([, n]) => n !== first).sort((a, b) => b[0].length - a[0].length).forEach(([own]) => { const line = own.some((i) => main.has(i)) ? [own[0]] : way(own, (i) => main.has(i)); if (line.length && line.length <= 4 + own.length) { lay(line, 2); for (const i of [...own, ...line]) main.add(i); return; } const gone = new Set(own); for (const k of [...edges.keys()]) if (gone.has(k % many)) edges.delete(k); for (const i of own) on[i] = 0; });
    },
    /** How far the nearest cell of the net is, up to `far`. */
    off(x, z, far) { let least = Infinity; near(x, z, far, (i, d) => { if (on[i] && d < least) least = d; }); return least; },
    /** The net as lines between its junctions: { lines: [{ kind, points: [[x, z], …], ends: [a, b] }], nodes: [{ x, z, kind, many }] }. The lines are rounded; their ends stay where they are. */
    lines() {
      const to = new Map(), add = (a, b) => { if (!to.has(a)) to.set(a, []); to.get(a).push(b); }; for (const k of [...edges.keys()].sort((a, b) => a - b)) { const a = Math.floor(k / many), b = k % many; add(a, b); add(b, a); }
      const ofKind = (a, b) => edges.get(key(a, b)), ends = (i) => { const list = to.get(i); return list.length !== 2 || ofKind(i, list[0]) !== ofKind(i, list[1]); }, used = new Set(), lines = [], walk = (a, b) => { const cells = [a, b], kind = ofKind(a, b); used.add(key(a, b)); while (!ends(cells.at(-1)) && cells.at(-1) !== a) { const here = cells.at(-1), next = to.get(here).find((i) => i !== cells.at(-2)); if (used.has(key(here, next))) break; used.add(key(here, next)); cells.push(next); } lines.push({ kind, ends: [a, cells.at(-1)], points: rounder(cells.map((i) => [X(i), Z(i)])) }); };
      for (const a of to.keys()) if (ends(a)) for (const b of to.get(a)) if (!used.has(key(a, b))) walk(a, b); for (const a of to.keys()) for (const b of to.get(a)) if (!used.has(key(a, b))) walk(a, b);
      const nodes = new Map(); for (const a of to.keys()) if (ends(a) || lines.some((one) => one.ends[0] === a)) nodes.set(a, { x: X(a), z: Z(a), many: to.get(a).length, kind: Math.max(...to.get(a).map((b) => ofKind(a, b))) });
      // (A wide road runs on smoothly where a small one meets it: the place where they meet gives way to it.)
      for (let t = 0; t < 4; t += 1) { const pull = new Map(); for (const { kind, points, ends: two } of lines) two.forEach((id, n) => { const at = Math.min(6, points.length - 1), p = points[n ? points.length - 1 - at : at]; if (!pull.has(id)) pull.set(id, []); pull.get(id).push([kind, ...p]); }); for (const [id, one] of nodes) { const list = (pull.get(id) || []).filter(([kind]) => kind === one.kind); if (list.length !== 2) continue; one.x = (one.x + (list[0][1] + list[1][1]) / 2) / 2; one.z = (one.z + (list[0][2] + list[1][2]) / 2) / 2; } for (const line of lines) { const [a, b] = line.ends.map((id) => nodes.get(id)); line.points = rounder([[a.x, a.z], ...line.points.slice(1, -1), [b.x, b.z]], 5); } } return { lines, nodes };
    },
  };
  return net;
};
/** A line without its corners, its points about 12 m apart; both ends stay. */
const rounder = (points, times = 26) => {
  let list = points; const fine = []; for (let n = 1; n < list.length; n += 1) { const [a, b] = [list[n - 1], list[n]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / 12)); for (let m = 0; m < k; m += 1) fine.push([a[0] + ((b[0] - a[0]) * m) / k, a[1] + ((b[1] - a[1]) * m) / k]); } fine.push(list.at(-1)); list = fine;
  for (let t = 0; t < times; t += 1) list = list.map((p, n) => { if (!n || n === list.length - 1) return p; const w = Math.min(3, n, list.length - 1 - n), a = list[n - w], b = list[n + w]; return [(a[0] + b[0] + 2 * p[0]) / 4, (a[1] + b[1] + 2 * p[1]) / 4]; }); return list;
};
/** Asks how near a road is: (x, z) -> metres to the edge of the nearest one (up to about 90), and where its middle is. */
export const nearRoads = ({ lines }) => {
  const S = 60, bins = new Map(), put = (x, z, half) => { const k = `${Math.floor(x / S)} ${Math.floor(z / S)}`; if (!bins.has(k)) bins.set(k, []); bins.get(k).push([x, z, half]); }; for (const { kind, points } of lines) points.forEach(([x, z], n) => { put(x, z, HALF[kind]); if (n) put((x + points[n - 1][0]) / 2, (z + points[n - 1][1]) / 2, HALF[kind]); });
  return (x, z) => { let off = Infinity, at = null; const i = Math.floor(x / S), j = Math.floor(z / S); for (let u = i - 2; u <= i + 2; u += 1) for (let v = j - 2; v <= j + 2; v += 1) for (const one of bins.get(`${u} ${v}`) || []) { const d = Math.hypot(one[0] - x, one[1] - z) - one[2]; if (d < off) { off = d; at = one; } } return { off, at }; };
};
