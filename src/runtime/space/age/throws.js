/*! Open Historia — a throw that is always the same for the same words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Apart from rule.js, which gives it on, for whoever may ask for nothing else (greatHomes.js says why). Pure.
import { sameDice } from "./galaxyShape.js";

/** 0 to 1, always the same for the same words. */
export const throwOf = (...words) => { let seed = 2166136261; for (const sign of words.join("|")) seed = Math.imul(seed ^ sign.charCodeAt(0), 16777619); return sameDice(seed)(); };
