// Somebody who has no look of their own yet: one is made from their name alone. The same name is the same person in every game, and everybody is somebody else.
// `from`: the country their family is from, three letters, where a card says it: it makes one family of faces likelier, never certain.
// Nothing is read from the name, neither what it means nor where it is from: it is only a number to begin from. No AI, no three.js.
//   anybody("her" | "him", name, { age, from, family }) -> { shape, look }       anybodies(who, names, ageOf) -> the same for people seen together, no two of them alike
// `age`: how old they are in his game, where that is known (`ageOf(name)`); anything under 18 is left out, and they are the age their name gives.
// `family`: the one family of faces they are from, by its key, where that is settled already (anyhead.js).
// Hair, clothes and colours are read from names.js as they are now, so whatever is added there is worn here by itself.
import { BEAUTY, COLOURS, EYE_COLOURS, FAMILIES, HAIR_COLOURS, HEADS, SCARS, SHAPES, SKINS, WARDROBE } from "./names.js"; import { chancesIn } from "./family/where.js";

/** Numbers from 0 to 1, always the same ones for the same words. */
export const chance = (words) => {
  let h = 1779033703 ^ words.length; for (let i = 0; i < words.length; i += 1) { h = Math.imul(h ^ words.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
// What goes together in nature is said by each family of faces (family/): its skins, hair and eyes. The faces from before the families are among them still, where they fit.
// How many of each, where the country somebody's family is from isn't known; where it is, by its own shares (family/where.js), never certain.
const USUAL = { white: 40, mideast: 22, eastasian: 18, african: 20 }, BEFORE = { white: ["", "sharp", "soft", "long", "strong", "heart", "deep", "square", "lean", "round"], mideast: ["deep", "broad"], eastasian: ["almond"], african: ["full", "fine"] };
// The kinds of each part of a face, as far from each other as real ones are. An empty one is the face's own.
export const PARTS = [
  [{}, { noseLength: -.45, noseTip: .7, noseWidth: -.3 }, { noseLength: .5, noseBridge: .5, noseWidth: -.35 }, { noseWidth: .75, noseBridge: -.5, nostrils: .4 }, { noseLength: -.4, noseWidth: .4, noseTip: .3, noseBridge: -.5 }, { noseBridge: .9, noseLength: .35, noseTip: -.6 }, { noseWidth: -.6, nostrils: -.3, noseTip: .2 }],
  [{}, { upperLip: -.75, lowerLip: -.65, lips: -.5, mouthWidth: .4 }, { lips: .35, upperLip: .4, lowerLip: .5 }, { mouthWidth: -.6, upperLip: .2, lips: -.2 }, { upperLip: -.7, lowerLip: .35 }, { mouthWidth: .55, mouthCorners: .45, lips: -.3 }, { mouthCorners: -.5, upperLip: -.4, lips: -.3 }],
  [{}, { eyeSize: .8, eyeHood: -.5 }, { eyeSize: -.8, eyeHood: .5, eyeTilt: .3 }, { eyeSpacing: .7 }, { eyeSpacing: -.6, eyeDepth: .6 }, { eyeTilt: -.7, eyeHood: .5 }, { eyeTilt: .75, eyeSize: .2 }],
  [{}, { browThickness: .8, browHeight: -.45 }, { browThickness: -.7, browHeight: .5 }, { browAngle: .7, browHeight: .2 }, { browAngle: -.6, browThickness: .3 }],
  [{}, { jaw: .8, jawAngle: .7, chin: .3, chinPoint: -.5 }, { jaw: -.7, chinPoint: .7, jawAngle: -.5 }, { faceFullness: .9, cheekHollow: -.7, jaw: .2, chinLength: -.4 }, { chinLength: .7, faceFullness: -.4, forehead: .4 }, { cheekHollow: .8, cheekbones: .7, faceFullness: -.6 }, { chin: -.6, chinLength: -.6, cheekbones: .3 }],
  [{}, { forehead: .7 }, { forehead: -.7 }, { ears: .6 }],
], MOST = { nostrils: [-.25, .45], noseLength: [-.4, .55], noseWidth: [-.5, .75], mouthWidth: [-.2, .55], mouthCorners: [-.35, .5], lips: [-.5, .05], upperLip: [-.7, .2], lowerLip: [-.6, .2], chin: [-.4, .5], chinLength: [-.35, .6], chinPoint: [-.5, .5], eyeSpacing: [-.5, .6] };   // (past these a face stops being anybody's)
const TIGHT = ["braids", "afro", "locs", "cornrows", "twists", "coils"], NEUTRAL = ["white", "cream", "oat", "grey", "charcoal", "black", "navy", "brown", "camel"], LEGS = ["denim", "indigo", "black", "charcoal", "navy", "grey", "oat", "olive", "brown"];

const belled = (go) => (wide, most) => Math.min(most, Math.max(-most, (go() + go() + go() + go() - 2) * 1.73 * wide));
/** The sliders of a face, by key. Every part of it is of a kind of its own, picked apart from the others: so two people with the same face to start from still have their own nose, mouth, eyes, brows and jaw. `full`: how much of each kind. */
export const features = (go, full = 1, kinds = PARTS) => {
  const parts = {}, bell = belled(go); for (const all of kinds) { const strong = (.55 + .35 * go()) * full; for (const [k, v] of Object.entries(all[Math.floor(go() * all.length)])) parts[k] = v * strong; }
  return Object.fromEntries(SHAPES.filter((s) => s.group === "Face" && s.min === -1 && (!s.hand || parts[s.key])).map((s) => { const [least, most] = MOST[s.key] ?? [-.8, .8]; return [s.key, Math.min(most, Math.max(least, (parts[s.key] ?? 0) + bell(.17, .35) + (s.key === "eyeHood" ? .12 : 0)))]; }));
};

export const anybody = (who, name, { age: known = null, from = "", family = "" } = {}) => {
  const go = chance(`${who} ${String(name ?? "").normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase()}`), him = who === "him", W = WARDROBE[who], one = (l) => l[Math.floor(go() * l.length)], there = (rows, l) => l.filter((k) => rows.some((r) => r.key === k)), some = (k) => (W[k] || []).filter((r) => !r.late && !r.home && !r.swim).map((r) => r.key).filter((x) => x !== "none");
  const bell = belled(go), shares = family ? { [family]: 1 } : chancesIn(from) ?? USUAL, kind = (() => { let at = go() * FAMILIES.reduce((sum, f) => sum + (shares[f.key] || 0), 0); return FAMILIES.find((f) => (at -= shares[f.key] || 0) < 0) ?? FAMILIES[0]; })(), theirs = kind[who].map((r) => r.key), heads = there(HEADS[who], [...theirs, ...theirs, ...theirs, ...BEFORE[kind.key]]), head = one(heads), shaped = theirs.includes(head);
  // How they are made: a face, moved a little everywhere, and a body nobody would turn round for.
  const shape = {}, put = (k, v) => { const s = SHAPES.find((x) => x.key === k && (!x.who || x.who === who)); if (s) shape[k] = Math.round(Math.min(s.max, Math.max(s.min, v)) * (s.unit ? 1 : 100)) / (s.unit ? 1 : 100); };
  for (const [k, v] of Object.entries(features(go, shaped ? .5 : 1))) put(k, v);
  const height = him ? 180 : 167, years = go(), age = Number.isFinite(known) && known !== null && known >= 18 ? Math.min(65, Math.max(20, Math.round(known))) : Math.round(years < .85 ? 21 + 17 * (years / .85) : 38 + 22 * ((years - .85) / .15) ** 1.5), weight = bell(.34, .7); put("height", height + bell(him ? 6.5 : 6, 14)); put("age", age); put("weight", weight); put("muscle", bell(.28, .6)); put("stomach", weight * .3 + bell(.15, .3) + (age > 45 ? .1 : 0)); put("abs", Math.max(0, bell(.2, .4) - weight * .3));
  for (const k of ["neck", "shoulders", "bust", "chest", "arms", "waist", "hips", "bum", "thighs", "calves", "legs"]) put(k, bell(.24, .55));
  // Hair: tight curls and braids on those whose hair does that; grey comes with the years.
  const styles = some("hair"), tight = styles.filter((k) => TIGHT.includes(k)), loose = styles.filter((k) => !TIGHT.includes(k)), hair = kind.styles ? one(there(WARDROBE[who].hair, kind.styles[who])) : him && go() < .05 ? "none" : one(loose);
  const look = { face: head, hair, hairColour: go() < (age - 49) / 14 ? "grey" : one(there(HAIR_COLOURS, kind.hair)), skin: one(there(SKINS, kind.skins)), eyes: one(there(EYE_COLOURS, kind.eyes)) }; if (!look.face) delete look.face;
  if (him) { look.beard = go() < .4 ? 0 : Math.round((.2 + .75 * go()) * 100) / 100; look.makeup = 0; } else { look.beard = 0; look.makeup = go() < .2 ? 0 : Math.round((.15 + .55 * go()) * 100) / 100; look.paint = { cheeks: Math.round(look.makeup * 30) / 100 }; }
  const marks = {}, fair = ["snow", "porcelain", "fair", "light"].includes(look.skin); if (fair && go() < .22) marks.freckles = Math.round((.25 + .5 * go()) * 100) / 100; if (go() < .14) marks.beauty = one(BEAUTY).key; if (go() < (him ? .08 : .03)) marks.scar = one(SCARS).key; for (const k of Object.keys(marks)) if (marks[k] === "none") delete marks[k]; if (Object.keys(marks).length) look.marks = marks;
  // What they wear: something with a colour in it over something quiet, or a dress.
  const tops = some("top"), bottoms = some("bottom"), dresses = some("onepiece"), shoes = some("shoes"), dress = dresses.length > 0 && go() < .3, any = COLOURS.map((c) => c.key), maybe = (k, p) => { const l = some(k); return l.length && go() < p ? one(l) : "none"; }, bottom = one(bottoms), colour = one(any), legs = one(there(COLOURS, bottom === "jeans" ? ["denim", "indigo", "indigo", "black", "grey"] : LEGS).filter((k) => k !== colour));
  look.wear = { under: one(some("under")), top: dress ? "none" : one(tops), bottom: dress ? "none" : bottom, onepiece: dress ? one(dresses) : "none", shoes: one(shoes), glasses: maybe("glasses", .14), earrings: maybe("earrings", him ? .06 : .5), necklace: maybe("necklace", him ? .08 : .35) };
  // A jacket or a coat for some of them, over what it goes with, and a suit with a shirt under it.
  if (some("over").length) { const t = look.wear.top, rough = ["hoodie", "vest", "tee", "jumper", "turtleneck", "polo"].includes(t), neat = ["shirttie", "dressshirt", "blouse", "turtleneck", "camisole", "shirt"].includes(t), short = ["shorts", "joggers", "leggings"].includes(look.wear.bottom), fits = { jacket: neat && !short, waistcoat: ["shirttie", "dressshirt"].includes(t) && !short, blazer: (neat || t === "tee" || dress) && !short, leather: t !== "shirttie" && t !== "hoodie", bomber: rough && t !== "hoodie", coat: !short }, l = some("over").filter((k) => fits[k] ?? true); if (l.length && go() < (t === "shirttie" ? .6 : .22)) look.wear.over = one(l); }
  look.colours = { under: one(there(COLOURS, ["black", "charcoal", "white", "navy", "oat"])), top: colour, bottom: legs, onepiece: one(any), shoes: one(there(COLOURS, NEUTRAL)) }; if (look.wear.over) { const c = one(there(COLOURS, ["black", "charcoal", "navy", "grey", "brown", "camel", "olive"])); look.colours.over = look.wear.over === "leather" ? (go() < .7 ? "black" : "brown") : c; if (["jacket", "waistcoat"].includes(look.wear.over)) { look.colours.bottom = c; look.wear.bottom = there(W.bottom, ["trousers"])[0] ?? look.wear.bottom; } } if (look.wear.top === "shirttie") look.colours.top = one(there(COLOURS, ["white", "white", "sky", "cream"])); return { shape, look };
};
/** Several who are seen together: whoever would have both the face and the hair of somebody there already is made again, a little otherwise. */
export const anybodies = (who, names, ageOf = null) => { const taken = new Set(); return names.map((name) => { let made = null; for (let i = 0; i < 24; i += 1) { made = anybody(who, i ? `${name} ${i}` : name, { age: ageOf?.(name) ?? null, from: ageOf?.from?.(name) || "" }); const { face = "", hair, hairColour } = made.look, a = `${face}|${hair}`, b = `${hair}|${hairColour}`; if (!taken.has(a) && !taken.has(b)) { taken.add(a); taken.add(b); break; } } return made; }); };
