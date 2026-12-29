// Long hair lies on the shoulders, the chest and the back, and on whatever is worn there, never in it.
// The hair was grown to fall well over her as she is, so it is only moved out by what is in its way; and never point by point, or locks break and
// crumple where a shirt begins. What is needed at each place is found first, evened out over the hair round it, and then all the hair there goes
// out together, so that every lock keeps its bends and its place among the others.
// All in the resting pose: `hair` (n × 3) is changed in place; `surfaces` are [{ pos, nor }]; only what is below `top` (metres) counts.
// `lies` (n, if given) is filled with how much each point rests on her instead of swinging, 0 .. 1.
const CELL = .035, DEEP = .07, LIFT = .007, WIDE = .018, FINE = .006, ROUNDS = 3, EVEN = 3, ASIDE = .045;
const key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), c = (v) => Math.floor(v / CELL), ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const STEPS = 512, FADE = Float64Array.from({ length: STEPS * 5 + 3 }, (_, i) => Math.exp(-i / STEPS));   // (e to the minus 0 .. 5, looked up: this is asked some millions of times)
const SIDES = [1, -1, 1024, -1024, 1048576, -1048576];

export function drape(...all) { const work = draping(...all); let r = work.next(); while (!r.done) r = work.next(); return r.value; }
/** The same in small steps, each about a thousandth of a second: for long hair the whole is too much for one picture. `hair` is only right once it is done, and the surfaces have to stay as they are till then. */
export function* draping(hair, surfaces, top, lies = null, high = top, tris = null) {
  let low = Infinity; for (let i = 1; i < hair.length; i += 3) { if (hair[i] < low) low = hair[i]; if (lies) lies[(i - 1) / 3] = ease((top + .05 - hair[i]) / .12); }
  if (low > high) return 0;
  const open = tris && high - top < OVER;   // (over a hood or a roll neck, which stand up all round, it is laid from higher up anyway, and bends softly: `soon`, below)
  if (open) { const mid = middle(surfaces[0].pos, top); yield* rounder(hair, top, tris, 0, false, mid); yield* rounder(hair, top, tris, 2, false, mid); }
  const near = [], mid = middle(surfaces[0].pos, top); for (const s of surfaces) { near.push(nearTo(s, low - DEEP, high + .035)); yield; } const had = Float32Array.from(hair), go = [0, 0, 0], soon = .05 + Math.min(.04, high - top); let moved = 0;   // (`soon`: over how much of its way down it goes out: over a hood that is far, and more at once would be a fold)
  for (let round = 0; round < ROUNDS; round++) {
    // how far out the hair in each little box has to go, and which way: the most that any point of it needs
    const need = new Map(), seen = new Set(); let most = 0;
    for (let i = 0; i < hair.length; i += 3) {
      const x = hair[i], y = hair[i + 1], z = hair[i + 2]; if (y > high) continue;
      const k = key(Math.round(x / WIDE), Math.round(y / WIDE), Math.round(z / WIDE)); let v = need.get(k); if (!v) need.set(k, v = [0, 0, 0, 0]);
      const own = (Math.round(x / FINE) + 512) * 1048576 + (Math.round(y / FINE) + 512) * 1024 + Math.round(z / FINE) + 512; if (seen.has(own)) continue; seen.add(own); if (!(seen.size & 127)) yield;   // (the locks lie close: one point in every few millimetres speaks for those beside it)
      let far = 0, nx = 0, ny = 0, nz = 0; for (const s of near) { const d = s(x, y, z, go), w = LIFT - d; if (w > far) { far = w; [nx, ny, nz] = go; } }
      if (far > 0) { v[0] += nx * far; v[1] += ny * far; v[2] += nz * far; if (far > v[3]) v[3] = far; if (far > most) most = far; }
    }
    if (most < 5e-4) break;
    yield; let g = widened(need); for (let r = 0; r < EVEN; r++) { yield; g = evened(g); }
    for (let i = 0; i < hair.length; i += 3) {
      if (!(i % 9000)) yield; const y = hair[i + 1]; if (y > high) continue; const X = hair[i] / WIDE, Y = y / WIDE, Z = hair[i + 2] / WIDE, a = Math.floor(X), b = Math.floor(Y), e = Math.floor(Z); let px = 0, py = 0, pz = 0, W = 0;
      for (let q = 0; q < 8; q++) { const u = q & 1, v = q >> 1 & 1, w = q >> 2, m = g.get(key(a + u, b + v, e + w)); if (!m) continue; const s = (u ? X - a : 1 - X + a) * (v ? Y - b : 1 - Y + b) * (w ? Z - e : 1 - Z + e); px += m[0] * s; py += m[1] * s; pz += m[2] * s; W += s; }
      if (!(W > 0)) continue; const f = ease((high - y) / soon) / W; hair[i] += px * f; hair[i + 1] += py * f; hair[i + 2] += pz * f;
    }
  }
  if (open) { yield* sooner(hair, had, top, mid); yield* rounder(hair, top, tris, 2, true, mid); }
  for (let i = 0; i < hair.length; i += 3) if (Math.abs(hair[i] - had[i]) + Math.abs(hair[i + 1] - had[i + 1]) + Math.abs(hair[i + 2] - had[i + 2]) > 1e-4) moved++;
  return moved;
}

/** Hair that has to go far out starts on its way higher up: all of it within a few centimetres was a step, or a ledge, at the top of the shoulder. From the shoulder (`RISE` below `top`) upwards it goes out less and
 *  less, by no more than `SLOPE` of the way up, and up by no more than `STEEP`; where it is as gentle as that by itself nothing changes, nor further down. */
const ahead = (z) => ease((z + .05) / .06), SLOPE = .4, STEEP = .12, RISE = .08;
function* sooner(hair, had, top, mid) {
  const at = new Map(), from = Math.round((top - RISE) / WIDE); let high = -Infinity;
  for (let i = 0; i < hair.length; i += 3) { const b = Math.round(had[i + 1] / WIDE); if (b < from) continue; const k = key(Math.round(had[i] / WIDE), b, Math.round(had[i + 2] / WIDE)); let v = at.get(k); if (!v) at.set(k, v = [0, 0, 0, 0, b]); v[0] += hair[i] - had[i]; v[1] += hair[i + 1] - had[i + 1]; v[2] += hair[i + 2] - had[i + 2]; v[3]++; if (b > high) high = b; }
  yield; const rows = Array.from({ length: Math.max(0, high - from + 1) }, () => []); for (const [k, v] of at) { for (let e = 0; e < 3; e++) v[e] /= v[3]; rows[v[4] - from].push(k); }
  let more = new Map(), any = false; const far = new Map();
  for (const row of rows) for (const k of row) {
    const v = at.get(k); let x = 0, y = 0, z = 0, W = 0; for (let a = -1; a < 2; a++) for (let e = -1; e < 2; e++) { const q = far.get(k - 1024 + a * 1048576 + e); if (!q) continue; const w = (a ? 1 : 2) * (e ? 1 : 2); x += q[0] * w; y += q[1] * w; z += q[2] * w; W += w; }
    W ||= 1; const l = Math.hypot(x, z) / W, m = l - SLOPE * WIDE, u = y / W - STEEP * WIDE, to = [v[0], v[1], v[2]]; if (m > Math.hypot(v[0], v[2])) { to[0] = x / W * m / l; to[2] = z / W * m / l; any = true; } if (u > v[1]) { to[1] = u; any = true; }
    far.set(k, to); more.set(k, [to[0] - v[0], to[1] - v[1], to[2] - v[2]]);
  }
  if (!any) return; yield; more = evened(evened(more));
  for (let i = 0; i < hair.length; i += 3) { if (!(i % 9000)) yield; const m = between(more, had[i] / WIDE, had[i + 1] / WIDE, had[i + 2] / WIDE), f = ahead(had[i + 2] - mid); if (m && f > 0) { hair[i] += m[0] * f; hair[i + 1] += m[1] * f; hair[i + 2] += m[2] * f; } }
}
/** A lock that hangs straight down to the shoulder and turns there, forwards over it or backwards, had a corner in it, and so had a wave that turns just there. Here the way of its middle from her chin to her chest is
 *  evened out along it, for the locks beside her neck and in front of it; what hangs down her back stays as it hangs. `side` (0: to the side, 2: forwards), `out`: only ever away from her (once it lies on her already). */
const BEND = { slice: .01, over: .045, fine: .015, from: -.12, to: .16, soft: .06, wave: .5 };
function* rounder(hair, top, tris, side, out, mid) {
  const n = hair.length / 3, of = ends(tris, n), { slice, over, fine, from, to, soft, wave } = BEND, lo = Math.floor((top + from - over * 3) / slice), many = Math.ceil((to - from + over * 6) / slice) + 1, locks = new Map();
  for (let i = 0; i < n; i++) { const b = Math.round(hair[i * 3 + 1] / slice) - lo; if (b < 0 || b >= many) continue; let l = locks.get(of[i]); if (!l) locks.set(of[i], l = { z: new Float64Array(many), w: new Float64Array(many), low: 9, end: 0, ends: 0 }); if (hair[i * 3 + 1] > top + from && hair[i * 3 + 1] < top) { l.end += hair[i * 3 + 2]; l.ends++; } l.z[b] += hair[i * 3 + side]; l.w[b]++; if (hair[i * 3 + 1] < l.low) l.low = hair[i * 3 + 1]; }
  // (the middle at one height is known roughly: a row of points across a lock is not level. So its way evened out a little is held against the same evened out more.)
  yield; const bell = (wide) => Float64Array.from({ length: Math.ceil(wide * 2.5 / slice) + 1 }, (_, q) => Math.exp(-((q * slice / wide) ** 2) / 2)), more = bell(over), less = bell(fine); let done = 0;
  const at = (l, b, K) => { let W = 0, Z = 0, S = 0, SZ = 0, SS = 0; for (let q = 1 - K.length; q < K.length; q++) { const e = b + q; if (!(e >= 0 && e < many && l.w[e])) continue; const w = K[Math.abs(q)]; W += w; Z += w * l.z[e]; S += w * q; SZ += w * q * l.z[e]; SS += w * q * q; } const d = W * SS - S * S, slope = d > 1e-9 ? (W * SZ - S * Z) / d : 0; return [(Z - slope * S) / W, slope]; };
  for (const l of locks.values()) {
    const f = l.ends ? ahead(l.end / l.ends - mid) : 0; if (l.low > top || !(f > 0)) continue; for (let b = 0; b < many; b++) if (l.w[b]) l.z[b] /= l.w[b]; const go = l.go = new Float64Array(many);
    for (let b = 0; b < many; b++) { if (!l.w[b]) continue; const [there, slope] = at(l, b, more), m = (there - at(l, b, less)[0]) * (side ? 1 : wave) * f, y = (b + lo) * slice - top; if (!out || m * slope < 0) go[b] = m * ease((y - from) / soft) * ease((to - y) / soft); }
    if (!(++done & 31)) yield;
  }
  for (let i = 0; i < n; i++) { const l = locks.get(of[i]); if (!l?.go) continue; const y = hair[i * 3 + 1] / slice - lo, b = Math.floor(y); if (b < 1 || b > many - 3) continue; const k = y - b, here = (q) => (l.go[q - 1] + l.go[q] * 2 + l.go[q + 1]) / 4; hair[i * 3 + side] += here(b) * (1 - k) + here(b + 1) * k; if (!(i & 8191)) yield; }
}
/** Which way the hair runs and faces once it is laid ({ tan, nor }, as they came: 127 is one): it was still lit as it hung, and a bend that was no longer there stood out as a pale line. */
export function turned(tris, hung, hair, tan, nor) {
  const n = hung.length / 3, by = new Float32Array(n * 3), all = new Float32Array(n), out = { tan: Int8Array.from(tan), nor: Int8Array.from(nor) }, d = [0, 0, 0], A = [0, 0, 0];
  for (let t = 0; t < tris.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = tris[t + e] * 3, b = tris[t + (e + 1) % 3] * 3; let far = 0; for (let c = 0; c < 3; c++) { d[c] = hair[b + c] - hung[b + c] - hair[a + c] + hung[a + c]; far += Math.abs(d[c]); } const x = hung[b] - hung[a], y = hung[b + 1] - hung[a + 1], z = hung[b + 2] - hung[a + 2];
    for (const i of [a, b]) { const k = (x * tan[i] + y * tan[i + 1] + z * tan[i + 2]) / 127; all[i / 3] += k * k; if (far > 0) for (let c = 0; c < 3; c++) by[i + c] += d[c] * k; }   // (how much further each next point along it went than this one, by the metre)
  }
  for (let v = 0; v < n; v++) {
    const i = v * 3; if (!(all[v] > 0) || Math.abs(by[i]) + Math.abs(by[i + 1]) + Math.abs(by[i + 2]) < all[v] * .02) continue; let l = 0, k = 0, m = 0; const T = [0, 1, 2].map((c) => tan[i + c] / 127 + by[i + c] / all[v]); for (let c = 0; c < 3; c++) l += T[c] * T[c]; l = Math.sqrt(l); if (l < .05) continue;
    // (it faces the same way as before, turned as the lock is turned there: by the shortest way from the old direction to the new)
    for (let c = 0; c < 3; c++) { T[c] /= l; A[c] = tan[i + c]; k += A[c] * A[c]; } k = Math.sqrt(k) || 1; for (let c = 0; c < 3; c++) { A[c] /= k; m += A[c] * T[c]; } if (m < -.9) continue; let p = 0, q = 0; for (let c = 0; c < 3; c++) { p += (A[c] + T[c]) * nor[i + c]; q += A[c] * nor[i + c]; }
    for (let c = 0; c < 3; c++) { out.tan[i + c] = Math.round(T[c] * 127); out.nor[i + c] = Math.max(-127, Math.min(127, Math.round(nor[i + c] - (A[c] + T[c]) * p / (1 + m) + 2 * T[c] * q))); }
  }
  return out;
}
/** What stands in the boxes round a place, evened out between them; null where there are none. */
function between(g, X, Y, Z) {
  const a = Math.floor(X), b = Math.floor(Y), e = Math.floor(Z); let x = 0, y = 0, z = 0, W = 0;
  for (let q = 0; q < 8; q++) { const u = q & 1, v = q >> 1 & 1, w = q >> 2, m = g.get(key(a + u, b + v, e + w)); if (!m) continue; const s = (u ? X - a : 1 - X + a) * (v ? Y - b : 1 - Y + b) * (w ? Z - e : 1 - Z + e); x += m[0] * s; y += m[1] * s; z += m[2] * s; W += s; }
  return W > 0 ? [x / W, y / W, z / W] : null;
}

/** What hair is laid on, as it is seen from outside: { on, high } for `draping`. `on`: [{ pos, nor }], the body first; `top`: from where down hair is laid. Of cloth near the neck only the outside counts: not the side that
 *  faces the neck (the inside of a roll neck, or the underside of a collar, drew hair in, and the cloth stood out through it), nor her back under a hood. And what stands up round the neck, a hood or a roll neck, has hair laid on it
 *  from higher up (`high`), or it goes in to them there. */
const middle = (body, top) => { let z = 0, n = 0; for (let i = 0; i < body.length; i += 3) if (Math.abs(body[i + 1] - top) < .015 && Math.abs(body[i]) < .07) { z += body[i + 2]; n++; } return z / (n || 1); };   // (of her neck, from front to back)
const STANDS = .005, OVER = .075, INSIDE = .30, ROUND = .26, CLOTH = .015, SPOT = .02;
export function standing(on, top) {
  let high = top; for (const { pos } of on.slice(1)) for (let i = 1; i < pos.length; i += 3) if (pos[i] > high) high = pos[i];
  const z = middle(on[0].pos, top);
  const outside = ({ pos, nor, ...more }) => {
    const P = [], N = [], back = new Map(), spot = (i, a = 0, b = 0) => key(Math.round(pos[i] / SPOT) + a, Math.round(pos[i + 1] / SPOT) + b, 0), near = (i) => pos[i + 1] > top - INSIDE && Math.hypot(pos[i], pos[i + 2] - z) < ROUND, behind = (i) => nor[i + 2] < -.5 && pos[i + 2] < z && near(i);
    for (let i = 0; i < pos.length; i += 3) if (behind(i)) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = spot(i, a, b); back.set(k, Math.min(back.get(k) ?? 9, pos[i + 2])); }   // (how far back it reaches about there; where it goes round to the side it reaches further beside itself)
    for (let i = 0; i < pos.length; i += 3) { if (near(i) && pos[i] * nor[i] + (pos[i + 2] - z) * nor[i + 2] < 0) continue; if (behind(i) && pos[i + 2] > back.get(spot(i)) + CLOTH + SPOT * 1.5 * Math.abs(nor[i] / nor[i + 2])) continue; P.push(pos[i], pos[i + 1], pos[i + 2]); N.push(nor[i], nor[i + 1], nor[i + 2]); }
    return { ...more, pos: Float32Array.from(P), nor: Float32Array.from(N) }; };
  return { on: on.map((s, k) => (k ? outside(s) : s)), high: top + Math.min(1, (high - top) / STANDS) * (high + OVER - top) };
}

/** Which lock each point belongs to: the points that triangles join, by the lowest number among them. */
const known = new WeakMap(), ends = (tris, n) => { let of = known.get(tris); if (of) return of; of = Int32Array.from({ length: n }, (_, i) => i); const root = (i) => { while (of[i] !== i) i = of[i] = of[of[i]]; return i; }; for (let i = 0; i < tris.length; i += 3) { const a = root(tris[i]), b = root(tris[i + 1]), e = root(tris[i + 2]), m = Math.min(a, b, e); of[a] = of[b] = of[e] = m; } for (let i = 0; i < n; i++) of[i] = root(i); known.set(tris, of); return of; };

/** Locks that were grown inside her and could only be laid by going far to the side: they come out as loops beside the hair they belong under. Which points those are (1), or null when there are none.
 *  `below` (metres): only on her chest, from there down. On a bare shoulder all the ends of shorter hair go that far out together, and with them left out her ear and neck showed. */
export function aside(hung, hair, tris, below = Infinity) { const of = ends(tris, hair.length / 3), far = new Uint8Array(of.length); let any = false; for (let i = 0; i < of.length; i++) if (hung[i * 3 + 1] < below && Math.abs(hair[i * 3] - hung[i * 3]) > ASIDE) far[of[i]] = 1, any = true; return any ? far.map((_, i) => far[of[i]]) : null; }

/** Locks that were grown through the inside of her neck. Laid, they would come out of the front of a slim or a short one, as a band across the throat: from the neck down they are left out,
 *  and were never seen where they grew. (One that hangs down her back, and is in the back half of the neck all the way, comes out at the nape, under the rest: it stays, or braids part there and show her neck.) What of them is above it stays: nothing lays that, and it covers the crown (on a head that stands far forward, half the locks there run down through the neck).
 *  `body`: { pos, nor }; `root`: how high the neck's lowest bone is. Which points those are (1), or null when there are none. */
const NECK = { from: -.01, to: .06, wide: .06, deep: .015, room: .03, nape: -.35, half: .038, hangs: .10 };
export function throughNeck(hung, body, root, tris) {
  const P = [], N = []; for (let i = 0; i < body.pos.length; i += 3) { const y = body.pos[i + 1] - root; if (y > NECK.from - NECK.room && y < NECK.to + NECK.room && Math.abs(body.pos[i]) < NECK.wide + NECK.deep) { P.push(body.pos[i], body.pos[i + 1], body.pos[i + 2]); N.push(body.nor[i], body.nor[i + 1], body.nor[i + 2]); } }
  const of = ends(tris, hung.length / 3), out = new Uint8Array(of.length), ahead = new Float32Array(of.length).fill(-9), low = new Float32Array(of.length).fill(9); let any = false, back = 9;
  for (let q = 0; q < P.length; q += 3) if (Math.abs(P[q]) < .02 && P[q + 1] > root && P[q + 1] < root + NECK.to) back = Math.min(back, P[q + 2]);
  for (let i = 0; i < of.length; i++) { const l = of[i], y = hung[i * 3 + 1]; low[l] = Math.min(low[l], y); if (y < root + NECK.to) ahead[l] = Math.max(ahead[l], hung[i * 3 + 2]); }
  for (let i = 0; i < of.length; i++) {
    const x = hung[i * 3], y = hung[i * 3 + 1], z = hung[i * 3 + 2]; if (out[of[i]] || y < root + NECK.from || y > root + NECK.to || Math.abs(x) > NECK.wide) continue; let best = Infinity, n = 0;
    for (let q = 0; q < P.length; q += 3) { const d = (P[q] - x) ** 2 + (P[q + 1] - y) ** 2 + (P[q + 2] - z) ** 2; if (d < best) { best = d; n = q; } }
    if ((x - P[n]) * N[n] + (y - P[n + 1]) * N[n + 1] + (z - P[n + 2]) * N[n + 2] < -NECK.deep && (N[n + 2] > NECK.nape || ahead[of[i]] > back + NECK.half || low[of[i]] > root - NECK.hangs)) out[of[i]] = 1, any = true;
  }
  return any ? out.map((_, i) => (hung[i * 3 + 1] < root + NECK.to ? out[of[i]] : 0)) : null;
}

/** Hair that rests on her goes where that goes, not where her head goes: or with her head turned it is drawn through what it lay on. So from the chin down it follows, more and more, the bones that what is
 *  under it follows; asked at the corners of small boxes and evened out between them, so that locks stay whole. `skins`: [{ pos, I, W }], four bones to a point; `I`, `W`: the hair's own; `as`: which bone stands
 *  for which (an arm goes up from under it). Gives back the hair's new bones, in small steps as above. */
/** The middle of a plait at each height, for each point of it (n × 3): the whole width of it goes the same way, or it folds over itself where one side of it lies on her neck and the other on her shoulder.
 *  Plaits are what hangs lowest; one at each side, or one alone. What is no part of one stays where it is. */
const SLICE = .012;
export function middles(hair, of) {
  const n = of.length, low = new Float32Array(n).fill(9), high = new Float32Array(n).fill(-9), side = new Float32Array(n), many = new Uint32Array(n), out = Float32Array.from(hair); let least = 9;
  for (let i = 0; i < n; i++) { const l = of[i], y = hair[i * 3 + 1]; low[l] = Math.min(low[l], y); high[l] = Math.max(high[l], y); side[l] += hair[i * 3]; many[l]++; if (y < least) least = y; }
  const hangs = (l) => low[l] < least + .14, which = (l) => (side[l] / many[l] < 0 ? 0 : 1), sum = [new Map(), new Map()];
  for (let i = 0; i < n; i++) { const l = of[i]; if (!hangs(l)) continue; const m = sum[which(l)], q = Math.round(hair[i * 3 + 1] / SLICE), v = m.get(q) ?? [0, 0, 0]; v[0] += hair[i * 3]; v[1] += hair[i * 3 + 2]; v[2]++; m.set(q, v); }
  const mid = sum.map((m) => (q) => { let x = 0, z = 0, w = 0; for (let k = -2; k <= 2; k++) { const v = m.get(q + k); if (v) { const s = 3 - Math.abs(k); x += v[0] / v[2] * s; z += v[1] / v[2] * s; w += s; } } return [x / w, z / w]; }), known = [new Map(), new Map()], at = (s, q) => { let v = known[s].get(q); if (!v) known[s].set(q, v = mid[s](q)); return v; };
  for (let i = 0; i < n; i++) { const l = of[i]; if (!hangs(l)) continue; const s = which(l), y = hair[i * 3 + 1] / SLICE, q = Math.floor(y), a = at(s, q), b = at(s, q + 1), k = y - q; out[i * 3] = a[0] * (1 - k) + b[0] * k; out[i * 3 + 2] = a[1] * (1 - k) + b[1] * k; }
  return out;
}
/** `plaited`: it is one plait or two. `whole`: it is one with a head (`kept`, heads.js): then only what is below her ears goes with what it lies on, or it would come off her face as she turns. */
export function* following(hair, top, skins, I, W, as, tris, head, plaited = false, whole = false) {
  // (Only locks that come down to her shoulders: a lock that ends above them goes with her head, whole.)
  const of = ends(tris, hair.length / 3), down = new Float32Array(hair.length / 3).fill(9); for (let i = 0; i < of.length; i++) down[of[i]] = Math.min(down[of[i]], hair[i * 3 + 1]);
  const from = plaited ? middles(hair, of) : hair, HIGH = top + (whole ? .07 : .16), LONG = whole ? .12 : .26, UNDER = top - .02, rests = Float32Array.from({ length: hair.length / 3 }, (_, i) => ease((HIGH - hair[i * 3 + 1]) / LONG) * (whole ? 1 : ease((top + .03 - down[of[i]]) / .07)));
  const out = { I: Uint8Array.from(I), W: Uint8Array.from(W) }, box = .035, STEP = .03, at = new Map(), corners = new Map(), NB = as.length, sum = new Float64Array(NB); let low = Infinity, high = -Infinity; for (let i = 0; i < rests.length; i++) if (rests[i] > 0) { const y = hair[i * 3 + 1]; if (y < low) low = y; if (y > high) high = y; }
  if (!(high > low)) return out;
  skins.forEach(({ pos }, s) => { for (let i = 0; i < pos.length; i += 3) { const y = pos[i + 1]; if (y < low - .1 || y > high + .1) continue; const k = key(Math.floor(pos[i] / box), Math.floor(y / box), Math.floor(pos[i + 2] / box)); let l = at.get(k); if (!l) at.set(k, l = []); l.push(s, i); } }); yield;
  const corner = (a, b, c1) => {
    const x = a * STEP, y = Math.min(b * STEP, UNDER), z = c1 * STEP, X = Math.floor(x / box), Y = Math.floor(y / box), Z = Math.floor(z / box); let best = Infinity, found = null;
    for (let R = 1; R <= 3 && !(best <= (R - 1) * box); R++) { best = Infinity; found = []; for (let i = X - R; i <= X + R; i++) for (let j = Y - R; j <= Y + R; j++) for (let e = Z - R; e <= Z + R; e++) { const l = at.get(key(i, j, e)); if (l) for (let q = 0; q < l.length; q += 2) { const P = skins[l[q]].pos, o = l[q + 1], d = (P[o] - x) ** 2 + (P[o + 1] - y) ** 2 + (P[o + 2] - z) ** 2; if (d > (best + .06) ** 2) continue; found.push(d, l[q], o); if (d < best * best) best = Math.sqrt(d); } } }
    if (best === Infinity) return null; const wide = 2 * (.012 + best * .35) ** 2; sum.fill(0); let all = 0; for (let q = 0; q < found.length; q += 3) { const far = best * best - found[q]; if (far < wide * -4.6) continue; const w = Math.exp(far / wide); const S = skins[found[q + 1]], o = found[q + 2] / 3 * 4; for (let e = 0; e < 4; e++) { const v = S.W[o + e]; if (v) { sum[as[S.I[o + e]]] += v * w; all += v * w; } } }
    const r = []; for (let e = 0; e < NB; e++) if (sum[e] > all * .004) r.push(e, sum[e] / all); return r; };
  const own = new Float64Array(NB), used = []; let n = 0; const give = (g, v) => { if (!own[g]) used.push(g); own[g] += v; };
  for (let i = 0; i < rests.length; i++) {
    const f = rests[i]; if (!(f > 0)) continue; const x = from[i * 3] / STEP, y = from[i * 3 + 1] / STEP, z = from[i * 3 + 2] / STEP, a = Math.floor(x), b = Math.floor(y), e = Math.floor(z); let all = 0; for (const g of used) own[g] = 0; used.length = 0;
    for (let q = 0; q < 8; q++) { const u = q & 1, v = q >> 1 & 1, w = q >> 2, k = key(a + u, b + v, e + w); let r = corners.get(k); if (r === undefined) { corners.set(k, r = corner(a + u, b + v, e + w)); if (!(++n & 15)) yield; } if (!r) continue; const s = (u ? x - a : 1 - x + a) * (v ? y - b : 1 - y + b) * (w ? z - e : 1 - z + e); all += s; for (let t = 0; t < r.length; t += 2) give(r[t], r[t + 1] * s); }
    if (!(all > 0)) continue; for (const g of used) own[g] *= f / all; give(head, 1 - f);
    let left = 0; for (let t = 0; t < 4; t++) { let m = used[0]; for (const g of used) if (own[g] > own[m] || (own[g] === own[m] && g < m)) m = g; out.I[i * 4 + t] = m; left += own[m]; sum[t] = own[m]; own[m] = 0; } let rest = 255; for (let t = 3; t > 0; t--) rest -= out.W[i * 4 + t] = Math.round(sum[t] / left * 255); out.W[i * 4] = rest; if (!(i & 1023)) yield;
  }
  return out;
}

/** A close cut at the nape goes where the skin under it goes: grown to go with the head alone, it stood in the air behind the neck when the head tipped back, and sank in when it bent forward. `skin`: { pos, I, W }, four bones
 *  to a point; `I`, `W`: the hair's own; `top`: only what is below that (metres) counts. The closer it lies, the more it goes along. Gives back the hair's new bones. */
const NAPE = { cell: .02, wide: .004, near: .008, far: .03 };
export function atNape(hair, { pos, I: SI, W: SW }, I, W, top) {
  const out = { I: Uint8Array.from(I), W: Uint8Array.from(W) }, { cell, wide, near, far } = NAPE, box = (v) => Math.floor(v / cell), at = new Map(), own = new Map(); let low = Infinity; for (let i = 1; i < hair.length; i += 3) if (hair[i] < low) low = hair[i]; if (low > top) return out;
  for (let i = 0; i < pos.length; i += 3) { if (pos[i + 1] > top + far || pos[i + 1] < low - far) continue; const k = key(box(pos[i]), box(pos[i + 1]), box(pos[i + 2])), l = at.get(k); if (l) l.push(i); else at.set(k, [i]); }
  const R = Math.ceil(far / cell), D = [], Q = [];
  for (let i = 0; i < hair.length; i += 3) {
    const x = hair[i], y = hair[i + 1], z = hair[i + 2]; if (y > top) continue; const X = box(x), Y = box(y), Z = box(z); let best = far * far, n = 0;
    for (let a = X - R; a <= X + R; a++) for (let b = Y - R; b <= Y + R; b++) for (let e = Z - R; e <= Z + R; e++) for (const o of at.get(key(a, b, e)) ?? []) { const d = (pos[o] - x) ** 2 + (pos[o + 1] - y) ** 2 + (pos[o + 2] - z) ** 2; if (d > far * far) continue; D[n] = d; Q[n++] = o; if (d < best) best = d; }
    const f = 1 - ease((Math.sqrt(best) - near) / (far - near)); if (!n || !(f > 0)) continue; let all = 0; own.clear(); const p = i / 3 * 4, give = (g, v) => { if (v) own.set(g, (own.get(g) ?? 0) + v); };
    for (let q = 0; q < n; q++) { const w = Math.exp((best - D[q]) / (2 * wide * wide)); if (w < .01) continue; const o = Q[q] / 3 * 4; for (let e = 0; e < 4; e++) { give(SI[o + e], SW[o + e] * w); all += SW[o + e] * w; } }
    if (!(all > 0)) continue; for (const [g, v] of own) own.set(g, v * f / all); for (let e = 0; e < 4; e++) give(I[p + e], W[p + e] / 255 * (1 - f));
    const most = [...own].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = most.reduce((v, m) => v + m[1], 0); let rest = 255; for (let e = 3; e >= 0; e--) { const w = e ? Math.round((most[e]?.[1] ?? 0) / sum * 255) : rest; out.I[p + e] = most[e]?.[0] ?? 0; out.W[p + e] = w; rest -= w; }
  }
  return out;
}

/** Of one thing the hair can lie on: (x, y, z, way) gives how far outside it that is (below 0 inside; 9 where nothing of it is near enough to push it out) and fills in the way out. */
function nearTo({ pos, nor }, from, to) {
  const at = new Map(), P = [], N = [];
  for (let i = 0; i < pos.length; i += 3) { const y = pos[i + 1]; if (y > to || y < from) continue; const k = key(c(pos[i]), c(y), c(pos[i + 2])); let l = at.get(k); if (!l) at.set(k, l = []); l.push(P.length); P.push(pos[i], y, pos[i + 2]); N.push(nor[i], nor[i + 1], nor[i + 2]); }
  // for each box: whatever of it is near enough to any point of that box, found once (locks lie close, so there are few boxes)
  const boxes = new Map(), R = Math.ceil(DEEP / CELL), HALF = CELL / 2, FAR = (DEEP + CELL * .8661) ** 2;
  const about = (X, Y, Z) => { const k = key(X, Y, Z); let l = boxes.get(k); if (l) return l; const x = X * CELL + HALF, y = Y * CELL + HALF, z = Z * CELL + HALF, o = []; for (let i = X - R; i <= X + R; i++) for (let j = Y - R; j <= Y + R; j++) for (let e = Z - R; e <= Z + R; e++) for (const q of at.get(key(i, j, e)) ?? []) if ((P[q] - x) ** 2 + (P[q + 1] - y) ** 2 + (P[q + 2] - z) ** 2 < FAR) o.push(P[q], P[q + 1], P[q + 2], N[q], N[q + 1], N[q + 2]); boxes.set(k, l = Float32Array.from(o)); return l; };
  // And for each eighth of it, only what can matter there: no point of that is further than `most` from the nearest of the surface, and what lies further off than `reach` then weighs nothing (five times `wide`,
  // below). Where the whole eighth is clear of every bit of it there is nothing to ask.
  const PART = CELL / 2, CORNER = PART * .8661, NONE = new Float32Array(0), small = new Map(); let D = new Float64Array(4096), S = new Float64Array(1024), last = null, lastK = NaN;
  const close = (x, y, z) => {
    const X = c(x), Y = c(y), Z = c(z), i = x - X * CELL < PART ? 0 : 1, j = y - Y * CELL < PART ? 0 : 1, e = z - Z * CELL < PART ? 0 : 1, k = key(X, Y, Z) * 8 + i * 4 + j * 2 + e; if (k === lastK) return last; lastK = k; last = small.get(k); if (last) return last;
    const l = about(X, Y, Z), mx = X * CELL + (i + .5) * PART, my = Y * CELL + (j + .5) * PART, mz = Z * CELL + (e + .5) * PART, m = l.length; if (m > D.length * 6) D = new Float64Array(m); let best = 1; for (let o = 0, q = 0; o < m; o += 6, q++) { const dx = l[o] - mx, dy = l[o + 1] - my, dz = l[o + 2] - mz, d = D[q] = dx * dx + dy * dy + dz * dz; if (d < best) best = d; }
    const most = Math.min(DEEP, Math.sqrt(best) + CORNER), reach = Math.sqrt(best) - CORNER > DEEP ? -1 : (Math.sqrt(most * most + 10 * (.010 + most * .35) ** 2) + CORNER + 1e-5) ** 2; let n = 0, out = 9;
    for (let o = 0, q = 0; o < m; o += 6, q++) if (D[q] <= reach) { n++; const d = (mx - l[o]) * l[o + 3] + (my - l[o + 1]) * l[o + 4] + (mz - l[o + 2]) * l[o + 5]; if (d < out) out = d; }
    if (out > LIFT + CORNER + 1e-5) { small.set(k, last = NONE); return last; }
    last = new Float32Array(n * 6); for (let o = 0, q = 0, t = 0; o < m; o += 6, q++) if (D[q] <= reach) for (let d = 0; d < 6; d++) last[t++] = l[o + d]; small.set(k, last); return last;
  };
  return (x, y, z, way) => {
    const l = close(x, y, z), m = l.length; if (m > S.length * 6) S = new Float64Array(m); let best = DEEP * DEEP, n = -1; for (let o = 0, q = 0; o < m; o += 6, q++) { const ux = x - l[o], uy = y - l[o + 1], uz = z - l[o + 2], d = S[q] = ux * ux + uy * uy + uz * uz; if (d < best) { best = d; n = o; } }
    if (n < 0) return 9;
    // what faces the point round about there, weighed by how near it is: smoother than the nearest alone
    const r = Math.sqrt(best), wide = 2 * (.010 + r * .35) ** 2, k = STEPS / wide, most = best + wide * 5, ax = l[n + 3], ay = l[n + 4], az = l[n + 5]; let W = 0, d = 0, nx = 0, ny = 0, nz = 0;
    for (let o = 0, q = 0; o < m; o += 6, q++) { const e = S[q]; if (e > most) continue; const bx = l[o + 3], by = l[o + 4], bz = l[o + 5]; if (bx * ax + by * ay + bz * az < .2) continue; const t = (e - best) * k, i = t | 0, w = FADE[i] + (FADE[i + 1] - FADE[i]) * (t - i); W += w; d += w * ((x - l[o]) * bx + (y - l[o + 1]) * by + (z - l[o + 2]) * bz); nx += w * bx; ny += w * by; nz += w * bz; }
    const h = Math.hypot(nx, ny, nz) || 1; way[0] = nx / h * .6; way[1] = ny / h * .8; way[2] = nz / h; return d / W;   // (more forward and back than to the side, or it slides off her chest)
  };
}
/** Each box as far out as the furthest of those beside it, its own way: so that evening them out afterwards leaves none short. */
function widened(need) {
  const out = new Map();
  for (const [k, v] of need) { let x = v[0], y = v[1], z = v[2], m = v[3]; for (const s of SIDES) { const q = need.get(k + s); if (!q) continue; x += q[0]; y += q[1]; z += q[2]; if (q[3] > m) m = q[3]; } const l = Math.hypot(x, y, z) || 1; out.set(k, [x / l * m, y / l * m, z / l * m]); }
  return out;
}
function evened(g) {
  const out = new Map(); for (const [k, v] of g) { let x = v[0] * 2, y = v[1] * 2, z = v[2] * 2, W = 2; for (const s of SIDES) { const q = g.get(k + s); if (q) { x += q[0]; y += q[1]; z += q[2]; W++; } } out.set(k, [x / W, y / W, z / W]); } return out;
}
