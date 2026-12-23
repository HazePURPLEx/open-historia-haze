import { together } from "./layers.js";
// The two of them as shadows: jointed figures drawn in profile, so they can walk up to each other, hold on, kiss and dance.
// `pose` is a set of numbers between 0 and 1 that ease towards what is asked; nothing here knows the game. Dressed, always.
export const lerp = (a, b, t) => a + (b - a) * t, mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
export const curve = (g, pts, open = false) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); const n = pts.length, at = (i) => (open ? pts[Math.max(0, Math.min(n - 1, i))] : pts[(i + n) % n]); for (let i = 0; i < (open ? n - 1 : n); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } };
export const taper = (g, a, b, ra, rb) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; g.beginPath(); g.moveTo(a[0] + nx * ra, a[1] + ny * ra); g.lineTo(b[0] + nx * rb, b[1] + ny * rb); g.lineTo(b[0] - nx * rb, b[1] - ny * rb); g.lineTo(a[0] - nx * ra, a[1] - ny * ra); g.closePath(); g.fill(); for (const [p, r] of [[a, ra], [b, rb]]) { g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); } };

// Everything faces right here; she is turned round when she is drawn. Up is up, 0 is the edge of the bed.
export const HIM = {
  size: .152, neck: [.004, .812], mouth: [.452, .235], pivot: [.0, .10], shoulder: [-.012, .748], arm: [.182, .165, .043, .031, .019, 1],
  back: [[-.034, .842], [-.054, .806], [-.094, .772], [-.114, .705], [-.104, .620], [-.086, .545], [-.080, .490], [-.085, .440], [-.088, .390], [-.077, .325], [-.066, .200], [-.066, .020], [-.070, -.200]],
  front: [[.040, -.200], [.044, .020], [.058, .190], [.064, .320], [.062, .420], [.056, .500], [.066, .580], [.086, .660], [.085, .715], [.056, .770], [.036, .800], [.032, .826]],
  head: [[.13, -.10], [.24, -.035], [.345, -.02], [.425, .025], [.440, .085], [.412, .145], [.446, .190], [.436, .232], [.466, .268], [.446, .312], [.545, .350], [.560, .382], [.505, .470], [.462, .535], [.488, .600], [.480, .700], [.455, .790], [.480, .880], [.400, .985], [.300, 1.015], [.210, 1.045], [.080, 1.030], [-.060, 1.025], [-.250, .915], [-.365, .740], [-.375, .560], [-.320, .390], [-.262, .270], [-.225, .120], [-.240, -.060]],
};
export const HER = {
  size: .142, neck: [.000, .728], mouth: [.440, .232], pivot: [.0, .10], shoulder: [-.012, .668], arm: [.158, .146, .028, .020, .0125, .82],
  back: [[-.024, .756], [-.036, .724], [-.062, .692], [-.070, .640], [-.056, .570], [-.036, .505], [-.040, .458], [-.070, .410], [-.090, .365], [-.088, .315], [-.080, .240], [-.086, .120], [-.104, -.030], [-.120, -.200]],
  front: [[.092, -.200], [.080, -.030], [.066, .120], [.060, .250], [.058, .350], [.046, .430], [.038, .490], [.046, .545], [.064, .574], [.074, .602], [.067, .634], [.046, .676], [.026, .706], [.020, .742]],
  head: [[.090, -.10], [.210, -.030], [.310, -.005], [.385, .035], [.398, .095], [.372, .148], [.428, .190], [.414, .230], [.446, .268], [.412, .312], [.505, .360], [.512, .388], [.450, .470], [.418, .540], [.440, .605], [.430, .700], [.390, .800], [.300, .900], [.140, .985], [-.060, .985], [-.240, .890], [-.330, .720], [-.330, .540], [-.270, .380], [-.200, .240], [-.165, .100], [-.170, -.060]],
};
// Her hair, as her page has it: over the crown with her head, then down by its own weight.
export const HAIR = {
  long: (h, w) => [[.42, .80], [.40, .95], [.20, 1.09], [-.08, 1.10], [-.34, .97], [-.47, .72]].map(h).concat([[-.50, .40], [-.56, .02], [-.62, -.42], [-.58, -.86], [-.66, -1.20], [-.50, -1.12], [-.40, -1.34], [-.30, -1.06], [-.20, -1.16], [-.16, -.70], [-.10, -.24], [-.06, .10], [.02, .34], [.14, .60]].map(w)),
  bob: (h, w) => [[.43, .74], [.42, .93], [.22, 1.09], [-.08, 1.11], [-.36, .97], [-.50, .70]].map(h).concat([[-.55, .40], [-.54, .12], [-.44, -.10], [-.24, -.14], [-.06, -.02], [.10, .06], [.12, .24], [.10, .46], [.18, .64]].map(w)),
  up: (h, w) => [[.42, .78], [.38, .94], [.16, 1.05], [-.10, 1.05], [-.24, 1.02], [-.31, 1.10], [-.42, 1.15], [-.55, 1.10], [-.61, .97], [-.55, .84], [-.45, .78], [-.40, .60], [-.32, .42]].map(h).concat([[-.30, .22], [-.34, -.02], [-.27, .00], [-.20, .24], [-.06, .40], [.10, .60]].map(w)),
  curly: (h, w) => [[.44, .76], [.50, .92], [.36, 1.10], [.20, 1.20], [-.02, 1.18], [-.22, 1.22], [-.40, 1.06], [-.58, .98], [-.60, .76], [-.74, .58]].map(h).concat([[-.66, .34], [-.78, .10], [-.68, -.12], [-.74, -.36], [-.54, -.44], [-.40, -.58], [-.26, -.42], [-.12, -.40], [-.06, -.12], [.06, .10], [.04, .36], [.14, .60]].map(w)),
};
export const elbow = (s, h, a, b, side) => { let d = Math.hypot(h[0] - s[0], h[1] - s[1]); const far = (a + b) * .995; if (d > far) { h = [s[0] + (h[0] - s[0]) * far / d, s[1] + (h[1] - s[1]) * far / d]; d = far; } d = Math.max(d, Math.abs(a - b) + .002); const x = (a * a - b * b + d * d) / (2 * d), y = Math.sqrt(Math.max(0, a * a - x * x)) * side, ux = (h[0] - s[0]) / d, uy = (h[1] - s[1]) / d; return [[s[0] + ux * x - uy * y, s[1] + uy * x + ux * y], h]; };
export const hand = (g, wrist, dir, k, curl) => { const f = [Math.cos(dir), Math.sin(dir)], n = [-f[1], f[0]], at = (a, b) => [wrist[0] + f[0] * a * k + n[0] * b * k, wrist[1] + f[1] * a * k + n[1] * b * k]; taper(g, at(0, 0), at(.034, 0), .0165 * k, .0195 * k); for (let i = 0; i < 4; i++) { const o = (i - 1.5) * .0098, len = [.036, .043, .041, .032][i], c = curl * (.012 + i * .001); taper(g, at(.036, o), at(.036 + len * .55, o * 1.25 - c * .5), .0060 * k, .0052 * k); taper(g, at(.036 + len * .55, o * 1.25 - c * .5), at(.036 + len, o * 1.35 - c * 1.7), .0052 * k, .0038 * k); } taper(g, at(.012, .014), at(.040, .032), .0068 * k, .0048 * k); };

export function drawCouple(g, pose, t, { hair = "long", tall = 1 } = {}) {
  const whole = g, { near, hold, kiss, dance, down } = pose, breath = Math.sin(t * 1.5) * .003, sway = Math.sin(t * 1.15) * .055 * dance + Math.sin(t * .7) * .008 * hold;
  // Where each stands, how each leans and tilts the head. They meet at the lips, whatever their heights.
  const him = { face: 1, x: lerp(-.215, -.066, near), y: breath, lean: lerp(-.02, .045, near) - .015 * kiss, tilt: lerp(-.05, -.26, near) - .06 * kiss, k: 1 }, her = { face: -1, x: lerp(.215, .066, near), y: breath * .8 + .018 * kiss, lean: lerp(.0, -.015, near) - .05 * kiss, tilt: lerp(.02, .24, near) + .08 * kiss, k: tall };
  const place = (who, one) => (p) => { const y = p[1], bend = one.lean * Math.max(0, y - .34) * 1.1; return [one.x + one.face * (p[0] + bend), y * one.k + one.y]; };
  const headOf = (who, one) => { const at = place(who, one)(who.neck); return (p) => { const q = rot([(p[0] - who.pivot[0]) * who.size, (p[1] - who.pivot[1]) * who.size], one.tilt + (-one.lean * .4)); return [at[0] + one.face * q[0], at[1] + q[1]]; }; };
  let H = headOf(HIM, him), S = headOf(HER, her); const m1 = H(HIM.mouth), m2 = S(HER.mouth), touch = Math.max(kiss, hold); const gapX = (m1[0] - m2[0]) + (1 - kiss) * .012, gapY = m1[1] - m2[1]; her.x += gapX * touch * .5 + .012 * dance; him.x -= gapX * touch * .5; him.y -= gapY * touch * .42; her.y += gapY * touch * .58 * Math.min(1, kiss + .4);
  H = headOf(HIM, him); S = headOf(HER, her); const B = place(HIM, him), D = place(HER, her);
  g.save(); g.translate(.0, -.10); g.rotate(sway - down * .62); g.translate(-.10 * down, .10 - down * .34);
  g.fillStyle = "#fff"; g.lineJoin = "round";
  const body = (who, f) => { curve(g, [...who.back.map(f), ...who.front.map(f)]); g.fill(); }, head = (who, f) => { curve(g, who.head.map(f)); g.fill(); };
  const arm = (who, from, to, side, dir, curl) => { const [a, b, r0, r1, r2, k] = who.arm; const [e, w] = elbow(from, to, a, b, side); taper(g, from, e, r0, r1); taper(g, e, w, r1 * .98, r2); hand(g, w, dir ?? Math.atan2(w[1] - e[1], w[0] - e[0]), k, curl ?? .6); };
  // Arms at rest, then where they go: his to the small of her back and into her hair; hers to his chest, then round his neck.
  const hs = B(HIM.shoulder), ss = D(HER.shoulder), reach = Math.min(1, Math.max(0, near * 1.35 - .35)), wrap = Math.max(hold, kiss);
  const small = D([.012, .505]), cheek = S([.02, .30]), hips = D([.006, .455]), nape = B([-.030, .772]), chest = B([.052, .660]), blade = B([-.030, .712]);
  const hisLow = mix(mix(B([.046, .404]), D([.020, .47]), reach), mix(small, hips, dance), wrap), hisHigh = mix(B([-.016, .402]), mix(cheek, D([.008, .575]), dance), Math.max(0, wrap * 1.4 - .4)), herHigh = mix(mix(D([.018, .368]), chest, reach), nape, Math.max(0, wrap * 1.25 - .25)), herLow = mix(D([-.010, .368]), mix(chest, blade, wrap), Math.max(0, reach * 1.2 - .2));
  // The hair hangs from where her head is, and swings a little after her.
  const top = S([0, 0]), drift = Math.sin(t * 1.15 - .7) * .020 * (dance + hold * .3) + sway * .25; const w = (p) => { const k = Math.max(0, Math.min(1, (.55 - p[1]) / .95)); const y = p[1] * HER.size, r = rot([p[0] * HER.size, 0], her.tilt * .55); const fall = [top[0] + her.face * (r[0] + her.tilt * .02) + drift * Math.max(0, .3 - p[1]) - (sway - down * .62) * y * .55, top[1] + y + r[1]]; return mix(S(p), fall, k * k * (3 - 2 * k)); };
  together(g, {
    him: (q) => { g = q; if (wrap < .5) arm(HIM, hs, hisHigh, -1, lerp(-1.5, lerp(.9, .1, dance), wrap), .5); body(HIM, B); head(HIM, H); taper(g, B([-.036, .822]), B([-.052, .800]), .010, .012); taper(g, B([.034, .806]), B([.050, .786]), .007, .010); },
    her: (q) => { g = q; if (reach < .5) arm(HER, ss, herLow, 1, lerp(-1.5, lerp(2.6, 3.0, wrap), reach), .5); body(HER, D); head(HER, S); curve(g, HAIR[hair](S, w)); g.fill(); },
    hisArm: (q) => { g = q; arm(HIM, hs, hisLow, -1, lerp(-1.4, lerp(-.1, -.35, dance), Math.max(reach, wrap)), .9); },
    herArm: (q) => { g = q; arm(HER, ss, herHigh, 1, lerp(-1.6, lerp(2.7, 2.7, wrap), reach), .8); },
  });
  g = whole;
  // His collar and cuffs, a strap on her shoulder: enough to say they're dressed.
  g.restore();
}
export const POSES = { apart: { near: 0, hold: 0, kiss: 0, dance: 0, down: 0 }, near: { near: 1, hold: .25, kiss: 0, dance: 0, down: 0 }, hold: { near: 1, hold: 1, kiss: 0, dance: 0, down: 0 }, kiss: { near: 1, hold: 1, kiss: 1, dance: 0, down: 0 }, dance: { near: 1, hold: 1, kiss: 0, dance: 1, down: 0 }, down: { near: 1, hold: 1, kiss: 1, dance: 0, down: 1 } };
