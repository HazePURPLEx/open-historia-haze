// How the eyes shut, worked out for the face they are in: every point of a lid turns about its eyeball until the upper edge meets the lower one, whatever the
// eyes' size, shape and place. The movements that came with the body were made for one face only. Pure numbers, no three.js.
const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** A line through points given by rising x, read at x (level beyond its ends). */
const read = (xs, ys, x) => { const n = xs.length; if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1]; let i = 1; while (xs[i] < x) i += 1; const k = (x - xs[i - 1]) / (xs[i] - xs[i - 1] || 1); return ys[i - 1] + (ys[i] - ys[i - 1]) * k; };

/** Which points and triangles an eye's shutting can move: once for each body, as it was made. `side`: 1 left, -1 right. */
const reach = (data, tri, side, eye) => {
  const P = data.pos, n = P.length / 3, on = new Uint8Array(n), ids = [], lash = [], first = n - (data.lashOn?.length ?? 0); for (let i = 0; i < n; i += 1) { if (P[i * 3] * side <= 0) continue; if (i >= first) { lash.push(i); on[i] = 1; } else if (Math.hypot(P[i * 3] - eye[0], P[i * 3 + 1] - eye[1], P[i * 3 + 2] - eye[2]) < .045 && !data.apart?.[i]) { ids.push(i); on[i] = 1; } }
  const near = []; for (let t = 0; t < tri.length; t += 3) if (on[tri[t]] || on[tri[t + 1]] || on[tri[t + 2]]) near.push(tri[t], tri[t + 1], tri[t + 2]); return { ids, lash, first, tri: Uint32Array.from(near), on: Uint32Array.from(new Set([...near, ...ids, ...lash])), counts: on };
};
/** Where the upper and the lower edge go, as angles round the eyeball, from where they are (`u`, `l`): shut, narrowed as in a smile, opened wide. */
const WAYS = { shut: (u, l) => { const m = l + .1 * (u - l); return [m, m]; }, narrow: (u, l) => [u - .05 * (u - l), l + .32 * (u - l)], stare: (u, l) => [u + .24 * (u - l), l - .05 * (u - l)] };
const facing = (pos, r, out) => {
  const { tri, on, counts } = r; for (const i of on) out[i * 3] = out[i * 3 + 1] = out[i * 3 + 2] = 0; for (let t = 0; t < tri.length; t += 3) { const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const p of [a, b, c]) { out[p] += x; out[p + 1] += y; out[p + 2] += z; } }
  for (const i of on) if (counts[i]) { const o = i * 3, l = Math.hypot(out[o], out[o + 1], out[o + 2]); if (l > 1e-20) { out[o] /= l; out[o + 1] /= l; out[o + 2] /= l; } } return out;
};
/** What the lids of one eye do in this figure: { shut, narrow, stare }, each { move, turn } for every point (where it goes, how its facing changes; only the points in `on` do either), or null where the lids aren't known or are as they were. */
export const lids = (figure, side, ways = Object.keys(WAYS), loose = false) => {
  const { data, pos } = figure, up = data[side > 0 ? "lidUL" : "lidUR"], low = data[side > 0 ? "lidDL" : "lidDR"]; if (!up || !low || !data.lashOn) return null;
  const at = figure.eyes[side > 0 ? "left" : "right"], h = figure.own.head, c = [0, 1, 2].map((i) => at[i] + h[i]), key = side > 0 ? "lidL" : "lidR", rest = data.meta.eyes[side > 0 ? "left" : "right"].at, r = (data.near ??= {})[key] ??= reach(data, figure.tri, side, rest);
  const line = (ids) => { const l = [...ids].map((i) => [(pos[i * 3] - c[0]) * side, Math.atan2(pos[i * 3 + 1] - c[1], pos[i * 3 + 2] - c[2])]).sort((a, b) => a[0] - b[0]); return [l.map((p) => p[0]), l.map((p) => p[1])]; }, [ux, ut] = line(up), [lx, lt] = line(low);
  // (Only done again when an edge has moved by more than can be seen: a twentieth of a millimetre, and six times that while a slider is still being pulled, `loose`: at rest a lid is only a little way down.)
  const mark = [...ux, ...at.map((v) => v * .1), ...ut.map((v) => v * .012), ...lt.map((v) => v * .012)], was = (figure.lids ??= {})[key], most = loose ? 3e-4 : 5e-5; if (was?.length === mark.length && mark.every((v, i) => Math.abs(v - was[i]) < most)) return null; figure.lids[key] = mark;
  const big = Math.max(1, (figure.eyeSize?.[side > 0 ? "left" : "right"] || 0) / data.meta.eyes[side > 0 ? "left" : "right"].r);   // (a larger eye has larger lids: they shut as far from its middle as they reach)
  const still = data.meta.ends.find((e) => e.scan && e.face === figure.face)?.lively ? .27 : .72;   // (how far over the lid's edge the skin goes with it. Where the brow lies close over a large eye it stays out of that, or a blink creased it)
  const mid = (ux[0] + ux.at(-1)) / 2, a = facing(pos, r, new Float32Array(pos.length));
  return Object.fromEntries(ways.map((way) => {
    const move = new Float32Array(pos.length), much = new Float32Array(pos.length / 3), to = WAYS[way];
    const turned = (i) => {   // how far round the eyeball this point goes
      const x = (pos[i * 3] - c[0]) * side, y = pos[i * 3 + 1] - c[1], z = pos[i * 3 + 2] - c[2], far = Math.hypot(y, z), t = Math.atan2(y, z), tu = read(ux, ut, x), tl = read(lx, lt, x), [gu, gl] = to(tu, tl), top = tu + still, end = tl - .55;
      const near = soft(.026 * big, .017 * big, Math.abs(x - mid)) * (z > -.002 ? 1 : 0) * soft(.0285 * big, .019 * big, far); if (!near || t > top || t < end) return 0; return ((t >= (tu + tl) / 2 ? gu + (t - tu) * (top - gu) / (top - tu) : gl - (tl - t) * (gl - end) / (tl - end)) - t) * near;
    };
    const go = (i, d) => { if (!d) return; const y = pos[i * 3 + 1] - c[1], z = pos[i * 3 + 2] - c[2], C = Math.cos(d), S = Math.sin(d); move[i * 3 + 1] = y * C + z * S - y; move[i * 3 + 2] = z * C - y * S - z; };
    for (const i of r.ids) go(i, much[i] = turned(i)); for (const i of r.lash) { const d = much[data.lashOn[i - r.first]]; if (d) go(i, d); }
    const on = new Float32Array(pos.length); for (const i of r.on) for (let c = i * 3; c < i * 3 + 3; c += 1) on[c] = pos[c] + move[c]; const turn = facing(on, r, new Float32Array(pos.length)); for (const i of r.on) for (let c = i * 3; c < i * 3 + 3; c += 1) turn[c] -= a[c]; return [way, { move, turn, on: r.on }];
  }));
};
/** Shutting one eye alone. */
export const shut = (figure, side) => lids(figure, side, ["shut"])?.shut ?? null;
/** 255 for each drawn corner of a lash that hangs on the lower lid. */
export const lowLashes = (data) => {
  const out = new Uint8Array(data.lashV.length); if (!data.lashOn || !data.lidUL) return out; const P = data.pos, first = P.length / 3 - data.lashOn.length, near = (ids, i) => { let best = 9; for (const j of ids) best = Math.min(best, Math.hypot(P[j * 3] - P[i * 3], P[j * 3 + 1] - P[i * 3 + 1], P[j * 3 + 2] - P[i * 3 + 2])); return best; };
  const low = new Map(); for (let c = 0; c < out.length; c += 1) { const i = data.lashOn[data.lashV[c] - first]; if (!low.has(i)) { const [u, d] = P[i * 3] > 0 ? [data.lidUL, data.lidDL] : [data.lidUR, data.lidDR]; low.set(i, near(d, i) < near(u, i)); } if (low.get(i)) out[c] = 255; } return out;
};
