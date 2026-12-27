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

// --- Those who have stopped growing older (space/age/ageless.js) -------------------------------------------------------
// `stopped` beside `born`: the day it stopped. When they were born is never touched, so whatever asks whether somebody is old enough asks ageOn above,
// which knows nothing of it. It counts only for somebody who was 21 or older that day whatever day of the year they were born on, by the very record it
// stands on: on anybody else it is as if it were not there. So nobody can be younger than 21 by it, and nobody at all is ever older.
export const STOPS_FROM = 21;
export const surelyGrown = (born, date) => { const age = ageOn(born, date); return age !== null && age - (YEAR.test(normalizeBorn(born)) ? 1 : 0) >= STOPS_FROM; };
export const hasStopped = (person, date = "") => Boolean(person?.stopped) && surelyGrown(person.born, person.stopped) && (!date || String(person.stopped) <= String(date));
// The age somebody is on `date`, to show and to tell: the one they stopped at, or the one the years have given them. Null where it isn't known, and
// for somebody ageless; but an age under 18 is always given, whoever it is written of.
export const ageNow = (person, date) => { const age = ageOn(person?.born, hasStopped(person, date) ? person.stopped : date); return isAgeless(person) && age !== null && age >= 18 ? null : age; };

// --- Those who have no age ("people like jax should not have age requirments hes immortal", HazePURPLEx, 2026-12-27) ----------------------------------
// Plain facts on a card, which circle.js withPerson keeps and nothing said of them changes:
//   human: false, ageless: true   not a human being, and doesn't age. One without the other is nothing. Set where a scenario is made, and nowhere else.
//   grown: "adult" | "child"      what they are, in form and mind, where no age says it. Never filled in where it isn't said. circle.js withGrown is the
//                                 one way to say it later, and never makes an adult of a child, nor of anybody ageless.
// What the two come to is asked in one place, sceneGate.js markOf: there an age under 18 on any record comes first, whatever stands here.
export const GROWN = Object.freeze(["adult", "child"]);
// The youngest somebody can be on `date`: their age, 18 where only a mark says that they are an adult, NaN where nothing says. A child's mark is no age.
export const atLeast = (person, date) => { const age = ageOn(person?.born, date); return childByCard(person) ? Math.min(age ?? 0, 17) : age ?? (person?.grown === "adult" ? 18 : NaN); };
// Every age a text states of somebody ("16-year-old", "aged 17"), but for one said of a relative ("her 15-year-old son").
const UNDER_AGE_WORDS = { ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17 };
const RELATIVE = "(?![\\s-]+(?:son|sons|daughter|daughters|child|children|kid|kids|brother|brothers|sister|sisters|sibling|siblings|niece|nephew|cousin|stepson|stepdaughter)\\b)";
export const statedAges = (said) => {
  const text = String(said ?? "");
  const ages = [];
  const number = "(\\d{1,2}|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)";
  for (const pattern of [`\\b${number}[\\s-]*(?:years?|yrs?)[\\s-]*old\\b${RELATIVE}`, `\\b${number}\\s*(?:y\\/?o|yo)\\b${RELATIVE}`, `\\bage[ds]?\\s*(?:of\\s*)?:?\\s*${number}\\b`]) {
    for (const match of text.matchAll(new RegExp(pattern, "gi"))) ages.push(UNDER_AGE_WORDS[match[1].toLowerCase()] ?? Number(match[1]));
  }
  return ages;
};
// Whether a text says that somebody is under 18.
export const saysUnder = (said) => statedAges(said).some((age) => age < 18);
// What a card says of them in words that may tell an age.
export const CARD_WORDS = Object.freeze(["title", "role", "relationship", "notes", "feels"]);
// Whether a card is a child's: marked so, or with an age under 18 in what it says of them ("15-year-old neighbour"). No mark answers for that, and no birth
// date either: where the two disagree, under 18 is what counts (BUGS.md B-590). With no birth date the words become the card's mark the moment it is read
// (circle.js normalizePerson), so that nothing written over them later takes it off. Beside a birth date of an adult they count for as long as they stand,
// and only his own hand takes them off, on their page: they may be of a child of theirs, or of long ago.
export function childByCard(person) {
  return person?.grown === "child" || (Boolean(person) && saysUnder(CARD_WORDS.map((key) => person[key]).filter(Boolean).join(" \n ")));
}

export function isAgeless(person) { return person?.human === false && person?.ageless === true; }
