/*! Open Historia — the days his businesses do their books: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/businessDays.test.js
//
// B-49 (Claude C, 2026-12-22): a new café run by its manager had 6 staff after one skip of 360 days, 12 after two of 180 and 108
// after twelve of 30. A business now does its books on fixed days, so the same time comes to the same however it is skipped.
import test from "node:test";
import assert from "node:assert/strict";
import { addGameDays, diffGameDays, weeksSaid } from "./gameDates.js";
import { booksDaysIn, booksSteps, businessChanged, nextBooks, settleBusiness } from "./businessDays.js";
import { withPolicy } from "./companyDesk.js";
import { normalizeCharacter } from "./character.js";
import { normalizeVentures, skipVenturesReminder, usualOf } from "./ventures.js";

const player = "Rowan";
const start = "2016-01-05";
const venture = (kind, attrs = {}) => ({ id: kind, name: `The ${kind}`, kind, stage: "launched", owner: "Nova Ltd", audience: 0, quality: 80, auto: true, started: start, ...usualOf(kind), ...attrs });
const worldOf = (ventures, { bank = 900000, policy = null, ...more } = {}) => {
  const world = {
    character: normalizeCharacter({ businesses: [{ name: "Nova Ltd", account: "yes", bank, stake: 100 }], settings: {} }),
    ventures: normalizeVentures({ settings: { manager: "JAX" }, ventures }), ...more,
  };
  return policy ? withPolicy(world, player, "Nova Ltd", policy) : world;
};
const skips = (world, cut, from = start) => {
  let date = from;
  for (const days of cut) {
    const to = addGameDays(date, days);
    // (Saved and opened again between them.)
    world = JSON.parse(JSON.stringify(settleBusiness(world, player, { from: date, to }).world));
    date = to;
  }
  return world;
};
const CUTS = { months: [30, 30, 30, 30], weeks: [...Array(17).fill(7), 1], days: Array(120).fill(1), uneven: [1, 29, 2, 45, 7, 36] };
// All that a skip leaves of his businesses, but for how it is told: one row of history a skip.
const leaves = (world) => ({
  bank: world.character.businesses[0].bank, books: world.ventures.books.to,
  ventures: world.ventures.ventures.map(({ history: _history, last: _last, earned: _earned, ...kept }) => kept),
});

test("the books are done on the 1st, 8th, 15th and 22nd, each with all the days since the last", () => {
  const record = worldOf([venture("cafe")]).ventures;
  assert.deepEqual(booksSteps(record, "2016-01-05", "2016-02-03"), [["2016-01-05", "2016-01-08"], ["2016-01-08", "2016-01-15"], ["2016-01-15", "2016-01-22"], ["2016-01-22", "2016-02-01"]]);
  assert.equal(booksDaysIn(record, "2016-01-05", "2016-02-03"), 27);
  assert.deepEqual(booksSteps(record, "2016-01-09", "2016-01-14"), []);
  assert.equal(nextBooks("2016-01-22"), "2016-02-01");
  assert.equal(nextBooks("2016-02-29"), "2016-03-01");
  // What was left of the skip before is in the next books; a record of long ago, or of a later day, is not gone back to.
  assert.deepEqual(booksSteps({ ...record, books: { to: "2016-01-08" } }, "2016-01-14", "2016-01-15"), [["2016-01-08", "2016-01-15"]]);
  assert.deepEqual(booksSteps({ ...record, books: { to: "2015-06-01" } }, "2016-01-14", "2016-01-15"), [["2016-01-14", "2016-01-15"]]);
  assert.deepEqual(booksSteps({ ...record, books: { to: "2016-01-15" } }, "2016-01-14", "2016-01-15"), [["2016-01-14", "2016-01-15"]]);
  // A launch, a release of its own and one just put out by hand have their day too.
  const own = worldOf([venture("app", { stage: "building", launch: "2016-01-12", releases: [{ what: "Two", date: "2016-01-17", status: "planned" }, { what: "Now", date: "2016-01-09", status: "out", due: true }] })]).ventures;
  assert.deepEqual(booksSteps(own, "2016-01-09", "2016-01-20").map(([, to]) => to), ["2016-01-10", "2016-01-12", "2016-01-15", "2016-01-17"]);
});

test("a hundred and twenty days come to the same however they are skipped: every kind, and a company under its CEO", () => {
  const ceo = { mode: "delegate", manager: { kind: "ceo", name: "Lou", style: "ambitious" }, scope: { hire: true, market: true, expand: true }, ceiling: 100000 };
  const all = [venture("cafe"), venture("store", { marketing: "heavy" }), venture("security"), venture("restaurant"),
    venture("app", { audience: 5000, subscription: 5, paying: 5, releases: [{ what: "Version two", size: "big", date: "2016-02-10", status: "planned" }] }),
    venture("shop", { price: 30, unitCost: 12 }), venture("podcast", { audience: 900, builtOn: "The app", auto: false })];
  for (const [what, policy] of [["by JAX", null], ["by its CEO", ceo]]) {
    const whole = leaves(skips(worldOf(all, { policy }), [120]));
    assert.ok(whole.ventures[0].staff >= 6, `${what}: ${whole.ventures.map((one) => one.staff)}`);
    assert.ok(whole.ventures.reduce((sum, one) => sum + one.audience, 0) > 20000, what);
    for (const [name, cut] of Object.entries(CUTS)) assert.deepEqual(leaves(skips(worldOf(all, { policy }), cut)), whole, `${what}, ${name}`);
  }
});

test("a year of one café: the same staff in one skip as in twelve or fifty-two", () => {
  const cafe = [venture("cafe", { marketing: "heavy", started: "2016-01-01" })];
  const [one, twelve, weeks] = [[360], Array(12).fill(30), [...Array(51).fill(7), 3]].map((cut) => leaves(skips(worldOf(cafe, { bank: 2000000 }), cut, "2016-01-01")));
  assert.equal(one.ventures[0].staff, 108);
  assert.deepEqual(twelve, one);
  assert.deepEqual(weeks, one);
});

test("a firm of clients hires ahead once a month, and keeps those it hired", () => {
  let world = worldOf([venture("security", { started: "2016-01-01" })]);
  const staff = [];
  for (let date = "2016-01-01"; staff.length < 9; date = addGameDays(date, 7)) {
    world = settleBusiness(world, player, { from: date, to: addGameDays(date, 7) }).world;
    staff.push(world.ventures.ventures[0].staff);
  }
  assert.deepEqual(staff, [...staff].sort((a, b) => a - b), staff.join());
  assert.ok(new Set(staff).size <= 3, staff.join());
});

test("a skip is one period on its card, in its trend and in the company's books", () => {
  const { world, totals } = settleBusiness(worldOf([venture("cafe", { audience: 400 })]), player, { from: "2016-01-05", to: "2016-02-03" });
  const [cafe] = world.ventures.ventures;
  assert.equal(cafe.history.length, 1);
  assert.deepEqual([cafe.history[0].from, cafe.history[0].date, cafe.history[0].days], ["2016-01-05", "2016-02-01", 27]);
  assert.equal(cafe.last.days, 27);
  assert.equal(cafe.last.flow.closing, cafe.audience);
  assert.equal(cafe.last.flow.opening, 400);
  assert.equal(Math.round((cafe.last.revenue - cafe.last.spent) * 100), Math.round(cafe.history[0].operatingResult * 100));
  assert.equal(totals.get("cafe"), Math.round(cafe.earned * 100));
  const { bank, books } = world.character.businesses[0];
  assert.deepEqual(books.map((row) => row.text), ["The cafe, 27 days", "The cafe: running costs, 27 days"]);
  assert.equal(Math.round(books.reduce((sum, row) => sum + row.amount, 0) * 100), Math.round((bank - 900000) * 100));
  assert.deepEqual(world.ventures.books, { to: "2016-02-01", on: "2016-02-03" });
});

test("between two books nothing is counted or paid, what the skip told of is still filed, and its days are in the next", () => {
  const world = settleBusiness(worldOf([venture("cafe", { audience: 400, staff: 6 })]), player, { from: "2016-01-05", to: "2016-01-08" }).world;
  const quiet = settleBusiness(world, player, { from: "2016-01-08", to: "2016-01-12" });
  assert.deepEqual(quiet.steps, []);
  assert.deepEqual(quiet.world, { ...world, ventures: { ...world.ventures } });
  const told = settleBusiness(world, player, { from: "2016-01-08", to: "2016-01-12", lines: ["venture update | name: The cafe | audience: +50"] });
  assert.equal(told.world.ventures.ventures[0].audience, world.ventures.ventures[0].audience + 50);
  assert.equal(told.changed, true);
  assert.equal(settleBusiness(quiet.world, player, { from: "2016-01-12", to: "2016-01-15" }).world.ventures.ventures[0].history.at(-1).days, 7);
});

test("one he opens part of the way through is counted from the day he opened it", () => {
  const world = worldOf([venture("cafe", { audience: 400, staff: 6, started: "2016-01-05" })]);
  const held = { ...world, ventures: { ...world.ventures, books: { to: "2016-01-01" } } };
  const [cafe] = settleBusiness(held, player, { from: "2016-01-05", to: "2016-01-08" }).world.ventures.ventures;
  assert.deepEqual([cafe.history[0].from, cafe.last.days], ["2016-01-05", 3]);
});

test("the story is told the figures the skip then comes to, or that there are none", () => {
  const world = worldOf([venture("cafe", { audience: 400 })]);
  const told = (to) => {
    const forecast = settleBusiness(world, player, { from: "2016-01-05", to });
    return skipVenturesReminder(world.ventures, { player, to, after: forecast.steps.length ? forecast.world.ventures : null, next: nextBooks(to) });
  };
  const [cafe] = settleBusiness(world, player, { from: "2016-01-05", to: "2016-02-03" }).world.ventures.ventures;
  assert.match(told("2016-02-03"), new RegExp(`400 regulars at the start, ${cafe.audience.toLocaleString("en-GB")} on 2016-02-03`));
  assert.match(told("2016-01-07"), /400 regulars at the start, and the same all period/);
  assert.match(told("2016-01-07"), /the next is on 2016-01-08/);
});

test("the page after a skip says what each business gained, the most staff first, and who works for him is known by the day", () => {
  const before = worldOf([venture("cafe"), venture("store")]);
  const whole = settleBusiness(before, player, { from: start, to: addGameDays(start, 60) });
  const lines = businessChanged(before, whole.world);
  assert.equal(lines.length, 2);
  for (const line of lines) assert.match(line, /^The (cafe|store): \d+ more (person|people) on staff, .*[\d,]+ more \w+\.$/);
  assert.deepEqual(businessChanged(whole.world, whole.world), []);
  const full = (audience) => ({ ventures: { ventures: [{ id: "c", name: "Dock Street", kind: "cafe", stage: "launched", staff: 6, audience }] } });
  assert.deepEqual([businessChanged(full(776), full(777)), businessChanged(full(777), full(776)), businessChanged(full(6), full(7))], [[], [], ["Dock Street: 1 more regular."]]);
  assert.deepEqual(businessChanged(before, { ventures: { ventures: [{ ...before.ventures.ventures[0], stage: "closed" }, before.ventures.ventures[1]] } }), ["The cafe has closed."]);
  // The same days and the same staff in one skip as in two.
  const first = settleBusiness(before, player, { from: start, to: addGameDays(start, 25) });
  const second = settleBusiness(first.world, player, { from: addGameDays(start, 25), to: addGameDays(start, 60) });
  assert.deepEqual([...first.staffDays, ...second.staffDays.slice(1)], whole.staffDays);
  assert.equal(whole.staffDays[0].date, start);
});
test("one in his own name is paid out of his bank and then the cash on him, and nothing is owed while he has either", () => {
  const own = (bank, cash) => ({
    person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£", decimals: 2 }], values: { fortune: bank } },
    character: normalizeCharacter({ cash, settings: { fortuneStat: "fortune" } }), ventures: normalizeVentures({ ventures: [venture("cafe", { owner: "" })] }),
  });
  const has = (world) => Math.round((world.person.values.fortune + world.character.cash) * 100) / 100, run = (world) => settleBusiness(world, player, { from: start, to: "2016-03-01" }).world;
  const rich = run(own(50100, 0)), split = run(own(100, 50000)), broke = run(own(100, 0));
  assert.equal(has(split), has(rich)); assert.ok(split.character.cash < 50000 && split.person.values.fortune >= 0);
  assert.ok(!split.ventures.ventures[0].owed && broke.ventures.ventures[0].owed > 0);
  const moved = split.character.ledger.reduce((sum, line) => sum + (line.amount || 0) + (line.cash || 0), 0);
  assert.equal(Math.round(moved * 100), Math.round((has(split) - 50100) * 100));
});

test("what new locations cost is a line of its own in the ledger, apart from what running it costs (B-569)", () => {
  const ME = "Rowan Marsh", start = { person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "money" }], values: { fortune: 5e6 } }, character: { settings: { fortuneStat: "fortune" } },
    ventures: { ventures: [{ id: "cafe", name: "Corner Coffee", kind: "cafe", stage: "growing", audience: 2400, sites: 3, siteRent: 1500, staff: 18, wage: 17000, quality: 60, orders: 1.5, price: 6, unitCost: 2, auto: true, started: "2015-01-01" }] } };
  const { world } = settleBusiness(start, ME, { from: "2016-01-08", to: "2016-02-07" });
  const said = Object.fromEntries(world.character.ledger.map((line) => [line.text, line.amount])), venture = world.ventures.ventures[0], opened = venture.last.opened;
  assert.ok(opened > 0, "its manager opened one");
  assert.equal(said["Corner Coffee: new locations"], -opened);
  const run = Object.entries(said).find(([text]) => /^Corner Coffee: running costs, /.test(text))[1], taken = Object.entries(said).find(([text]) => /^Corner Coffee, /.test(text))[1];
  assert.equal(Math.round((taken + run - opened) * 100), Math.round(venture.earned * 100), "the two together are what they were");
  assert.ok(Math.abs(world.person.values.fortune - 5e6 - venture.earned) < 5, "and so is his Fortune");
});

test("what is counted by weeks is said in weeks, so that nobody holds it against the days of the skip", () => {
  assert.deepEqual([7, 21, 27, 1, 0].map(weeksSaid), ["1 week", "3 weeks", "27 days", "1 day", "0 days"]);
});

test("a year of many companies in one skip keeps every one of its days in his account, and the lines from before it", () => {
  const ME = "Rowan Marsh", names = Array.from({ length: 12 }, (_, n) => `Cafe ${String.fromCharCode(65 + n)}`), before = { date: "2016-01-02", text: "Sold the old car", amount: 900 };
  const start = { person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "money" }], values: { fortune: 5e7 } }, character: { settings: { fortuneStat: "fortune" }, ledger: [before] },
    ventures: { ventures: names.map((name, n) => ({ id: `cafe-${n}`, name, kind: "cafe", stage: "launched", audience: 2400, sites: 3, siteRent: 1500, staff: 18, wage: 17000, quality: 60, orders: 1.5, price: 6, unitCost: 2, started: "2015-01-01" })) } };
  const from = "2016-01-08", to = "2017-01-08", { world, steps } = settleBusiness(start, ME, { from, to }), days = steps.reduce((sum, [a, b]) => sum + diffGameDays(a, b), 0), { ledger } = world.character;
  assert.ok(steps.length * names.length * 2 > 300, "more lines than his account keeps"); assert.equal(ledger[0].text, before.text);
  for (const name of names) { assert.equal(ledger.filter((line) => line.text === `${name}, ${weeksSaid(days)}`).length, 1, name); assert.equal(ledger.filter((line) => line.text === `${name}: running costs, ${weeksSaid(days)}`).length, 1, name); }
  assert.ok(Math.abs(ledger.reduce((sum, line) => sum + line.amount, 0) - before.amount - (world.person.values.fortune - 5e7)) < steps.length * names.length, "and together they are what his Fortune moved by, but for the pence of each payment");
});
