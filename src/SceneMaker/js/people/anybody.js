// The body, hair, colours and clothes of somebody who has no look of their own yet, made from their name alone. The same name is the same person in every game, and everybody is somebody else. Their head comes from newcomer.js, which is what the rest of the game asks.
// `from`: the country their family is from, three letters, where a card says it: it makes one family of faces likelier, never certain.
// Nothing is read from the name, neither what it means nor where it is from: it is only a number to begin from. No AI, no three.js.
//   anybody("her" | "him", name, { age, from, family }) -> { shape, look }
// `age`: how old they are in his game, where that is known; anything under 18 is left out, and they are the age their name gives.
// `family`: the one family of faces they are from, by its key, where that is settled already (anyhead.js).
// Hair, clothes and colours are read from names.js as they are now, so whatever is added there is worn here by itself.
import { COLOURS, EYE_COLOURS, FAMILIES, HAIR_COLOURS, SHAPES, SKINS, WARDROBE } from "./names.js"; import { chancesIn } from "./family/where.js";

/** Numbers from 0 to 1, always the same ones for the same words. */
export const chance = (words) => {
  let h = 1779033703 ^ words.length; for (let i = 0; i < words.length; i += 1) { h = Math.imul(h ^ words.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
// What goes together in nature is said by each family of faces (family/): its skins, hair and eyes.
// How many of each, where the country somebody's family is from isn't known; where it is, by its own shares (family/where.js), never certain.
const USUAL = { white: 40, mideast: 22, eastasian: 18, african: 20 };
const TIGHT = ["braids", "afro", "locs", "cornrows", "twists", "coils"], NEUTRAL = ["white", "cream", "oat", "grey", "charcoal", "black", "navy", "brown", "camel"], LEGS = ["denim", "indigo", "black", "charcoal", "navy", "grey", "oat", "olive", "brown"];

/** A name as it is counted: the same however it is spaced or written large. */
export const named = (name) => String(name ?? "").normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();
const kindFrom = (shares, at) => { at *= FAMILIES.reduce((sum, f) => sum + (shares[f.key] || 0), 0); return FAMILIES.find((f) => (at -= shares[f.key] || 0) < 0) ?? FAMILIES[0]; };
/** The family of faces that anybody() gives this name, by its key. `among`: only these, by their keys, where any of them can be. */
export const familyOf = (who, name, { from = "", among = null } = {}) => { const all = chancesIn(from) ?? USUAL, some = among ? Object.fromEntries(Object.entries(all).filter(([k, v]) => v > 0 && among.includes(k))) : all, shares = Object.keys(some).length ? some : Object.fromEntries((among || []).map((k) => [k, USUAL[k] || 0])); return kindFrom(Object.keys(shares).length ? shares : all, chance(`${who} ${named(name)}`)()).key; };

export const anybody = (who, name, { age: known = null, from = "", family = "" } = {}) => {
  const go = chance(`${who} ${named(name)}`), him = who === "him", W = WARDROBE[who], one = (l) => l[Math.floor(go() * l.length)], there = (rows, l) => l.filter((k) => rows.some((r) => r.key === k)), some = (k) => (W[k] || []).filter((r) => !r.late && !r.home && !r.swim).map((r) => r.key).filter((x) => x !== "none");
  const bell = (wide, most) => Math.min(most, Math.max(-most, (go() + go() + go() + go() - 2) * 1.73 * wide)), shares = family ? { [family]: 1 } : chancesIn(from) ?? USUAL, kind = kindFrom(shares, go());
  // How they are made: a body nobody would turn round for.
  const shape = {}, put = (k, v) => { const s = SHAPES.find((x) => x.key === k && (!x.who || x.who === who)); if (s) shape[k] = Math.round(Math.min(s.max, Math.max(s.min, v)) * (s.unit ? 1 : 100)) / (s.unit ? 1 : 100); };
  const height = him ? 180 : 167, years = go(), age = Number.isFinite(known) && known !== null && known >= 18 ? Math.min(65, Math.max(20, Math.round(known))) : Math.round(years < .85 ? 21 + 17 * (years / .85) : 38 + 22 * ((years - .85) / .15) ** 1.5), weight = bell(.34, .7); put("height", height + bell(him ? 6.5 : 6, 14)); put("age", age); put("weight", weight); put("muscle", bell(.28, .6)); put("stomach", weight * .3 + bell(.15, .3) + (age > 45 ? .1 : 0)); put("abs", Math.max(0, bell(.2, .4) - weight * .3));
  for (const k of ["neck", "shoulders", "bust", "chest", "arms", "waist", "hips", "bum", "thighs", "calves", "legs"]) put(k, bell(.24, .55));
  // Hair: tight curls and braids on those whose hair does that; grey comes with the years.
  const styles = some("hair"), tight = styles.filter((k) => TIGHT.includes(k)), loose = styles.filter((k) => !TIGHT.includes(k)), hair = kind.styles ? one(there(WARDROBE[who].hair, kind.styles[who])) : him && go() < .05 ? "none" : one(loose);
  const look = { hair, hairColour: go() < (age - 49) / 14 ? "grey" : one(there(HAIR_COLOURS, kind.hair)), skin: one(there(SKINS, kind.skins)), eyes: one(there(EYE_COLOURS, kind.eyes)) };
  // What they wear: something with a colour in it over something quiet, or a dress.
  const tops = some("top"), bottoms = some("bottom"), dresses = some("onepiece"), shoes = some("shoes"), dress = dresses.length > 0 && go() < .3, any = COLOURS.map((c) => c.key), maybe = (k, p) => { const l = some(k); return l.length && go() < p ? one(l) : "none"; }, bottom = one(bottoms), colour = one(any), legs = one(there(COLOURS, bottom === "jeans" ? ["denim", "indigo", "indigo", "black", "grey"] : LEGS).filter((k) => k !== colour));
  look.wear = { under: one(some("under")), top: dress ? "none" : one(tops), bottom: dress ? "none" : bottom, onepiece: dress ? one(dresses) : "none", shoes: one(shoes), glasses: maybe("glasses", .14), earrings: maybe("earrings", him ? .06 : .5), necklace: maybe("necklace", him ? .08 : .35) };
  // A jacket or a coat for some of them, over what it goes with, and a suit with a shirt under it.
  if (some("over").length) { const t = look.wear.top, rough = ["hoodie", "vest", "tee", "jumper", "turtleneck", "polo"].includes(t), neat = ["shirttie", "dressshirt", "blouse", "turtleneck", "camisole", "shirt"].includes(t), short = ["shorts", "joggers", "leggings"].includes(look.wear.bottom), fits = { jacket: neat && !short, waistcoat: ["shirttie", "dressshirt"].includes(t) && !short, blazer: (neat || t === "tee" || dress) && !short, leather: t !== "shirttie" && t !== "hoodie", bomber: rough && t !== "hoodie", coat: !short }, l = some("over").filter((k) => fits[k] ?? true); if (l.length && go() < (t === "shirttie" ? .6 : .22)) look.wear.over = one(l); }
  look.colours = { under: one(there(COLOURS, ["black", "charcoal", "white", "navy", "oat"])), top: colour, bottom: legs, onepiece: one(any), shoes: one(there(COLOURS, NEUTRAL)) }; if (look.wear.over) { const c = one(there(COLOURS, ["black", "charcoal", "navy", "grey", "brown", "camel", "olive"])); look.colours.over = look.wear.over === "leather" ? (go() < .7 ? "black" : "brown") : c; if (["jacket", "waistcoat"].includes(look.wear.over)) { look.colours.bottom = c; look.wear.bottom = there(W.bottom, ["trousers"])[0] ?? look.wear.bottom; } } if (look.wear.top === "shirttie") look.colours.top = one(there(COLOURS, ["white", "white", "sky", "cream"])); return { shape, look };
};
