// Which parts of one of his whole heads can be another's, and whose (look.heads[key].mix; mixed.js puts them together). Only words, so that what makes somebody up needn't bring the rest.
import { WHOLE_HEADS } from "./heads-list.js";

/** The features of a face that can be another's, in the order the files have them, and what the editor calls them. The eyes bring their brows. */
export const FEATURES = ["eyes", "nose", "mouth", "jaw"];
/** Those, and the ears, which are pieces of their own (ears.js): a head's own unless another's are chosen. A head that has none (`ears: "bare"`) can wear another's, and has none to give. */
export const PARTS = [...FEATURES, "ears"];
export const canMix = (who, key, part = "") => WHOLE_HEADS.some((h) => h.key === key && h.who === who && (part === "ears" ? h.ears === true : h.mixes));
/** What is really another's on this head: { eyes: "hazel" }, or null where nothing is, and it is worn as it was made. */
export const mixOf = (key, mix) => { const own = WHOLE_HEADS.find((h) => h.key === key); if (!own?.mixes || !mix || typeof mix !== "object") return null; const all = PARTS.filter((p) => typeof mix[p] === "string" && mix[p] !== key && canMix(own.who, mix[p], p)).map((p) => [p, mix[p]]); const mixed = beardWhole(key, Object.fromEntries(all)), on = PARTS.filter((p) => mixed[p]); return on.length ? Object.fromEntries(on.map((p) => [p, mixed[p]])) : null; };
/** A beard is on mouth and jaw at once, so it comes, stays and goes whole: where either of the two is of a head that has one, both are of the same head, the one that `first` is of. */
export const beardWhole = (key, mix, first = "jaw") => { const other = first === "jaw" ? "mouth" : "jaw", a = mix[first] || key, b = mix[other] || key; if (a === b || !WHOLE_HEADS.some((h) => h.beard && (h.key === a || h.key === b))) return mix; const out = { ...mix, [other]: a }; if (a === key) delete out[other]; return out; };
