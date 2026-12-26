// Somebody new with one of his whole heads on (heads-list.js): "Surprise me" picks a head and shuffles its face, skin, eyes and hair. The rest of them, body and clothes, is as anybody.js makes it.
// A head says which family of faces it is of (`family`), and its eyes and hair are only ever some that go together there (family/); its skin is its own, or one of those tried on it by eye (`skins`): much lighter than it was made, a face turns to chalk. One that says none is never picked: Sophie has hair of her own, and the men wait until there are more of them.
//   anyhead("her" | "him", seed, { last }) -> { shape, look }       `last`: the head that was on just now, so that the next press shows another
import { WHOLE_HEADS } from "./heads-list.js"; import { PARTS, anybody, chance, features } from "./anybody.js";

// What a face made by hand can have besides: how broad and how full it is tells two people from one head apart better than anything else.
const MORE = [[{}, { faceWidth: .7, underChin: .4 }, { faceWidth: -.7 }, { underChin: .5, faceWidth: .35 }], [{}, { noseOut: .5, noseBridgeWidth: -.4 }, { noseTipSize: .6, noseBridgeWidth: .4 }, { noseOut: -.5, noseRoot: -.4 }], [{}, { cheekHeight: .5 }, { cheekHeight: -.5 }]];
// His heads have strong jaws and brows as they were made: these stop sooner than on our own faces, or she looks cross, or like a man.
const LESS = { her: { jaw: [-.8, .3], jawAngle: [-.7, .25], browAngle: [-.6, .2], browHeight: [-.2, .5], eyeDepth: [-.5, .4], faceWidth: [-.7, .4] } };
// Light eyes painted over nearly black ones glow like lamps: on a head that isn't of the first family these are brown instead (a head made with light eyes still has its own).
const GLOW = ["amber", "green"];

export const headsToPick = (who) => WHOLE_HEADS.filter((h) => h.who === who && h.family && h.bald);

export const anyhead = (who, seed, { last = "" } = {}) => {
  const all = headsToPick(who), others = all.filter((h) => h.key !== last), go = chance(`head ${who} ${seed}`), from = others.length ? others : all; if (!from.length) return anybody(who, seed);
  const head = from[Math.floor(go() * from.length)], age = Math.max(21, Math.round((head.age ?? 29) + (go() + go() - 1) * 7)), { shape, look } = anybody(who, seed, { age, family: head.family }), not = head.not || [], ends = (k) => LESS[who]?.[k] ?? [-1, 1];
  const face = Object.fromEntries(Object.entries(features(go, 1, [...PARTS, ...MORE])).filter(([k]) => !not.includes(k)).map(([k, v]) => [k, Math.round(Math.min(ends(k)[1], Math.max(ends(k)[0], v)) * 100) / 100])), on = { shape: face };
  if (go() < .75) on.eyes = look.eyes = head.family !== "white" && GLOW.includes(look.eyes) ? "brown" : look.eyes;   // (else its own)
  if (head.skins?.length && go() < .75) on.skin = head.skins[Math.floor(go() * head.skins.length)];   // (else the skin it was made with)
  look.head = head.key; look.heads = { [head.key]: on }; return { shape, look };
};
