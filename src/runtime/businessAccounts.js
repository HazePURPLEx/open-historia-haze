/*! Open Historia — a company's cash over a window, from what was posted © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The business plan (docs/integration/business/README.md, Agent 4). A company's books (character.js withCompanyMoney)
// hold each amount that actually moved its account: what it could not pay went unpaid and is not there. They keep the
// last COMPANY_BOOKS_MOST lines only, so a window's total can be told only where nothing in it may have been cut.
//
//   companyCashDelta(world, company, from, to) → pennies-rounded change, or null where the books cannot show it all
//   reconcileCompanyCash(before, after, company) → { opening, credits, debits, closing, matches } between two worlds
//
// The window is (from, to]: the opening date out, the closing date in. A valuation is never cash, and nothing here
// posts money or guesses it. Pure.
import { COMPANY_BOOKS_MOST, companyAccountOf, normalizeCharacter } from "./character.js";
import { compareGameDates, isGameDate } from "./gameDates.js";

const list = (value) => (Array.isArray(value) ? value : []);
const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;

const booksOf = (world, company) => {
  const firm = companyAccountOf(world?.character, company);
  return firm ? { firm, books: list(firm.books) } : null;
};

export const companyCashDelta = (world, company, from, to) => {
  const found = booksOf(world, company);
  if (!found || !isGameDate(from) || !isGameDate(to) || compareGameDates(from, to) > 0) return null;
  const { books } = found;
  // A line with no date could be anywhere: the window cannot be told.
  if (books.some((line) => !isGameDate(line.date))) return null;
  // Full books may have lost their oldest lines. Those are no later than the oldest kept: the window is whole only
  // where that is on or before its opening date.
  if (books.length >= COMPANY_BOOKS_MOST && compareGameDates(books[0].date, from) > 0) return null;
  return cents(books.filter((line) => compareGameDates(line.date, from) > 0 && compareGameDates(line.date, to) <= 0)
    .reduce((sum, line) => sum + cents(line.amount), 0));
};

// Between two worlds (before a settlement and after it): the opening balance, plus what was posted in, less what was
// posted out, is the closing balance. The new lines are those after the books as they were (a suffix, or, where the
// books were full, what the cap kept). `matches` false is a balance that moved without its line, or the reverse.
export const reconcileCompanyCash = (before, after, company) => {
  const was = booksOf(before, company);
  const now = booksOf(after, company);
  if (!was || !now) return null;
  const old = was.books;
  // The longest tail of the old books that the new ones begin with: what came after it is new.
  let kept = Math.min(old.length, now.books.length);
  const same = (a, b) => a.date === b.date && a.text === b.text && cents(a.amount) === cents(b.amount);
  while (kept > 0 && !old.slice(old.length - kept).every((line, index) => same(line, now.books[index]))) kept -= 1;
  const fresh = now.books.slice(kept);
  const credits = cents(fresh.filter((line) => line.amount > 0).reduce((sum, line) => sum + line.amount, 0));
  const debits = cents(fresh.filter((line) => line.amount < 0).reduce((sum, line) => sum - line.amount, 0));
  const opening = cents(was.firm.bank);
  const closing = cents(now.firm.bank);
  return { opening, credits, debits, closing, lines: fresh.length, matches: cents(opening + credits - debits) === closing };
};

// His own money's change, the same way, where the scenario keeps a ledger of it (character.js withLedger).
export const personalCashDelta = (world, from, to) => {
  const ledger = list(normalizeCharacter(world?.character).ledger);
  if (!isGameDate(from) || !isGameDate(to) || ledger.some((line) => !isGameDate(line.date))) return null;
  return cents(ledger.filter((line) => compareGameDates(line.date, from) > 0 && compareGameDates(line.date, to) <= 0)
    .reduce((sum, line) => sum + cents(line.amount), 0));
};
