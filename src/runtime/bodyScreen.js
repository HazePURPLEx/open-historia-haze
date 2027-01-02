/*! Open Historia — the body on his Things page: its boxes, what each has, and what a press or a drop does © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a proper body type inventory system that … has body parts where items can be allocated" (HazePURPLEx, 2026-12-25; docs/integration/inventory).
// The screen is GameUI/wornPanel.jsx. Where a thing is and what it replaces is belongings.js's; how much is left of it, taking.js's. Here is only
// what the screen asks of them. Nothing is guessed from a name. Pure.
import { canBeOnHim, needsPlace, placesTaken, slotOf, stateOf, thingsIn, withItemInside, withItemState, withSlot } from "./belongings.js";
import { armFields } from "./carriedArms.js";
import { amountLeft, drugById, drugOfItem, drugWord, drunkNow, highNow, takesOf, takesWord } from "./taking.js";

export const PLACE_LABEL = Object.freeze({
  head: "Head", eyes: "Eyes", ears: "Ears", neck: "Neck", back: "Back", "right-hand": "Right hand", "right-wrist": "Right wrist", fingers: "Fingers", holster: "Holster",
  under: "Under-layer", top: "Top", coat: "Coat", "left-hand": "Left hand", "left-wrist": "Left wrist", waist: "Waist", legs: "Legs", feet: "Feet", pockets: "Pockets", scent: "Scent", suit: "Suit or dress",
});
// As the page stands: down his right side, down his left, and under him.
export const RIGHT_SIDE = Object.freeze(["head", "eyes", "ears", "neck", "back", "right-hand", "right-wrist", "fingers", "holster"]);
export const LEFT_SIDE = Object.freeze(["under", "top", "coat", "left-hand", "left-wrist", "waist", "legs", "feet"]);
const HANDS = new Set(["right-hand", "left-hand"]);
export const isHeldPlace = (place) => HANDS.has(place) || place === "pockets";

// What a box is of: a place of his body ("head"), or a bag of his ("bag:<id>").
export const bagKey = (item) => `bag:${item.id}`;
export const bagOf = (items, key) => (String(key).startsWith("bag:") ? items.find((item) => bagKey(item) === key) || null : null);
export const isAt = (item, place) => placesTaken(item).includes(place);
// The bags he has with him, for the boxes under him. (A holster is opened by its own box on him.)
export const bagsOnHim = (items) => items.filter((item) => item.holds && (item.wearing || item.carried) && item.place !== "holster");
export const inBox = (items, key) => { const bag = bagOf(items, key); return bag ? thingsIn(items, bag) : items.filter((item) => isAt(item, key)); };
// Whether a thing is one of those for a place: it goes there, or takes it up.
const goesTo = (item, place) => item.slot === place || (item.slot === "suit" && ["top", "legs"].includes(place));
// What the panel of a box lists: { here, near, home }. `near` can go in it now: what he owns for that place; for a hand, a pocket or a bag, what is
// with him and not worn. `home`: everything else that could.
export const listFor = (items, key) => {
  const able = items.filter(canBeOnHim), bag = bagOf(able, key), here = inBox(able, key), held = Boolean(bag) || isHeldPlace(key);
  const inIt = (item) => { for (let at = item, n = 0; at && n < 50; at = items.find((one) => one.id === at.inside), n += 1) if (at === bag) return true; return false; };
  const rest = able.filter((item) => !here.includes(item) && !(bag && (item === bag || inIt(item) || holdsIt(items, item, bag))));
  const near = rest.filter((item) => (held ? item.carried || goesTo(item, key) : goesTo(item, key)));
  return { here, near, home: rest.filter((item) => !near.includes(item)) };
};
// (A bag can't go in what is in it.)
const holdsIt = (items, item, bag) => { for (let at = bag, n = 0; at && n < 50; at = items.find((one) => one.id === at.inside), n += 1) if (at === item) return true; return false; };

// A thing put where he dropped it or pressed: a place of his body, a bag, or "home". One that has no place of its own yet goes there from now on.
export const putAt = (character, id, key, { date = "" } = {}) => {
  const item = character.possessions.find((one) => one.id === id);
  if (!item || !canBeOnHim(item)) return character;
  if (key === "home") return withItemState(character, id, "away", { date });
  const bag = bagOf(character.possessions, key);
  if (bag) return withItemInside(character, id, bag.id, { date });
  const place = slotOf(key);
  if (!place || place === "accessory") return character;
  if (isHeldPlace(place)) {
    // (What was in that hand stays with him: it goes in the bag the new one came out of, or in his pockets.)
    const next = withItemState(character, id, "carried", { place, date }), from = character.possessions.find((one) => one.id === item.inside && (one.carried || one.wearing));
    return HANDS.has(place) ? character.possessions.filter((one) => one !== item && one.place === place).reduce((all, one) => (from && from !== one ? withItemInside(all, one.id, from.id, { date }) : withItemState(all, one.id, "carried", { place: "pockets", date })), next) : next;
  }
  if (goesTo(item, place)) return withItemState(character, id, "worn", { date });
  // (Said once, where it goes: a thing with a place of its own is only worn elsewhere for now.)
  const known = !item.slot || item.slot === "accessory" ? withSlot(character, id, place) : character;
  return withItemState(known, id, "worn", { place, date });
};
// "Take with you" on a thing's card: into the bag he has on, where he has one and it can go in it; else on him, as ever.
export const takeWithHim = (character, id, { date = "" } = {}) => {
  const bag = bagsOnHim(character.possessions).find((item) => item.wearing && item.id !== id), packed = bag ? withItemInside(character, id, bag.id, { date }) : character;
  return packed === character ? withItemState(character, id, "carried", { date }) : packed;
};
// Out of a bag: into his pockets when the bag is with him, else it stays where the bag is.
export const takeOut = (character, id, { date = "" } = {}) => {
  const item = character.possessions.find((one) => one.id === id);
  return withItemState(character, id, item?.carried ? "carried" : "away", { date, ...(item?.carried ? { place: "pockets" } : {}) });
};

// --- What is said of a thing -------------------------------------------------------------------------------------------------------
export const whereText = (item, items) => {
  const bag = item.inside ? items.find((one) => one.id === item.inside) : null, state = stateOf(item);
  if (bag) return `in your ${bag.name}`;
  if (state === "worn") return item.place && item.place !== "on" ? "you have it on" : "you have it on, no place said";
  if (state === "carried") return HANDS.has(item.place) ? `in your ${item.place.replace("-", " ")}` : "on you: pockets";
  return item.location || "at home";
};
export const leftText = (item) => (takesOf(item) && ((item.per || 1) > 1 || item.quantity > 1) ? `${amountLeft(item)} ${item.unit ? `${item.unit} ` : ""}left` : "");
// What the button that takes one says; "" for what can't be taken.
export const takeWord = (item) => {
  const takes = takesOf(item);
  if (takes === "drink") return !item.unit || item.unit === "glasses" ? "Have a glass" : "Have one";
  if (takes === "food") return (item.per || 1) > 1 ? "Eat one" : "Eat it";
  return takes === "smoke" || takes === "weed" ? "Smoke one" : takes ? "Take one" : "";
};
// How he is now, in a word or two for the top of the page.
export const howHeIs = (world, date) => {
  const drunk = date ? drunkNow(world, "", date) : null, high = date ? highNow(world, "", date) : [];
  const words = [drunk?.id || "", high.length ? `${high.some((one) => one.very) ? "very high " : high.some((one) => !one.drug.mild) ? "high " : ""}on ${high.map((one) => drugWord(one.drug)).join(" and ")}` : ""].filter(Boolean).join(", ");
  return words ? { clear: false, text: words.replace(/^./, (letter) => letter.toUpperCase()) } : { clear: true, text: "Clear-headed" };
};

// --- What he says of a thing -----------------------------------------------------------------------------------------------------------
const UNIT = { drink: "glasses", smoke: "smokes", food: "portions" };
// Something to drink, to smoke or to eat, how many are in a full one; or neither. (The drugs are known by their id, and stay what they are.)
export const withTakes = (character, id, takes, per = 1) => ({ ...character, possessions: character.possessions.map((item) => {
  if (item.id !== id || drugOfItem(item)) return item;
  const { takes: _takes, per: _per, left: _left, unit, ...rest } = item, word = takesWord(takes);
  if (!word || drugById(word)) return rest;
  return { ...rest, takes: word, per, unit: item.takes === word ? unit : UNIT[word] };
}) });
// What it looks like in his picture (figureClothes.js).
export const withLooks = (character, id, change) => ({ ...character, possessions: character.possessions.map((item) => (item.id === id ? { ...item, looks: { ...item.looks, ...change } } : item)) });
// Which weapon it is, where he walks (carriedArms.js), or none. Nothing of it is read from its name.
export const withArm = (character, id, kind) => ({ ...character, possessions: character.possessions.map((item) => { if (item.id !== id) return item; const { arm: _arm, armLook: _look, ...rest } = item; return { ...rest, ...armFields({ arm: kind }) }; }) });
// How it looks in his hand, where its kind has more than one look.
export const withArmLook = (character, id, armLook) => ({ ...character, possessions: character.possessions.map((item) => { if (item.id !== id) return item; const { arm: _arm, armLook: _look, ...rest } = item; return { ...rest, ...armFields({ arm: item.arm, armLook }) }; }) });
export const withHidden = (character, id, secret) => ({ ...character, possessions: character.possessions.map((item) => (item.id === id ? { ...item, secret } : item)) });
export { needsPlace };
