// Ages that keep up with time ("with all our panels is there anywhere age is kept", HazePURPLEx, 2026-12-14): a
// person's card keeps when they were born, a date or a year alone, and every age shown or told is worked out from it
// and the game's date. The ages typed on a bride, a girlfriend or a profile stayed what they were written as, years on.
//
//   born   "1996-03-14" (a date) or "1996" (a year: what an age alone gives)

const YEAR = /^(-?\d{1,6})$/;
const DATE = /^(-?\d{1,6})-(\d{2})-(\d{2})$/;
const clean = (value) => String(value ?? "").trim();

// A born value as kept: a date, a year, or "".
export const normalizeBorn = (value) => {
  const said = clean(value);
  const date = said.match(DATE);
  if (date) return `${date[1]}-${date[2]}-${date[3]}`;
  const year = said.match(YEAR);
  return year && Number(year[1]) !== 0 ? year[1] : "";
};

// The first whole number in what was said of an age ("24", "about 30", "mid-20s" → 25), or null.
export const ageNumber = (value) => {
  const said = clean(value).toLowerCase();
  const mid = said.match(/\b(early|mid|late)[-\s]?(\d)0s\b/);
  if (mid) return Number(mid[2]) * 10 + { early: 2, mid: 5, late: 8 }[mid[1]];
  const number = said.match(/\b(\d{1,3})\b/);
  return number ? Number(number[1]) : null;
};

// The year someone of `age` on `date` was born, as a born value ("1996"), or "".
export const bornFromAge = (age, date) => {
  const years = ageNumber(age);
  const today = clean(date).match(DATE);
  if (years === null || years > 130 || !today) return "";
  return String(Number(today[1]) - years);
};

// Their age on `date`: whole years, or null. From a year alone, the age they turn that year.
export const ageOn = (born, date) => {
  const kept = normalizeBorn(born);
  const today = clean(date).match(DATE);
  if (!kept || !today) return null;
  const birth = kept.match(DATE);
  const year = Number(birth ? birth[1] : kept);
  let years = Number(today[1]) - year;
  if (birth && `${today[2]}-${today[3]}` < `${birth[2]}-${birth[3]}`) years -= 1;
  return years >= 0 ? years : null;
};
