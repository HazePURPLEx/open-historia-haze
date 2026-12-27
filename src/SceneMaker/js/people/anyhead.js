// Somebody new with one of his whole heads on (heads-list.js): "Surprise me" picks a head and gives it another skin, eyes and hair, and moves its face a little. The rest of them, body and clothes, is as anybody.js makes it.
// A head says which family of faces it is of (`family`), and its eyes and hair are only ever some that go together there (family/); its skin is its own, or a shade of it, lighter or darker, tried on it by eye (`skins`): the editor's own skins turn some of these faces yellow, or to chalk. One that says none is never picked: Sophie has hair of her own, and the men wait until there are more of them.
//   anyhead("her" | "him", seed, { last }) -> { shape, look }       `last`: the head that was on just now, so that the next press shows another
import { WHOLE_HEADS } from "./heads-list.js"; import { anybody, chance } from "./anybody.js";

// His heads are beautiful as he made them, and every slider moved at once spoiled them (his word, 26 December: "deformed"). So only a few are moved, a little, and always together with what belongs to them: one line of each of these, which were looked at on every head. An empty one leaves that part alone.
export const TURNS = [
  [{}, { faceWidth: -.35, jaw: -.35, chinPoint: .2 }, { faceFullness: .4, jaw: -.25, cheekHollow: -.3 }, { jaw: -.4, cheekbones: .25, chinPoint: .3 }, { chinLength: -.2, faceFullness: .15, jaw: -.2 }],
  [{}, { eyeSize: .35, eyeHood: -.15 }, { eyeTilt: .3 }, { eyeSpacing: .15, eyeSize: .1 }, { eyeHood: .25, eyeTilt: .15 }],
  [{}, { noseWidth: -.3, nostrils: -.15 }, { noseTip: .3, noseLength: -.2 }, { noseLength: .2, noseBridge: .2 }, { noseWidth: .2, noseTip: .1 }],
  [{}, { lips: .25 }, { mouthWidth: -.25, upperLip: .15 }, { lips: -.2, mouthCorners: .1 }, { mouthCorners: .2 }],
  [{}, { browHeight: .25 }, { browAngle: -.2 }],
];
// Light eyes painted over nearly black ones glow like lamps: on a head that isn't of the first family these are brown instead (a head made with light eyes still has its own).
const GLOW = ["amber", "green"];

export const headsToPick = (who) => WHOLE_HEADS.filter((h) => h.who === who && h.family && h.bald);

export const anyhead = (who, seed, { last = "" } = {}) => {
  const all = headsToPick(who), others = all.filter((h) => h.key !== last), go = chance(`head ${who} ${seed}`), one = (l) => l[Math.floor(go() * l.length)], from = others.length ? others : all; if (!from.length) return anybody(who, seed);
  const head = one(from), age = Math.max(21, Math.round((head.age ?? 29) + (go() + go() - 1) * 7)), { shape, look } = anybody(who, seed, { age, family: head.family }), on = { shape: Object.assign({}, ...TURNS.map(one)) };
  for (const k of ["shoulders", "muscle", "arms", "neck"]) if (who === "her" && shape[k] > 0) shape[k] = 0;   // (broad shoulders make her head look small)
  if (go() < .75) on.eyes = look.eyes = head.irises ? one(head.irises) : head.family !== "white" && GLOW.includes(look.eyes) ? "brown" : look.eyes;   // (else its own)
  if (head.skins?.length && go() < .75) on.skin = one(head.skins);   // (else the skin it was made with)
  if (!Object.keys(on.shape).length) delete on.shape; look.head = head.key; look.heads = { [head.key]: on }; return { shape, look };
};
