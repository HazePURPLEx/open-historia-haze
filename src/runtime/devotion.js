/*! Open Historia — how devoted each member of his cults is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only recorded interactions move devotion. Time apart never costs loyalty.
export const DEVOTION_START = 50;
export const devotionOf = (value) => (value === undefined || value === null || value === "" || !Number.isFinite(Number(value)) ? DEVOTION_START : Math.round(Math.min(100, Math.max(0, Number(value)))));
export const DEVOTION_WORDS = Object.freeze([["walking out", 0], ["wavering", 15], ["unsure", 35], ["loyal", 55], ["devoted", 75], ["his completely", 90]]);
export const devotionWord = (value) => DEVOTION_WORDS.filter(([, from]) => devotionOf(value) >= from).at(-1)[0];

const GAINS = { night: 4, gift: 3, word: 2 };
export const devotionAfter = (was, { nights = 0, gifts = 0, spoke = false } = {}) => {
  const now = devotionOf(was);
  const why = [];
  let change = 0;
  if (nights) { change += Math.min(3, nights) * GAINS.night; why.push(`${nights} night${nights === 1 ? "" : "s"} with him`); }
  if (gifts) { change += Math.min(2, gifts) * GAINS.gift; why.push("a gift from him"); }
  if (spoke) { change += GAINS.word; why.push("a word from him"); }
  return { devotion: devotionOf(now + change), change: devotionOf(now + change) - now, why: why.join(", ") };
};
