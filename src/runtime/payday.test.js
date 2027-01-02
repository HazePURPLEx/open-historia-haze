// The payday and what he owes (payday.js, character.js settleCharacterPeriod), to the penny.
import test from "node:test";
import assert from "node:assert/strict";
import { advisorCharacterBlock, applyCharacterOps, fortuneOf, normalizeCharacter, paydayAhead, readCharacterLines, settleCharacterPeriod, settleTaxes, skipCharacterBlock, withMoneyIn } from "./character.js";
import { addGameDays, compareGameDates } from "./gameDates.js";
import { heldForBills, monthsOf, nextPayday, owedIn, paydayIn } from "./payday.js";
import { withRule } from "./rules/builtIn.js";
import { withRecordChange, undoRecordChange } from "./recordChanges.js";

const ME = "Alex Carter";
const world = (fortune, character = {}, more = {}) => ({ person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2 }], values: { fortune } }, character: normalizeCharacter({ settings: { taxPersonal: 0 }, ...character }), ...more });
const saved = (w) => JSON.parse(JSON.stringify(w));
const has = (w) => fortuneOf(w, ME), debts = (w) => normalizeCharacter(w.character).debts || [], owes = (w) => owedIn(debts(w)), ledger = (w) => normalizeCharacter(w.character).ledger;
// The days from one date to another as the game runs them, in one piece or in pieces of `step` days.
const days = (w, from, to, { step = 0, load = false } = {}) => {
  for (let at = from; compareGameDates(at, to) < 0;) {
    const next = step ? addGameDays(at, step) : to, end = compareGameDates(next, to) < 0 ? next : to;
    w = settleTaxes(settleCharacterPeriod(w, ME, at, end).world, ME, { date: end, from: at }).world;
    if (load) w = saved(w);
    at = end;
  }
  return w;
};
const pay = (w, amount, date) => withMoneyIn(w, ME, { amount, text: "Work", date }).world;
const edit = (w, lines, date) => ({ ...w, character: applyCharacterOps(w.character, readCharacterLines(lines), { date }).character });
const cost = (name, amount, more = {}) => ({ name, kind: "cost", amount, every: "month", ...more });
const job = (name, perDay, more = {}) => ({ name, status: "working", pay: perDay * 365, ...more });
const home = (name, perDay, more = {}) => ({ id: name, name, category: "Properties", home: true, upkeep: perDay * 365, ...more });

test("the paydays: each 1st after the day he stands on", () => {
  assert.deepEqual([nextPayday("2016-06-01"), nextPayday("2016-06-30"), nextPayday("2016-12-31")], ["2016-07-01", "2016-07-01", "2017-01-01"]);
  assert.deepEqual(monthsOf("2016-06-10", "2016-08-05"), [{ from: "2016-06-10", to: "2016-07-01", closes: true }, { from: "2016-07-01", to: "2016-08-01", closes: true }, { from: "2016-08-01", to: "2016-08-05", closes: false }]);
  assert.deepEqual([paydayIn("2016-06-30", "2016-07-01"), paydayIn("2016-07-01", "2016-07-31")], [true, false]);
});

test("nothing moves between paydays, and it stands counted in his month", () => {
  const w = days(world(1000, { jobs: [job("Bar", 50)], possessions: [home("Room", 20)] }), "2016-06-01", "2016-06-11");
  assert.equal(has(w), 1000);
  assert.deepEqual(w.character.month.map(({ kind, rate, days: ran }) => [kind, rate / 365, ran]), [["wages", 50, 10], ["tenancy", 20, 10]]);
  assert.equal(heldForBills(w.character), 0, "what he has earned covers it");
  assert.equal(has(days(w, "2016-06-11", "2016-07-01")), 1000 + 30 * 50 - 30 * 20);
});

test("£600 due, £400 in the bank and £50 on him: £150 is owed, also once the home is given up, and it is paid once", () => {
  let w = days(world(400, { cash: 50, possessions: [home("Flat", 20)] }), "2016-06-01", "2016-07-01");
  assert.deepEqual([has(w), w.character.cash, owes(w)], [0, 0, 150]);
  assert.deepEqual(debts(w), [{ id: "debt-1", of: "tenancy:Flat", to: "Flat", sum: 150, since: "2016-07-01" }]);
  w = days(saved({ ...w, character: normalizeCharacter({ ...w.character, possessions: [] }) }), "2016-07-01", "2016-08-01");
  assert.equal(owes(w), 150);
  w = days(pay(w, 500, "2016-08-10"), "2016-08-01", "2016-09-01");
  assert.deepEqual([has(w), owes(w)], [350, 0]);
  assert.equal(ledger(w).filter((line) => /^What you owed: Flat$/.test(line.text)).length, 1);
  assert.equal(has(days(w, "2016-09-01", "2016-10-01")), 350, "once");
});

test("while he owes, £300 stays for him to live on", () => {
  const w = days(world(1000, { debts: [{ of: "cost:x", to: "Rent", sum: 5000 }] }), "2016-06-01", "2016-07-01");
  assert.deepEqual([has(w), owes(w)], [300, 4300]);
});

test("a year's upkeep comes to the same by the year, the week and the day, saved and loaded or not", () => {
  const upkeep = { possessions: [{ id: "h", name: "Flat", category: "Properties", home: true, upkeep: 7200 }] };
  assert.equal(owes(days(world(590.78, upkeep), "2016-06-01", "2016-07-01")), 1);
  assert.equal(owes(days(world(97.63, { ...upkeep, jobs: [job("Bar", 6000 / 365)] }), "2016-06-01", "2016-07-01")), 1);
  for (const [year, sum] of [["2017", 7200.02], ["2016", 7219.74]]) for (const how of [{}, { step: 7 }, { step: 1 }, { step: 28, load: true }])
    assert.equal(Math.round((10000 - has(days(world(10000, upkeep), `${year}-01-01`, `${Number(year) + 1}-01-01`, how))) * 100) / 100, sum, `${year} ${JSON.stringify(how)}`);
});

test("a rate that changes in the month counts for its own days, and a change that didn't happen counts for none", () => {
  let w = days(world(0, { jobs: [job("Bar", 100), job("Stall", 10)] }), "2016-06-01", "2016-06-11");
  w = days(edit(w, `[CHARACTER] job update | name: Bar | pay: ${200 * 365}`, "2016-06-11"), "2016-06-11", "2016-06-21");
  w = days(edit(w, `[CHARACTER] job update | name: Bar | pay: ${100 * 365}`, "2016-06-21"), "2016-06-21", "2016-07-01");
  assert.equal(has(w), 4300);
  let back = days(world(0, { jobs: [job("Bar", 100), job("Stall", 10)] }), "2016-06-01", "2016-06-11");
  for (const perDay of [200, 100]) back = edit(back, `[CHARACTER] job update | name: Bar | pay: ${perDay * 365}`, "2016-06-11");
  assert.equal(has(days(back, "2016-06-11", "2016-07-01")), 3300);
});

test("who moves before the 1st owes each landlord his own days", () => {
  let w = days(world(600, { possessions: [home("Old flat", 20)] }), "2016-07-01", "2016-07-30");
  w = days({ ...w, character: normalizeCharacter({ ...w.character, possessions: [home("New flat", 10)] }) }, "2016-07-30", "2016-07-31");
  w = days({ ...w, person: { ...w.person, values: { fortune: 0 } } }, "2016-07-31", "2016-08-01");
  assert.deepEqual(debts(w).map(({ to, sum }) => [to, sum]), [["Old flat", 580], ["New flat", 20]]);
});

test("a job left in the month still pays its days on the 1st, once, whatever is undone after", () => {
  for (const possessions of [[], [home("Flat", 1600 / 30)]]) {
    const left = edit(days(world(0, { jobs: [job("Bar", 100)], possessions }), "2016-06-01", "2016-06-17"), "[CHARACTER] job update | name: Bar | status: left", "2016-06-17");
    const given = withRecordChange(days(world(0, { jobs: [job("Bar", 100)], possessions }), "2016-06-01", "2016-06-17"), left, { source: "You", date: "2016-06-17", round: 1, player: ME });
    const closed = days(given, "2016-06-17", "2016-07-01"), after = withRecordChange(given, closed, { source: "Time", undoable: false, date: "2016-07-01", round: 1, player: ME });
    assert.equal(ledger(after).find((line) => /^Wages from Bar/.test(line.text)).amount, 1600);
    assert.equal(ledger(after).filter((line) => /^Wages from Bar/.test(line.text)).length, 1);
    assert.equal(has(after), possessions.length ? 0 : 1600);
    const entry = after.recordChanges.find((one) => one.source === "You"), undone = undoRecordChange(after, entry.id, { player: ME });
    assert.equal(has(undone.world || after), has(after), "nothing is paid twice or taken back");
  }
});

test("money a card promised him comes on its own day, before the month it falls in is closed", () => {
  const start = (on) => world(480, { possessions: [home("Flat", 20)] }, { lifeCards: { pays: [{ on, amount: 120, text: "Refund" }] } });
  for (const how of [{}, { step: 18, load: true }]) {
    const w = days(start("2016-06-18"), "2016-06-01", "2016-07-01", how), lines = ledger(w).filter((line) => line.text === "Refund");
    assert.deepEqual([lines.length, lines[0].date, owes(w), has(w)], [1, "2016-06-18", 0, 0]);
  }
  const late = days(start("2016-07-02"), "2016-06-01", "2016-07-05");
  assert.deepEqual([owes(late), has(late), late.lifeCards.pays.length], [120, 120, 0]);
});

test("his tax is taken once, on all of a payday's money; what he can't pay stays a sum, whatever becomes of the rate", () => {
  const start = (fortune, more = {}) => world(fortune, { settings: { taxPersonal: 20 }, ...more }), earn = (w, date) => withMoneyIn(w, ME, { amount: 100.02, text: "Shop", date, taxable: true }).world;
  for (const load of [false, true]) {
    let w = earn(start(0), "2016-06-10");
    w = settleTaxes(settleCharacterPeriod(w, ME, "2016-06-01", "2016-07-01").world, ME, { date: "2016-07-01", own: false }).world;
    if (load) w = saved(w);
    w = settleTaxes(earn(w, "2016-07-01"), ME, { date: "2016-07-01", from: "2016-06-01" }).world;
    assert.deepEqual(ledger(w).filter((line) => /tax/i.test(line.text)).map((line) => line.amount), [-40.01]);
  }
  let w = days({ ...earn(start(0), "2016-06-10"), person: { stats: start(0).person.stats, values: { fortune: 0.01 } } }, "2016-06-01", "2016-07-01");
  assert.equal(w.character.taxOwed, 19.99);
  w = days({ ...w, character: { ...w.character, settings: { ...w.character.settings, taxPersonal: 50 } } }, "2016-07-01", "2016-08-01");
  assert.equal(w.character.taxOwed, 19.99);
  w = days(pay(w, 400, "2016-08-02"), "2016-08-01", "2016-09-01");
  assert.deepEqual([has(w), w.character.taxOwed], [380.01, undefined]);
});

test("£300 stays while anything is owed, his tax too, and the payday seen beforehand says the same", () => {
  const start = (fortune, more) => world(fortune, { settings: { taxPersonal: 30 }, ...more });
  // Only tax is owed: it leaves him 300, and so do his bills.
  const taxed = start(1000, { taxOwed: 5000 }), ahead = paydayAhead(taxed, ME, "2016-06-10");
  const w = days(taxed, "2016-06-01", "2016-07-01");
  assert.deepEqual([has(w), w.character.taxOwed, ahead.left, ahead.owed], [300, 4300, 300, 4300]);
  // His last bill is paid this payday, and the tax on his wage would take the rest.
  const bill = { debts: [{ id: "debt-1", of: "cost:x", to: "Groceries", sum: 100, since: "2016-05-01" }] };
  const earned = withMoneyIn(start(0, bill), ME, { amount: 500, text: "Shop", date: "2016-06-10", taxable: true }).world, seen = paydayAhead(earned, ME, "2016-06-10");
  for (const step of [0, 7]) {
    const after = days(earned, "2016-06-01", "2016-07-01", { step, load: step > 0 });
    assert.deepEqual([has(after), owes(after), after.character.taxOwed, after.character.owing], [300, 0, 50, undefined]);
  }
  assert.deepEqual([seen.left, seen.owed], [300, 50]);
  // Tax never comes out of his cash, and the payday seen beforehand knows it.
  const inCash = withMoneyIn(start(0, { cash: 60 }), ME, { amount: 100, text: "Shop", date: "2016-06-10", taxable: true }).world, poor = { ...inCash, person: { ...inCash.person, values: { fortune: 10 } } };
  const shown = paydayAhead(poor, ME, "2016-06-10"), then = days(poor, "2016-06-01", "2016-07-01");
  assert.deepEqual([shown.left, shown.owed], [has(then) + then.character.cash, then.character.taxOwed]);
  assert.equal(then.character.cash, 60);
});

test("a whole year in one skip, by the month and by the week owes the same to the penny", () => {
  const start = () => world(1000, { settings: {}, jobs: [job("Office", 17500 / 365, { started: "2016-07-01" })], regular: [cost("Rent", 600)] });
  const one = days(start(), "2016-01-01", "2017-01-01"), months = monthsOf("2016-01-01", "2017-01-01").reduce((w, part) => days(w, part.from, part.to), start()), weeks = days(start(), "2016-01-01", "2017-01-01", { step: 7, load: true });
  for (const other of [months, weeks]) { assert.equal(owes(other), owes(one)); assert.ok(Math.abs(has(other) - has(one)) <= 1, `${has(other)} ${has(one)}`); }
  assert.deepEqual(debts(one), debts(weeks));
  assert.ok(ledger(one).length < 12, "a line for each thing, not for each payday");
});

test("a mortgage keeps its own arrears, and is no debt beside", () => {
  const w = days(world(100, { possessions: [{ id: "h", name: "House", category: "Properties", value: 300000, owed: 200000, rate: 5, years: 25 }] }), "2016-06-01", "2016-07-01");
  assert.equal(owes(w), 0);
  assert.ok(normalizeCharacter(w.character).possessions[0].arrears > 0.5);
});

test("the rules are the player's: with them taken out he is paid as the days pass, and what he can't pay is forgotten", () => {
  const off = (w, ...ids) => ({ ...w, builtInRules: ids.reduce((rules, id) => withRule({ builtInRules: rules }, id, ""), "") });
  const flat = { possessions: [home("Flat", 20)] };
  assert.equal(has(days(off(world(1000, flat), "pay-day"), "2016-06-01", "2016-06-11")), 800);
  assert.equal(has(days(world(1000, flat), "2016-06-01", "2016-06-11")), 1000);
  const w = days(off(world(400, flat), "pay-owed"), "2016-06-01", "2016-07-01");
  assert.deepEqual([has(w), owes(w)], [0, 0]);
  const all = days(off(world(1000, { debts: [{ of: "cost:x", to: "Rent", sum: 5000 }] }), "pay-living"), "2016-06-01", "2016-07-01");
  assert.deepEqual([has(all), owes(all)], [0, 4000]);
});

test("what is shown beforehand is what the payday then does, and looking changes nothing", () => {
  const start = world(2000, { settings: { taxPersonal: 20 }, cash: 30, debts: [{ of: "cost:x", to: "Old rent", sum: 90 }], jobs: [job("Bar", 50)], regular: [cost("Phone", 30)], possessions: [home("Flat", 20)], businesses: [{ name: "Shop Ltd", account: true, bank: 5000, status: "running", directors: [{ name: "him", salary: 3650 }] }] }, { lifeCards: { pays: [{ on: "2016-06-20", amount: 40, text: "Refund" }] } });
  const at = days(start, "2016-06-01", "2016-06-09"), kept = JSON.stringify(at), seen = paydayAhead(at, ME, "2016-06-09");
  assert.equal(JSON.stringify(at), kept);
  assert.equal(seen.date, "2016-07-01");
  assert.deepEqual(seen.comes.map(({ what, amount }) => [what, amount]), [["Wages from Bar", 1500], ["Salary from Shop Ltd", 300], ["Refund", 40]]);
  assert.deepEqual(seen.due.map(({ what, amount }) => [what, amount]), [["Still owed: Old rent", 90], ["Phone", 29.59], ["Rent: Flat", 600], ["Income tax", 360]]);
  const after = days(at, "2016-06-09", "2016-07-01");
  assert.equal(Math.round((has(after) + after.character.cash) * 100) / 100, seen.left);
  const short = paydayAhead(world(100, { possessions: [home("Flat", 20)] }), ME, "2016-06-01");
  assert.deepEqual([short.left, short.owed], [0, 500]);
  // Somebody who owes already keeps what the rule leaves him to live on, here as on the day itself.
  const behind = world(1000, { debts: [{ of: "cost:x", to: "Rent", sum: 5000 }] }), told = paydayAhead(behind, ME, "2016-06-01"), then = days(behind, "2016-06-01", "2016-07-01");
  assert.deepEqual([told.left, told.owed], [has(then), owes(then)]);
  assert.equal(paydayAhead({ character: {} }, ME, "2016-06-01"), null, "no Fortune kept");
});

test("the AI is told of the payday and of what is owed, in the owner's words, and the old way where the rule is out", () => {
  const sheet = { jobs: [{ name: "Dunmore Freight", status: "working", pay: 7200 }], regular: [{ name: "Groceries", kind: "cost", amount: 145, every: "month" }], debts: [{ id: "debt-1", of: "cost:regular-1", to: "Groceries", sum: 148, since: "2016-04-01" }], taxOwed: 20 };
  for (const block of [advisorCharacterBlock, skipCharacterBlock]) {
    const told = block(sheet, { fortune: 300, player: "Rowan", date: "2016-04-02", payday: true });
    assert.match(told, /Payday: the game pays in the player's income and takes rent, bills, mortgage and income tax once a month, on the 1st\. What is spent or earned in the story moves at once\./);
    assert.match(told, /Bills the player couldn't pay and still owes: Groceries 148; income tax 20\. The game takes them first on the next payday\./);
    assert.match(told, /Regular money \(the game pays and charges it on the 1st of each month\)/);
    assert.doesNotMatch(block({ ...sheet, debts: [], taxOwed: 0 }, { fortune: 300, payday: true }), /still owes/);
    for (const old of [block(sheet, { fortune: 300 }), block(sheet, { payday: true })]) { assert.doesNotMatch(old, /Payday:|still owes|on the 1st of each month/); assert.match(old, /charges it every time skip/); }
  }
  const grammar = advisorCharacterBlock(sheet, { fortune: 300, payday: true });
  assert.equal(grammar.match(/on the 1st of each month/g).length, 7);
});
