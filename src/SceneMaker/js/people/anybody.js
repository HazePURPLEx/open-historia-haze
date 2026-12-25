// Somebody who has no look of their own yet: one is made from their name alone. The same name is the same person in every game, and everybody is somebody else.
// Nothing is read from the name, neither what it means nor where it is from: it is only a number to begin from. No AI, no three.js.
//   anybody("her" | "him", name, { age }) -> { shape, look }       anybodies(who, names, ageOf) -> the same for people seen together, no two of them alike
// `age`: how old they are in his game, where that is known (`ageOf(name)`); anything under 18 is left out, and they are the age their name gives.
// Hair, clothes and colours are read from names.js as they are now, so whatever is added there is worn here by itself.
import { BEAUTY, COLOURS, EYE_COLOURS, HAIR_COLOURS, HEADS, SCARS, SHAPES, SKINS, WARDROBE } from "./names.js";

/** Numbers from 0 to 1, always the same ones for the same words. */
export const chance = (words) => {
  let h = 1779033703 ^ words.length; for (let i = 0; i < words.length; i += 1) { h = Math.imul(h ^ words.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
// What goes together in nature: [how many of these, faces, skins, hair colours, eyes]. Said more than once: more often.
const dark = ["raven", "black", "black", "espresso", "espresso"], KINDS = [
  [5, ["", "sharp", "soft", "long", "strong", "heart", "deep", "square", "lean", "round"], ["snow", "porcelain", "porcelain", "fair", "fair", "light"], ["black", "espresso", "chestnut", "chestnut", "brown", "brown", "auburn", "ginger", "darkblonde", "darkblonde", "honey", "blonde", "platinum"], ["brown", "hazel", "green", "green", "grey", "blue", "blue", "blue"]],
  [3, ["", "deep", "deep", "strong", "long", "sharp", "soft", "square", "lean"], ["fair", "light", "olive", "golden", "tan"], ["raven", "black", "espresso", "espresso", "chestnut", "brown", "auburn"], ["darkbrown", "brown", "brown", "hazel", "amber", "green"]],
  [3, ["almond", "almond", "almond", "heart"], ["porcelain", "fair", "fair", "light", "golden"], ["raven", "raven", "black", "black", "espresso"], ["darkbrown", "darkbrown", "brown"]],
  [3, ["broad", "broad", "strong", "soft", "", "square", "round"], ["light", "golden", "golden", "olive", "tan"], ["raven", "black", "espresso", "espresso", "chestnut", "honey"], ["darkbrown", "brown", "brown", "hazel", "amber"]],
  [3, ["full", "full", "fine", "fine"], ["tan", "brown", "brown", "deep", "deep", "dark"], dark, ["darkbrown", "darkbrown", "brown", "brown", "amber"]],
  [3, ["deep", "deep", "fine", "soft", "lean", "round"], ["olive", "tan", "tan", "brown", "brown", "deep"], dark, ["darkbrown", "darkbrown", "brown", "hazel"]],
];
const TIGHT = ["braids", "afro", "locs", "cornrows", "twists", "coils"], NEUTRAL = ["white", "cream", "oat", "grey", "charcoal", "black", "navy", "brown", "camel"], LEGS = ["denim", "indigo", "black", "charcoal", "navy", "grey", "oat", "olive", "brown"];

export const anybody = (who, name, { age: known = null } = {}) => {
  const go = chance(`${who} ${String(name ?? "").normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase()}`), him = who === "him", W = WARDROBE[who], one = (l) => l[Math.floor(go() * l.length)], there = (rows, l) => l.filter((k) => rows.some((r) => r.key === k)), some = (k) => (W[k] || []).map((r) => r.key).filter((x) => x !== "none");
  const bell = (wide, most) => Math.min(most, Math.max(-most, (go() + go() + go() + go() - 2) * 1.73 * wide)), all = KINDS.flatMap((k) => Array(k[0]).fill(k)), kind = one(all), heads = there(HEADS[who], kind[1]);
  // How they are made: a face, moved a little everywhere, and a body nobody would turn round for.
  const shape = {}, put = (k, v) => { const s = SHAPES.find((x) => x.key === k && (!x.who || x.who === who)); if (s) shape[k] = Math.round(Math.min(s.max, Math.max(s.min, v)) * (s.unit ? 1 : 100)) / (s.unit ? 1 : 100); };
  for (const s of SHAPES) if (s.group === "Face" && s.min === -1) { const v = bell(.22, .46); if (go() < .7) put(s.key, v + (s.key === "eyeHood" ? .16 : 0)); }
  const height = him ? 180 : 167, years = go(), age = Number.isFinite(known) && known !== null && known >= 18 ? Math.min(65, Math.max(20, Math.round(known))) : Math.round(years < .85 ? 21 + 17 * (years / .85) : 38 + 22 * ((years - .85) / .15) ** 1.5), weight = bell(.34, .7); put("height", height + bell(him ? 6.5 : 6, 14)); put("age", age); put("weight", weight); put("muscle", bell(.28, .6)); put("stomach", weight * .3 + bell(.15, .3) + (age > 45 ? .1 : 0)); put("abs", Math.max(0, bell(.2, .4) - weight * .3));
  for (const k of ["neck", "shoulders", "bust", "chest", "arms", "waist", "hips", "bum", "thighs", "calves", "legs"]) put(k, bell(.24, .55));
  // Hair: tight curls and braids on those whose hair does that; grey comes with the years.
  const styles = some("hair"), tight = styles.filter((k) => TIGHT.includes(k)), loose = styles.filter((k) => !TIGHT.includes(k)), hair = kind[1].includes("full") ? one([...styles, ...tight, ...tight, ...tight, ...styles.filter((k) => k === "curls" || k === "curly"), ...(him ? ["buzz", "none"] : [])].filter((k) => k === "none" || styles.includes(k))) : him && go() < .05 ? "none" : one(loose);
  const look = { ...(heads.length ? { face: one(heads) } : {}), hair, hairColour: go() < (age - 49) / 14 ? "grey" : one(there(HAIR_COLOURS, kind[3])), skin: one(there(SKINS, kind[2])), eyes: one(there(EYE_COLOURS, kind[4])) }; if (!look.face) delete look.face;
  if (him) { look.beard = go() < .4 ? 0 : Math.round((.2 + .75 * go()) * 100) / 100; look.makeup = 0; } else { look.beard = 0; look.makeup = go() < .2 ? 0 : Math.round((.15 + .55 * go()) * 100) / 100; look.paint = { cheeks: Math.round(look.makeup * 30) / 100 }; }
  const marks = {}, fair = ["snow", "porcelain", "fair", "light"].includes(look.skin); if (fair && go() < .22) marks.freckles = Math.round((.25 + .5 * go()) * 100) / 100; if (go() < .14) marks.beauty = one(BEAUTY).key; if (go() < (him ? .08 : .03)) marks.scar = one(SCARS).key; for (const k of Object.keys(marks)) if (marks[k] === "none") delete marks[k]; if (Object.keys(marks).length) look.marks = marks;
  // What they wear: something with a colour in it over something quiet, or a dress.
  const tops = some("top"), bottoms = some("bottom"), dresses = some("onepiece"), shoes = some("shoes"), dress = dresses.length > 0 && go() < .3, any = COLOURS.map((c) => c.key), maybe = (k, p) => { const l = some(k); return l.length && go() < p ? one(l) : "none"; }, bottom = one(bottoms), colour = one(any), legs = one(there(COLOURS, bottom === "jeans" ? ["denim", "indigo", "indigo", "black", "grey"] : LEGS).filter((k) => k !== colour));
  look.wear = { under: one(some("under")), top: dress ? "none" : one(tops), bottom: dress ? "none" : bottom, onepiece: dress ? one(dresses) : "none", shoes: one(shoes), glasses: maybe("glasses", .14), earrings: maybe("earrings", him ? .06 : .5), necklace: maybe("necklace", him ? .08 : .35) };
  look.colours = { under: one(there(COLOURS, ["black", "charcoal", "white", "navy", "oat"])), top: colour, bottom: legs, onepiece: one(any), shoes: one(there(COLOURS, NEUTRAL)) }; return { shape, look };
};
/** Several who are seen together: whoever would have both the face and the hair of somebody there already is made again, a little otherwise. */
export const anybodies = (who, names, ageOf = null) => { const taken = new Set(); return names.map((name) => { let made = null; for (let i = 0; i < 24; i += 1) { made = anybody(who, i ? `${name} ${i}` : name, { age: ageOf?.(name) ?? null }); const { face = "", hair, hairColour } = made.look, a = `${face}|${hair}`, b = `${hair}|${hairColour}`; if (!taken.has(a) && !taken.has(b)) { taken.add(a); taken.add(b); break; } } return made; }); };
