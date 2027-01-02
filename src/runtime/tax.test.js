// "lets do a simple version, keep cash untaxed" (HazePURPLEx, 2026-12-16): a flat 20% on his companies' profits and 30%
// on what he earns, every time skip; losses carried; cash and money between him and his company untaxed as trade.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { emptyCharacter, fileCharacterReply, normalizeCharacter, settleCharacterPeriod, settleTaxes, taxRates, withMoneyIn, withMoneyOut } from "./character.js";

const P = "Zandar Zandarian";
const world = (extra = {}, company = {}) => ({
  countryStats: { [P]: { customStats: { fortune: 10000 } } },
  character: { ...emptyCharacter(), businesses: [{ name: "Z Corpo Ltd", kind: "holding company", account: true, bank: 50000, ...company }], ...extra },
});
const firm = (w) => normalizeCharacter(w.character).businesses[0];
const fortune = (w) => w.countryStats[P].customStats.fortune;

test("20% of a company's trading profit, from its account; money between it and him is not trade", () => {
  let w = world();
  w = withMoneyIn(w, P, { amount: 10000, text: "Z-Bills, 7 days", date: "2016-03-08", company: "Z Corpo Ltd", taxable: true }).world;
  w = withMoneyOut(w, P, { amount: 4000, text: "Z-Bills: running costs", date: "2016-03-08", company: "Z Corpo Ltd", taxable: true }).world;
  w = fileCharacterReply(w, "[CHARACTER] business money | name: Z Corpo Ltd | amount: 5000 | from: him", { player: P, date: "2016-03-08" }).world;
  assert.equal(firm(w).taxable, 6000);
  const taxed = settleTaxes(w, P, { date: "2016-03-08" });
  assert.equal(taxed.paid.companies["Z Corpo Ltd"], 1200);
  assert.equal(firm(taxed.world).bank, 50000 + 10000 - 4000 + 5000 - 1200);
  assert.ok(!("taxable" in firm(taxed.world)));
  assert.ok(firm(taxed.world).books.some((line) => /Corporation tax, 20% of the profit/.test(line.text)));
});

test("a loss is carried and set against later profit; tax it cannot pay is owed", () => {
  let w = withMoneyOut(world(), P, { amount: 5000, text: "costs", date: "2016-03-01", company: "Z Corpo Ltd", taxable: true }).world;
  w = settleTaxes(w, P, { date: "2016-03-01" }).world;
  assert.equal(firm(w).taxLoss, 5000);
  w = withMoneyIn(w, P, { amount: 8000, text: "takings", date: "2016-03-08", company: "Z Corpo Ltd", taxable: true }).world;
  const taxed = settleTaxes(w, P, { date: "2016-03-08" });
  assert.equal(taxed.paid.companies["Z Corpo Ltd"], 600);
  assert.ok(!("taxLoss" in firm(taxed.world)));
  const broke = settleTaxes(world({}, { bank: 100, taxable: 10000 }), P, { date: "2016-03-08" }).world;
  assert.deepEqual([firm(broke).bank, firm(broke).taxOwed], [0, 1900]);
});

test("30% of what he earns: paying himself, his salary, his own business's profit; never cash", () => {
  let w = fileCharacterReply(world(), "[CHARACTER] business money | name: Z Corpo Ltd | amount: 1000 | to: him", { player: P, date: "2016-03-08" }).world;
  assert.equal(normalizeCharacter(w.character).taxable, 1000);
  assert.ok(!("taxable" in firm(w)), "paying him is not the company's trade");
  w = withMoneyIn(w, P, { amount: 2000, text: "Stall, 7 days", date: "2016-03-08", taxable: true }).world;
  w = withMoneyOut(w, P, { amount: 500, text: "Stall: running costs", date: "2016-03-08", taxable: true }).world;
  w = withMoneyIn(w, P, { amount: 9999, text: "Corner, 7 days", date: "2016-03-08", cash: true, taxable: true }).world;
  assert.equal(normalizeCharacter(w.character).taxable, 2500);
  const before = fortune(w);
  const taxed = settleTaxes(w, P, { date: "2016-03-08" });
  assert.equal(taxed.paid.him, 750);
  assert.equal(fortune(taxed.world), before - 750);
  assert.ok(!("taxable" in normalizeCharacter(taxed.world.character)));
  // A director's salary: the company's cost, his income.
  const paid = settleCharacterPeriod(world({}, { directors: [{ name: "him", role: "Director", salary: 36500 }] }), P, "2016-03-22", "2016-04-01").world;
  assert.equal(firm(paid).taxable, -1000);
  assert.equal(normalizeCharacter(paid.character).taxable, 1000);
});

test("the rates are his settings: 20 and 30 by default, 0 for none; the skip pays them after its money", () => {
  assert.deepEqual(taxRates(emptyCharacter()), { company: 20, personal: 30 });
  const none = world({ settings: { ...emptyCharacter().settings, taxCompany: 0, taxPersonal: 0 }, taxable: 5000 }, { taxable: 5000 });
  const taxed = settleTaxes(none, P, { date: "2016-03-08" });
  assert.deepEqual([taxed.paid.him, taxed.paid.companies], [0, {}]);
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /company: entry\.company \|\| "", taxable: !entry\.cash \}\);/);
  assert.match(gameplay, /const taxed = settleTaxes\(worldWithImpacts, player, \{ date: normalizeString\(nextGame\.gameDate\), own: false \}\);/);
  assert.ok(gameplay.indexOf("const taxed = settleTaxes(") > gameplay.indexOf("const settled = settleVentures("), "after the ventures pay in and out");
  // His own once, when space and the Net have paid as well.
  assert.ok(gameplay.indexOf("from: normalizeString(baseGame.gameDate) });\n    worldWithImpacts = taxed.world;") > gameplay.indexOf("const taxed = settleTaxes("));
});

// "can you do a review how this links to my bank account and business bank account and make sure it all actually
// works" (HazePURPLEx, 2026-12-16): one whole skip in the order the game runs it (gameplay.js: his period, then his
// ventures paid in and out, then tax), and both accounts reconciled to the penny.
test("a whole skip: salary, premises rent, an app's takings and costs, paying himself, and tax, every penny accounted for", async () => {
  const { settleVentures, venturesOwners } = await import("./ventures.js");
  const { fortuneOf } = await import("./character.js");
  let w = {
    countryStats: { [P]: { customStats: { fortune: 10000 } } },
    ventures: { settings: { manager: "JAX" }, ventures: [{ name: "Z-Bills", kind: "app", stage: "big", audience: 10000, quality: 100, momentum: "steady", subscription: 10, paying: 100, owner: "Z Corpo Ltd", staff: 2, wage: 36500, costs: 3000 }] },
    character: {
      ...emptyCharacter(),
      businesses: [{ name: "Z Corpo Ltd", kind: "holding company", account: true, bank: 100000, directors: [{ name: "him", role: "Director", salary: 73000 }] }],
      possessions: [{ name: "Rivington Street office", category: "Properties", value: 900000, upkeep: 36500, let: 73000, usedBy: "Z Corpo Ltd", use: "Head office" }],
    },
  };
  const from = "2016-03-22";
  const to = "2016-04-01";
  // His period: his salary (2,000 for ten days), the office's upkeep (1,000) and its rent to him (2,000).
  w = settleCharacterPeriod(w, P, from, to).world;
  // His ventures, as the skip pays them.
  const settled = settleVentures(w.ventures, from, to, { owners: venturesOwners(w, P) });
  w = { ...w, ventures: settled.ventures };
  for (const entry of settled.payments) w = withMoneyIn(w, P, { amount: entry.amount, text: entry.name, date: to, company: entry.company || "", taxable: !entry.cash }).world;
  for (const entry of settled.costs) w = withMoneyOut(w, P, { amount: entry.amount, text: entry.name, date: to, company: entry.company || "", taxable: !entry.cash }).world;
  const takings = settled.payments.reduce((sum, entry) => sum + entry.amount, 0);
  const costs = settled.costs.reduce((sum, entry) => sum + entry.amount, 0);
  // He pays himself 5,000.
  w = fileCharacterReply(w, "[CHARACTER] business money | name: Z Corpo Ltd | amount: 5000 | to: him", { player: P, date: to }).world;
  const profit = Math.round((takings - costs - 2000 - 1000 - 2000) * 100) / 100;
  assert.equal(firm(w).taxable, profit, "its trade: takings, costs, salary, upkeep, rent; not what it paid him");
  assert.equal(normalizeCharacter(w.character).taxable, 2000 + 2000 + 5000, "his: salary, rent, what he paid himself");
  const taxed = settleTaxes(w, P, { date: to });
  w = taxed.world;
  const corporation = Math.round(profit * 20) / 100;
  assert.equal(taxed.paid.companies["Z Corpo Ltd"], corporation);
  assert.equal(taxed.paid.him, 2700);
  // The company's account: what it had, its takings, less its costs, his salary, the office, what it paid him, its tax.
  assert.equal(firm(w).bank, Math.round((100000 + takings - costs - 2000 - 1000 - 2000 - 5000 - corporation) * 100) / 100);
  // His Fortune: what he had, his salary, the rent, what he paid himself, less his income tax.
  assert.equal(fortuneOf(w, P), 10000 + 2000 + 2000 + 5000 - 2700);
  // Each on its statement: his money record (the phone's Bank app) and the company's books.
  const ledger = normalizeCharacter(w.character).ledger.map((line) => line.text);
  assert.ok(ledger.some((text) => /^Income tax, 30% of earnings$/.test(text)), ledger.join(" | "));
  assert.ok(firm(w).books.some((line) => /^Corporation tax/.test(line.text)));
  assert.ok(!("taxable" in normalizeCharacter(w.character)) && !("taxable" in firm(w)), "nothing left to tax twice");
});

test("a game with no character sheet is left as it was; no Fortune kept, no tax written as paid", () => {
  const bare = { countryStats: {} };
  assert.equal(settleTaxes(bare, P, { date: "2016-03-08" }).world, bare);
  const noFortune = { character: { ...emptyCharacter(), taxable: 1000 } };
  const taxed = settleTaxes(noFortune, P, { date: "2016-03-08" });
  assert.equal(taxed.paid.him, 0);
  assert.ok(!normalizeCharacter(taxed.world.character).ledger.some((line) => /Income tax/.test(line.text)));
});

test("the yearly summary (the Bank app, the Character screen) counts his income tax going out", async () => {
  const { yearlyMoney } = await import("./character.js");
  const sheet = { ...emptyCharacter(), businesses: [{ name: "Z Corpo Ltd", account: true, directors: [{ name: "him", role: "Director", salary: 75000 }] }] };
  const year = yearlyMoney(sheet, P);
  assert.equal(year.in, 75000);
  assert.equal(year.tax, 22500);
  assert.equal(year.out, 22500);
  assert.equal(yearlyMoney({ ...sheet, settings: { ...sheet.settings, taxPersonal: 0 } }, P).tax, 0);
});

test("a year in the Bank and the skips reckon the same tax, with space and what it costs in it", async () => {
  const { yearlyMoney } = await import("./character.js"), { settleSpace, spaceAYear, withSatellites } = await import("./space/program.js");
  const start = "2017-07-15", up = withSatellites({
    person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 4e9 } },
    character: { ...emptyCharacter(), settings: { fortuneStat: "fortune" } }, science: { settings: { fields: [{ name: "Craft" }] }, tree: [], discoveries: [] },
  }, P, { job: "internet", many: 40, name: "Kite" }, { date: start, round: 1 });
  assert.equal(up.problem, undefined);
  for (const people of [0, 1, 40]) {
    const base = { id: "b1", name: "First Post", place: "moon", people, left: start, since: start, adds: [] };
    const w = { ...up.world, hisSpace: { ...up.world.hisSpace, bases: people ? [base] : [] } }, from = "2018-01-01", to = "2018-01-31";
    const year = spaceAYear(w, from), said = yearlyMoney(w.character, P, { space: year }).tax * 30 / 365.25;
    const after = settleTaxes(settleSpace(w, P, from, to).world, P, { date: to });
    assert.ok(Math.abs(after.paid.him - said) <= Math.max(1, said * 0.02), `${people} people: ${after.paid.him} taken, ${said} promised (${JSON.stringify(year)})`);
    if (people === 1) assert.ok(year.out > 0 && year.out < year.in && said > 0, JSON.stringify(year));
  }
  // A loss of a business of his own comes off his other earnings in both; a loss in space in neither.
  const sheet = { ...emptyCharacter(), businesses: [{ name: "Z Corpo Ltd", account: true, directors: [{ name: "him", role: "Director", salary: 100000 }] }] };
  assert.equal(yearlyMoney(sheet, P, { own: { in: 0, out: 40000 } }).tax, 18000);
  assert.equal(yearlyMoney(sheet, P, { space: { in: 10000, out: 40000 } }).tax, 30000);
});
