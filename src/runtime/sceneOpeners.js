/*! Open Historia — how a night begins, and the things he gave her © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two more of the features he asked for (HazePURPLEx, 2026-12-17). A scene always began from the story just before it; the
// screen it starts from now offers ways for it to begin, for him to pick or leave. And what he has given her is at hand in
// it. `normalizeScene` keeps the one picked (`opener`). Import-free.
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

export const OPENERS = Object.freeze([
  { id: "door", label: "Against the door", says: "they are barely through the door, coats still on, and neither can wait for the bed" },
  { id: "shirt", label: "She's in your shirt", says: "she is waiting for him in nothing but his shirt, and knows exactly what it does to him" },
  { id: "shower", label: "In the shower", says: "she steps into the shower with him, the water running hot and the glass steaming up" },
  { id: "morning", label: "Morning, half asleep", says: "it is early and they are warm under the covers, half asleep, her backing up against how hard he is" },
  { id: "desk", label: "Over the desk", says: "it starts over a desk, papers pushed on to the floor, the door locked behind them" },
  { id: "car", label: "In the back of the car", says: "it starts in the back of a car, too little room and windows misting over" },
  { id: "slow", label: "Slow, lights on", says: "the lights stay on and nobody hurries: they undress each other one thing at a time, and look" },
  { id: "dare", label: "A dare", says: "she has dared him to something, and he has taken her up on it" },
  { id: "massage", label: "A massage", says: "it starts as a massage, his hands and oil, and both of them know where it is going" },
  { id: "missed", label: "You've been missed", says: "it has been too long, and she shows him how much she has missed him before a word is said" },
  { id: "mirror", label: "In front of the mirror", says: "it starts in front of a tall mirror, so that neither of them can miss a thing" },
  { id: "quiet", label: "Keep it down", says: "somebody is in the next room, and she finds staying quiet much harder than she thought" },
]);
export const openerOf = (id) => OPENERS.find((opener) => opener.id === id) || null;
// What the first beats are told. "" once it is under way. i18n-ignore: the model's instructions, never shown.
export const openerText = (scene) => { const opener = list(scene?.beats).length < 2 ? openerOf(scene?.opener) : null; return opener ? `How it begins, as he has chosen: ${opener.says}. She takes to it as herself.` : ""; };
// What he has given her, the latest first, as the screen's buttons: [{ item, move }].
export const giftsTonight = (household, name, most = 6) => {
  const profile = list(household?.profiles).find((entry) => clean(entry?.name).toLowerCase() === clean(name).toLowerCase());
  const items = [...new Set(list(profile?.gifts).map((gift) => clean(gift?.item)).filter(Boolean).reverse())];
  return items.slice(0, most).map((item) => ({ item, move: `Bring out the ${item} he gave ${name}` }));
};
