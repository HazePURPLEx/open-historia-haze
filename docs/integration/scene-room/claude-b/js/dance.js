// The three ways they lie or sit together, each drawn from a few numbers: how close their faces are, how they sway, how far he lies back.
import { HAIR, HER, HIM, curve, elbow, mix, taper } from "./figures.js";
import { LOW, armTo, flat, hairOn, leg, seat, torso, upper } from "./stills.js";
import { together } from "./layers.js";
export const mid = (a, b, t) => a + (b - a) * t, clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => { const k = clamp(x); return k * k * k * (k * (k * 6 - 15) + 10); };
// A number that goes through these points in time: [[second, value], …].
export const through = (rows, T) => { if (T <= rows[0][0]) return rows[0][1]; for (let i = 1; i < rows.length; i += 1) if (T <= rows[i][0]) return mid(rows[i - 1][1], rows[i][1], ease((T - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]))); return rows.at(-1)[1]; };
// An arm whose elbow swings from one side to the other as they go down, and a hand laid along a back.
const swing = (g, who, from, to, side, dir, bend) => { const [a, b, r0, r1, r2, k] = who.arm, [e1, w] = elbow(from, to, a, b, 1), [e2] = elbow(from, to, a, b, -1), e = mix(e2, e1, side); taper(g, from, e, r0, r1); taper(g, e, w, r1 * .98, r2); flat(g, w, dir, k, bend); };
const along = (at, x, y) => { const p = at([x, y + .06]), q = at([x, y - .06]); return Math.atan2(q[1] - p[1], q[0] - p[0]); };
const mouths = (one, at, k) => [one[0] + at[0] * k, one[1] + at[1] * k];

// He sits and lies back; she's in his lap and follows him down. `lie` 0 to 1, `near` how close their faces are.
export const facing = (g, t, { hair, lie, near, sway }) => {
  const b = Math.sin(t * 1.5) * .005, c = Math.sin(t * 1.5 - .5) * .005, up = 1 - lie;
  const him = { face: 1, hip: mix([-.120, .072], [.120, .040], lie), neck: mix([-.150 + sway, .480 + b], [-.170, .135 + b], lie), bow: mid(.022, .0, lie), tilt: mid(.10 + .08 * near, 1.02 - .12 * near, lie) };
  const her = { face: -1, hip: mix([.085, .150], [.215, .118], lie), neck: mix([.105 + sway * 1.2, .535 + c], [.045 + sway * .5, .405 + c], lie), bow: mid(.022, .034 + .020 * near, lie), tilt: mid(-.10 - .12 * near, -.55 - .42 * near, lie) };
  let h = upper(HIM, LOW.him, him), s = upper(HER, LOW.her, her);
  const m = h.headAt(mix([.480, .52], [.475, .27], lie)), n = s.headAt(mix([.435, .52], [.455, .27], lie)), d = [m[0] - n[0], m[1] - n[1]], he = .34 * up;
  her.neck = mouths(her.neck, d, near * .94 * (1 - he)); him.neck = mouths(him.neck, d, -near * .94 * he); h = upper(HIM, LOW.him, him); s = upper(HER, LOW.her, her);
  const hs = h.at(HIM.shoulder), ss = s.at(HER.shoulder);
  together(g, { him: (g) => {
  g.save(); g.globalAlpha = 1; curve(g, [[-.50, -.1], [-.48, .04], [-.40, .094], [-.27, .098], [-.15, .046], [-.11, -.1]]); if (lie > .02) { g.save(); g.translate(0, -.09 * (1 - ease(lie * 1.6))); g.fill(); g.restore(); } g.restore();
  seat(g, him.hip, .068, 1); leg(g, him.hip, mix([.175, .078], [.42, .095], lie), mix([.20, -.1], [.52, -.1], lie)); torso(g, HIM, LOW.him, h.at); curve(g, HIM.head.map(h.headAt)); g.fill();
  }, her: (g) => {
  if (lie > .5) armTo(g, HER, ss, [.045, .115], -1, -1.8, .1);
  curve(g, [s.at([-.034, .488]), s.at([-.058, .428]), s.at([-.096, .350]), mix([.215, .062], [.325, .118], lie), mix([.255, -.02], [.385, .040], lie), mix([.310, -.14], [.42, -.10], lie), mix([.02, -.14], [.12, -.10], lie), mix([.022, .02], [.13, .06], lie), s.at([.068, .33]), s.at([.053, .41]), s.at([.039, .478])]); g.fill();
  torso(g, HER, LOW.her, s.at, .40); curve(g, HER.head.map(s.headAt)); g.fill(); hairOn(g, hair, s.headAt, her, Math.sin(t * .9) * .012 - sway * .5);
  }, hisArm: (g) => { const y = mid(.475, .53, lie); swing(g, HIM, hs, s.at([-.018, y]), ease(lie), along(s.at, -.03, y - .02), .1); }, herArm: (g) => {
  armTo(g, HER, ss, mix(mix(h.at([.060, .690]), h.at([-.030, .770]), near), mix(h.headAt([.20, .22]), h.at([.070, .720]), near), lie), 1, mid(2.75, 2.5, lie), .7);
  } });
};
// The turn's other side: she lies back, he's beside her on one arm and comes down to her.
export const over = (g, t, { hair, near, sway }) => {
  const b = Math.sin(t * 1.4) * .004, c = Math.sin(t * 1.4 - .6) * .005;
  const her = { face: 1, hip: [.130, .030], neck: [-.150, .118 + b], bow: .0, tilt: 1.04 - .12 * near }, him = { face: -1, hip: [.300, .060], neck: [.070 + sway * .5, .395 + c], bow: .030 + .020 * near, tilt: -.50 - .42 * near };
  const S = upper(HER, LOW.her, her); let H = upper(HIM, LOW.him, him); const m = S.headAt([.455, .27]), n = H.headAt([.475, .27]); him.neck = mouths(him.neck, [m[0] - n[0], m[1] - n[1]], near * .94); H = upper(HIM, LOW.him, him); const hs = H.at(HIM.shoulder), ss = S.at(HER.shoulder);
  together(g, { him: (g) => {
    curve(g, [[-.50, -.1], [-.48, .04], [-.40, .092], [-.27, .096], [-.15, .042], [-.11, -.1]]); g.fill();
    curve(g, HAIR[hair](S.headAt, S.headAt).map((p) => [p[0], Math.max(p[1], .02)])); g.fill(); torso(g, HER, LOW.her, S.at); curve(g, HER.head.map(S.headAt)); g.fill();
    curve(g, [S.at([.030, .50]), [.110, .096], [.215, .128], [.330, .130], [.50, .084], [.64, .050], [.68, -.1], [.0, -.1], [-.02, .02]]); g.fill();
  }, her: (g) => {
    armTo(g, HIM, hs, [.085, .072], -1, -1.9, 0);
    seat(g, him.hip, .066, -1); leg(g, him.hip, [.56, .098], [.76, .046]); taper(g, [.76, .046], [.805, .072], .024, .012); torso(g, HIM, LOW.him, H.at); curve(g, HIM.head.map(H.headAt)); g.fill();
  }, hisArm: (g) => armTo(g, HER, ss, mix(H.headAt([.24, .10]), H.at([-.020, .755]), near), 1, 1.2 - .5 * near, .4),
  herArm: (g) => armTo(g, HIM, hs, mix(S.headAt([.10, .80]), S.at([.060, .640]), near), 1, 3.0, .4) });
};
// She sits on his lap with her back to him and leans back into him (`near`); he has his arms round her and his face by her hair.
export const held = (g, t, { hair, near, sway }) => {
  const b = Math.sin(t * 1.1) * .005, him = { face: 1, hip: [-.150, .070], neck: [-.176 - .022 * near + sway * .8, .470 + b], bow: .026, tilt: -.10 - .12 * near }, her = { face: 1, hip: [.012, .165], neck: [.016 - .062 * near + sway, .500 - .012 * near + b], bow: .006, tilt: -.04 + .22 * near };
  const H = upper(HIM, LOW.him, him), S = upper(HER, LOW.her, her), hs = H.at(HIM.shoulder), ss = S.at(HER.shoulder), lap = S.at([.030, .492]);
  together(g, { him: (g) => { seat(g, him.hip, .070, 1); leg(g, him.hip, [.170, .092], [.185, -.1]); torso(g, HIM, LOW.him, H.at); curve(g, HIM.head.map(H.headAt)); g.fill(); },
    her: (g) => {
      // Her skirt lies over her knees and his, and hangs down.
      curve(g, [S.at([-.034, .488]), S.at([-.060, .425]), S.at([-.094, .345]), [-.040, .118], [.060, .104], [.196, .100], [.206, -.1], [.300, -.1], [.286, .040], [.268, .172], [.205, .206], S.at([.075, .385]), S.at([.050, .430]), S.at([.039, .478])]); g.fill();
      torso(g, HER, LOW.her, S.at, .40); curve(g, HER.head.map(S.headAt)); g.fill(); hairOn(g, hair, S.headAt, her, sway * -.4);
    },
    hisArm: (g) => armTo(g, HIM, hs, S.at([-.020, .515]), -1, .02, -.35),
    herArm: (g) => armTo(g, HER, ss, lap, -1, Math.PI + .25, -.2) });
};
// Both sitting, she in front of him and facing him. She leans forward (`near`) till her head is on his shoulder, and his arms go round her.
export const facingHim = (g, t, { hair, up, down, near, sway }) => {
  const b = Math.sin(t * 1.1) * .005, c = Math.sin(t * 1.1 - .6) * .005;
  const him = { face: 1, hip: [-.165, .070], neck: [-.170 - .012 * near + sway, .468 + b], bow: .022, tilt: -.08 - .20 * near }, her = { face: -1, hip: [.150, .066], neck: [.118 - .152 * near + sway * .8, .430 - .062 * near + c], bow: .020 + .016 * near, tilt: .06 - .24 * near };
  const H = upper(HIM, LOW.him, him), S = upper(HER, LOW.her, her), hs = H.at(HIM.shoulder), ss = S.at(HER.shoulder), waist = (k) => H.at([.040, .505 + .055 * k]);
  // They sit cross-legged, knee to knee.
  together(g, { him: (g) => {
  seat(g, him.hip, .070, 1); leg(g, him.hip, [-.005, .092], [-.130, .030]); torso(g, HIM, LOW.him, H.at); curve(g, HIM.head.map(H.headAt)); g.fill();
  }, her: (g) => {
  curve(g, [S.at([-.034, .488]), S.at([-.058, .428]), S.at([-.096, .350]), [.262, .050], [.275, -.02], [.27, -.1], [-.01, -.1], [.0, .04], [.030, .098], [.082, .118], S.at([.060, .400]), S.at([.039, .478])]); g.fill();
  torso(g, HER, LOW.her, S.at, .40); curve(g, HER.head.map(S.headAt)); g.fill(); hairOn(g, hair, S.headAt, her, Math.sin(t * .8) * .008);
  }, hisArm: (g) => armTo(g, HIM, hs, mix(S.at([-.004, .650]), S.at([-.022, .560]), near), -1, along(S.at, -.03, .57), .1), herArm: (g) => { armTo(g, HER, ss, waist(down), 1, 3.1, .2); armTo(g, HER, ss, waist(up), 1, 3.1, .2); } });
};
