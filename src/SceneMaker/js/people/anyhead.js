// Somebody new with one of his whole heads on (heads-list.js): "Surprise me" picks a head and mixes its features with other heads', and gives it another skin, eyes and hair. The rest of them, body and clothes, is as anybody.js makes it.
// A head says which family of faces it is of (`family`), and its eyes and hair are only ever some that go together there (family/); its skin is its own, or a shade of it, lighter or darker, tried on it by eye (`skins`): the editor's own skins turn some of these faces yellow, or to chalk. One that says none is never picked: Sophie has hair of her own.
//   anyhead("her" | "him", seed, { last }) -> { shape, look }       `last`: the head that was on just now, so that the next press shows another
import { WHOLE_HEADS } from "./heads-list.js"; import { anybody, chance } from "./anybody.js"; import { PARTS, canMix } from "./mixed.js";

// Her features are mixed from several of his heads (mixed.js), and no slider is moved: he made these faces beautiful, and sliders moved at once spoiled them (his word, 26 December: "deformed"). A feature only ever comes from somebody of about her age, and the eyes, which bring their brows, from her own family.
// There are only six men, and Walter is far older than the rest: a nose shows no age, so among men it may come from anybody, or he would be the same man every time.
const NEAR = 12, OFTEN = .7;
// Light eyes painted over nearly black ones glow like lamps: on a head that isn't of the first family these are brown instead (a head made with light eyes still has its own).
const GLOW = ["amber", "green"];

export const headsToPick = (who) => WHOLE_HEADS.filter((h) => h.who === who && h.family && h.bald);

const yearsOf = (h) => h.age ?? 29;
/** Whose `part` may go on this head. */
export const matesOf = (head, part) => (canMix(head.who, head.key) ? headsToPick(head.who).filter((h) => h.key !== head.key && canMix(h.who, h.key) && (Math.abs(yearsOf(h) - yearsOf(head)) <= NEAR || (part === "nose" && head.who === "him")) && (part !== "eyes" || h.family === head.family)) : []);

export const anyhead = (who, seed, { last = "" } = {}) => {
  const all = headsToPick(who), others = all.filter((h) => h.key !== last), go = chance(`head ${who} ${seed}`), one = (l) => l[Math.floor(go() * l.length)], from = others.length ? others : all; if (!from.length) return anybody(who, seed);
  const head = one(from), age = Math.max(21, Math.round(yearsOf(head) + (go() + go() - 1) * 7)), { shape, look } = anybody(who, seed, { age, family: head.family }), on = {}, mix = {};
  for (const k of ["shoulders", "muscle", "arms", "neck"]) if (who === "her" && shape[k] > 0) shape[k] = 0;   // (broad shoulders make her head look small)
  for (const part of PARTS) { const l = matesOf(head, part); if (l.length && go() < OFTEN) mix[part] = one(l).key; } if (Object.keys(mix).length) on.mix = mix;
  const eyes = all.find((h) => h.key === mix.eyes) ?? head; if (go() < .5) on.eyes = look.eyes = eyes.irises ? one(eyes.irises) : head.family !== "white" && GLOW.includes(look.eyes) ? "brown" : look.eyes;   // (else as they were made)
  if (head.skins?.length && go() < .6) on.skin = one(head.skins);   // (else the skin it was made with)
  look.head = head.key; if (Object.keys(on).length) look.heads = { [head.key]: on }; return { shape, look };
};
