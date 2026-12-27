// Places on a body a hand or a head can rest on: where they are now, which way is out of the body there, and which way fingers lie.
// Nothing here is on a breast, a bottom or between the legs, and no way is given to put a hand there.
import { RAD, add, addMul, clamp, cross, dot, lerp, mix, mul, norm, put, set, soft, spin, square, sub, unspin, v3 } from "./math.js";
import { N, X, Y, Z } from "./rig.js";
const a = v3(), b = v3(), c = v3(), d = v3(), p = v3(), m = v3(), T = ["root", "spine05", "spine04", "spine03", "spine02", "spine01"], next = ["spine05", "spine04", "spine03", "spine02", "spine01", "neck01"];

// On the trunk, as it is with what they wear: `h` from 0 at the hips to 6 at the neck; `th` round it, 0 in front, 90 degrees on their own left, 180 behind.
export const onTrunk = (body, h, th, o, n) => {
  const i = clamp(Math.floor(h), 0, 5), f = h - i, id = N[T[i]], y0 = body.R[id][1], y1 = body.R[N[next[i]]][1]; return body.cover.surface(id, y0 + (y1 - y0) * f, th, o, n);
};
// Round somebody's back, as far as an arm of length `most` goes: first to their side, then on along the back. Whoever is broad is held further
// round the side. Gives how many degrees short of the middle.
// Too far down for this arm: the hand stays higher up, by so much.
const higher = (B, h, th, from, most, top) => { onTrunk(B, h, th, p, m); const over = Math.hypot(p[0] - from[0], p[1] - from[1], p[2] - from[2]) - most; return over > 0 && p[1] < from[1] - .1 ? Math.min(top, over / .1) : 0; };
const round = (B, h, t, from, most) => { if (Math.abs(t) < .02) return 0; onTrunk(B, h, (t > 0 ? 96 : 264) * RAD, p, m); const side = Math.hypot(p[0] - from[0], p[1] - from[1], p[2] - from[2]); onTrunk(B, h, (180 - t * 30) * RAD, c, m); const over = side + Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]) * 1.08 - (most + .085), w = B.girth.spine03[2]; return over <= 0 ? 0 : Math.min(52, over / w * 57); };
const inHead = (body, x, y, z, nx, ny, nz, o, n) => { set(a, x, y, z); body.inHead(o, a); set(a, nx, ny, nz); norm(a, a); spin(n, body.Q[9], a); return o; };
// `f` the way they face, level, and `y` up.
let steep = 0; const ahead = (B, o, f, y) => { set(o, B.front[0], 0, B.front[2]); norm(o, o); return norm(o, set(o, o[0] * f, y, o[2] * f)); };
// On which side of `body` somebody reaching from `from` is: -1..1, their own left being 1.
const across = (body, from) => { if (kept !== null) return kept; sub(c, from, body.P[5]); unspin(c, body.Q[5], c); return clamp(c[0] / .13 + hint * .8, -1, 1); };
// An arm comes round from its own side: +1 their left, -1 their right, 0 not known. Set just before a place is asked for.
// `side`: already settled, by the pose they hold each other in.
let hint = 0, kept = null; export const comingFrom = (v, side = null) => { hint = v; kept = side; }; export const sideOf = (body, from) => across(body, from);

// 0..1: how much too low `from` is for an arm to go over the shoulder that is nearest to it (their other one than `k`) and round behind the neck.
export const lowFor = (B, k, from) => clamp((B.sh[1 - k][1] - from[1] + .012) / .028, 0, 1);

// key: (body, side 1 left -1 right, u, v, from: the shoulder it comes from, o, n, fingers) and how the hand is: `far`: how much of the hand's length
// is past the palm there, `under`: it lies under something, in a hollow where the nearest surface is another one, `shape`: how the fingers are, `lie`: how much its own `fingers` direction counts against the forearm's.
export const SPOTS = {
  waist: { shape: "wrap", level: true, at: (B, s, u, v, from, o, n, most = 9) => { const h = Math.max(2.65, 2.85 + u * .75), th = s * (98 + v * 26) * RAD; return onTrunk(B, h + higher(B, h, th, from, most, 1.1), th, o, n); } },
  back: { shape: "flat", level: true, at: (B, s, u, v, from, o, n, most = 9, slip = 0) => { const t = across(B, from), h = 4.75 + u * .9; return onTrunk(B, h, (180 - t * Math.min(96, 34 + round(B, h, t, from, most) + slip) + v * 26) * RAD, o, n); } },
  small: { shape: "flat", level: true, at: (B, s, u, v, from, o, n, most = 9, slip = 0) => { const t = across(B, from), h1 = Math.max(2.7, 2.9 + u * .55), h = h1 + higher(B, h1, (180 - t * 60) * RAD, from, most, 2.2); return onTrunk(B, h, (180 - t * Math.min(96, 30 + round(B, h, t, from, most) + slip) + v * 22) * RAD, o, n); } },
  chest: { shape: "flat", at: (B, s, u, v, from, o, n) => onTrunk(B, 4.95 + u * .4, (s * 26 + v * 16) * RAD, o, n) },
  shoulder: { shape: "wrap", at: (B, s, u, v, from, o, n, most = 9) => { const k = s > 0 ? 0 : 1; spin(a, B.Q[5], Y); spin(b, B.Q[5], X); sub(c, from, B.sh[k]); norm(c, c); addMul(n, mul(n, a, .95), b, s * .28); addMul(n, n, c, .3); norm(n, n); lerp(o, B.sh[k], B.P[6], .22 - v * .2); addMul(o, o, n, B.radius[N["upperarm01.L"]] * .92); const over = Math.hypot(o[0] - from[0], o[1] - from[1], o[2] - from[2]) - most * 1.04; if (over > 0 && o[1] > from[1]) { // (too high up: on the arm below it)
    const w = clamp(over / .09, 0, 1); mul(p, b, s * .7); addMul(p, p, c, .7); norm(p, p); addMul(m, B.sh[k], a, -.15); addMul(m, m, p, B.radius[N["upperarm02.L"]]); lerp(o, o, m, w); lerp(n, n, p, w); norm(n, n); } return o; } },
  // (`sink`: an arm curves away under a palm that lies with its knuckles on it, and the hand seemed to hover.)
  around: { shape: "wrap", far: true, sink: .012, at: (B, s, u, v, from, o, n, most = 9) => { const k = s > 0 ? 0 : 1, sh = B.P[B.a[k].ids[2]], el = B.elbow[k]; sub(d, el, sh); norm(d, d); spin(b, B.Q[5], X); spin(a, B.Q[5], Z); mul(b, b, s); addMul(b, b, a, -.25); square(n, b, d); lerp(o, sh, el, .28 + u * .2); addMul(o, o, n, B.radius[N["upperarm02.L"]]); // (An arm too short for that, or one that comes from a shoulder lower than theirs, lies across the back as far as it goes: it can't go over.)
    const over = Math.hypot(o[0] - from[0], o[1] - from[1], o[2] - from[2]) - most * .96, low = lowFor(B, k, from), t = Math.max(clamp(over / .2, 0, 1), low); if (t > 0) { onTrunk(B, 5.35 - low * .6, (180 - s * (34 - low * 30)) * RAD, p, m); lerp(o, o, p, t); lerp(n, n, m, t); norm(n, n); } return o; }, late: true },
  arm: { shape: "wrap", at: (B, s, u, v, from, o, n) => { const k = s > 0 ? 0 : 1, sh = B.P[B.a[k].ids[2]], el = B.elbow[k]; sub(d, el, sh); norm(d, d); spin(b, B.Q[5], X); mul(b, b, s * .8); sub(c, from, sh); norm(c, c); addMul(b, b, c, .75); square(n, b, d); lerp(o, sh, el, .55 + u * .3); return addMul(o, o, n, B.radius[N["upperarm02.L"]]); }, late: true },
  elbow: { shape: "wrap", at: (B, s, u, v, from, o, n) => { const k = s > 0 ? 0 : 1, el = B.elbow[k], wr = B.wrist[k]; sub(d, wr, el); norm(d, d); spin(a, B.Q[5], Z); spin(b, B.Q[5], Y); addMul(b, a, b, .8); square(n, b, d); lerp(o, el, wr, .22 + u * .2); return addMul(o, o, n, B.radius[N["lowerarm01.L"]]); }, late: true },
  neck: { shape: "wrap", at: (B, s, u, v, from, o, n, most = 9) => { const t = across(B, from), th = (180 - t * 42 + v * 20) * RAD, g = B.girth.neck02, S = Math.sin(th), C = Math.cos(th); set(b, S, 0, C); spin(n, B.Q[7], b); set(a, g[2] * 1.08 * S, .012 + u * .03, (C > 0 ? g[0] : g[1] * 1.35) * C); spin(a, B.Q[7], a); add(o, B.P[7], a); // (Somebody much shorter holds on to the shoulder instead.)
    const over = Math.hypot(o[0] - from[0], o[1] - from[1], o[2] - from[2]) - most * 1.0; if (over > 0) { const w = clamp(over / .09, 0, 1), k = t >= 0 ? 0 : 1; spin(c, B.Q[5], Y); spin(d, B.Q[5], Z); mul(p, c, .8); addMul(p, p, d, .55); norm(p, p); lerp(m, B.sh[k], B.P[6], .25); addMul(m, m, p, B.radius[N["upperarm01.L"]] * .95); lerp(o, o, m, w); lerp(n, n, p, w); norm(n, n); } return o; } },
  cheek: { shape: "cup", reach: .8, lie: .75, at: (B, s, u, v, from, o, n) => inHead(B, s * .068, B.mouth.lips[1] + .004 + u * .02, B.mouth.lips[2] + -.085 + v * .015, s * .97, -.16, .1, o, n), fingers: (B, s, o) => { set(o, s * .03, .7, -.7); spin(o, B.Q[9], norm(o, o)); } },
  chin: { shape: "hold", reach: 1.5, lie: .9, under: true, at: (B, s, u, v, from, o, n) => { inHead(B, 0, B.mouth.chin[1] - .012, B.mouth.chin[2] - .004, 0, -1, 0, o, n); steep = mix(20, 55, clamp((o[1] - from[1] - .1) / .2, 0, 1)) * RAD; ahead(B, n, -Math.sin(steep), -Math.cos(steep)); return o; }, fingers: (B, s, o) => ahead(B, o, -Math.cos(steep), Math.sin(steep)) }, // (from in front and a little below, however far back the head is laid: along the throat the hand hung down from above and the elbow stood higher than both their faces)
  hair: { shape: "cup", reach: .9, lie: .45, at: (B, s, u, v, from, o, n) => inHead(B, s * .083, .05 + u * .035, -.045 + v * .03, s * .95, .15, -.35, o, n), fingers: (B, s, o) => { set(o, 0, .35, -.93); spin(o, B.Q[9], norm(o, o)); } },
  knee: { shape: "wrap", at: (B, s, u, v, from, o, n) => { const k = s > 0 ? 0 : 1, l = B.l[k].ids; spin(a, B.Q[l[1]], Z); lerp(o, B.hipJ[k], B.knee[k], .87 + u * .07); put(n, a); return addMul(o, o, n, B.radius[l[2]] * 1.05); } },
  kneepit: { shape: "wrap", late: true, at: (B, s, u, v, from, o, n) => { const k = s > 0 ? 0 : 1, l = B.l[k].ids; spin(a, B.Q[l[1]], Z); mul(n, a, -1); lerp(o, B.hipJ[k], B.knee[k], .93); return addMul(o, o, n, B.radius[l[2]] * .95); } }, // only for carrying
  ownknee: { shape: "wrap", at: (B, s, u, v, from, o, n) => { const k = s > 0 ? 0 : 1, l = B.l[k].ids; spin(a, B.Q[l[1]], Z); lerp(o, B.hipJ[k], B.knee[k], mix(.72 + u * .2, .85 + u * .04, B.cover?.loose ? 0 : clamp(((B.girth?.spine04?.[0] ?? 0) / B.l[k].a - .42) / .12, 0, 1))); put(n, a);   /* (somebody stout has them nearer the knee: beside the belly their thumbs went into it. Not in a skirt, whose hem they would hold down there) */ return addMul(o, o, n, mix(B.radius[l[1]], B.radius[l[2]], .6) * 1.02); } },
  ownhip: { shape: "hold", lie: .7, at: (B, s, u, v, from, o, n) => onTrunk(B, 1.55 + u * .5, s * (82 + v * 20) * RAD, o, n), fingers: (B, s, o) => { set(o, -s * .15, -.5, .85); spin(o, B.Q[0], norm(o, o)); } },
  ownarm: { shape: "wrap", late: true, cross: true, at: (B, s, u, v, from, o, n) => { const k = s > 0 ? 0 : 1, sh = B.P[B.a[k].ids[2]], el = B.elbow[k]; sub(d, el, sh); norm(d, d); spin(b, B.Q[5], X); mul(b, b, s * .55); spin(a, B.Q[5], Z); addMul(b, b, a, .8); square(n, b, d); lerp(o, sh, el, .8 + u * .15); return addMul(o, o, n, B.radius[N["upperarm02.L"]]); } },
  ownchin: { shape: "curled", reach: 1.25, at: (B, s, u, v, from, o, n) => inHead(B, 0, B.mouth.chin[1] - .006, B.mouth.chin[2] - .004, 0, -.75, .6, o, n) },
  ownhair: { shape: "relaxed", reach: 1.1, lie: .4, at: (B, s, u, v, from, o, n) => inHead(B, s * .085, .075 + u * .04, -.02 + v * .03, s * .85, .5, -.1, o, n), fingers: (B, s, o) => { set(o, -s * .2, .5, -.8); spin(o, B.Q[9], norm(o, o)); } },
  ownneck: { shape: "wrap", at: (B, s, u, v, from, o, n) => SPOTS.neck.at(B, s, u, v, from, o, n, 9) },
};

// Of all the places, those a hand let go at `at` might mean: the nearest within reach of it, for him to accept.
export const nearestSpot = (body, at, from, most, keys) => { let best = null; for (const key of keys) { const S = SPOTS[key]; if (!S) continue; for (const s of [1, -1]) { S.at(body, s, 0, 0, from, p, m); const e = Math.hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]); if (e < most && (!best || e < best.e)) best = { key, side: s > 0 ? "L" : "R", e }; } } return best; };
// Where a head rests: on a shoulder, on his chest. `r`: how thick the head is there.
export const headRest = (B, key, s, from, r, o, stand = 0, height = 9) => {
  if (key === "headchest") { onTrunk(B, mix(4.9, 5.5, stand), s * 20 * RAD, o, m); return addMul(o, o, m, r); }
  const k = s > 0 ? 0 : 1; spin(a, B.Q[5], Y); spin(b, B.Q[5], Z); sub(c, from, B.sh[k]); norm(c, c); mul(m, a, .82); addMul(m, m, c, .4); addMul(m, m, b, .2); norm(m, m); lerp(o, B.sh[k], B.P[6], .3); addMul(o, o, a, .05); addMul(o, o, m, r); // Somebody shorter lays it on the front of the shoulder, at the height they have; never sunk into a broad chest.
  if (stand > 0) { const low = (o[1] - height) * stand; if (low > 0) { const f = clamp(low / .14, 0, 1); o[1] -= low; b[1] = 0; norm(b, b); addMul(o, o, b, (B.solids[3].b * .7 + r * .5) * f); } }
  for (const q of [3, 2]) { const z = B.solids[q]; sub(c, o, z.c); const l = Math.hypot(c[0], c[1], c[2]) || 1e-5; mul(c, c, 1 / l); unspin(d, B.Q[z.bone], c); const need = 1 / Math.sqrt((d[0] / z.a) ** 2 + (d[1] / z.v) ** 2 + (d[2] / z.b) ** 2) + r * .92, over = need - l; if (over > -.01) addMul(o, o, c, over >= .01 ? over : (over + .01) ** 2 / .04); } return o;
};
export { a as spare }; void cross; void dot; void soft;
