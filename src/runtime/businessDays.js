/*! Open Historia — the days his businesses do their books © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// B-49 (HazePURPLEx said yes to the plan, 2026-12-22): the same café after 360 days had 6 staff in one skip and 108 in twelve,
// because its manager hired, and its next place opened, once a skip. So a business no longer moves by the skip. It does its
// books on the 1st, 8th, 15th and 22nd of each month, and on the day a launch or a release of its falls: each time all the days
// since the last, its growth, its manager's turn and its money. However the time is cut, the same steps fall on the same days
// and come to the same. What is left of a skip after its last books waits for the next (`ventures.books.to`), a week or so.
//
//   books: { to: <the day the last books were done to>, on: <the day of the skip that did them> }
//
// settleBusiness is the one way a period of his businesses is worked out: the skip runs it, and so does the forecast its story
// is told the figures by (on a copy), so the two agree. Pure: a world in, a world out.
import { addGameDays, compareGameDates, weeksSaid, diffGameDays, isGameDate } from "./gameDates.js";
import { companyAccountOf, fortuneOf, normalizeCharacter, ownFunds, withMoneyIn, withMoneyOut, wornIdentity } from "./character.js";
import { settleCompanyPolicies } from "./companyDesk.js";
import { addWindowResults, withVentureArrears } from "./businessPeriod.js";
import { netDays } from "./net/works.js";
import { leaderOf } from "./socialFeed.js";
import { settleFirmsBought } from "./firmsForSale.js";
import { companyDoes } from "./industry.js";
import { settleBuiltOn } from "./ventureReach.js";
import { settleAbroad, staffAbroad, staffIn } from "./ventureAbroad.js";
import { managerSaid, normalizeVentures, payerOf, plansOfPeriod, routinesOf, settleVentures, shareOf, unitOf, venturesOwners, VENTURES_MOST } from "./ventures.js";
import { withSameMap } from "./polityIdentity.js";

export const BOOKS_DAYS = Object.freeze([1, 8, 15, 22]);
// The longest there is between two of them (the 22nd to the 1st), and the most steps one skip takes (over five years of them).
const BOOKS_APART = 10;
const STEPS_MOST = 260;
const list = (value) => (Array.isArray(value) ? value : []);
const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;
const dayOfMonth = (date) => Number(String(date).split("-").at(-1));

// Where the next books begin: the day the last were done to, where that is just behind; else the period's own first day (a save
// from before this, one gone back to an earlier day).
export const booksFrom = (record, from) => {
  const to = record?.books?.to;
  const gap = isGameDate(to) && isGameDate(from) ? diffGameDays(to, from) : -1;
  return gap >= 0 && gap <= BOOKS_APART ? to : from;
};
// The steps of a period: [[from, to], ...], each ending on a day the books are done.
export const booksSteps = (record, from, to) => {
  if (!isGameDate(from) || !isGameDate(to) || !(diffGameDays(from, to) > 0)) return [];
  const start = booksFrom(record, from);
  // Days of its own: a launch or a release planned in the period, and the day after one he put out by hand, which shows then.
  const own = new Set();
  for (const venture of normalizeVentures(record).ventures) {
    if (venture.stage === "closed") continue;
    if (isGameDate(venture.launch)) own.add(venture.launch);
    for (const release of venture.releases) if (isGameDate(release.date)) {
      if (release.status === "planned") own.add(release.date);
      else if (release.due) own.add(addGameDays(release.date, 1));
    }
  }
  const steps = [];
  let at = start;
  for (let date = addGameDays(start, 1); compareGameDates(date, to) <= 0; date = addGameDays(date, 1)) {
    if (!BOOKS_DAYS.includes(dayOfMonth(date)) && !own.has(date)) continue;
    if (steps.length >= STEPS_MOST) { steps.at(-1)[1] = date; at = date; continue; }
    steps.push([at, date]);
    at = date;
  }
  return steps;
};
// The first day after a date the books are done.
export const nextBooks = (date) => {
  if (!isGameDate(date)) return "";
  let day = addGameDays(date, 1);
  while (!BOOKS_DAYS.includes(dayOfMonth(day))) day = addGameDays(day, 1);
  return day;
};
// How many days of business a period settles: what its story may say they grow by in it.
export const booksDaysIn = (record, from, to) => {
  const steps = booksSteps(record, from, to);
  return steps.length ? diffGameDays(steps[0][0], steps.at(-1)[1]) : 0;
};

// Whose each venture is, and what the account paying for each holds now (a company's own, an identity's, his Fortune),
// for a manager hiring only what it can pay: as a period is settled, and as its story is told the figures beforehand.
// (What is his own is paid out of his bank and then the cash on him, as his bills are: character.js settleCharacterPeriod.)
const paidOut = (world, player, how) => {
  const bank = withMoneyOut(world, player, how), short = Math.round((how.amount - (bank.paid || 0)) * 100) / 100;
  if (how.cash || how.company || how.from || !(short > 0) || !Number.isFinite(fortuneOf(world, player))) return bank;
  const cash = withMoneyOut(bank.world, player, { ...how, amount: short, cash: true });
  return { ...cash, paid: Math.round(((bank.paid || 0) + (cash.paid || 0)) * 100) / 100 };
};
export const venturePayers = (world, player) => {
  const owners = venturesOwners(world, leaderOf(world, player) || player);
  const sheet = normalizeCharacter(world.character);
  const funds = (venture) => {
    const payer = payerOf(venture, owners);
    if (payer.company) return companyAccountOf(sheet, payer.company)?.bank ?? 0;
    if (payer.identity) return sheet.identities.find((entry) => entry.name.toLowerCase() === String(payer.identity).toLowerCase())?.fortune ?? 0;
    return ownFunds(world, player);
  };
  return { owners, funds };
};

const SUMMED = ["fixed", "promotion", "making", "orders", "sales", "lost", "revenue", "spent", "days", "gained", "ads", "sold", "subs", "ordered", "wages", "rent", "opened", "up", "down"];
const FLOWED = ["organic", "campaign", "referrals", "release", "launch", "departures"];
// What each venture came to over the whole skip, as one period: its card, its trend and its company's page go by the skip.
const asOnePeriod = (record, had, periods, turns, manager) => ({
  ...record,
  ventures: record.ventures.map((venture) => {
    const own = periods.get(venture.id);
    if (!own?.length) return venture;
    const rows = own.map((one) => one.row);
    const lasts = own.map((one) => one.last).filter(Boolean);
    const history = [...(had.get(venture.id) || []), {
      ...rows.at(-1), audience: venture.audience, from: rows[0].from, days: rows.reduce((sum, row) => sum + row.days, 0),
      earned: cents(rows.reduce((sum, row) => sum + row.earned, 0)), operatingResult: cents(rows.reduce((sum, row) => sum + row.operatingResult, 0)),
    }].slice(-VENTURES_MOST.history);
    const last = lasts.at(-1);
    if (!last || lasts.length === 1) return { ...venture, history, earned: history.at(-1).earned };
    const sum = (key) => cents(lasts.reduce((all, one) => all + (Number(one[key]) || 0), 0));
    const flow = lasts.every((one) => one.flow) ? {
      ...last.flow, opening: lasts[0].flow.opening, ...Object.fromEntries(FLOWED.map((key) => [key, lasts.reduce((all, one) => all + (one.flow[key] || 0), 0)])),
    } : null;
    const { flow: _flow, auto: _auto, tiers, ...rest } = last;
    const said = managerSaid(manager, turns.get(venture.id));
    return { ...venture, history, earned: history.at(-1).earned, last: {
      ...rest, ...Object.fromEntries(SUMMED.filter((key) => lasts.some((one) => one[key] !== undefined)).map((key) => [key, sum(key)])), ...(flow ? { flow } : {}), ...(said ? { auto: said } : {}),
      ...(tiers ? { tiers: tiers.map((tier) => ({ ...tier, change: lasts.reduce((all, one) => all + (one.tiers?.find((row) => row.name === tier.name)?.change || 0), 0) })) } : {}),
    } };
  }),
});
// A skip's takings and costs of one business as one line each in the account they went through, not one for every books day.
// `made`: what stands for each of those lines, for the next books day to be put with it.
const asOneLine = (rows, posted, made) => {
  const kept = [...rows];
  const at = new Map();
  for (let index = kept.length - 1; index >= 0; index -= 1) {
    const row = kept[index];
    // (What his bank couldn't pay went out of his cash the same day, a line of its own: the two are never made one.)
    const how = row?.cash ? "cash" : "bank", own = row && posted.find((one) => !one[how] && one.date === row.date && one.text === row.text);
    if (!own) continue;
    own[how] = true;
    const key = `${own.key}:${how}`, line = at.get(key);
    if (!line) { at.set(key, { index, days: own.days, amount: Number(row.amount) || 0, cash: Number(row.cash) || 0, own }); continue; }
    line.days += own.days;
    line.amount = cents(line.amount + (Number(row.amount) || 0));
    line.cash = cents(line.cash + (Number(row.cash) || 0));
    kept[index] = null;
  }
  for (const { index, days, amount, cash, own } of at.values()) {
    const cashed = Boolean(kept[index].cash); kept[index] = { ...kept[index], text: own.said(days), amount, ...(kept[index].cash !== undefined ? { cash } : {}) };
    made.push({ key: own.key, date: kept[index].date, days, text: kept[index].text, said: own.said, ...(cashed ? { bank: true } : { cash: true }) });
  }
  return kept.filter(Boolean);
};

// A period of his businesses. `lines`: the skip's own (filed in its last books, or by themselves where it has none); `orders`:
// what his Actions set. { world, steps, totals (a Map: each venture's earnings over the skip, in pence), notes, paid, managed,
// changed }.
// `staffDays`: who works for him after each count, [{ date, staff }], from the day the skip began, for the country's jobs
// (countrySums.js counts the same people: not a closed business's, nor one run by his AIs).
// `staff` is those at home, `abroad` those in each other country, where he has any (ventureAbroad.js).
// `does`: what his companies do for each country beside (industry.js), where they do anything.
//
// `days`: the period's days gone through beside the books (countryDays.js daysBeside), where they are to be: each books day falls
// in its place among them, so his businesses read each country as it stands that day (goodTimes.js) and the country the people
// they have by then. What the days come to by themselves is not kept: the turn settles them after, with these people.
const staffOn = (record, home) => { const abroad = staffAbroad(record, home), does = companyDoes(record, home); return { staff: staffIn(record, home, home), ...(Object.keys(abroad).length ? { abroad } : {}), ...(Object.keys(does).length ? { does } : {}) }; };
export const settleBusiness = (world, player, options) => withSameMap(() => { const steps = businessSteps(world, player, options); let at = steps.next(); while (!at.done) at = steps.next(); return at.value; });
// The same, a stretch of days at a time, for a skip that lets the page go on meanwhile (polityIdentity.js besideThePage).
export const businessSteps = function* (world, player, { from = "", to = "", lines = [], orders = [], days = null } = {}) {
  const began = normalizeVentures(world?.ventures);
  const steps = booksSteps(began, from, to);
  const totals = new Map();
  const periods = new Map();
  const turns = new Map();
  const notes = [];
  const managed = [];
  const paid = [];
  const posted = [];
  const home = world?.person?.home || "";
  const staffDays = [{ date: from, ...staffOn(began, home) }];
  let next = world;
  let changed = false;
  if (!steps.length) {
    const { owners, funds } = venturePayers(next, player);
    const filed = settleVentures(next.ventures, to, to, { lines, routines: routinesOf(next), owners, funds, unmanaged: next.ventures, orders, as: wornIdentity(next.character)?.name || "" });
    // (Where its next books begin is kept: the days of this skip are counted in them.)
    const books = isGameDate(from) ? { ...began.books, to: booksFrom(began, from) } : began.books;
    const bought = settleFirmsBought({ ...next, ventures: { ...filed.ventures, ...(books ? { books } : {}) } }, player, lines, { date: to, orders });
    return { world: bought.world, steps, staffDays, totals, notes: [...filed.notes, ...bought.notes], paid, managed, changed: Boolean(filed.recordChanged) || bought.notes.length > 0 };
  }
  // (What he has on the Net is as it stands on the day the books are done: power that is free that day, readers his news brings.)
  const netOn = netDays(world, from, to);
  const doBooks = (index) => {
    const [start, end] = steps[index];
    if (netOn) next = { ...next, net: netOn(end) };
    // Each company's manager under its standing policy (companyDesk.js): staff and marketing for the days set before the
    // ventures settle them, and what is beyond its authority left waiting for him.
    const unmanaged = next.ventures;
    const plan = settleCompanyPolicies(next, player, start, end);
    next = plan.world;
    managed.push(...plan.notes);
    // Who owns each business (his own, one of his identities', his and someone's together, or someone else's): his
    // share of it is paid, into an identity's account where one owns it.
    const { owners, funds } = venturePayers(next, player);
    const settled = settleVentures(next.ventures, start, end, { lines: index === steps.length - 1 ? lines : [], plans: plansOfPeriod(next, start, end), routines: routinesOf(next), owners, funds, controls: plan.controls, unmanaged, as: wornIdentity(next.character)?.name || "", orders: index === steps.length - 1 ? orders : [] });
    changed ||= Boolean(settled.recordChanged);
    addWindowResults(totals, settled.ventures);
    // Then the people who came over from the one it is built on (ventureReach.js).
    const over = settleBuiltOn(settled.ventures, start, end);
    notes.push(...settled.notes, ...over.notes);
    next = { ...next, ventures: over.ventures };
    for (const [id, turn] of settled.turns) {
      const all = turns.get(id) || { updates: 0, hired: 0, let: 0 };
      turns.set(id, { updates: all.updates + turn.updates, hired: all.hired + turn.hired, let: all.let + turn.let, marketing: turn.marketing });
    }
    for (const entry of settled.payments) {
      const text = `${entry.name}, ${weeksSaid(entry.days)}`;
      const done = withMoneyIn(next, player, { amount: entry.amount, text, date: end, to: entry.identity || "", cash: Boolean(entry.cash), company: entry.company || "", taxable: !entry.cash });
      next = done.world;
      if (done.paid) { paid.push(`${entry.name}: +${done.paid}`); posted.push({ key: `in:${entry.ventureId}`, date: end, days: entry.days, text, said: (days) => `${entry.name}, ${weeksSaid(days)}` }); }
    }
    for (const entry of settled.costs) {
      // (What its new places cost to open is a line of its own: put with what running it costs, a business that grows read as one that fails.)
      const text = `${entry.name}: running costs, ${weeksSaid(entry.days)}`, opened = Number(entry.opened) || 0, from = { date: end, from: entry.identity || "", cash: Boolean(entry.cash), company: entry.company || "", taxable: !entry.cash };
      const ran = paidOut(next, player, { ...from, amount: cents(entry.amount - opened), text }), opening = opened > 0 ? paidOut(ran.world, player, { ...from, amount: opened, text: `${entry.name}: new locations` }) : { world: ran.world, paid: 0 };
      const done = { world: opening.world, paid: cents((ran.paid || 0) + (opening.paid || 0)) };
      next = done.world;
      if (done.paid) paid.push(`${entry.name}: -${done.paid}`);
      if (ran.paid) posted.push({ key: `out:${entry.ventureId}`, date: end, days: entry.days, text, said: (days) => `${entry.name}: running costs, ${weeksSaid(days)}` });
      if (opening.paid) posted.push({ key: `open:${entry.ventureId}`, date: end, days: entry.days, text: `${entry.name}: new locations`, said: () => `${entry.name}: new locations` });
      // What his Fortune could not cover (it stops at nothing): kept on a business, so the story and the next books
      // know its riders or suppliers went unpaid.
      const short = Math.round((entry.amount - (done.paid || 0)) * 100) / 100;
      // Only where he keeps a Fortune the game moves: without one nothing is ever taken, and nothing went unpaid.
      if (short > 0 && (entry.identity || entry.cash || entry.company || Number.isFinite(fortuneOf(next, player)))) {
        paid.push(`${entry.name}: ${short} unpaid`);
        // It is owed by the business too, paid first at the next books (ventures.js settleVentures); its record's settings
        // (its manager) kept.
        next = { ...next, ventures: withVentureArrears(next.ventures, entry, short) };
      }
    }
    // Then those he asked to open in another country, with the money that is left.
    if (next.ventures.ventures.some((venture) => venture.openIn?.length)) {
      const payers = venturePayers(next, player);
      const abroad = settleAbroad(next.ventures, end, { home, most: VENTURES_MOST.ventures, share: (venture) => shareOf(venture, payers.owners), payer: (venture) => { const { company = "", identity = "" } = payerOf(venture, payers.owners), held = payers.funds(venture); return { held: Number.isFinite(Number(held)) && held !== null && held !== undefined ? Number(held) : null, key: `${company}:${identity}:${venture.cash ? "cash" : ""}` }; } });
      next = { ...next, ventures: abroad.ventures };
      notes.push(...abroad.notes);
      for (const { venture, name, amount } of abroad.costs) {
        const { company = "", identity = "" } = payerOf(venture, payers.owners), done = paidOut(next, player, { amount, text: `${name}: opening`, date: end, from: identity, cash: Boolean(venture.cash), company, taxable: !venture.cash });
        next = done.world;
        if (done.paid) paid.push(`${name}: -${done.paid}`);
      }
    }
    staffDays.push({ date: end, ...staffOn(next.ventures, home) });
    for (const venture of next.ventures.ventures) {
      const row = venture.history.at(-1);
      if (row?.date !== end || !(row.days > 0)) continue;
      if (!periods.has(venture.id)) periods.set(venture.id, []);
      periods.get(venture.id).push({ row, last: venture.last?.days === row.days ? venture.last : null });
    }
  };
  // (Done with every books day: an account keeps only its newest lines, and in a year of ten companies the first months had fallen out before the end.)
  const inOneLine = () => {
    if (steps.length < 2 || !next.character) return;
    const sheet = next.character, made = [];
    next = { ...next, character: { ...sheet,
      ...(sheet.ledger ? { ledger: asOneLine(sheet.ledger, posted, made) } : {}),
      ...(sheet.businesses ? { businesses: sheet.businesses.map((firm) => (firm.books?.length ? { ...firm, books: asOneLine(firm.books, posted, made) } : firm)) } : {}),
    } };
    posted.splice(0, posted.length, ...made);
  };
  let booked = 0, said = 0;
  const beside = (date, countrySums) => {
    next = { ...next, countrySums };
    while (booked < steps.length && compareGameDates(steps[booked][1], date) <= 0) { doBooks(booked++); inOneLine(); }
    const rows = staffDays.slice(said);
    said = staffDays.length;
    return rows;
  };
  if (days?.steps) yield* days.steps(beside); else days?.(beside);
  while (booked < steps.length) { doBooks(booked++); inOneLine(); yield; }
  if (netOn) next = { ...next, net: world.net };
  // (The country's numbers are the turn's to settle: as they were given.)
  if (days) { next = { ...next, countrySums: world.countrySums }; if (world.countrySums === undefined) delete next.countrySums; }
  const had = new Map(began.ventures.map((venture) => [venture.id, venture.history]));
  next = { ...next, ventures: { ...asOnePeriod(normalizeVentures(next.ventures), had, periods, turns, began.settings.manager), books: { to: steps.at(-1)[1], on: to } } };
  // Last, a firm an Action of his bought: it is his from the end of the skip.
  const bought = settleFirmsBought(next, player, lines, { date: to, orders });
  return { world: bought.world, steps, staffDays, totals, notes: [...notes, ...bought.notes], paid, managed, changed: changed || bought.notes.length > 0 };
};

// --- What changed -----------------------------------------------------------------------------------
// Business's part of the "what changed" page (whatChanged.js): what each business gained or lost over a skip, the most staff first.
const gained = (now, was, one, many = one) => {
  const change = Math.round((Number(now) || 0) - (Number(was) || 0));
  return change ? `${Math.abs(change).toLocaleString("en-GB")} ${change > 0 ? "more" : "fewer"} ${Math.abs(change) === 1 ? one : many}` : "";
};
// (A full cafe of 776 regulars had "1 more regular", then "1 fewer regular", month about: no news of either.)
const steady = (now, was) => Number(was) >= 100 && Math.abs(Number(now) - Number(was)) < Number(was) / 100;
export const businessChanged = (before, after) => {
  const had = new Map(normalizeVentures(before?.ventures).ventures.map((venture) => [venture.id, venture]));
  return normalizeVentures(after?.ventures).ventures.flatMap((now) => {
    const was = had.get(now.id);
    if (now.stage === "closed") return was && was.stage !== "closed" ? [{ size: Infinity, line: `${now.name} has closed.` }] : [];
    if (!was && now.bought) return [{ size: Infinity, line: `${now.name} is yours, with its ${Number(now.staff) === 1 ? "one person" : `${(Number(now.staff) || 0).toLocaleString("en-GB")} people`}.` }];
    if (!was) return [{ size: Infinity, line: `${now.name} has started.` }];
    const moved = [gained(now.staff, was.staff, "person on staff", "people on staff"), gained(now.sites, was.sites, "place", "places"), steady(now.audience, was.audience) ? "" : gained(now.audience, was.audience, unitOf(now).replace(/people$/, "person").replace(/s$/, ""), unitOf(now))].filter(Boolean);
    return moved.length ? [{ size: Math.abs((now.staff || 0) - (was.staff || 0)), line: `${now.name}: ${moved.join(", ")}.` }] : [];
  }).sort((a, b) => b.size - a.size).map(({ line }) => line);
};
