// Somebody who has no look of their own yet, as they are first seen: one of his whole heads (heads-list.js) on the body, hair and clothes that go with the name (anybody.js). "I thought we said our new skins would be the default" (his word, 27 December).
// The same name is the same person in every game. No AI, no three.js.
//   newcomer("her" | "him", name, { age, from, family }) -> { shape, look }       newcomers(who, names, ageOf) -> the same for people seen together, no two of them alike
//   headed(who, { shape, look }, name) -> the same person with one of the heads on: whoever has one already is left as they are, and a look from before there were heads gets the one nearest to it by family, age and skin, always the same
// "Can you remove all the old stuff and just use the new textures?" (his word, 27 December): there are no other faces.
// Which head: every head of the family has a number of its own with this name, and the highest is theirs. So a head that is added later takes only those who go to it, and everybody else keeps the face they have.
import { WHOLE_HEADS } from "./heads-list.js"; import { anybody, chance, familyOf, named } from "./anybody.js"; import { GLOW, OFTEN, underHead, headsToPick, matesOf, yearsOf } from "./anyhead.js"; import { PARTS } from "./mixes.js"; import { FAMILIES, SHAPES, SKINS } from "./names.js";

// A face made by hand for somebody of fifty is for those near it and older; the rest are for everybody younger. Nobody of twenty has the face of a man of forty.
const OLD = 45, NEARLY = 6, YOUNGER = 15;
// The heads there were when this was made: any of them may give a feature to any other. One that came later takes features from all before it and gives none to them, or people would change with every head he adds. (So the list is only ever added to at its end: newcomer.test.js.)
export const FIRST = 34;
const placeOf = (key) => WHOLE_HEADS.findIndex((h) => h.key === key), numberOf = (who, name, what) => chance(`${who} ${named(name)} ${what}`)();
const ranked = (list, number) => list.map((h) => [number(h), h]).sort((a, b) => b[0] - a[0]).map(([, h]) => h);

/** The heads that somebody of this family and age may have, the first of them their own. */
export const headsFor = (who, name, { family = "", age = 29 } = {}) => {
  const all = headsToPick(who), theirs = all.filter((h) => h.family === family), of = theirs.length ? theirs : all, old = of.filter((h) => yearsOf(h) >= OLD && age >= yearsOf(h) - NEARLY), young = of.filter((h) => yearsOf(h) < OLD), near = young.filter((h) => age >= yearsOf(h) - YOUNGER);
  // (Several of fifty in one room are soon more than there are such heads: then the younger ones of the family, before the same head twice.)
  const number = (h) => numberOf(who, name, h.key); return old.length ? [...ranked(old, number), ...ranked(young, number)] : ranked(near.length ? near : young.length ? young : of, number);
};
// Whose features are on it, and its skin and eyes, by the name alone.
const wornBy = (who, name, head, eyes) => {
  const at = Math.max(FIRST, placeOf(head.key)), mix = {}, on = {}, go = chance(`${who} ${named(name)} on ${head.key}`);
  for (const part of PARTS) { const often = go() < OFTEN, [first] = often ? ranked(matesOf(head, part).filter((h) => placeOf(h.key) < at), (h) => numberOf(who, name, `${part} ${h.key}`)) : []; if (first) mix[part] = first.key; }
  if (Object.keys(mix).length) on.mix = mix;
  const whose = WHOLE_HEADS.find((h) => h.key === mix.eyes) ?? head, other = go() < .5, one = go(); if (other) on.eyes = whose.irises ? whose.irises[Math.floor(one * whose.irises.length)] : head.family !== "white" && GLOW.includes(eyes) ? "brown" : eyes;
  const shade = go() < .6, which = go(); if (shade && head.skins?.length) on.skin = head.skins[Math.floor(which * head.skins.length)];
  return on;
};
const put = ({ shape, look }, head, on) => { const next = { ...look, head: head.key }; if (on.eyes) next.eyes = on.eyes; if (Object.keys(on).length) next.heads = { [head.key]: on }; return { shape: underHead(shape, head.who), look: next }; };

export const newcomer = (who, name, { age = null, from = "", family = "" } = {}) => { const made = anybody(who, name, { age, from, family }), [head] = headsFor(who, name, { family: family || familyOf(who, name, { from }), age: made.shape.age }); return head ? put(made, head, wornBy(who, name, head, made.look.eyes)) : made; };

const FEATURES = (on) => PARTS.map((p) => on.mix?.[p] || ""), unlike = (a, b) => FEATURES(a).filter((k, i) => k !== FEATURES(b)[i]).length;
/** Several who are seen together. Whoever would have a head that is there already has the next one of their own; where all that suit them are taken, the same one with other features. Nobody has the hair of somebody there already. */
export const newcomers = (who, names, ageOf = null) => {
  const taken = new Map(), hairs = new Set(), hairOf = (l) => `${l.hair}|${l.hairColour}`;
  return names.map((name) => {
    const from = ageOf?.from?.(name) || "", age = ageOf?.(name) ?? null, family = familyOf(who, name, { from }), made = anybody(who, name, { age, from }), heads = headsFor(who, name, { family, age: made.shape.age }); if (!heads.length) return made;
    const free = heads.find((h) => !taken.has(h.key)), head = free ?? heads[0], there = taken.get(head.key) || []; let on = wornBy(who, name, head, made.look.eyes);
    if (!free) { let best = -1; for (let i = 0; i < 12; i += 1) { const next = wornBy(who, i ? `${name} ${i}` : name, head, made.look.eyes), far = Math.min(...there.map((o) => unlike(o, next))); if (far > best) { best = far; on = next; } if (far > 2) break; } }
    taken.set(head.key, [...there, on]);
    // (Only the hair is another: they keep their own body and clothes.)
    let look = made.look; for (let i = 1; i < 24 && hairs.has(hairOf(look)); i += 1) { const other = anybody(who, `${name} ${i}`, { age: made.shape.age, from, family }).look; look = { ...look, hair: other.hair, hairColour: other.hairColour }; } hairs.add(hairOf(look));
    return put({ shape: made.shape, look }, head, on);
  });
};

// The two that a scene begins with where nobody says who they are, and whoever is still there without a look.
export const STARTING = { him: { head: "man-35-white-1" }, her: { head: "woman-25-white-3" } };
export const nobodyYet = (p) => !Object.keys(p?.look || {}).length && !Object.keys(p?.shape || {}).length;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), apart = (a, b) => { const to = rgb(b); return rgb(a).reduce((sum, v, i) => sum + (v - to[i]) ** 2, 0); };
/** Where a chosen skin or eye colour goes on a head: the eyes as they are chosen, the skin as the nearest of the shades that look right on it. */
export const chosenOn = (look, { eyes = "", skin = "", beard = null } = {}) => {
  const head = WHOLE_HEADS.find((h) => h.key === look.head); if (!head || (!eyes && !skin && beard === null)) return look; const on = { ...look.heads?.[head.key] }, hex = SKINS.find((s) => s.key === skin)?.hex;
  if (beard) on.beard = beard; else if (beard === 0) delete on.beard; if (eyes) on.eyes = eyes; if (skin) on.skin = hex && head.skins?.length && familiesWith(skin).includes(head.family) ? [...head.skins].sort((a, b) => apart(a, hex) - apart(b, hex))[0] : skin;
  const heads = { ...look.heads, [head.key]: on }; if (!Object.keys(on).length) delete heads[head.key]; return { ...look, heads };
};
/** The families of faces that a skin is found in. */
export const familiesWith = (skin) => FAMILIES.filter((f) => f.skins.includes(skin)).map((f) => f.key);
/** Those that somebody with these colours is likeliest of: the ones that have the skin, and of these the ones that have the eyes and hair as well, where any do. */
export const familiesLike = ({ skin = "", eyes = "", hairColour = "" } = {}) => { let l = FAMILIES.filter((f) => (skin ? f.skins.includes(skin) : f.skins.length)); for (const [k, v] of [["eyes", eyes], ["hair", hairColour]]) { const some = l.filter((f) => f[k].includes(v)); if (v && some.length) l = some; } return l.map((f) => f.key); };

/** Whether the head somebody has on can be the one who is described: a skin of its family, and about that age. */
export const suitsHead = (key, { skin = "", age = null } = {}) => { const head = WHOLE_HEADS.find((h) => h.key === key), of = skin ? familiesWith(skin) : []; return Boolean(head) && (!of.length || !head.family || of.includes(head.family)) && (age === null || (yearsOf(head) >= OLD ? age >= OLD - NEARLY : age < OLD + NEARLY || !headsToPick(head.who).some((h) => h.family === head.family && yearsOf(h) >= OLD))); };

const OWN = new Set(SHAPES.filter((x) => x.group === "Face" && x.key !== "age").map((x) => x.key));
// What our own faces had and no head has: the face it began from with the sliders on it, a beard, and marks.
const without = ({ shape, look }) => { const { face, beard, marks, ...rest } = look || {}; return { shape: Object.fromEntries(Object.entries(shape || {}).filter(([k]) => !OWN.has(k))), look: rest }; };
/** Somebody as they were kept, with one of the heads on. */
export const headed = (who, person, name = "") => {
  const { shape = {}, look = {}, ...rest } = person || {}, now = without({ shape, look }); if (WHOLE_HEADS.some((h) => h.key === look.head && h.who === who)) return { ...rest, ...now };
  if (nobodyYet(person) && !name) return { ...rest, shape, look: { ...STARTING[who] } };
  // (A face kept the family it was of at the front of its key; one from before those has only its skin to go by.)
  const seed = name || JSON.stringify([look.face ?? "", look.skin ?? "", look.eyes ?? "", look.hair ?? "", look.hairColour ?? ""]), age = Number.isFinite(shape.age) ? shape.age : 29, skins = look.skin ? familiesWith(look.skin) : ["white"], of = FAMILIES.find((f) => String(look.face ?? "").startsWith(f.key))?.key;
  const family = of && (!skins.length || skins.includes(of)) ? of : familyOf(who, seed, { among: skins.length ? familiesLike({ skin: look.skin || "fair", eyes: look.eyes, hairColour: look.hairColour }) : ["white"] }), all = headsFor(who, seed, { family, age }), hex = SKINS.find((s) => s.key === look.skin)?.hex, far = (h) => (hex && h.skins?.length ? Math.min(...h.skins.map((s) => apart(s, hex))) : 0), least = Math.min(...all.map(far)), [head] = all.filter((h) => far(h) <= least + 900);
  const { eyes, skin, ...on } = wornBy(who, seed, head, look.eyes); if (look.paint) on.paint = look.paint; if (look.makeup > 0) on.makeup = look.makeup;
  return { ...rest, shape: now.shape, look: chosenOn({ ...now.look, head: head.key, ...(Object.keys(on).length ? { heads: { [head.key]: on } } : {}) }, { eyes: look.eyes, skin: look.skin }) };
};
