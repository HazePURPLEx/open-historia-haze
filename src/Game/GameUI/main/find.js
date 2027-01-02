/*! Open Historia — finding a page, a person or a place by its name in the writing box © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only names are looked through, and only for a list he presses in himself: what he wrote is never acted on by what words stand in it (WriteBox.jsx). Pure.
const fold = (text) => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
/** Those whose name begins as he typed, then those with a word that does: the rest of his words are no match. `all`: [{ name, … }]. */
export const named = (all, typed, most = 4) => {
  const want = fold(typed); if (want.length < 2) return [];
  const first = [], then = [];
  for (const one of all) { const name = fold(one.name); if (name.startsWith(want)) first.push(one); else if (name.includes(` ${want}`)) then.push(one); if (first.length >= most) break; }
  return [...first, ...then].slice(0, most);
};
