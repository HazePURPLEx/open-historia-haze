/*! Open Historia — the women who know him as somebody else © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Work on secret identity, but focus on sex features" (HazePURPLEx, 2026-12-17). A night he spends while he is one of his
// identities is that man's: she is kept on the identity (character.js normalizeIdentity `women`: { name, date, nights }),
// knows him by that name, that look and that voice, and goes on doing so in her texts and the next time, until she is told.
// Who has been told is the identity's own `knownBy`. Pure.
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
export const normalizeIdentityWomen = (raw) => [...new Map(list(raw).map((entry) => ({ name: clean(entry?.name).slice(0, 80), date: clean(entry?.date).slice(0, 10), nights: Math.max(1, Math.trunc(Number(entry?.nights) || 1)) })).filter((entry) => entry.name).map((entry) => [fold(entry.name), entry])).values()].slice(-100);
export const toldHer = (identity, name) => fold(identity?.knownBy).split(/[,;]| and /).map((entry) => entry.trim()).includes(fold(name));
export const wornBy = (character) => list(character?.identities).find((identity) => identity?.id && identity.id === character?.wearing && identity.status !== "burned") || null;
// Whether it is this man she met: she has had him as him, stands among who has met him, or her card says so.
const named = (text, name) => Boolean(fold(name)) && fold(text).includes(fold(name));
export const metAs = (identity, name, card = null) => list(identity?.women).some((entry) => fold(entry.name) === fold(name)) || named(identity?.people, name) || named(card?.met, identity?.name);
// His sheet after a night as one of them. `knewHim`: whether a woman knew him as himself already: one who did is not
// fooled for good by a night in his disguise (the review, 2026-12-17).
export const withNightAs = (character, names, date, { knewHim = () => false } = {}) => {
  const worn = wornBy(character);
  if (!worn || !list(names).length) return character;
  const women = normalizeIdentityWomen(worn.women);
  const fooled = list(names).filter((name) => !toldHer(worn, name) && !knewHim(name));
  if (!fooled.length) return character;
  const next = fooled.reduce((all, name) => { const was = all.find((entry) => fold(entry.name) === fold(name)); return [...all.filter((entry) => entry !== was), { name, date: was?.date || date, nights: (was?.nights || 0) + 1 }]; }, women);
  return { ...character, identities: character.identities.map((identity) => (identity === worn ? { ...identity, women: next } : identity)) };
};
// The identity she takes him for: the one he is now, or the one she had him as; null where she knows who he is.
export const knownToHerAs = (character, name) => {
  const worn = wornBy(character);
  const had = list(character?.identities).find((identity) => list(identity?.women).some((entry) => fold(entry.name) === fold(name)));
  const man = worn || had || null;
  return man && !toldHer(man, name) ? man : null;
};
// For a scene with her and her texts. `known`: whether she already knew him as himself before. i18n-ignore: never shown.
export const knownAsText = (character, name, { known = false } = {}) => {
  const man = knownToHerAs(character, name);
  if (!man) return "";
  const had = list(man.women).some((entry) => fold(entry.name) === fold(name));
  if (known && !had) return `He is ${man.name} tonight${man.look ? `: ${man.look}` : ""}. She has known him as himself: whether she sees through it, plays along or is thrilled by it is hers.`;
  return `She knows him only as ${man.name}${man.cover ? ` (${man.cover})` : ""}${man.look ? `; he looks it: ${man.look}` : ""}${man.voice ? `; he sounds it: ${man.voice}` : ""}. She calls him by that name, in bed too, and has no idea there is another one. The thrill of it is his: his voices may enjoy it, she never hears them.`;
};
