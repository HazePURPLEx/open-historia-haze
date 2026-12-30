// Open Historia — game dates.
//
// A game date is a day on the proleptic Gregorian calendar in any year, written
// YYYY-MM-DD. A year before AD 1 carries a leading minus and counts backwards
// with no year zero: -0001-12-31 is the last day of 1 BC, 0001-01-01 the first
// of AD 1, and -0218-03-01 is 1 March 218 BC. Ancient scenarios run on exactly
// these strings, so every parse, step, difference, comparison and display of a
// game date goes through here. Comparing the strings themselves is wrong for
// BC years (-0218 sorts before -0300 as text, yet 218 BC comes after 300 BC),
// and JavaScript's Date cannot read them at all.
//
// Inside the arithmetic the year is astronomical (0 = 1 BC, -217 = 218 BC),
// which is what Date uses under the hood; it never leaks out of this module.

const MAX_ABS_YEAR = 999999;
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const text = (value) => String(value ?? "").trim();
const pad = (n, width) => String(Math.abs(n)).padStart(width, "0");

// Signed calendar year (no zero) <-> astronomical year (with zero).
export const astronomicalYear = (year) => (year < 0 ? year + 1 : year);
export const calendarYear = (astronomical) => (astronomical <= 0 ? astronomical - 1 : astronomical);
// Move a calendar year by whole years, stepping over the missing year zero.
export const shiftGameYear = (year, delta) => calendarYear(astronomicalYear(year) + delta);

const isLeap = (astronomical) => astronomical % 4 === 0 && (astronomical % 100 !== 0 || astronomical % 400 === 0);

export const gameDateDaysInMonth = (year, month) => {
  const lengths = [31, isLeap(astronomicalYear(year)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return lengths[month - 1] ?? 0;
};

// Days since 1970-01-01 by sums alone (a year from March, in stretches of 400 years): what Date would say, but a skip asks for it by the hundred thousand.
const dayOf = ({ year, month, day }) => {
  const from = astronomicalYear(year) - (month < 3 ? 1 : 0), stretch = Math.floor(from / 400), inIt = from - stretch * 400;
  return stretch * 146097 + inIt * 365 + Math.floor(inIt / 4) - Math.floor(inIt / 100) + Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 719469;
};

// { year, month, day } (calendar year, signed, never 0) or null.
//
// Accepts the canonical form, an unpadded year (-218-03-01), a six-digit
// expanded year, a "+" sign, a trailing time part (2016-12-31T00:00:00.000Z)
// and a trailing era word (0218-03-01 BC, 218-03-01 BCE), so that a model or
// an author who spells the date a little differently still lands on the same
// day. Month and day may be one or two digits. Year zero is not a year.
// Nearly every date the game reads is its own ("2016-12-31"), and it reads them by the thousand: that spelling goes by the short way.
const digit = (value, at) => { const one = value.charCodeAt(at) - 48; return one >= 0 && one <= 9 ? one : NaN; };
const datePartsOf = (year, month, day) => (year === 0 || Math.abs(year) > MAX_ABS_YEAR || month < 1 || month > 12 || day < 1 || day > gameDateDaysInMonth(year, month) ? null : { year, month, day });
export const parseGameDate = (value) => {
  if (typeof value === "string" && value.length === 10 && value.charCodeAt(4) === 45 && value.charCodeAt(7) === 45) {
    // (NaN where one of them is no digit.)
    const year = digit(value, 0) * 1000 + digit(value, 1) * 100 + digit(value, 2) * 10 + digit(value, 3), month = digit(value, 5) * 10 + digit(value, 6), day = digit(value, 8) * 10 + digit(value, 9);
    if (year + month + day >= 0) return datePartsOf(year, month, day);
  }
  let raw = text(value);
  if (!raw) return null;
  let bc = false;
  const era = /\s*(BCE|BC|CE|AD)$/i.exec(raw);
  if (era) {
    bc = /^BC/i.test(era[1]);
    raw = raw.slice(0, era.index).trim();
  }
  const datePart = raw.split(/[T ]/, 1)[0];
  const match = /^([+-]?)(\d{1,6})-(\d{1,2})-(\d{1,2})$/.exec(datePart);
  if (!match) return null;
  let year = Number(match[2]);
  const month = Number(match[3]);
  const day = Number(match[4]);
  if (match[1] === "-" || bc) year = -year;
  return datePartsOf(year, month, day);
};

export const isGameDate = (value) => parseGameDate(value) !== null;

// Whether an editor may keep `value` as the date, `was` being the one it holds now: a day on the calendar, or what was
// there already, so that an old odd date never holds up another change (GitHub report 327: 31 February was kept, and play began on 2 March).
export const canKeepGameDate = (value, was = "") => isGameDate(value) || text(value) === text(was);

// Canonical text: four-digit year (more when needed), leading minus for BC.
export const formatGameDate = (parts) => {
  if (!parts) return "";
  const { year, month, day } = parts;
  return `${year < 0 ? "-" : ""}${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
};

export const normalizeGameDate = (value) => formatGameDate(parseGameDate(value));

// Already in the canonical text above (a stored scenario date, a contract that
// asks for YYYY-MM-DD): BC years included, no other spelling.
export const isCanonicalGameDate = (value) => {
  const raw = text(value);
  return Boolean(raw) && normalizeGameDate(raw) === raw;
};

// Days since 1970-01-01, or null.
export const gameDateDayNumber = (value) => {
  const parts = parseGameDate(value);
  return parts ? dayOf(parts) : null;
};

export const gameDateFromDayNumber = (dayNumber) => {
  const all = Math.round(dayNumber) + 719468, stretch = Math.floor(all / 146097), days = all - stretch * 146097;
  const inIt = Math.floor((days - Math.floor(days / 1460) + Math.floor(days / 36524) - Math.floor(days / 146096)) / 365);
  const left = days - (inIt * 365 + Math.floor(inIt / 4) - Math.floor(inIt / 100)), from = Math.floor((5 * left + 2) / 153), month = from < 10 ? from + 3 : from - 9;
  return { year: calendarYear(inIt + stretch * 400 + (month < 3 ? 1 : 0)), month, day: left - Math.floor((153 * from + 2) / 5) + 1 };
};

// The date `days` whole days on (fractions of a day are dropped: the game
// clock has no time of day), or "" when the input is not a game date.
export const addGameDays = (value, days) => {
  const dayNumber = gameDateDayNumber(value);
  if (dayNumber === null || !Number.isFinite(days)) return "";
  const parts = gameDateFromDayNumber(dayNumber + Math.trunc(days));
  return Math.abs(parts.year) > MAX_ABS_YEAR ? "" : formatGameDate(parts);
};

// The date `months` calendar months on, the day clamped into the target month.
export const addGameMonths = (value, months) => {
  const parts = parseGameDate(value);
  if (!parts || !Number.isFinite(months)) return "";
  const index = parts.month - 1 + Math.trunc(months);
  const year = shiftGameYear(parts.year, Math.floor(index / 12));
  const month = ((index % 12) + 12) % 12 + 1;
  return formatGameDate({ year, month, day: Math.min(parts.day, gameDateDaysInMonth(year, month)) });
};

// Signed whole days from `from` to `to`, or null when either is not a game date.
export const diffGameDays = (from, to) => {
  const a = gameDateDayNumber(from);
  const b = gameDateDayNumber(to);
  return a === null || b === null ? null : b - a;
};

// Sort order: game dates by the calendar, before anything that is not one;
// two non-dates keep their text order so a sort stays stable and total.
export const compareGameDates = (a, b) => {
  const left = gameDateDayNumber(a);
  const right = gameDateDayNumber(b);
  if (left !== null && right !== null) return left === right ? 0 : left < right ? -1 : 1;
  if (left !== null) return -1;
  if (right !== null) return 1;
  return text(a).localeCompare(text(b));
};

// The same order for a newest-first list: game dates latest first, still
// before anything that is not one (swapping the arguments of compareGameDates
// would put the undated first).
export const compareGameDatesNewestFirst = (a, b) => {
  const left = gameDateDayNumber(a);
  const right = gameDateDayNumber(b);
  if (left !== null && right !== null) return left === right ? 0 : left > right ? -1 : 1;
  if (left !== null) return -1;
  if (right !== null) return 1;
  return text(b).localeCompare(text(a));
};

export const gameDateYear = (value) => parseGameDate(value)?.year ?? null;

const ordinal = (n) => {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
};

// A readable date from a dayjs-style pattern: YYYY (the year, "218 BC" before
// AD 1), MMMM, MMM, MM, M, DD, Do, D. Any other character is copied through.
// "" when the value is not a game date, so callers can fall back.
export const formatGameDateReadable = (value, pattern = "D MMMM YYYY") => {
  const parts = parseGameDate(value);
  if (!parts) return "";
  const { year, month, day } = parts;
  const tokens = {
    YYYY: year < 0 ? `${-year} BC` : String(year),
    MMMM: MONTH_NAMES[month - 1],
    MMM: MONTH_SHORT[month - 1],
    MM: pad(month, 2),
    M: String(month),
    DD: pad(day, 2),
    Do: ordinal(day),
    D: String(day),
  };
  return String(pattern).replace(/YYYY|MMMM|MMM|MM|M|DD|Do|D/g, (token) => tokens[token]);
};

// A short date in a player's language ("1 janv. 2016", "2016年1月1日"), its
// order and month names the browser's own. Years before AD 1, and a language
// the browser does not know, keep the English form ("D MMM YYYY"), the one the
// rest of the game writes.
export const formatGameDateShort = (value, language = "en") => {
  const parts = parseGameDate(value);
  if (!parts) return "";
  const { year, month, day } = parts;
  if (year >= 1 && language !== "en") {
    try {
      const date = new Date(0);
      date.setUTCFullYear(year, month - 1, day);
      return new Intl.DateTimeFormat(language, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
    } catch {
      // the English form below
    }
  }
  return formatGameDateReadable(value, "D MMM YYYY");
};
// A day of the player's own calendar, from a time (when a map was copied, a post was written), as the game writes its dates: "8 Jan 2026" whatever the browser's
// country, so the translator can put it into the player's language (localDates.js). "" where there is none.
export const formatRealDay = (time) => {
  const date = new Date(time);
  return Number.isFinite(date.getTime()) ? formatGameDateReadable(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`, "D MMM YYYY") : "";
};
// "7 days", "1 day": how long a line of his statement covers.
export const daysSaid = (days) => `${days} day${Number(days) === 1 ? "" : "s"}`;
// The same for what is counted a week at a time (a business's books): "3 weeks", so that nobody holds it against the days of the skip itself.
export const weeksSaid = (days) => (Number(days) > 0 && Number(days) % 7 === 0 ? `${Number(days) / 7} week${Number(days) === 7 ? "" : "s"}` : daysSaid(days));
