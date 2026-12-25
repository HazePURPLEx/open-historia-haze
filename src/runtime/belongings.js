/*! Open Historia — what he wears, what he has on him and what is at home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "item equipping and inventory" (HazePURPLEx, 2026-12-16). Wearing was one tick that held his clothes, his bank card
// and a bottle of scent alike, all told to whoever he met. Each of his things (character.js possessions) is now in one
// of three states: worn, on him (in a pocket, a bag or his hand) or put away (at home, or where its location says).
// "a proper body type inventory system that … has body parts where items can be allocated" (HazePURPLEx, 2026-12-25): and where on him it is.
//   item    { …, slot: where it goes when it is on, kept when it comes off (one of SLOTS, or unset),
//             place: where it is on him now (one of PLACES, "suit", or "on": worn, and not said where), or unset,
//             inside: the id of the bag or holster it is in, holds: things can go in it, about: what it is for, in a few words,
//             looks: { piece, colour } of the scene maker's, for his picture (figureClothes.js),
//             wearing, carried: worked out from place and inside, for everything that asks only that,
//             from: who gave it, got: the day, lastWorn: the day }
//   outfit  { id, name, items: [item ids] }, put on in one go and named by a plan (schedule.js `outfit`)
// No numbers: what a thing does for him is the story's to judge ("the Super genious part is what makes it good").
//
// Pure, and runs in bare node. Takes a normalized character and gives one back; character.js calls it, not the reverse.

// The places on his body.
export const PLACES = Object.freeze(["head", "eyes", "ears", "neck", "under", "top", "coat", "back", "right-hand", "left-hand", "right-wrist", "left-wrist", "fingers", "waist", "holster", "legs", "feet", "pockets", "scent"]);
// Where a thing goes: any of them; a suit, which is on over the top and on the legs; or "accessory", as it was kept before there were places.
export const SLOTS = Object.freeze([...PLACES, "suit", "accessory"]);
// On him without being worn.
const HELD = new Set(["right-hand", "left-hand", "pockets"]);
const WORN = new Set([...PLACES.filter((place) => !HELD.has(place)), "suit", "on"]);
// What each takes off when it goes on. The rest lie beside one another: any number of rings, chains, things in his pockets.
const REPLACES = { ...Object.fromEntries(["head", "eyes", "coat", "back", "holster", "waist", "feet", "right-hand", "left-hand", "right-wrist", "left-wrist", "top", "scent"].map((place) => [place, [place]])), suit: ["suit", "legs"], legs: ["legs", "suit"] };
export const OUTFITS_MOST = 20;
const line = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => line(value, 200).toLowerCase();

// A slot as written ("Accessories", "right hand") or as it was called before ("shoes"), or "".
const WAS = { bottoms: "legs", bottom: "legs", shoes: "feet", shoe: "feet", accessories: "accessory", hand: "right-hand", hands: "right-hand", wrist: "left-wrist", wrists: "left-wrist", "right-pocket": "pockets", "left-pocket": "pockets" };
export const slotOf = (value) => {
  const said = fold(value).replace(/\s+/g, "-");
  return WAS[said] || SLOTS.find((slot) => slot === said || `${slot}s` === said || slot === `${said}s`) || "";
};
// A house or a car is never on him; a phone, a card or a gun is carried, not worn, unless he gives it a slot.
const NEVER_ON_HIM = new Set(["Properties", "Vehicles"]);
const CARRIED_KINDS = new Set(["Gear", "Documents", "Weapons"]);
export const canBeOnHim = (item) => !NEVER_ON_HIM.has(item?.category);
const has = (raw, key) => raw[key] !== undefined && raw[key] !== null && raw[key] !== "";
// Where a thing worn goes: its own place, or "on" where nobody has said.
const wornAt = (slot) => (WORN.has(slot) ? slot : "on");
// An item's own fields here, read from a raw record: only what is set is kept. `wearing` and `carried` as the record has them stand over a
// `place` that says otherwise, as whatever sets only those has the last word; a record that has neither goes by its place.
export const belongingFields = (raw, { category, wearing, carried, date }) => {
  const slot = slotOf(raw.slot), able = !NEVER_ON_HIM.has(category), from = line(raw.from, 80), about = line(raw.about, 120), inside = able ? line(raw.inside, 60) : "";
  const said = raw.place === "on" ? "on" : slotOf(raw.place), plain = !has(raw, "wearing") && !has(raw, "carried");
  const worn = able && (wearing || (plain && WORN.has(said))) && (Boolean(slot) || WORN.has(said) || !CARRIED_KINDS.has(category)), kept = able && !worn && (carried || wearing || (plain && HELD.has(said)));
  const place = worn ? (WORN.has(said) && said !== "on" ? said : wornAt(slot)) : kept && !inside ? (HELD.has(said) ? said : HELD.has(slot) ? slot : "pockets") : "";
  return {
    wearing: worn,
    ...(kept ? { carried: true } : {}),
    ...(slot ? { slot } : {}),
    ...(place ? { place } : {}),
    ...(inside && !worn ? { inside } : {}),
    ...(able && (raw.holds === true || raw.holds === "yes") ? { holds: true } : {}),
    ...(about ? { about } : {}),
    ...(raw.looks && typeof raw.looks === "object" && (line(raw.looks.piece, 20) || line(raw.looks.colour, 20)) ? { looks: { ...(line(raw.looks.piece, 20) ? { piece: line(raw.looks.piece, 20) } : {}), ...(line(raw.looks.colour, 20) ? { colour: line(raw.looks.colour, 20) } : {}) } } : {}),
    ...(from ? { from } : {}),
    ...(date(raw.got) ? { got: date(raw.got) } : {}),
    ...(date(raw.lastWorn) ? { lastWorn: date(raw.lastWorn) } : {}),
  };
};
// All of his things, each with what it is in: a thing in a bag is on him when the bag is, and where the bag is when it isn't. One in a bag that
// is gone, or in itself by way of another, is in his pockets if it was on him, and else at home.
export const settledThings = (items) => {
  if (!items.some((item) => item.inside)) return items;
  const by = new Map(items.map((item) => [item.id, item]));
  const outermost = (item) => { const seen = new Set([item.id]); let at = item; while (at.inside) { const bag = by.get(at.inside); if (!bag?.holds || seen.has(bag.id)) return null; seen.add(bag.id); at = bag; } return at; };
  return items.map((item) => {
    if (!item.inside) return item;
    const { inside, carried, place: _place, ...rest } = item, bag = outermost(item);
    if (!bag) return carried ? { ...rest, carried: true, place: "pockets" } : rest;
    return { ...rest, inside, location: bag.location || "", ...(bag.wearing || bag.carried ? { carried: true } : {}) };
  });
};
// "worn", "carried" or "away".
export const stateOf = (item) => (item?.wearing ? "worn" : item?.carried ? "carried" : "away");
// The places a thing takes up, for a screen: a suit is on with the top and on the legs.
export const placesTaken = (item) => (item?.place === "suit" ? ["top", "legs"] : item?.place && item.place !== "on" ? [item.place] : []);
// What is in a bag or a holster.
export const thingsIn = (items, bag) => items.filter((item) => item.inside && item.inside === bag?.id);
// Clothing: in a slot, or in the wardrobe and not sorted into one yet. (What goes in a hand or a pocket is not.)
export const isClothing = (item) => (item?.slot ? !HELD.has(item.slot) : item?.category === "Wardrobe");
// Used, and still his (B-467): a car, a home, his clothes and what he has on, however many; and one of anything else, a phone or a photo.
// What is drunk, smoked or taken never gets here (taking.js), one of a stack goes, and so does all of it where the line says all.
export const staysWhenUsed = (item, { all = false } = {}) => !canBeOnHim(item) || isClothing(item) || Boolean(item?.wearing) || (!all && !((item?.quantity || 1) > 1));
export const needsSlot = (item) => !item?.slot && (item?.category === "Wardrobe" || (Boolean(item?.wearing) && item?.category === "Other"));
// For the screen: he has not said where on him it goes. Nothing guesses it from the name.
export const needsPlace = (item) => needsSlot(item) || item?.slot === "accessory" || item?.place === "on";
// What anyone who meets him sees: clothing he has on, and nothing he keeps hidden. With `items`, all he has: a holster is under his coat, and
// what he wears under his clothes is under them.
const COVERED = { holster: ["coat"], under: ["top", "legs", "suit"] };
export const seenOn = (item, items = null) => Boolean(item?.wearing) && !item?.secret && isClothing(item) && !(items && COVERED[item.place] && items.some((one) => COVERED[item.place].includes(one.place)));
// What he has in his hands, for anyone to see.
export const seenHeld = (items) => items.filter((item) => ["right-hand", "left-hand"].includes(item.place) && !item.secret);

const without = (item) => { const { carried: _carried, place: _place, inside: _inside, ...rest } = item; return rest; };
const off = (item, date) => ({ ...without(item), wearing: false, ...(date && item.wearing ? { lastWorn: date } : {}) });
const on = (item, place, date) => ({ ...without(item), wearing: true, place, ...(date ? { lastWorn: date } : {}) });
const settle = (character, possessions) => ({ ...character, possessions: settledThings(possessions) });
// One thing put on, taken with him or put away (`where`: left somewhere other than home). What it replaces comes off, and goes home.
// `place`: where on him, for a thing taken with him (a hand; else his pockets) or worn somewhere other than where it goes.
export const withItemState = (character, id, state, { date = "", where, place = "" } = {}) => {
  const target = character.possessions.find((item) => item.id === id);
  if (!target || !canBeOnHim(target)) return character;
  const asked = slotOf(place), at = state === "worn" ? (WORN.has(asked) ? asked : wornAt(target.slot)) : HELD.has(asked) ? asked : HELD.has(target.slot) ? target.slot : "pockets";
  return settle(character, character.possessions.map((item) => {
    if (item === target) {
      if (state === "worn") return on(item, at, date);
      const put = off(item, date);
      if (state === "carried") return { ...put, carried: true, place: at };
      return where === undefined ? put : { ...put, location: line(where, 120) };
    }
    return state !== "away" && item.place && REPLACES[at]?.includes(item.place) ? off(item, date) : item;
  }));
};
// Put in a bag, a holster or anything else that can hold it: it goes where that goes. Never in itself, straight or by way of another. What he
// puts something in can hold things from then on.
export const withItemInside = (character, id, bagId, { date = "" } = {}) => {
  const target = character.possessions.find((item) => item.id === id), bag = character.possessions.find((item) => item.id === bagId);
  if (!target || !bag || !canBeOnHim(target) || !canBeOnHim(bag)) return character;
  for (let at = bag; at; at = at.inside ? character.possessions.find((item) => item.id === at.inside) : null) if (at === target) return character;
  return settle(character, character.possessions.map((item) => (item === target ? { ...off(item, date), inside: bag.id } : item === bag ? { ...item, holds: true } : item)));
};
// Where a thing is worn, picked for it: one he has on takes its place from what was there.
export const withSlot = (character, id, slot) => {
  const next = { ...character, possessions: character.possessions.map((item) => (item.id === id ? { ...item, slot: slotOf(slot) } : item)) };
  const item = next.possessions.find((one) => one.id === id), state = stateOf(item);
  return state === "worn" || (state === "carried" && HELD.has(item.slot)) ? withItemState(next, id, state) : next;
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
// The clothes an outfit is made of: never a hidden thing (the Ring stays on whatever he changes into), a bag, a holster or what is in them, his
// hands or his pockets: his gun would stay at home without a word.
const changes = (item) => item.wearing && !item.secret && isClothing(item) && !item.holds && !["back", "holster"].includes(item.place);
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
  return settle(character, character.possessions.map((item) => {
    if (outfit.items.includes(item.id)) return canBeOnHim(item) ? on(item, wornAt(item.slot), date) : item;
    return changes(item) ? off(item, date) : item;
  }));
};
export const isWearingOutfit = (character, outfit) => {
  const on = dressedIn(character).map((item) => item.id);
  return on.length === outfit.items.length && on.every((id) => outfit.items.includes(id));
};
export const outfitsLine = (character) => ((character.outfits || []).length
  ? `Outfits he has saved: ${character.outfits.map((outfit) => `${outfit.name} (${outfit.items.map((id) => character.possessions.find((item) => item.id === id)?.name).filter(Boolean).join(", ")})`).join("; ")}.` : "");
