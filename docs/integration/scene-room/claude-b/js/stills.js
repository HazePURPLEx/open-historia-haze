// The two of them in bed, as the same shadows: sitting in his lap, leaning over him, held from behind. Dressed, and still but for their breath.
import { HAIR, HER, HIM, curve, elbow, mix, rot, taper } from "./figures.js";
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
export const LOW = { him: .375, her: .335 };
// One of them from the hips up, bent along a line from hip to neck: `bow` pushes the middle of the back out.
export const upper = (who, low, o) => {
  const len = who.neck[1] - low, c = add(mix(o.hip, o.neck, .5), [-(o.bow || 0) * o.face, 0]);
  const at = (p) => { const u = (p[1] - low) / len, v = Math.max(-.08, Math.min(1.08, u)), q = (i) => (1 - v) * (1 - v) * o.hip[i] + 2 * v * (1 - v) * c[i] + v * v * o.neck[i], d = (i) => 2 * (1 - v) * (c[i] - o.hip[i]) + 2 * v * (o.neck[i] - c[i]), l = Math.hypot(d(0), d(1)) || 1, n = [o.face * d(1) / l, -o.face * d(0) / l]; return [q(0) + n[0] * p[0] + d(0) / l * (u - v) * len, q(1) + n[1] * p[0] + d(1) / l * (u - v) * len]; };
  const headAt = (p) => { const r = rot([(p[0] - who.pivot[0]) * who.size, (p[1] - who.pivot[1]) * who.size], o.tilt); return [o.neck[0] + o.face * r[0], o.neck[1] + r[1]]; };
  return { at, headAt };
};
export const torso = (g, who, low, f, cut = low - .01) => { curve(g, [...who.back.filter((p) => p[1] >= cut), ...who.front.filter((p) => p[1] >= cut)].map(f)); g.fill(); };
// A hand at rest: laid along whatever it holds, fingers together.
export const flat = (g, w, dir, k, bend = 0) => { const p = (d, a) => [w[0] + Math.cos(dir + a) * d * k, w[1] + Math.sin(dir + a) * d * k], palm = p(.040, 0), mid = p(.062, bend * .4), tip = p(.084, bend); taper(g, w, palm, .0165 * k, .0190 * k); taper(g, palm, mid, .0180 * k, .0140 * k); taper(g, mid, tip, .0135 * k, .0080 * k); };
export const armTo = (g, who, from, to, side, dir, bend) => { const [a, b, r0, r1, r2, k] = who.arm, [e, w] = elbow(from, to, a, b, side); taper(g, from, e, r0, r1); taper(g, e, w, r1 * .98, r2); flat(g, w, dir ?? ang(e, w), k, bend); };
export const leg = (g, hip, knee, foot, k = 1) => { taper(g, hip, knee, .066 * k, .046 * k); if (foot) { taper(g, knee, foot, .045 * k, .026 * k); } };
export const hairOn = (g, hair, S, o, sway) => { const top = S([0, 0]), w = (p) => { const k = Math.max(0, Math.min(1, (.55 - p[1]) / .95)), r = rot([p[0] * HER.size, 0], o.tilt * .55), fall = [top[0] + o.face * r[0] + sway * Math.max(0, .3 - p[1]), top[1] + p[1] * HER.size + r[1]]; return mix(S(p), fall, k * k * (3 - 2 * k)); }; curve(g, HAIR[hair](S, w)); g.fill(); };

// The lower back and seat, so that a body sits rather than ends.
export const seat = (g, hip, r, face) => { g.beginPath(); g.ellipse(hip[0] - face * r * .25, hip[1] + r * .25, r * 1.08, r * 1.15, 0, 0, 7); g.fill(); };

export const STILLS = {
  // She's in his lap, a little higher than he is: he looks up, she looks down, and their foreheads meet.
  lap(g, t, look) {
    const b = Math.sin(t * 1.35) * .004, c = Math.sin(t * 1.35 - .5) * .004;
    const him = { face: 1, hip: [-.150, .075], neck: [-.175 - b * .5, .480 + b], bow: .022, tilt: .16 }, her = { face: -1, hip: [.060, .150], neck: [.060 + c * .5, .530 + c], bow: .020, tilt: -.20 };
    let h = upper(HIM, LOW.him, him), s = upper(HER, LOW.her, her);
    // Leaned together till their foreheads touch; there's still light between their lips.
    const f1 = h.headAt([.470, .640]), f2 = s.headAt([.425, .640]), d = [f1[0] - f2[0], f1[1] - f2[1]]; her.neck = [her.neck[0] + d[0] * .62, her.neck[1] + d[1] * .6]; him.neck = [him.neck[0] - d[0] * .38, him.neck[1] - d[1] * .4];
    h = upper(HIM, LOW.him, him); s = upper(HER, LOW.her, her); const hs = h.at(HIM.shoulder), ss = s.at(HER.shoulder);
    armTo(g, HER, ss, h.at([-.035, .790]), 1, -2.3, .2);
    seat(g, him.hip, .070, 1); leg(g, him.hip, [.150, .080]); torso(g, HIM, LOW.him, h.at); curve(g, HIM.head.map(h.headAt)); g.fill();
    // Her skirt falls over his knees and down the side of the bed.
    curve(g, [s.at([-.036, .485]), s.at([-.062, .425]), s.at([-.100, .345]), [.196, .060], [.232, -.02], [.290, -.14], [.30, -.25], [.0, -.25], [.002, .02], s.at([.074, .32]), s.at([.056, .40]), s.at([.040, .470])]); g.fill();
    torso(g, HER, LOW.her, s.at, .40); curve(g, HER.head.map(s.headAt)); g.fill(); hairOn(g, look.hair, s.headAt, her, Math.sin(t * .8) * .006);
    armTo(g, HIM, hs, s.at([-.036, .455]), -1, -1.1, .3); armTo(g, HER, ss, h.headAt([-.02, .16]), 1, 2.75, .9);
  },
  // He lies back on the pillow; she's beside him, leaning over, a hand on his face.
  lean(g, t, look) {
    const b = Math.sin(t * 1.3) * .004, c = Math.sin(t * 1.3 - .6) * .005;
    const him = { face: 1, hip: [.130, .030], neck: [-.190, .130 + b], bow: .0, tilt: 1.02 }, her = { face: -1, hip: [.200, .120], neck: [.020, .400 + c], bow: .030, tilt: -.62 };
    const H = upper(HIM, LOW.him, him), S = upper(HER, LOW.her, her), hs = H.at(HIM.shoulder), ss = S.at(HER.shoulder);
    curve(g, [[-.46, -.1], [-.45, .04], [-.40, .105], [-.28, .105], [-.17, .050], [-.13, -.1]]); g.fill();
    armTo(g, HER, ss, [.010, .115], -1, -1.8, 0);
    leg(g, him.hip, [.40, .100], [.50, -.1]); torso(g, HIM, LOW.him, H.at); curve(g, HIM.head.map(H.headAt)); g.fill();
    curve(g, [S.at([-.034, .490]), S.at([-.056, .430]), S.at([-.092, .360]), [.318, .118], [.385, .040], [.42, -.10], [.12, -.10], [.13, .06], S.at([.062, .35]), S.at([.050, .42]), S.at([.038, .485])]); g.fill();
    torso(g, HER, LOW.her, S.at, .40); curve(g, HER.head.map(S.headAt)); g.fill(); hairOn(g, look.hair, S.headAt, her, Math.sin(t * .8) * .008);
    armTo(g, HIM, hs, S.at([-.004, .560]), 1, 1.25, .35); armTo(g, HER, ss, H.headAt([.16, .30]), 1, 2.5, .5);
  },
  // Both facing the window, her back against him, his arms round her.
  held(g, t, look) {
    const b = Math.sin(t * 1.1) * .005;
    const him = { face: 1, hip: [-.135, .070], neck: [-.115 + b * .4, .490 + b], bow: .030, tilt: -.20 }, her = { face: 1, hip: [.015, .060], neck: [-.005 + b * .4, .415 + b], bow: .012, tilt: .12 };
    const H = upper(HIM, LOW.him, him), S = upper(HER, LOW.her, her), hs = H.at(HIM.shoulder), ss = S.at(HER.shoulder);
    seat(g, him.hip, .070, 1); leg(g, him.hip, [.150, .200], [.250, -.1]); torso(g, HIM, LOW.him, H.at); curve(g, HIM.head.map(H.headAt)); g.fill();
    leg(g, her.hip, [.190, .205], [.265, -.1], .82); torso(g, HER, LOW.her, S.at); curve(g, HER.head.map(S.headAt)); g.fill(); hairOn(g, look.hair, S.headAt, her, Math.sin(t * .7) * .004);
    armTo(g, HER, ss, S.at([.070, .485]), -1, -.35, 0); armTo(g, HIM, hs, S.at([.030, .500]), -1, -.15, -.3);
  },
};
// Their two hands, close up: his open, hers coming to it. `meet` 0 leaves a little light between them, 1 is held.
// A hand seen from the thumb's side, a little turned: `out` the way the palm faces (1 up, -1 down), `curl` how far each finger closes.
const BONES = [[.118, .070, .052], [.128, .080, .056], [.120, .074, .054], [.096, .056, .046]];
const closeHand = (g, wrist, dir, k, out, curl, { spread = .10, thumb = .5, slim = 1 } = {}) => {
  const at = (p, a, d) => [p[0] + Math.cos(a) * d * k, p[1] + Math.sin(a) * d * k], n = dir + Math.PI / 2 * out, w = .050 * slim;
  const heel = at(wrist, dir, .03), knuckle = at(wrist, dir, .185);
  // Forearm, wrist and palm in one line.
  const back = (a, d, r) => at(at(wrist, dir, a), n, d - r * 0);
  curve(g, [back(-1.5, -.120 * slim, 0), back(-.95, -.105 * slim, 0), back(-.40, -.080 * slim, 0), back(-.06, -.054 * slim, 0), back(.07, -.066 * slim, 0), back(.17, -.066 * slim, 0), back(.215, -.030, 0), back(.205, .040, 0), back(.12, .070 * slim, 0), back(.03, .066 * slim, 0), back(-.06, .044 * slim, 0), back(-.40, .062 * slim, 0), back(-.95, .100 * slim, 0), back(-1.5, .115 * slim, 0)]); g.fill();
  for (let i = 3; i >= 0; i -= 1) { let a = dir + (1.5 - i) * spread * out * -1, p = at(at(knuckle, n, (1.5 - i) * -.024 * slim), dir, i === 3 ? -.018 : 0), r = [.0265, .0235, .0205][0] * slim * (i === 3 ? .86 : 1); const c = curl[i] * out; for (const [q, len] of BONES[i].entries()) { a += c * [.75, 1, .7][q]; const to = at(p, a, len * slim ** .4), r2 = r * .88; taper(g, p, to, r * k, r2 * k); p = to; r = r2; } }
  { let a = dir + out * (.95 - thumb * .5), p = at(at(wrist, dir, .055), n, .035 * slim); for (const [len, r, r2] of [[.085, .034, .026], [.070, .025, .021], [.050, .0205, .015]]) { const to = at(p, a, len); taper(g, p, to, r * slim * k, r2 * slim * k); p = to; a -= out * .22; } }
};
export const drawHands = (g, t, meet) => {
  const b = Math.sin(t * 1.3) * .003, m = Math.max(0, Math.min(1, meet)), e = m * m * (3 - 2 * m), mixn = (x, y) => x + (y - x) * e;
  // Hers over his: she comes down from the right, his lies open under it.
  closeHand(g, [mixn(-.375, -.235), mixn(.37, .405) + b], mixn(.14, .07), .86, 1, [0, 1, 2, 3].map((i) => mixn([.12, .18, .25, .33][i], [.10, .12, .15, .19][i])), { thumb: mixn(.25, .62), spread: mixn(.09, .03) });
  closeHand(g, [mixn(.385, .150), mixn(.655, .515) + b], Math.PI + mixn(.30, .17), .78, 1, [0, 1, 2, 3].map((i) => mixn([.08, .14, .20, .28][i], [.10, .14, .18, .24][i])), { thumb: mixn(.2, .85), slim: .82, spread: mixn(.09, .045) });
};
export const drawStill = (g, name, t, { hair = "long", tall = 1 } = {}) => { g.save(); g.translate(0, -.062); g.scale(1.42, 1.42); g.fillStyle = "#fff"; g.lineJoin = "round"; STILLS[name](g, t, { hair, tall }); g.restore(); };
