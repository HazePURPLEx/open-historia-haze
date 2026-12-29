// A portrait: somebody's face, hair, skin and the everyday clothes they are seen in, and nothing else. For the real politicians in Power
// (runtime/inPower/), who are in no scene here (HazePURPLEx, 2026-12-26: "build this now"). It is kept apart from his people (runtime/personPhotos.js),
// so nothing that a scene is made of can find it. Pure.
import { DEFAULT_LOOK, SHAPES, WARDROBE } from "../people/names.js"; import { headed } from "../people/newcomer.js";

const thing = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : null), copy = (v) => JSON.parse(JSON.stringify(v));
const BODY = ["height", "weight"], KINDS = ["top", "bottom", "onepiece", "over", "shoes", "glasses", "earrings", "necklace", "hat", "scarf", "gloves", "belt", "watch"], DRESSED = ["top", "bottom"];
// (For an evening or for bed, rather than for being seen in public. What is for the night or the beach says so itself: `home`, `swim`.)
const NOT = ["camisole", "slip", "offshoulder", "miniskirt"], LOOK = ["head", "heads", "hair", "hairColour", "skin", "eyes", "makeup", "paint"];
export const PORTRAIT_SHAPES = SHAPES.filter((s) => s.group === "Face" || BODY.includes(s.key));
const everyday = (who, kind) => (WARDROBE[who][kind] || []).filter((r) => !r.home && !r.swim && !r.painted && !NOT.includes(r.key) && !(r.key === "none" && DRESSED.includes(kind)));
export const PORTRAIT_WARDROBE = Object.fromEntries(["him", "her"].map((who) => [who, { hair: WARDROBE[who].hair, ...Object.fromEntries(KINDS.map((kind) => [kind, everyday(who, kind)])) }]));
// What they have on before he has chosen anything: what a politician is seen in.
const USUAL = { him: { top: "shirttie", bottom: "trousers", over: "jacket", shoes: "smart" }, her: { top: "blouse", bottom: "trousers", onepiece: "none", over: "blazer", shoes: "flats" } }, INK = { him: { top: "white", top2: "navy", bottom: "navy", over: "navy", shoes: "black" }, her: { top: "cream", bottom: "navy", over: "navy", shoes: "black" } };

// { who, shape, look } with only what a portrait has, always dressed; null for what is no person.
export const portraitPerson = (raw) => {
  const o = thing(raw), who = o?.who; if (who !== "him" && who !== "her") return null; const { shape: was_, look: worn_ } = headed(who, { shape: thing(o.shape) || {}, look: thing(o.look) || {} }, o.npc || o.name || "");
  const shape = Object.fromEntries(PORTRAIT_SHAPES.filter((s) => !s.who || s.who === who).flatMap((s) => { const v = was_[s.key]; return Number.isFinite(v) ? [[s.key, Math.min(s.max, Math.max(s.min, v))]] : []; }));
  const was = worn_, look = Object.fromEntries(LOOK.filter((k) => was[k] !== undefined).map((k) => [k, copy(was[k])])), worn = thing(was.wear) || {}, usual = { ...DEFAULT_LOOK[who].wear, ...USUAL[who] };
  look.wear = { under: DEFAULT_LOOK[who].wear.under, ...Object.fromEntries(KINDS.map((kind) => [kind, PORTRAIT_WARDROBE[who][kind].some((r) => r.key === worn[kind]) ? worn[kind] : usual[kind] ?? "none"])) };
  const kept = thing(was.wear) ? was : { colours: INK[who] }; if (thing(kept.colours)) look.colours = copy(kept.colours); if (thing(was.patterns)) look.patterns = copy(was.patterns);
  return { who, shape, look };
};
// Somebody nobody has drawn yet: their own face, in those clothes.
export const freshPortrait = (who, made) => portraitPerson({ who, shape: made?.shape, look: { ...made?.look, wear: undefined } });
