/*! Open Historia — what he wears, what he has on him and what is at home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "item equipping and inventory" (HazePURPLEx, 2026-12-16). Wearing was one tick that held his clothes, his bank card
// and a bottle of scent alike, all told to whoever he met. Each of his things (character.js possessions) is now in one
// of three states: worn, on him (in a pocket, a bag or his hand) or put away (at home, or where its location says).
//   item    { …, wearing, carried, slot: one of SLOTS or unset, from: who gave it, got: the day, lastWorn: the day }
//   outfit  { id, name, items: [item ids] }, put on in one go and named by a plan (schedule.js `outfit`)
// No numbers: what a thing does for him is the story's to judge ("the Super genious part is what makes it good").
//
// Pure, and runs in bare node. Takes a normalized character and gives one back; character.js calls it, not the reverse.

// Where a thing is worn, from the outside in.
export const SLOTS = Object.freeze(["coat", "top", "suit", "bottoms", "shoes", "accessory", "scent"]);
// What each takes off when it goes on: one body, one pair of shoes. Accessories sit beside one another.
const REPLACES = { coat: ["coat"], top: ["top"], suit: ["suit", "bottoms"], bottoms: ["bottoms", "suit"], shoes: ["shoes"], accessory: [], scent: ["scent"] };
export const OUTFITS_MOST = 20;
const line = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => line(value, 200).toLowerCase();

// A slot as written ("Accessories", "shoes"), or "".
export const slotOf = (value) => {
  const said = fold(value);
  return SLOTS.find((slot) => slot === said || `${slot}s` === said || slot === `${said}s`) || (said === "accessories" ? "accessory" : "");
};
// A house or a car is never on him; a phone, a card or a gun is carried, not worn, unless he gives it a slot.
const NEVER_ON_HIM = new Set(["Properties", "Vehicles"]);
const CARRIED_KINDS = new Set(["Gear", "Documents", "Weapons"]);
export const canBeOnHim = (item) => !NEVER_ON_HIM.has(item?.category);
// An item's own fields here, read from a raw record: only what is set is kept.
export const belongingFields = (raw, { category, wearing, carried, date }) => {
  const slot = slotOf(raw.slot);
  const able = !NEVER_ON_HIM.has(category);
  const worn = able && wearing && (Boolean(slot) || !CARRIED_KINDS.has(category));
  const from = line(raw.from, 80);
  return {
    wearing: worn,
    ...(able && !worn && (carried || wearing) ? { carried: true } : {}),
    ...(slot ? { slot } : {}),
    ...(from ? { from } : {}),
    ...(date(raw.got) ? { got: date(raw.got) } : {}),
    ...(date(raw.lastWorn) ? { lastWorn: date(raw.lastWorn) } : {}),
  };
};
// "worn", "carried" or "away".
export const stateOf = (item) => (item?.wearing ? "worn" : item?.carried ? "carried" : "away");
// Clothing: in a slot, or in the wardrobe and not sorted into one yet.
export const isClothing = (item) => Boolean(item?.slot) || item?.category === "Wardrobe";
export const needsSlot = (item) => !item?.slot && (item?.category === "Wardrobe" || (Boolean(item?.wearing) && item?.category === "Other"));
// What anyone who meets him sees: clothing he has on, and nothing he keeps hidden.
export const seenOn = (item) => Boolean(item?.wearing) && !item?.secret && isClothing(item);

const without = (item) => { const { carried: _carried, ...rest } = item; return rest; };
const off = (item, date) => ({ ...without(item), wearing: false, ...(date ? { lastWorn: date } : {}) });
// One thing put on, taken with him or put away (`where`: left somewhere other than home). What it replaces comes off.
export const withItemState = (character, id, state, { date = "", where } = {}) => {
  const target = character.possessions.find((item) => item.id === id);
  if (!target || !canBeOnHim(target)) return character;
  return {
    ...character,
    possessions: character.possessions.map((item) => {
      if (item === target) {
        if (state === "worn") return { ...without(item), wearing: true, ...(date ? { lastWorn: date } : {}) };
        const put = item.wearing ? off(item, date) : without(item);
        if (state === "carried") return { ...put, carried: true };
        return where === undefined ? put : { ...put, location: line(where, 120) };
      }
      return state === "worn" && target.slot && item.wearing && REPLACES[target.slot].includes(item.slot) ? off(item, date) : item;
    }),
  };
};
// Where a thing is worn, picked for it: one he has on takes its place from what was there.
export const withSlot = (character, id, slot) => {
  const next = { ...character, possessions: character.possessions.map((item) => (item.id === id ? { ...item, slot: slotOf(slot) } : item)) };
  return next.possessions.find((item) => item.id === id)?.wearing ? withItemState(next, id, "worn") : next;
};

// --- Outfits --------------------------------------------------------------------------------------
export const normalizeOutfits = (raw, possessions) => {
  const known = new Set(possessions.map((item) => item.id));
  const names = new Set();
  return (Array.isArray(raw) ? raw : []).map((entry, index) => ({
    id: line(entry?.id, 60) || `outfit-${index + 1}`,
    name: line(entry?.name, 40),
    items: [...new Set((Array.isArray(entry?.items) ? entry.items : []).map((id) => line(id, 60)))].filter((id) => known.has(id)),
  })).filter((entry) => entry.name && entry.items.length && !names.has(fold(entry.name)) && names.add(fold(entry.name))).slice(0, OUTFITS_MOST);
};
export const outfitNamed = (character, name) => (character?.outfits || []).find((outfit) => outfit.id === name || fold(outfit.name) === fold(name)) || null;
// The clothes an outfit is made of: never a hidden thing (the Ring stays on whatever he changes into).
const changes = (item) => item.wearing && !item.secret && isClothing(item);
export const dressedIn = (character) => character.possessions.filter(changes);
// What he has on now, kept under a name; saved over the one already called that.
export const withOutfitSaved = (character, name) => {
  const said = line(name, 40);
  const items = dressedIn(character).map((item) => item.id);
  if (!said || !items.length) return character;
  const outfits = character.outfits || [];
  const had = outfitNamed(character, said);
  const numbers = outfits.map((outfit) => Number(outfit.id.match(/(\d+)$/)?.[1]) || 0);
  return { ...character, outfits: had ? outfits.map((outfit) => (outfit === had ? { ...outfit, items } : outfit)) : [...outfits, { id: `outfit-${Math.max(0, ...numbers) + 1}`, name: said, items }].slice(-OUTFITS_MOST) };
};
export const withoutOutfit = (character, id) => ({ ...character, outfits: (character.outfits || []).filter((outfit) => outfit.id !== id) });
// Changed into an outfit: its things on, the clothes that are not in it off.
export const withOutfitOn = (character, name, { date = "" } = {}) => {
  const outfit = outfitNamed(character, name);
  if (!outfit) return character;
  return {
    ...character,
    possessions: character.possessions.map((item) => {
      if (outfit.items.includes(item.id)) return canBeOnHim(item) ? { ...without(item), wearing: true, ...(date ? { lastWorn: date } : {}) } : item;
      return changes(item) ? off(item, date) : item;
    }),
  };
};
export const isWearingOutfit = (character, outfit) => {
  const on = dressedIn(character).map((item) => item.id);
  return on.length === outfit.items.length && on.every((id) => outfit.items.includes(id));
};
export const outfitsLine = (character) => ((character.outfits || []).length
  ? `Outfits he has saved: ${character.outfits.map((outfit) => `${outfit.name} (${outfit.items.map((id) => character.possessions.find((item) => item.id === id)?.name).filter(Boolean).join(", ")})`).join("; ")}.` : "");
