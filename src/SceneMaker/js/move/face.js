// What a face does: the look he chose, then kissing, talking, laughing, blinking and where the eyes go, laid over it.
import { clamp, mix, soft } from "./math.js";
const KEYS = ["open", "wide", "round", "smile", "press", "tongue", "browUp", "frown", "cheek", "lift", "down", "browIn", "browL", "tuck", "smirk", "narrow", "stare"], BROWS = new Set(["browUp", "frown", "browIn", "browL", "stare"]);
const F = (o) => ({ ...Object.fromEntries(KEYS.map((k) => [k, 0])), blink: 0, ...o });
export const LOOKS_LIKE = {
  calm: F({ smile: .1 }), smile: F({ smile: .6 }), grin: F({ smile: .92, open: .13, wide: .2, lift: .35 }), laugh: F({ smile: 1, open: .42, wide: .3, lift: .5, narrow: .5, browUp: .15 }), tender: F({ smile: .32, blink: .14, browUp: .1, browIn: .18 }), shy: F({ smile: .4, blink: .2, press: .15, browIn: .2 }), closed: F({ smile: .14, blink: 1 }), asleep: F({ blink: 1, open: .05 }),
  surprised: F({ open: .3, browUp: .9, round: .3, stare: .5 }), serious: F({ frown: .45, press: .1, narrow: .2 }), sad: F({ browIn: .85, down: .6, blink: .16, frown: .1 }), wink: F({ smile: .5, smirk: .45, browIn: .1, blinkL: 1 }), open: F({ open: .55 }),
  warm: F({ smile: .62, cheek: .72, narrow: .42, browUp: .12, browIn: .14 }), amused: F({ smile: .26, smirk: .62, browL: .5, narrow: .24 }), worried: F({ browIn: .8, frown: .35, press: .2, down: .28, stare: .14 }), cross: F({ frown: 1, narrow: .5, press: .35, down: .3 }),
};
const between = (a, b, v) => soft((v - a) / (b - a));
// Most of his ready-made heads are all one piece and their mouths never open; a mouth that opened against one would look wrong, so with one of them on, both stay shut through a kiss. (Asked anew each time: it can be put on or taken off while they play.)
export const lipsStayShut = (pair) => Boolean(pair.b?.some(({ person }) => person?.whole && !person.whole.opens));
// `p`, `q`: two looks and how far from one to the other (brows and lids go first, the mouth comes after); `live`: { talk, laugh, blink, kiss: { w, style, str, beat, turn }, glance: [x, y] }, all of them already worked out.
export const faceInto = (out, p, q, u, pMuch, qMuch, pair, i, live) => {
  const A = LOOKS_LIKE[p] || LOOKS_LIKE.calm, B = LOOKS_LIKE[q] || LOOKS_LIKE.calm, first = clamp(u * 1.18, 0, 1), then = clamp(u * 1.18 - .18, 0, 1); for (const k of KEYS) out[k] = mix(A[k] * pMuch, B[k] * qMuch, BROWS.has(k) ? first : then); let shut = mix(A.blink * pMuch, B.blink * qMuch, u), wink = mix((A.blinkL || 0) * pMuch, (B.blinkL || 0) * qMuch, u);
  const e = pair.eyes[i]; let x = e[0], y = e[1], z = e[2] ?? 0;
  if (live) {
    x += live.glance[0]; y += live.glance[1]; const l = live.laugh; if (l > 0) { out.smile = Math.max(out.smile, l * .95); out.open = Math.max(out.open, l * (.24 + .16 * live.ha)); out.wide = Math.max(out.wide, l * .25); out.lift = Math.max(out.lift, l * .45); out.narrow = Math.max(out.narrow, l * .55); out.browUp = Math.max(out.browUp, l * .15 * live.ha); for (const k of ["down", "browIn", "frown"]) out[k] *= 1 - l; }
    // Talking: how far the jaw is down and which vowel it is make the shape of the lips; between them they shut (m, b, p) or the lower one goes under the teeth (f, v).
    const t = live.talk; if (t > 0) {
      const v = live.vowel, shutting = live.lipsShut, f = shutting * between(.35, .75, v), m = shutting - f, j = live.jaw * 1.9 * (1 - .9 * m - .6 * f), oh = between(.56, .02, v), ee = between(.46, .98, v), lay = (k, to) => { out[k] = mix(out[k], to, t); };
      lay("open", Math.max(j * (.42 - .12 * ee - .08 * oh), f * .06)); lay("wide", ee * (.18 + .3 * j)); lay("round", oh * (.20 + .5 * j)); lay("press", m * .5); lay("tuck", f * .7); lay("lift", (1 - m) * (1 - oh) * (.12 + .28 * j)); out.smile *= 1 - t * (.3 + .3 * oh + .2 * m); out.down *= 1 - t * .4; out.browUp = Math.max(out.browUp, t * live.brow * 1.3 * (1 - out.frown)); out.browL = Math.max(out.browL, t * live.brow * .5 * oh); }
    out.cheek = Math.max(out.cheek, live.blink * .16); shut = Math.max(shut, live.blink);
  }
  // Kissing: eyes fall to the lips and close as they come near; lips part to meet, press, and move against each other (where they stay shut, a long kiss is a slow one that goes on longer).
  const K = live?.kiss || still(pair); if (K && K.w > 0) {
    const near = K.w * soft((.17 - pair.lipGap) / .13), at = K.w * soft((.05 - pair.lipGap) / .045), b = K.beat, str = K.str, mum = lipsStayShut(pair), deep = K.style === "deep" && !mum, peck = K.style === "peck"; shut = Math.max(shut, near); const open = mum ? 0 : peck ? .03 * (1 - at) : deep ? .24 + .34 * str * (.45 + .55 * b) : .07 + .24 * str * b, ready = soft((.12 - pair.lipGap) / .1) * K.w;
    out.open = mix(out.open, open, peck ? at : Math.max(at, ready * .5)); out.wide *= 1 - near; out.round = mix(out.round, peck ? .5 : deep ? .22 + .15 * (1 - b) : .3 + .2 * (1 - b), at); out.press = mix(out.press, peck ? .75 : (1 - b) * (deep ? .25 : .5), at); out.smile = mix(out.smile, peck ? .15 : .05, at); out.frown *= 1 - at; out.browUp = mix(out.browUp, .12, at); for (const k of ["cheek", "lift", "down", "tuck", "smirk", "narrow", "stare", "browL"]) out[k] *= 1 - at;
    out.tongue = mum ? 0 : at * (deep ? (.35 + .6 * str) * soft((K.lick - .12) / .5) : peck ? 0 : str > .55 ? (str - .55) * .9 * soft((K.lick - .5) / .5) : 0); y *= 1 - near; x *= 1 - near; z *= 1 - near; }
  out.blinkL = clamp(Math.max(shut, wink), 0, 1); out.blinkR = clamp(shut, 0, 1); out.lookX = clamp(x, -1, 1); out.lookY = clamp(y, -1, 1); out.lookIn = z; for (const k of KEYS) out[k] = clamp(out[k], 0, 1); return out;
};
// A kiss in a pose that isn't playing: caught at the moment their lips are open to each other.
const S = { w: 0, style: "slow", str: .6, beat: .7, lick: .8 }, still = (pair) => { S.w = 0; for (const l of pair.links) if (l.key === "kiss") { S.w = l.w; S.style = l.style; S.str = l.str; } return S; };
export const faceOf = (pair, i, face, links, t, out) => { void links; void t; return faceInto(out, face.key, face.key, 0, face.much, face.much, pair, i, null); };
