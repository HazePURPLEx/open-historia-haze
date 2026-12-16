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
  assert.ok(firm(taxed.world).books.some((line) => /Corporation tax \(20% of 6k profit\)/.test(line.text)));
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
  const paid = settleCharacterPeriod(world({}, { directors: [{ name: "him", role: "Director", salary: 36500 }] }), P, "2016-03-01", "2016-03-11").world;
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
  assert.match(gameplay, /const taxed = settleTaxes\(worldWithImpacts, player, \{ date: normalizeString\(nextGame\.gameDate\) \}\);/);
  assert.ok(gameplay.indexOf("const taxed = settleTaxes(") > gameplay.indexOf("const settled = settleVentures("), "after the ventures pay in and out");
});
