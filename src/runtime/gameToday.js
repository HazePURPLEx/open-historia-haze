/*! Open Historia — the game's own date, said where ages are counted © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "The AI keeps confusing 2016 with 2026 and keeps labelling people older and younger" (HazePURPLEx, 2026-12-10).
// A model counts ages from the year it believes it is outside the game; a game set years before that gets every age
// off by the difference, which matters most where the records' over-18 rule reads an age. The game's date, said once
// near the end of the prompt with a worked example in that year, is what the ages are counted from.

import { diffGameDays, formatGameDateReadable, gameDateDayNumber, parseGameDate, shiftGameYear } from "./gameDates.js";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// A year as the game prints it: "2016", and "44 BC" before AD 1 (gameDates.js formatGameDateReadable), never "-44"
// (review, 2026-12-10).
const yearText = (year) => (year < 0 ? `${-year} BC` : String(year));

// "Friday 29 January 2016" for "2016-01-29", "Friday 15 March 44 BC" for "-0044-03-15"; "" for anything else, a day
// the month does not have included (31 February, 29 February outside a leap year: review, 2026-12-10). Read through
// gameDates.js, which knows the leap years and that there is no year zero; 1 January 1970 (day 0) was a Thursday.
export const spokenGameDate = (date) => {
  const day = gameDateDayNumber(date);
  if (day === null) return "";
  return `${DAYS[(((day + 4) % 7) + 7) % 7]} ${formatGameDateReadable(date, "D MMMM YYYY")}`;
};

// `until`: where the period ends, when that is later than `date` (a time skip's target). Its records are filed as of
// that day, so an age written on them is the age then, not at the period's start (review, 2026-12-10).
export const todayBlock = (date, until = "") => {
  const spoken = spokenGameDate(date);
  if (!spoken) return "";
  const { year } = parseGameDate(date);
  const end = until && (diffGameDays(date, until) ?? 0) > 0 ? spokenGameDate(until) : "";
  return [
    "[Today in the Game]",
    `It is ${spoken} in the game. Count everyone's age, every anniversary and every "years ago" from ${yearText(year)}, the game's year, never from the year it is outside the game: someone born in ${yearText(shiftGameYear(year, -18))} is 17 or 18 now (18 once their birthday in ${yearText(year)} has passed), and someone born in ${yearText(shiftGameYear(year, -28))} is 27 or 28.`,
    `An age on the records is that person's age now. A real person's age comes from their real date of birth, counted to ${spoken}. Whenever an age matters, work it out from the year of birth before you write it.`,
    end ? `This period runs to ${end}, and what it writes on the records is filed as of that day: an age written there is the age at the period's end, counted to ${end} (someone born in ${yearText(shiftGameYear(parseGameDate(until).year, -18))} is 17 or 18 by then).` : "",
  ].filter(Boolean).join("\n");
};
