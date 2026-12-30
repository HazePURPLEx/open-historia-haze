// How a whole head (heads.js) sits on the body as it is now: its neck led onto our skin, its bones, its sliders. Pure numbers, no three.js, so that what takes long can be done beside the page (opened.js).
import { atOnce } from "./steps.js"; import { reshape } from "./head-shape.js"; import { BUILD, across } from "./build.js";

const hold = (v) => Math.min(1, Math.max(0, v)), soft = (a, b, x) => { const k = hold((x - a) / (b - a)); return k * k * (3 - 2 * k); };
// Files measure in half the distance between the eyes (u). UNIT: how much that is on somebody 168 cm tall (a woman) or 180 (a man); CHIN: how far below the neck's last joint the chin is.
const TALL = { her: 1.68, him: 1.8 }, UNIT = { her: .02864, him: .0312 }, CHIN = .06767, OWN = .08807, CUT = .012, BAND = .040, FADE = .010, LEAD = .046, LIFT = { her: .009, him: 0 };   // (LIFT: how much higher a face put together stands, or her chin was down on the collarbones.)

const SOFTLY = [-.020, -.012, -.004, .004, .012, .020];   // (metres above and below a corner of the neck: how it bends is the middle of how each of these would)

/** Where our neck's skin is, seen from its middle: `at(angle, y)`, how far out. From the triangles round the neck, cut level at some heights. */
export const neckOf = (pos, tri, low, high, x0, z0, most = .11) => {
  const ROWS = 14, ROUND = 72, out = new Float32Array(ROWS * ROUND), step = (high - low) / (ROWS - 1), near = []; for (let t = 0; t < tri.length; t += 3) { let lo = 9, hi = -9, wide = 0; for (let c = 0; c < 3; c++) { const p = tri[t + c] * 3; lo = Math.min(lo, pos[p + 1]); hi = Math.max(hi, pos[p + 1]); wide = Math.max(wide, Math.hypot(pos[p] - x0, pos[p + 2] - z0)); } if (hi > low - .001 && lo < high + .001 && wide < most) near.push(t); }
  for (let r = 0; r < ROWS; r++) {
    const y = low + r * step; for (const t of near) {
      const cut = []; for (let c = 0; c < 3; c++) { const a = tri[t + c] * 3, b = tri[t + (c + 1) % 3] * 3, p = pos[a + 1] - y, q = pos[b + 1] - y; if (p < 0 === q < 0) continue; const k = p / (p - q); cut.push([pos[a] + (pos[b] - pos[a]) * k - x0, pos[a + 2] + (pos[b + 2] - pos[a + 2]) * k - z0]); } if (cut.length < 2) continue;
      const [[ax, az], [bx, bz]] = cut; let from = Math.atan2(ax, az), to = Math.atan2(bx, bz); if (to - from > Math.PI) to -= 2 * Math.PI; if (from - to > Math.PI) from -= 2 * Math.PI; const lo = Math.min(from, to), hi = Math.max(from, to);
      for (let i = Math.ceil(lo / (2 * Math.PI) * ROUND); i <= hi / (2 * Math.PI) * ROUND; i++) { const a = i / ROUND * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a), dx = bx - ax, dz = bz - az, den = s * dz - c * dx; if (Math.abs(den) < 1e-9) continue; const far = (ax * dz - az * dx) / den, o = r * ROUND + ((i % ROUND) + ROUND) % ROUND; if (far > out[o]) out[o] = far; }
    }
    for (let i = 0; i < ROUND; i++) if (!out[r * ROUND + i]) out[r * ROUND + i] = out[r * ROUND + (i + ROUND - 1) % ROUND] || (r ? out[(r - 1) * ROUND + i] : 9);   // (9: nothing is there)
  }
  return (a, y) => { const v = Math.min(ROWS - 1.001, Math.max(0, (y - low) / step)), r = v | 0, f = v - r, q = (a / (2 * Math.PI) * ROUND + ROUND * 2) % ROUND, i = q | 0, g = q - i, j = (i + 1) % ROUND, one = (k) => out[k * ROUND + i] * (1 - g) + out[k * ROUND + j] * g; return one(r) * (1 - f) + one(r + 1) * f; };
};

/** The head on this body as it is now: { pos, si, sw (every corner, on the body's own bones), lies (the places of the face, in the head's own space), sunk(y, x) } and what was cut where.
    Nothing of the face changes: only the neck, below the jaw, is led onto the skin of ours. `hung`: the bones of the last time, where only the shape has changed a little. `shape`: our face's sliders as they are set on this head (head-shape.js); `turn` is how each corner faces; `low`: how much it is neck, and goes over into the body's (colour, light, depth), and none of the face. */
export const fitHead = (...of) => atOnce(fitting(...of));
/** The same a little at a time: next() until it is done. */
export const fitting = function* (figure, head, hung = null, shape = null) {
  const { data: H } = head, { meta } = H, f = figure, B = f.data.meta.bones, J = (n) => { const o = B.indexOf(n) * 6; return [f.joints[o], f.joints[o + 1], f.joints[o + 2]]; }, k = (1 + .35 * (f.inner - TALL[meta.who])) * f.grown, unit = UNIT[meta.who] * k * (meta.size ?? 1), down = (.25 - meta.at.chin[1]) * unit / k, own = ["neck01", "neck02", "neck03", "head"], [n1, n2, n3, hd] = own.map(J), tall = (hd[1] - n1[1]) / .108;
  const cut = n1[1] + CUT * tall, band = BAND * tall, fade = FADE * tall, eye = hd[1] + (down - CHIN) * k, lift = head.mixed ? LIFT[meta.who] * k : 0, D = f.data, near = [];
  // (a very thick neck runs out into the shoulders before it: then as far out as that skin goes, or it stands round the head's as a step)
  let half = 0; for (const v of D.bodyV) { const p = v * 3; if (Math.abs(D.pos[p]) < .11 && Math.abs(f.pos[p + 1] - cut - .012 * k) < .006) half = Math.max(half, Math.abs(f.pos[p])); } const most = Math.max(.11, half + .035), nearer = Math.max(.08, half - .01); for (const v of D.bodyV) { const p = v * 3; if (f.pos[p + 1] > cut - .03 && f.pos[p + 1] < cut + band + .02 && Math.abs(f.pos[p]) < nearer) near.push(v); }
  let front = -9, back = 9; for (const v of near) if (Math.abs(f.pos[v * 3 + 1] - cut) < .012) { front = Math.max(front, f.pos[v * 3 + 2]); back = Math.min(back, f.pos[v * 3 + 2]); } const z0 = (front + back) / 2;
  const skin = D.neckTri ??= (() => { const T = [], Y = D.joints[B.indexOf("neck01") * 6 + 1]; for (let t = 0; t < D.bodyI.length; t += 3) { const p = D.bodyV[D.bodyI[t]] * 3; if (D.pos[p + 1] > Y - .06 && D.pos[p + 1] < Y + .13 && Math.abs(D.pos[p]) < .11) T.push(D.bodyV[D.bodyI[t]], D.bodyV[D.bodyI[t + 1]], D.bodyV[D.bodyI[t + 2]]); } return T; })(), neck = neckOf(f.pos, skin, cut - .005, cut + band * .6, 0, z0, most);
  const n = H.pos.length / 3, pos = new Float32Array(n * 3), si = hung?.si ?? new Uint8Array(n * 4), sw = hung?.sw ?? new Uint8Array(n * 4), ties = hung?.ties ?? [], low = new Uint8Array(n), plain = new Uint8Array(n), jaw = (y, z) => soft(-.022, .004, (y - eye) / k + down - OWN + .0384 + Math.max(0, .007 + .75 * z / k));   // (the jaw and all above it: a slope from under the chin up to the ear)
  const up = lift ? (y, z) => y + lift * Math.max(jaw(y, z + .012), soft(cut, cut + .036 * k, y)) : (y) => y;   // (all of the face goes up; the neck is drawn out between it and the cut)
  // from where the two meet up to the jaw our neck goes over into hers, evenly: whatever hers does on the way (some spread out into the shoulders there, some are straight), there is no step in it
  const from = cut + fade, top = from + LEAD * tall, ringed = (() => { const N = 48, sum = new Float32Array(N), many = new Float32Array(N), at = (a) => (a / (2 * Math.PI) * N + N * 2) % N; for (let i = 0; i < n; i++) { const o = i * 3, low = H.pos[o + 1] * unit + eye, x = H.pos[o] * unit, z = H.pos[o + 2] * unit, r = Math.hypot(x, z); if (Math.abs(up(low, z) - top) > .006 * k || r > .07 * k || jaw(low, z + .012) > .6) continue; const q = Math.round(at(Math.atan2(x, z))) % N; sum[q] += r; many[q]++; }
    const own = sum.map((v, q) => { let r = 0, m = 0; for (let e = 0; e < N / 2 && m < 3; e++) for (const j of e ? [q - e, q + e] : [q]) { const i = (j + N) % N; r += sum[i]; m += many[i]; } return m ? r / m : neck(q / N * 2 * Math.PI, from); }), even = own.map((v, q) => (own[(q + N - 1) % N] + 2 * v + own[(q + 1) % N]) / 4); return (a) => { const q = at(a), i = q | 0, f = q - i; return even[i % N] * (1 - f) + even[(i + 1) % N] * f; }; })();
  const ours = own.map((n) => B.indexOf(n));
  // the twelve corners of our own skin that are nearest to a place, nearest first: [how far (squared), which]
  // (they are kept by boxes of a centimetre, and gone through box by box outwards till no nearer one can come: of two as far away the first in `near` comes first)
  const BOX = .01, least = [9, 9, 9], wide = [1, 1, 1], boxOf = (v, c) => Math.floor((f.pos[v * 3 + c] - least[c]) / BOX); for (const v of near) for (let c = 0; c < 3; c++) least[c] = Math.min(least[c], f.pos[v * 3 + c]); for (const v of near) for (let c = 0; c < 3; c++) wide[c] = Math.max(wide[c], boxOf(v, c) + 1);
  const [X, Y, Z] = wide, first = new Uint32Array(X * Y * Z + 1), row = new Uint32Array(near.length), skinAt = new Float32Array(near.length * 3), far = new Float64Array(12), which = new Int32Array(12), cell = Uint32Array.from(near, (v) => (boxOf(v, 0) * Y + boxOf(v, 1)) * Z + boxOf(v, 2)); for (const q of cell) first[q + 1]++; for (let q = 0; q < X * Y * Z; q++) first[q + 1] += first[q]; { const to = first.slice(); cell.forEach((q, j) => { const at = to[q]++; row[at] = j; for (let c = 0; c < 3; c++) skinAt[at * 3 + c] = f.pos[near[j] * 3 + c]; }); }
  const nearest = (x, y, z) => {
    let m = 0; const bx = Math.floor((x - least[0]) / BOX), by = Math.floor((y - least[1]) / BOX), bz = Math.floor((z - least[2]) / BOX), most = Math.max(bx, X - 1 - bx, by, Y - 1 - by, bz, Z - 1 - bz);
    for (let r = 0; r <= most && !(m === 12 && far[11] < ((r - 1) * BOX) ** 2); r++) for (let a = Math.max(0, bx - r); a <= Math.min(X - 1, bx + r); a++) for (let b = Math.max(0, by - r); b <= Math.min(Y - 1, by + r); b++) {
      const edge = a === bx - r || a === bx + r || b === by - r || b === by + r, step = edge || !r ? 1 : 2 * r; for (let c = bz - r; c <= bz + r; c += step) { if (c < 0 || c >= Z) continue;   // (only the boxes of this round: those inside were gone through)
        for (let j = first[(a * Y + b) * Z + c], e = first[(a * Y + b) * Z + c + 1]; j < e; j++) { const o = j * 3, d = (skinAt[o] - x) ** 2 + (skinAt[o + 1] - y) ** 2 + (skinAt[o + 2] - z) ** 2, own = row[j]; if (m === 12 && (d > far[11] || (d === far[11] && own > which[11]))) continue; let q = m < 12 ? m++ : 11; while (q && (far[q - 1] > d || (far[q - 1] === d && which[q - 1] > own))) { far[q] = far[q - 1]; which[q] = which[q - 1]; q--; } far[q] = d; which[q] = own; } } }
    return Array.from({ length: m }, (_, j) => [far[j], near[which[j]]]);
  };
  for (let i = 0; i < n; i++) {
    if (i % 256 === 0) yield; const o = i * 3; let x = H.pos[o] * unit, y = H.pos[o + 1] * unit + eye, z = H.pos[o + 2] * unit; const face = i >= (H.skinned ?? n) ? 1 : jaw(y, z + .012), r = Math.hypot(x, z); y = i >= (H.skinned ?? n) ? y + lift : up(y, z);
    if (y < top + fade && y > cut - .03 && r < .09 * k) {
      // (it leaves our skin the way that was going, and comes round into hers: a corner there shows in the outline, beside the shoulders most)
      const a = Math.atan2(x, z), t = hold((y - from) / (top - from)), base = y < from ? neck(a, y) : neck(a, from), go = y < from ? 0 : ringed(a) - base, goes = (neck(a, from) - neck(a, from - fade * .4)) / (fade * .4) * (top - from), way = go < 0 ? Math.min(0, Math.max(3 * go, goes)) : Math.max(0, Math.min(3 * go, goes));
      const to = base + go * t * t * (3 - 2 * t) + way * t * (1 - t) ** 2, w = (1 - face * soft(-.020, .004, z)) * (1 - soft(from + (top - from) * .5, top + fade, y)), q = 1 + w * ((to + (.0002 + .0005 * soft(cut, from, y)) * (1 - t)) / r - 1); x *= q; z *= q; }
    pos[o] = x; pos[o + 1] = y; pos[o + 2] = z + z0; low[i] = 255 * (1 - face) * (1 - soft(cut + fade * .8, cut + fade * 6, y)); plain[i] = 255 * (1 - face) * (1 - soft(top, top + fade * 2, y)); if (hung) continue;
    // it bends with the neck: by height, all that is face with the head alone, and near the cut as the skin of the body there does
    if (face === 1 && y > cut + band * 1.5) { si[i * 4] = ours[3]; sw[i * 4] = 255; continue; }   // (most of them: the face, the skull)
    // (what a corner has at its own height goes over into the next bone's softly: the middle of what it would have a little above and below, or the skin of the nape folds at each joint)
    const low1 = 1 - soft(cut + fade * 1.5, cut + band * 1.5, y), sum = new Map(), add = (b, w) => { if (w > 0) sum.set(b, (sum.get(b) || 0) + w); }, at = (e) => ours[e];
    for (const e of SOFTLY) { const h = y + e * k; let t = h < n2[1] ? 1 + (h - n2[1]) / (n2[1] - n1[1]) : h < n3[1] ? 1 + (h - n2[1]) / (n3[1] - n2[1]) : 2 + (h - n3[1]) / .030; t += (3 - Math.min(3, t)) * face; t = Math.min(3, Math.max(0, t)); const a = Math.floor(Math.min(t, 2.999)); add(at(a), (1 - t + a) * (1 - low1) / SOFTLY.length); add(at(a + 1), (t - a) * (1 - low1) / SOFTLY.length); }
    if (low1 > 0) { const c = nearest(x, y, pos[o + 2]); const tied = c.slice(0, 3).map(([d, v]) => [v, 1 / (d + 1e-7)]), sum3 = tied[0][1] + tied[1][1] + tied[2][1]; if (face < 1) ties.push([i, (lift ? 1 - soft(cut, cut + fade * 1.8, y) : low1) * (1 - face), tied.map(([v, e]) => [v, e / sum3])]);
      const wide = .010 * k * soft(cut + fade, cut + fade * 2.5, y); let all = 0; c.forEach((e, j) => { all += e[2] = (j < 3 ? 1 : wide / (.010 * k)) / (e[0] + 1e-7 + wide * wide); }); for (const [, v, e] of c)   // (higher up, as all the skin round there does)
        for (let j = 0; j < 4; j++) { const b = D.si[v * 4 + j], q = low1 * e / all * D.sw[v * 4 + j] / 255, up = ours.includes(b) ? 0 : soft(0, .25, 1 - low1); add(b, q * (1 - up)); add(at(0), q * up); } }   // (the back's share goes to the lowest of the neck's own bones)
    const by = [...sum].sort((p, q) => q[1] - p[1]), least = (by[4]?.[1] ?? 0) * (1 - low1 ** 4), l = by.slice(0, 4).map(([b, w]) => [b, w - least]), all = l.reduce((s, e) => s + e[1], 0);   // (four bones at most: the fifth goes out as the fourth comes in, or the skin creases where they change places as the neck bends)
    let left = 255; l.forEach(([b, w], j) => { const v = j === l.length - 1 ? left : Math.min(left, Math.round(w / all * 255)); si[i * 4 + j] = b; sw[i * 4 + j] = v; left -= v; }); if (left) sw[i * 4] += left;
  }
  const lies = Object.fromEntries(Object.entries(meta.at).map(([name, [x, y, z]]) => [name, [x * unit, y * unit + eye + lift - hd[1], z * unit + z0 - hd[2]]]));
  yield; let turn = shape && reshape(D, H, shape, pos, lies, hd, k);   // (the sliders set on this head)
  // the neck of a face put together is drawn out, and there are few corners in it: it is turned straight outwards, evenly, or what looked down under the chin is dark in streaks
  if (H.nor && lift) { turn ??= Int8Array.from(H.nor); for (let i = 0; i < n; i++) { const o = i * 3, w = plain[i] / 255; if (!w) continue; const x = pos[o], z = pos[o + 2] - z0, r = Math.hypot(x, z) || 1, v = [x / r, -.12, z / r].map((a, c) => a * w + turn[o + c] / 127 * (1 - w)), l = Math.hypot(...v) || 1; for (let c = 0; c < 3; c++) turn[o + c] = Math.round(v[c] / l * 127); } }
  yield;
  // near the cut it is turned as the skin of the body there is, or the light would stop at the edge
  if (H.nor) { turn ??= Int8Array.from(H.nor); for (const [i, w, on] of ties) { const o = i * 3, v = [0, 0, 0]; for (const [b, e] of on) for (let c = 0; c < 3; c++) v[c] += f.nor[b * 3 + c] * e; const l = Math.hypot(...v); if (l < .1) continue; for (let c = 0; c < 3; c++) v[c] = v[c] / l * w + turn[o + c] / 127 * (1 - w); const m = Math.hypot(...v) || 1; for (let c = 0; c < 3; c++) turn[o + c] = Math.round(v[c] / m * 127); } }
  return { pos, si, sw, ties, low, lies, cut, fade, band, unit, z0, half, turn, round: neckOf(pos, H.I, cut, cut + fade * 3, 0, z0, most), ...(H.skull && { skull: H.skull }) };   // (`round`: how far out this neck is, where the two go over into each other, and just above)
};

/** How wide her jaw is, for the neck to go by (`slimmer`, nape.js): { wide (metres, on somebody of the usual height), most (how much of that the neck may be) }; null for a man's. A face put together takes the neck most of them have. One worn as
    it was made keeps its own, but where that would be as wide as the jaw. */
export const jawOf = ({ mixed, data: H }) => {
  if (H.meta.who !== "her") return null; const unit = UNIT.her * (H.meta.size ?? 1), y = H.meta.at.chin[1] + .040 / unit, grown = BUILD.her.head / across("her", "neck02"); let wide = 0; for (let i = 0; i < H.pos.length; i += 3) if (Math.abs(H.pos[i + 1] - y) < .06 && H.pos[i + 2] > -.6) wide = Math.max(wide, Math.abs(H.pos[i])); return { wide: wide * 2 * unit * grown, most: mixed ? .83 : .95 };
};
