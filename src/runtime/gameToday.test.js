// Run the tests: node --test src/runtime/gameToday.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spokenGameDate, todayBlock } from "./gameToday.js";

// "The AI keeps confusing 2016 with 2026 and keeps labelling people older and younger" (HazePURPLEx, 2026-12-10).
test("the game's date, with ages worked in its year, near the end of the Advisor's, a chat's and a time skip's prompt", () => {
  assert.equal(spokenGameDate("2016-01-29"), "Friday 29 January 2016");
  assert.equal(spokenGameDate("not a date"), "");
  const block = todayBlock("2016-01-29");
  assert.match(block, /^\[Today in the Game\]\nIt is Friday 29 January 2016 in the game\. Count everyone's age[^\n]*from 2016, the game's year, never from the year it is outside the game: someone born in 1998 is 17 or 18 now/);
  assert.match(todayBlock("1894-06-01"), /someone born in 1876 is 17 or 18 now/);
  assert.equal(todayBlock(""), "");
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  assert.match(main, /governmentDirective, rulesNow, todayLast, unfinishedLast, filingLast, powersLast, dealsDirective, settledLast, voicesLast\]/);
  assert.match(main, /\$\{today \? `\\n\\n\$\{today\}` : ""\}\$\{voices/);
  // A segment's own start, and the skip's end where its records are filed (review, 2026-12-10).
  assert.match(readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8"), /blocks\.push\(todayBlock\(normalizeString\(variables\?\.periodFrom\) \|\| normalizeString\(variables\?\.date\) \|\| normalizeString\(game\?\.gameDate\), normalizeString\(variables\?\.skipTargetDate\) \|\| normalizeString\(variables\?\.targetDate\)\)\);\n  if \(historyJob\)/);
});

// Review, 2026-12-10: a day the month does not have, years before AD 1, and the period's end.
test("the game's date is a real day, BC years are said as such, and a skip's end is where its ages are counted to", () => {
  assert.equal(spokenGameDate("2016-02-31"), "");
  assert.equal(spokenGameDate("2015-02-29"), "");
  assert.equal(spokenGameDate("2016-02-29"), "Monday 29 February 2016");
  assert.equal(spokenGameDate("-0044-03-15"), "Friday 15 March 44 BC");
  assert.match(todayBlock("-0044-03-15"), /from 44 BC, the game's year[^\n]*someone born in 62 BC is 17 or 18 now/);
  assert.doesNotMatch(todayBlock("-0044-03-15"), /-44/);
  const skip = todayBlock("2016-01-29", "2017-03-01");
  assert.match(skip, /This period runs to Wednesday 1 March 2017[^\n]*counted to Wednesday 1 March 2017 \(someone born in 1999 is 17 or 18 by then\)/);
  assert.doesNotMatch(todayBlock("2016-01-29", "2016-01-29"), /This period runs to/);
  assert.doesNotMatch(todayBlock("2016-01-29", "not a date"), /This period runs to/);
});
