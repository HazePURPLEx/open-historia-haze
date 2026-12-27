/*! Open Historia — how often something is paid, as it is written © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read by deals.js and character.js, which import each other's money: no imports here. Pure.
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
// How often it is paid: a count and a unit, in the one form a schedule is written in ("month", "a month", "monthly",
// "every 3 months", "six months", "fortnightly"), and nothing else in the value but what follows a comma, a bracket or
// "for", "from", "until", "starting". { every, count } or null for one it cannot read, which is held, as is one
// that could mean two things ("biweekly"). It took the first unit found anywhere, so "3 months" was paid every month
// (B-6, 2026-12-21), a deal's (deals.js) and his regular money's (character.js; B-24).
// i18n-ignore: record values, never shown.
const UNITS = ["week", "month", "quarter", "term", "year"];
const COUNTS = Object.freeze({ a: 1, an: 1, one: 1, two: 2, other: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 });
const EVERY_SAID = Object.freeze({ weekly: ["week", 1], monthly: ["month", 1], quarterly: ["quarter", 1], yearly: ["year", 1], annual: ["year", 1], annually: ["year", 1], annum: ["year", 1], termly: ["term", 1], fortnight: ["week", 2], fortnightly: ["week", 2], "calendar month": ["month", 1], "half-yearly": ["month", 6], "half yearly": ["month", 6], "half-year": ["month", 6], "half year": ["month", 6], "semi-annual": ["month", 6], "semi-annually": ["month", 6],
  pcm: ["month", 1], pm: ["month", 1], mo: ["month", 1], mth: ["month", 1], pw: ["week", 1], wk: ["week", 1], pa: ["year", 1], yr: ["year", 1] });
const EVERY_FORM = new RegExp(`^(?:paid |payable )?(?:every |each |per |once )?(?:(\\d{1,3}|${Object.keys(COUNTS).join("|")})[ -]+)?(${[...Object.keys(EVERY_SAID).sort((a, b) => b.length - a.length), ...UNITS].join("|")})s?(?:$| ?[,;.(]| (?:for|from|until|starting|in|on)\\b)`);
export const scheduleOf = (value) => {
  const found = fold(value).match(EVERY_FORM);
  if (!found) return null;
  const [every, each] = EVERY_SAID[found[2]] || [found[2], 1];
  const count = each * (found[1] ? COUNTS[found[1]] || Number(found[1]) : 1);
  return count > 0 ? { every, count } : null;
};
