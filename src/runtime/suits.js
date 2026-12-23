/*! Open Historia — his suits, a slot for each part of the body © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "build me something into the inventory part where I can place a Suit which i can build upgrades for, like for each
// body part basically like a Iron man suit" (HazePURPLEx, 2026-12-18). He chose: upgrades are a name and what each does,
// no numbers; several suits (Mark I, Mark II…) with the one he wears picked; no power running down and no damage.
//
// A suit: { id, name, slots: { helmet: "<a build's name>", … } }. An upgrade is something he built in the Workshop
// (workshopRecords.js), fitted into one slot of one suit; what it does is the build's own. character.suitOn: the id of
// the suit he is wearing now, or "". Pure.
const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value).toLowerCase();

export const SUIT_SLOTS = Object.freeze([
  ["helmet", "Helmet"], ["chest", "Chest"], ["leftArm", "Left arm"], ["rightArm", "Right arm"],
  ["hands", "Hands"], ["legs", "Legs"], ["back", "Back"], ["core", "Power core"],
]);
const SLOT_KEYS = SUIT_SLOTS.map(([key]) => key);
export const SUITS_MOST = 20;

export const normalizeSuit = (raw, at = 0) => {
  const name = oneLine(raw?.name, 60);
  if (!name) return null;
  const slots = Object.fromEntries(SLOT_KEYS.map((key) => [key, oneLine(raw?.slots?.[key], 80)]).filter(([, value]) => value));
  return { id: oneLine(raw?.id, 60) || `suit-${at + 1}`, name, slots };
};
export const suitsOf = (character) => list(character?.suits).map(normalizeSuit).filter(Boolean).slice(0, SUITS_MOST);
export const suitWorn = (character) => suitsOf(character).find((suit) => suit.id === character?.suitOn) || null;

// The builds he can fit: finished, and not already in a slot of any suit (but the one being changed).
export const fittableBuilds = (character, { suitId = "", slot = "" } = {}) => {
  const fitted = new Set(suitsOf(character).flatMap((suit) => Object.entries(suit.slots)
    .filter(([key]) => !(suit.id === suitId && key === slot)).map(([, name]) => fold(name))));
  return list(character?.builds).filter((build) => build?.status === "ready" && !build.companion && !build.job && !fitted.has(fold(build.name)));
};

const withSuits = (character, suits) => ({ ...character, suits });
const newId = (suits) => { let n = suits.length + 1; while (suits.some((suit) => suit.id === `suit-${n}`)) n += 1; return `suit-${n}`; };
// What he can do with them, each returning the character.
export const withNewSuit = (character, name) => {
  const suits = suitsOf(character);
  const called = oneLine(name, 60) || `Mark ${suits.length + 1}`;
  if (suits.length >= SUITS_MOST) return character;
  return withSuits(character, [...suits, { id: newId(suits), name: called, slots: {} }]);
};
export const withSuitRenamed = (character, id, name) => (oneLine(name, 60)
  ? withSuits(character, suitsOf(character).map((suit) => (suit.id === id ? { ...suit, name: oneLine(name, 60) } : suit))) : character);
export const withSuitRemoved = (character, id) => ({
  ...withSuits(character, suitsOf(character).filter((suit) => suit.id !== id)),
  suitOn: character?.suitOn === id ? "" : oneLine(character?.suitOn, 60),
});
// A build into a slot ("" empties it). Only a finished build not in another slot goes in.
export const withFitted = (character, id, slot, buildName = "") => {
  if (!SLOT_KEYS.includes(slot)) return character;
  const name = oneLine(buildName, 80);
  if (name && !fittableBuilds(character, { suitId: id, slot }).some((build) => fold(build.name) === fold(name))) return character;
  return withSuits(character, suitsOf(character).map((suit) => {
    if (suit.id !== id) return suit;
    const slots = { ...suit.slots };
    if (name) slots[slot] = name; else delete slots[slot];
    return { ...suit, slots };
  }));
};
// Put on (its id) or taken off (""): one at a time.
export const withSuitOn = (character, id = "") => ({ ...character, suitOn: suitsOf(character).some((suit) => suit.id === id) ? id : "" });

// i18n-ignore: the model's instructions, never shown. What his suits are and do, for every request that tells the story.
export const suitsText = (character) => {
  const suits = suitsOf(character);
  if (!suits.length) return "";
  const builds = list(character?.builds);
  const fitted = (suit) => SUIT_SLOTS.filter(([key]) => suit.slots[key]).map(([key, label]) => {
    const build = builds.find((one) => fold(one.name) === fold(suit.slots[key]));
    return `${label}: ${suit.slots[key]}${build?.does ? ` (${build.does})` : ""}`;
  });
  const worn = suitWorn(character);
  return [
    `His suits, armour he built himself (each does exactly what its fitted upgrades do, with no running out of power and no damage): ${suits.map((suit) => {
      const parts = fitted(suit);
      return `${suit.name}${worn?.id === suit.id ? " (HE IS WEARING IT NOW)" : ""}: ${parts.length ? parts.join("; ") : "nothing fitted yet"}`;
    }).join(". ")}.`,
    worn ? `He is in ${worn.name} now: whoever sees him sees a man in a suit of armour, and what he does uses what it has fitted. Only what is fitted works.` : "He is not wearing a suit now.",
  ].join(" ");
};
