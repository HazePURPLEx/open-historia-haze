/*! Open Historia — the game's own date, said where ages are counted © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "The AI keeps confusing 2016 with 2026 and keeps labelling people older and younger" (HazePURPLEx, 2026-12-10).
// A model counts ages from the year it believes it is outside the game; a game set years before that gets every age
// off by the difference, which matters most where the records' over-18 rule reads an age. The game's date, said once
// near the end of the prompt with a worked example in that year, is what the ages are counted from.

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// "Friday 29 January 2016" for "2016-01-29"; "" for anything else.
export const spokenGameDate = (date) => {
  const match = String(date ?? "").match(/^(-?\d{1,6})-(\d{2})-(\d{2})$/);
  if (!match) return "";
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (month < 1 || month > 12 || day < 1 || day > 31) return "";
  const when = new Date(Date.UTC(2000, month - 1, day));
  when.setUTCFullYear(year);
  return `${DAYS[when.getUTCDay()]} ${day} ${MONTHS[month - 1]} ${year}`;
};

export const todayBlock = (date) => {
  const spoken = spokenGameDate(date);
  if (!spoken) return "";
  const year = Number(String(date).match(/^(-?\d{1,6})-/)[1]);
  const born = year - 18;
  return [
    "[Today in the Game]",
    `It is ${spoken} in the game. Count everyone's age, every anniversary and every "years ago" from ${year}, the game's year, never from the year it is outside the game: someone born in ${born} is 17 or 18 now (18 once their birthday in ${year} has passed), and someone born in ${born - 10} is 27 or 28.`,
    `An age on the records is that person's age now. A real person's age comes from their real date of birth, counted to ${spoken}. Whenever an age matters, work it out from the year of birth before you write it.`,
  ].join("\n");
};
