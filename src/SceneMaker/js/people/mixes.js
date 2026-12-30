// Which parts of one of his whole heads can be another's, and whose (look.heads[key].mix; mixed.js puts them together). Only words, so that what makes somebody up needn't bring the rest.
import { WHOLE_HEADS } from "./heads-list.js";

/** The features of a face that can be another's, in the order the files have them, and what the editor calls them. The eyes bring their brows. */
export const FEATURES = ["eyes", "nose", "mouth", "jaw"];
/** Those, and the ears, which are pieces of their own (ears.js): a head's own unless another's are chosen. A head that has none (`ears: "bare"`) can wear another's, and has none to give. And the skin (skin.js): only of a head whose skin is no human's (`scaly`), and that on her and on him. What a head `keeps` (a muzzle's mouth and jaw, which look like nobody's on a human face) goes on nobody else. */
export const PARTS = [...FEATURES, "ears", "skin"];
export const canMix = (who, key, part = "") => WHOLE_HEADS.some((h) => h.key === key && (part === "skin" ? h.scaly && h.mixes : h.who === who && (part === "ears" ? h.ears === true : h.mixes && !h.keeps?.includes(part))));
/** What is really another's on this head: { eyes: "hazel" }, or null where nothing is, and it is worn as it was made. */
export const mixOf = (key, mix) => { const own = WHOLE_HEADS.find((h) => h.key === key); if (!own?.mixes || !mix || typeof mix !== "object") return null; const all = PARTS.filter((p) => typeof mix[p] === "string" && mix[p] !== key && canMix(own.who, mix[p], p)).map((p) => [p, mix[p]]); const mixed = beardWhole(key, Object.fromEntries(all)), on = PARTS.filter((p) => mixed[p]); return on.length ? Object.fromEntries(on.map((p) => [p, mixed[p]])) : null; };
/** How a head is worn: put together where something is another's, and always where its skin is no human's, so that the body can have it too. Null: as it was made. */
export const wornMix = (key, mix) => mixOf(key, mix) ?? (WHOLE_HEADS.some((h) => h.key === key && h.scaly && h.mixes) ? {} : null);
/** A beard is on mouth and jaw at once, so it comes, stays and goes whole: where either of the two is of a head that has one, both are of the same head, the one that `first` is of. */
export const beardWhole = (key, mix, first = "jaw") => { const other = first === "jaw" ? "mouth" : "jaw", a = mix[first] || key, b = mix[other] || key; if (a === b || !WHOLE_HEADS.some((h) => h.beard && (h.key === a || h.key === b))) return mix; const out = { ...mix, [other]: a }; if (a === key) delete out[other]; return out; };
