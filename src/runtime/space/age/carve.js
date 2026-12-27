/*! Open Historia — a world cut into lands that follow its ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// carveLands({ w, h, metres, seeds }): `metres` w by h heights, west to east from 180° and north down; `seeds` [{ lng, lat, lead }], one in each land,
// `lead` how many degrees it has before the others set out. From every seed the ground is walked in all directions at once, and climbing is slow: so two
// lands meet at a cliff, a rim or a ridge, where there is one, and halfway where there is none. Gives { arcs, rings, beside }:
//   arcs     [[lng, lat, lng, lat, …]]   each piece of a border between two lands, once
//   rings    for each seed, the arcs round it in order, n for arc n and -1 - n for arc n backwards; its land is on the left as one goes round, looked
//            at from above, so that a ring round a pole can't be taken for the rest of the world
//   beside   for each seed, the seeds it has a border with
// Pure, and it asks for heights alone: any world with heights can be cut by it. `carving` is the same a little at a time, for the map to do between two pictures.
const RAD = Math.PI / 180, onBall = (lng, lat) => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD)];
const unit = ([x, y, z]) => { const d = Math.hypot(x, y, z); return [x / d, y / d, z / d]; }, toLng = ([x, y]) => (Math.atan2(y, x) / RAD), toLat = ([, , z]) => Math.asin(Math.max(-1, Math.min(1, z))) / RAD;
const softened = (from, w, h, r) => {
  let now = from;
  for (let turn = 0; turn < 2; turn += 1) {
    const across = new Float32Array(w * h), out = new Float32Array(w * h);
    for (let y = 0; y < h; y += 1) { const wide = Math.min(Math.floor(w / 4), Math.round(r / Math.max(0.03, Math.cos(((y + 0.5) / h - 0.5) * Math.PI)))); let sum = 0; for (let k = -wide; k <= wide; k += 1) sum += now[y * w + ((k + w) % w)]; for (let x = 0; x < w; x += 1) { across[y * w + x] = sum / (wide * 2 + 1); sum += now[y * w + ((x + wide + 1) % w)] - now[y * w + ((x - wide + w) % w)]; } }
    for (let x = 0; x < w; x += 1) for (let y = 0; y < h; y += 1) { let sum = 0, n = 0; for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k += 1) { sum += across[k * w + x]; n += 1; } out[y * w + x] = sum / n; }
    now = out;
  }
  return now;
};
// The nearest first: a heap of [how far, cell].
const heap = () => {
  const far = [], cell = [];
  const swap = (a, b) => { [far[a], far[b]] = [far[b], far[a]]; [cell[a], cell[b]] = [cell[b], cell[a]]; };
  return {
    put(d, c) { let n = far.length; far.push(d); cell.push(c); while (n && far[(n - 1) >> 1] > far[n]) { swap(n, (n - 1) >> 1); n = (n - 1) >> 1; } },
    take() { if (!far.length) return null; const out = [far[0], cell[0]], d = far.pop(), c = cell.pop(); if (far.length) { far[0] = d; cell[0] = c; for (let n = 0; ;) { let least = n; for (const k of [2 * n + 1, 2 * n + 2]) if (k < far.length && far[k] < far[least]) least = k; if (least === n) break; swap(n, least); n = least; } } return out; },
  };
};
// `climb`: how many metres up or down are as far as a degree along. `soft`: how many cells the heights are smoothed over. `near`: how close, in degrees, a border keeps to what was found.
export const carveLands = (of) => { const work = carving(of); for (;;) { const next = work.next(); if (next.done) return next.value; } };
export function* carving({ w, h, metres, seeds, climb = 260, soft = 3, near = 0.22 }) {
  const high = softened(metres, w, h, soft); yield; const whose = new Int16Array(w * h).fill(-1), queue = heap(), best = new Float64Array(w * h).fill(Infinity), row = Array.from({ length: h }, (_, y) => Math.cos((0.5 - (y + 0.5) / h) * Math.PI) * (360 / w)), tall = 180 / h;
  seeds.forEach(({ lng, lat, lead = 0 }, n) => { const at = Math.min(h - 1, Math.max(0, Math.floor((0.5 - lat / 180) * h))) * w + (((Math.floor((lng / 360 + 0.5) * w) % w) + w) % w); best[at] = 60 - lead; whose[at] = n; queue.put(best[at], at); });
  let walked = 0; for (let next = queue.take(); next; next = queue.take()) {
    if ((walked += 1) % 6000 === 0) yield;
    const [d, at] = next; if (d > best[at]) continue; const y = Math.floor(at / w), x = at % w;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const v = y + j; if (v < 0 || v >= h) continue; const to = v * w + ((x + i + w) % w), along = Math.hypot(i ? (row[y] + row[v]) / 2 : 0, j ? tall : 0), cost = d + along + Math.abs(high[to] - high[at]) / climb; if (cost < best[to]) { best[to] = cost; whose[to] = whose[at]; queue.put(cost, to); }
    }
  }
  // (Round a pole every cell is beside every other.) What hangs on by a corner alone, or stands by itself inside another, is given to whoever is round it.
  for (const y of [0, h - 1]) { const many = new Map(); for (let x = 0; x < w; x += 1) many.set(whose[y * w + x], (many.get(whose[y * w + x]) || 0) + 1); const own = [...many].sort((a, b) => b[1] - a[1])[0][0]; for (let x = 0; x < w; x += 1) whose[y * w + x] = own; }
  for (let turn = 0; turn < 4; turn += 1) {
    const piece = new Int32Array(w * h).fill(-1), all = [];
    for (let from = 0; from < w * h; from += 1) { if (piece[from] >= 0) continue; const id = all.length, own = whose[from], stack = [from]; let size = 0; piece[from] = id; while (stack.length) { const at = stack.pop(), y = Math.floor(at / w), x = at % w; size += 1; for (const to of [y * w + ((x + 1) % w), y * w + ((x + w - 1) % w), y ? at - w : -1, y < h - 1 ? at + w : -1]) if (to >= 0 && piece[to] < 0 && whose[to] === own) { piece[to] = id; stack.push(to); } } all.push({ own, size }); }
    const main = new Map(); all.forEach((one, id) => { if (!main.has(one.own) || all[main.get(one.own)].size < one.size) main.set(one.own, id); }); let any = false;
    for (let pass = 0; pass < 400; pass += 1) { let left = false; for (let at = 0; at < w * h; at += 1) { if (main.get(whose[at]) === piece[at]) continue; left = any = true; const y = Math.floor(at / w), x = at % w; for (const to of [y * w + ((x + 1) % w), y * w + ((x + w - 1) % w), y ? at - w : -1, y < h - 1 ? at + w : -1]) if (to >= 0 && main.get(whose[to]) === piece[to]) { whose[at] = whose[to]; piece[at] = piece[to]; break; } } if (!left) break; }
    if (!any) break;
  }
  yield;
  // --- The borders, as walks along the corners of the cells. A step from corner to corner has a land on its left and another on its right.
  const cellAt = (x, y) => (y < 0 ? whose[0] : y >= h ? whose[(h - 1) * w] : whose[y * w + ((x + w) % w)]), corner = (x, y) => y * w + ((x + w) % w), steps = new Map();
  const add = (a, b, left, right) => { if (!steps.has(a)) steps.set(a, []); steps.get(a).push({ to: b, left, right, used: false }); };
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const own = cellAt(x, y), east = cellAt(x + 1, y), south = cellAt(x, y + 1);
    if (own !== east) { const top = corner(x + 1, y), foot = corner(x + 1, y + 1); add(foot, top, own, east); add(top, foot, east, own); }
    if (own !== south && y < h - 1) { const west = corner(x, y + 1), e = corner(x + 1, y + 1); add(west, e, own, south); add(e, west, south, own); }
  }
  const meets = (at) => steps.get(at).length !== 2, spot = (at) => onBall((((at % w) / w) - 0.5) * 360, (0.5 - Math.floor(at / w) / h) * 180), arcs = [], found = [];
  const walk = (from, first) => { const points = [from], { left, right } = first; let step = first, at = from; for (;;) { step.used = true; const back = steps.get(step.to).find((one) => one.to === at && one.left === right && one.right === left && !one.used); if (back) back.used = true; at = step.to; points.push(at); if (meets(at) || at === from) break; step = steps.get(at).find((one) => !one.used && one.left === left && one.right === right); if (!step) break; } found.push({ points, left, right }); };
  for (const [at, all] of steps) if (meets(at)) for (const one of all) if (!one.used) walk(at, one);
  for (const [at, all] of steps) for (const one of all) if (!one.used) walk(at, one);
  yield;
  for (const { points } of found) {
    // The stairs of the cells made smooth, its two ends where they are, and then no more points than its shape needs.
    const round = points[0] === points.at(-1); let line = points.map(spot);
    for (let turn = 0; turn < 10; turn += 1) line = line.map((one, n) => { if (!round && (!n || n === line.length - 1)) return one; const a = line[n ? n - 1 : line.length - 2], b = line[n < line.length - 1 ? n + 1 : 1]; return unit([a[0] + b[0] + 2 * one[0], a[1] + b[1] + 2 * one[1], a[2] + b[2] + 2 * one[2]]); });
    const keep = new Uint8Array(line.length); keep[0] = keep[line.length - 1] = 1; const off = (p, a, b) => { const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], size = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2, t = size ? Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / size)) : 0; return Math.hypot(p[0] - a[0] - ab[0] * t, p[1] - a[1] - ab[1] * t, p[2] - a[2] - ab[2] * t); };
    const cut = (a, b) => { let far = 0, at = -1; for (let n = a + 1; n < b; n += 1) { const d = off(line[n], line[a], line[b]); if (d > far) { far = d; at = n; } } if (far > near * RAD) { keep[at] = 1; cut(a, at); cut(at, b); } };
    if (round) { const mid = Math.floor(line.length / 2); keep[mid] = 1; cut(0, mid); cut(mid, line.length - 1); } else cut(0, line.length - 1);
    arcs.push(line.filter((_, n) => keep[n]).flatMap((one) => [Math.round(toLng(one) * 100) / 100, Math.round(toLat(one) * 100) / 100]));
  }
  const rings = seeds.map((_, own) => {
    const all = found.flatMap(({ points, left, right }, n) => [...(left === own ? [{ n, from: points[0], to: points.at(-1) }] : []), ...(right === own ? [{ n: -1 - n, from: points.at(-1), to: points[0] }] : [])]), loops = [];
    while (all.length) { const loop = [all.shift()]; while (loop.at(-1).to !== loop[0].from) { const at = all.findIndex(({ from }) => from === loop.at(-1).to); if (at < 0) break; loop.push(all.splice(at, 1)[0]); } loops.push(loop.map(({ n }) => n)); }
    return loops;
  });
  return { arcs, rings, beside: seeds.map((_, own) => [...new Set(found.flatMap(({ left, right }) => (left === own ? [right] : right === own ? [left] : [])))].sort((a, b) => a - b)), whose };
}
