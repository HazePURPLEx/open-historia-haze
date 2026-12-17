/*! Open Historia — how devoted each member of his cults is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Improve how cults work - how they link into relationships": members' devotion goes by how he treats them, and they can
// leave or betray (HazePURPLEx, 2026-12-17). `devotion` on a cult's member (household.js normalizeMember), 0 to 100. Each
// time skip moves it by what the records say he did: a night, a gift, a word from him, or nothing for weeks; a line of the
// story's moves it for anything else. At nothing she walks out. It is how she feels, and no order follows from it: she
// still decides everything herself. Import-free but for dates.
import { diffGameDays, isGameDate } from "./gameDates.js";

export const DEVOTION_START = 50;
export const devotionOf = (value) => (value === undefined || value === null || value === "" || !Number.isFinite(Number(value)) ? DEVOTION_START : Math.round(Math.min(100, Math.max(0, Number(value)))));
export const DEVOTION_WORDS = Object.freeze([["walking out", 0], ["wavering", 15], ["unsure", 35], ["loyal", 55], ["devoted", 75], ["his completely", 90]]);
export const devotionWord = (value) => DEVOTION_WORDS.filter(([, from]) => devotionOf(value) >= from).at(-1)[0];

const GAINS = { night: 4, gift: 3, word: 2 };
const QUIET_FROM = 30;
const lostBy = (quiet) => Math.round((Math.max(0, Math.min(quiet, 90) - QUIET_FROM) / 30) * 3 + (Math.max(0, quiet - 90) / 30) * 6);
// { devotion, why } for one member after a period: `nights` with her and `gifts` to her in it, whether he spoke to her,
// and `seen`, the last day he had anything to do with her.
export const devotionAfter = (was, { nights = 0, gifts = 0, spoke = false, seen = "", from = "", to = "" } = {}) => {
  const now = devotionOf(was);
  const why = [];
  let change = 0;
  if (nights) { change += Math.min(3, nights) * GAINS.night; why.push(`${nights} night${nights === 1 ? "" : "s"} with him`); }
  if (gifts) { change += Math.min(2, gifts) * GAINS.gift; why.push("a gift from him"); }
  if (spoke) { change += GAINS.word; why.push("a word from him"); }
  if (!change && isGameDate(seen) && isGameDate(from) && isGameDate(to)) {
    // Three points a month past the first with nothing from him, six past the third: what it has come to by the end of the
    // period less what it had at its start, so a month in one skip and a month in thirty come to the same.
    const quiet = diffGameDays(seen, to);
    change = Math.min(0, lostBy(quiet - Math.max(0, diffGameDays(from, to))) - lostBy(quiet));
    if (change) why.push(`nothing from him in ${quiet} days`);
  }
  return { devotion: devotionOf(now + change), change: devotionOf(now + change) - now, why: why.join(", ") };
};
