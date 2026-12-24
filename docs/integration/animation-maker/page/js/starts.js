// Somewhere to begin: a few poses each, made with the same tools he has, so that every one of them can be pulled about and changed.
import { both, copy, drag, plant, touching } from "./drag.js"; import { solve } from "./body.js"; import { deg, soft } from "./math.js";
const FACE = { right: 90, left: -90 };
// `feet`: [x, y, how far out, knee out] for the left and the right. Hands hang until they are given something to hold.
const person = (face, x, y, lean, bend, nod, feet, hands = null, z = 0) => { const s = face === "right" ? -1 : 1, d = face === "right" ? 1 : -1, foot = (f, k) => ({ x: x + f[0], y: f[1], z: z + s * k * (f[2] ?? .1), o: f[3] ?? 6 }), hand = (h, k) => ({ x: x + (h?.[0] ?? .02 * d), y: y + (h?.[1] ?? -.10), z: z + s * k * (h?.[2] ?? .24), o: h?.[3] ?? 20 }); return { x, y, z, yaw: FACE[face], lean, bend, nod, handL: hand(hands?.[0], 1), handR: hand(hands?.[1], -1), footL: foot(feet[0], 1), footR: foot(feet[1], -1) }; };
const make = (him, her) => ({ him: copy(him), her: copy(her) });
// A place along somebody's back, 0 at the hips to 1 at the neck, and that far in front of it.
const along = (f, u, fwd) => { const a = f.dots.hips, b = f.dots.chest, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.sin(f.pose.yaw * Math.PI / 180) < 0 ? -1 : 1, n = [(b[1] - a[1]) / l * s, -(b[0] - a[0]) / l * s]; return [x + n[0] * fwd, y + n[1] * fwd]; };
const holds = (p, who, part, whom, u, fwd) => { const two = both(p), f = two[whom], to = u === "head" ? [f.dots.head[0] + fwd[0], f.dots.head[1] + fwd[1]] : typeof u === "string" ? f.dots[u] : along(f, u, fwd), s = typeof u === "string" && u.startsWith("hand") ? { who: whom, hand: u } : touching(two, who, part, to, 3, /spine|root|neck|head/); if (s) (p[who].stick ||= {})[part] = s; return p; };
// Heads turned to each other, and brought together: `gap` between their lips, `him` and `her` how much of the way each comes.
const faces = (p, gap, { him = 1, her = 1, look = .9, meet = true, slide = "her", nods = { him: p.him.nod, her: p.her.nod }, from = copy(p) } = {}) => {
  // Each looks straight at the other: how far down that is, from the way they face.
  const aim = () => { const h = solve("him", p.him).dots.head, w = solve("her", p.her).dots.head; for (const [who, a, b] of [["him", h, w], ["her", w, h]]) { const s = p[who].yaw < 0 ? -1 : 1, down = deg(Math.atan2(a[1] - b[1], (b[0] - a[0]) * s)); p[who].nod = Math.max(-50, Math.min(55, nods[who] + (down - p[who].lean - p[who].bend - nods[who]) * look)); } };
  // What is between their lips, and what each small lean, curl or shift does to it: the smallest movements that close it are the ones made.
  const apart = () => { aim(); const h = solve("him", p.him), w = solve("her", p.her), v = [w.dots.head[0] - h.dots.head[0], w.dots.head[1] - h.dots.head[1]], l = Math.hypot(...v) || 1; return [w.lips[0] - h.lips[0] - v[0] / l * gap, w.lips[1] - h.lips[1] - v[1] / l * gap]; };
  aim(); if (!meet) return p; const ways = [["him", "lean", 9 * him], ["him", "bend", 7 * him], ["her", "lean", 9 * her], ["her", "bend", 7 * her], [slide, "x", .05]];
  // (Always the smallest change from how they were to begin with, so they are never bent further and further.)
  for (let i = 0; i < 16; i += 1) { const r = apart(); if (Math.hypot(...r) < .001) break; const now = ways.map(([who, k, size]) => (size ? (p[who][k] - from[who][k]) / size : 0)), J = ways.map(([who, k, size]) => { if (!size) return [0, 0]; const was = p[who][k]; p[who][k] = was + size * .1; const q = apart(); p[who][k] = was; return [(q[0] - r[0]) * 10, (q[1] - r[1]) * 10]; }); let aa = 2e-6, bb = 2e-6, ab = 0, rx = -r[0], ry = -r[1]; J.forEach(([x, y], n) => { aa += x * x; bb += y * y; ab += x * y; rx += x * now[n]; ry += y * now[n]; }); const det = aa * bb - ab * ab, u = [(bb * rx - ab * ry) / det, (aa * ry - ab * rx) / det]; ways.forEach(([who, k, size], n) => { if (size) p[who][k] += (J[n][0] * u[0] + J[n][1] * u[1] - now[n]) * size * .8; }); } aim(); return p; };
// The same, with room made for both of them as they come together: a few rounds of each until neither changes.
const close = (p, gap, how) => { const nods = { him: p.him.nod, her: p.her.nod }, from = copy(p); for (let i = 0; i < 5; i += 1) { faces(p, gap, { ...how, nods, from }); const { gave } = both(p); if (!gave) break; for (const w of ["him", "her"]) { const d = gave[w], q = p[w]; q.x += d[0]; q.y += d[1]; q.z = (q.z || 0) + d[2]; q.lean += d[3]; for (const k of ["handL", "handR"]) { q[k].x += d[0]; q[k].y += d[1]; q[k].z += d[2]; } p[w] = plant(w, q); from[w].x += d[0]; from[w].y += d[1]; from[w].lean += d[3]; } } return p; };
const hug = (p, list) => { for (const [who, part, whom, u, fwd] of list) holds(p, who, part, whom, u, fwd); return p; };
const timed = (list) => list.map(([p, time, hold = 0]) => ({ ...p, time, hold }));

const standing = () => make(person("right", -.42, .945, 0, 4, 2, [[.05, .077, .11], [-.06, .077, .11]]), person("left", .40, .848, 0, 4, 2, [[-.03, .072, .09], [.06, .072, .09]]));
export const STARTS = {
  lap: { name: "In your lap", zoom: .80, x: 0, make: () => {
    const base = (hl, hb, wl, wb) => make(person("right", -.32, .115, hl, hb, 0, [[.74, .07, .13, 8], [.68, .07, .11, 8]], [[-.22, -.05, .30, 30], [.30, .25, .2, 20]]), person("left", .14, .300, wl, wb, 0, [[.10, .055, .25, 4], [.07, .055, .25, 4]], [[-.2, .4, .2], [-.2, .4, .2]]));
    const a = hug(close(base(-14, 14, 4, 6), .13), [["him", "handR", "her", .34, -.12], ["her", "handL", "him", .92, .03], ["her", "handR", "him", .92, .03]]);
    const b = hug(close(base(-8, 14, 8, 12), .035, {}), [["him", "handR", "her", .30, -.12], ["him", "handL", "her", .55, -.12], ["her", "handL", "him", "head", [-.05, -.05]], ["her", "handR", "him", .98, -.06]]);
    const c = hug(close(base(-5, 13, 7, 14), .004, {}), [["him", "handR", "her", .52, -.12], ["him", "handL", "her", .72, -.12], ["her", "handL", "him", "head", [-.07, -.02]], ["her", "handR", "him", .92, -.12]]);
    return timed([[a, 1.7, .6], [b, 1.2, .7], [c, 1.9, 1.8]]); } },
  her: { name: "Her over you", zoom: .80, x: -.06, make: () => {
    const base = (lean, bend, nod) => make(person("right", .20, .105, -87, 5, 14, [[.80, .06, .12, 4], [.62, .06, .12, 18]], [[-.1, .1, .3], [.1, .3, .2]]), person("left", .34, .165, lean, bend, nod, [[.72, .055, .10, 4], [.46, .055, .16, 12]], [[-.42, .0, .22, 25], [-.3, .3, .2]], .24));
    const prop = (p) => { p.her.handL = { ...p.her.handL, x: -.22, y: .05, z: .42, o: 28 }; return p; };
    const a = hug(prop(close(base(50, -14, 20), .2, { meet: false })), [["her", "handR", "him", .80, .10], ["him", "handL", "her", .45, -.12], ["him", "handR", "her", .75, .0]]);
    const b = hug(prop(close(base(66, 6, 10), .004, { him: .1 })), [["her", "handR", "him", "head", [.06, -.05]], ["him", "handL", "her", .55, -.12], ["him", "handR", "her", .72, -.12]]);
    const c = base(70, 8, 0); c.her.stick = {}; prop(c); hug(c, [["her", "handR", "him", .72, .11], ["him", "handL", "her", .6, -.12], ["him", "handR", "her", .85, -.08]]);
    return timed([[a, 1.8, .7], [b, 1.6, 1.6], [c, 2.0, 1.5]]); } },
  him: { name: "You over her", zoom: .80, x: -.06, make: () => {
    const base = (lean, bend, nod) => make(person("left", .34, .175, lean, bend, nod, [[.80, .06, .11, 4], [.55, .06, .18, 12]], [[-.45, 0, .22, 25], [-.3, .3, .2]], .25), person("right", .18, .105, -87, 5, 14, [[.70, .055, .10, 4], [.42, .055, .12, 20]], [[-.1, .1, .3], [.1, .3, .2]]));
    const prop = (p) => { p.him.handL = { ...p.him.handL, x: -.28, y: .05, z: .44, o: 28 }; return p; };
    const a = hug(prop(close(base(48, -12, 20), .2, { meet: false })), [["him", "handR", "her", "head", [.07, -.03]], ["her", "handL", "him", .60, -.06], ["her", "handR", "him", .92, .04]]);
    const b = hug(prop(close(base(64, 6, 10), .004, { her: .1, slide: "him" })), [["him", "handR", "her", "head", [.07, -.04]], ["her", "handL", "him", .70, -.12], ["her", "handR", "him", .88, -.10]]);
    return timed([[a, 1.8, .8], [b, 1.9, 1.9]]); } },
  held: { name: "Hold her", zoom: .82, x: .04, make: () => {
    const base = (sw, n) => make(person("right", -.10, .115, -13 + sw, 14, n + 16, [[.70, .07, .26, 12], [.62, .07, .26, 14]], [[.4, .2, .2], [.4, .2, .2]]), person("right", .32, .110, -20 + sw, 4, n + 4, [[.46, .055, .08, 6], [.38, .055, .08, 6]], [[.2, .2, .2], [.2, .2, .2]]));
    const arms = (p) => hug(p, [["him", "handR", "her", .36, .10], ["him", "handL", "her", .48, .10], ["her", "handR", "her", .34, .12], ["her", "handL", "her", .30, .12]]);
    return timed([[arms(base(-4, 8)), 2.2, .3], [arms(base(4, 14)), 2.2, .3]]); } },
  front: { name: "She sits in front of you", zoom: .82, x: 0, make: () => {
    const base = (wl, wb, wn) => make(person("right", -.30, .115, -6, 12, 6, [[.40, .07, .20, 40], [.34, .07, .18, 44]], [[-.18, -.05, .3, 25], [.3, .2, .2]]), person("left", .34, .250, wl, wb, wn, [[.09, .05, .10, 4], [.07, .05, .10, 4]], [[-.25, .15, .2], [-.25, .1, .2]]));
    const a = hug(close(base(0, 6, 0), .3, { meet: false }), [["her", "handL", "him", "handR", 0]]); a.him.handR = { x: -.02, y: .42, z: .16, o: 14 };
    const b = hug(close(base(20, 12, 0), .03, { him: .5 }), [["her", "handL", "him", .90, .05], ["her", "handR", "him", .80, .06], ["him", "handR", "her", "head", [-.03, -.09]]]);
    const c = base(26, 16, 0); const f = solve("him", c.him), h = f.dots.chest; c.her = drag("her", c.her, "head", [h[0] + .10, h[1] + .13]); c.her.nod = 10; hug(c, [["her", "handL", "him", .55, -.12], ["her", "handR", "him", .45, -.12], ["him", "handR", "her", .72, -.12], ["him", "handL", "her", .5, -.12]]);
    return timed([[a, 1.7, 1.0], [b, 1.6, 1.0], [c, 2.0, 1.9]]); } },
  kiss: { name: "Kiss her", zoom: .535, x: 0, make: () => {
    const base = (x, hl, wl, up = 0) => make(person("right", -.17 - x, .940, hl, 7, 10, [[.07, .077, .12], [-.07, .077, .12]]), person("left", .13 + x, .846 + up, wl, -2, -12, [[.0, .072 + up * .9, .08], [.07, .072 + up, .08]]));
    const a = hug(close(base(.05, 0, 0), .15), [["him", "handR", "her", .16, .02], ["him", "handL", "her", .30, -.12], ["her", "handL", "him", .84, .07], ["her", "handR", "him", .80, .08]]);
    const b = hug(close(base(0, 4, 0, .025), .003, {}), [["him", "handR", "her", .38, -.12], ["him", "handL", "her", .62, -.12], ["her", "handL", "him", "head", [-.07, -.05]], ["her", "handR", "him", .97, -.07]]);
    const c = copy(b); c.her.footR = { x: .40, y: .30, z: c.her.footR.z, o: 6 };
    return timed([[a, 1.6, .7], [b, .9, .5], [c, 1.9, 1.3]]); } },
  dip: { name: "Dip her", zoom: .535, x: -.05, make: () => {
    const up = hug(close(make(person("right", -.17, .940, 2, 7, 8, [[.07, .077, .12], [-.09, .077, .12]]), person("left", .14, .846, 0, -2, -8, [[.0, .072, .08], [.06, .072, .08]])), .10), [["him", "handR", "her", .34, -.12], ["him", "handL", "her", .72, -.12], ["her", "handL", "him", .97, -.05], ["her", "handR", "him", .84, .06]]);
    const low = make(person("right", -.08, .84, 40, 18, 10, [[.36, .077, .14, 16], [-.42, .077, .14, 6]]), person("left", .20, .745, -50, -16, -4, [[.06, .072, .10], [-.36, .16, .16]]));
    const a = hug(close(copy(low), .13, { her: .4, slide: "him" }), [["him", "handR", "her", .40, -.12], ["him", "handL", "her", .80, -.12], ["her", "handL", "him", .97, -.05], ["her", "handR", "him", .82, .06]]);
    const b = hug(close(copy(low), .004, { her: .4, slide: "him" }), [["him", "handR", "her", .40, -.12], ["him", "handL", "her", .80, -.12], ["her", "handL", "him", "head", [-.07, -.03]], ["her", "handR", "him", .92, .02]]);
    return timed([[up, 1.7, .4], [a, 1.0, .3], [b, 1.0, 1.3], [copy(a), 1.7, 0]]); } },
  hands: { name: "Hold her hand", zoom: .535, x: 0, make: () => {
    const base = (x, l) => make(person("right", -.18 - x, .940, l, 5, 6, [[.10, .077, .12], [-.08, .077, .12]]), person("left", .17 + x, .843, l * .6, 1, -6, [[-.03, .072, .08], [.08, .072, .08]]));
    const a = base(.20, 0); a.him.handR = { x: .02, y: 1.02, z: .14, o: 16 }; a.him.handL = { x: .0, y: .98, z: -.14, o: 16 }; close(a, .3, { meet: false }); hug(a, [["her", "handL", "him", "handR", 0], ["her", "handR", "him", "handL", 0]]);
    const b = base(.05, 4); b.him.handR = { x: .0, y: 1.02, z: .22, o: 34 }; b.him.handL = { x: -.02, y: 1.0, z: -.22, o: 34 }; close(b, .05, {}); hug(b, [["her", "handL", "him", "handR", 0], ["her", "handR", "him", "handL", 0]]);
    return timed([[a, 1.8, .7], [b, 1.8, 1.6]]); } },
  dance: { name: "Dance close", zoom: .535, x: 0, make: () => {
    // Each steps between the other's feet, and back out again.
    const step = (x, a, b, lean) => { const p = make(person("right", x - .150, .925, lean, 6, 6, [[a, .077, .11], [b, .077, .11]]), person("left", x + .145, .832, lean * .4, 0, -6, [[-b * .8 + .02, .072, .09], [-a * .8 + .03, .072, .09]])); close(p, .05, { look: .7 }); const h = both(p).him.dots.chest; p.him.handL = { x: h[0] + .34, y: h[1] - .03, z: -.36, o: 30 }; return hug(p, [["her", "handR", "him", "handL", 0], ["him", "handR", "her", .42, -.12], ["her", "handL", "him", .92, -.05]]); };
    return timed([[step(.05, -.05, .20, 2), 1.0], [step(.0, .20, -.06, 4), 1.0], [step(-.06, -.07, .19, 2), 1.0], [step(.0, .19, -.08, 4), 1.0]]); } },
  fresh: { name: "Start fresh", zoom: .535, x: 0, make: () => timed([[standing(), 1.2, 0]]) },
};
void soft;
