// What a face does: the look he chose, then kissing, talking, laughing, blinking and where the eyes go, laid over it.
import { clamp, mix, soft } from "./math.js";
const F = (o) => ({ open: 0, wide: 0, round: 0, smile: 0, press: 0, tongue: 0, browUp: 0, frown: 0, blink: 0, ...o });
export const LOOKS_LIKE = { calm: F({ smile: .1 }), smile: F({ smile: .6 }), grin: F({ smile: .95, open: .1, wide: .25 }), laugh: F({ smile: 1, open: .4, wide: .35, blink: .4, browUp: .15 }), tender: F({ smile: .32, blink: .18, browUp: .1 }), shy: F({ smile: .4, blink: .2, press: .15 }), closed: F({ smile: .14, blink: 1 }), asleep: F({ blink: 1, open: .05 }), surprised: F({ open: .34, browUp: .9, round: .2 }), serious: F({ frown: .4, press: .1 }), sad: F({ frown: .3, browUp: .45, press: .2 }), wink: F({ smile: .65, blinkL: 1 }), open: F({ open: .55 }) };
const KEYS = ["open", "wide", "round", "smile", "press", "tongue", "browUp", "frown"];
// `p`, `q`: two looks and how far from one to the other; `live`: { talk, laugh, blink, kiss: { w, style, str, beat, turn }, glance: [x, y] }, all of them already worked out.
export const faceInto = (out, p, q, u, pMuch, qMuch, pair, i, live) => {
  const A = LOOKS_LIKE[p] || LOOKS_LIKE.calm, B = LOOKS_LIKE[q] || LOOKS_LIKE.calm; for (const k of KEYS) out[k] = mix(A[k] * pMuch, B[k] * qMuch, u); let shut = mix(A.blink * pMuch, B.blink * qMuch, u), wink = mix((A.blinkL || 0) * pMuch, (B.blinkL || 0) * qMuch, u);
  const e = pair.eyes[i]; let x = e[0], y = e[1];
  if (live) {
    x += live.glance[0]; y += live.glance[1]; const l = live.laugh; if (l > 0) { out.smile = Math.max(out.smile, l * .95); out.open = Math.max(out.open, l * (.26 + .16 * live.ha)); out.wide = Math.max(out.wide, l * .3); shut = Math.max(shut, l * .35); }
    const t = live.talk; if (t > 0) { out.open = Math.max(out.open * (1 - t), t * live.jaw); out.wide = Math.max(out.wide * (1 - t * .6), t * live.vowel * .5); out.round = t * Math.max(0, .55 - live.vowel) * live.jaw * 1.5; out.press = t * live.lipsShut * .7; out.smile *= 1 - t * .3; out.browUp = Math.max(out.browUp, t * live.brow); }
    shut = Math.max(shut, live.blink);
  }
  // Kissing: eyes fall to the lips and close as they come near; lips part to meet, press, and move against each other.
  const K = live?.kiss || still(pair); if (K && K.w > 0) {
    const near = K.w * soft((.17 - pair.lipGap) / .13), at = K.w * soft((.05 - pair.lipGap) / .045), b = K.beat, str = K.str, deep = K.style === "deep", peck = K.style === "peck"; shut = Math.max(shut, near); const open = peck ? .03 * (1 - at) : deep ? .24 + .34 * str * (.45 + .55 * b) : .07 + .24 * str * b, ready = soft((.12 - pair.lipGap) / .1) * K.w;
    out.open = mix(out.open, open, peck ? at : Math.max(at, ready * .5)); out.wide *= 1 - near; out.round = mix(out.round, peck ? .5 : deep ? .22 + .15 * (1 - b) : .3 + .2 * (1 - b), at); out.press = mix(out.press, peck ? .75 : (1 - b) * (deep ? .25 : .5), at); out.smile = mix(out.smile, peck ? .15 : .05, at); out.frown *= 1 - at; out.browUp = mix(out.browUp, .12, at);
    out.tongue = at * (deep ? (.35 + .6 * str) * soft((K.lick - .12) / .5) : peck ? 0 : str > .55 ? (str - .55) * .9 * soft((K.lick - .5) / .5) : 0); y *= 1 - near; x *= 1 - near; }
  out.blinkL = clamp(Math.max(shut, wink), 0, 1); out.blinkR = clamp(shut, 0, 1); out.lookX = clamp(x, -1, 1); out.lookY = clamp(y, -1, 1); for (const k of KEYS) out[k] = clamp(out[k], 0, 1); return out;
};
// A kiss in a pose that isn't playing: caught at the moment their lips are open to each other.
const S = { w: 0, style: "slow", str: .6, beat: .7, lick: .8 }, still = (pair) => { S.w = 0; for (const l of pair.links) if (l.key === "kiss") { S.w = l.w; S.style = l.style; S.str = l.str; } return S; };
export const faceOf = (pair, i, face, links, t, out) => { void links; void t; return faceInto(out, face.key, face.key, 0, face.much, face.much, pair, i, null); };
