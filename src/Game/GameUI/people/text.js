/*! Open Historia — small words for the People screen. AGPL-3.0-or-later (see LICENSE). */
// Cut to fit at a word, never in the middle of one.
export const clip = (value, most) => { const text = String(value ?? "").replace(/\s+/g, " ").trim(); if (text.length <= most) return text; const cut = text.slice(0, most); return `${cut.slice(0, cut.lastIndexOf(" ") > most / 2 ? cut.lastIndexOf(" ") : most).replace(/[\s,;:.–—-]+$/, "")}…`; };
// A line written of him that begins with whose they are ("His wife in the Warlord era"), as he reads it. Only where it all begins: later on
// "his" may be anybody's ("His heart gave out", of his father).
export const ofYou = (value) => String(value ?? "").replace(/^His /, "Your ");
