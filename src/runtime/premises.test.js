// "add business properties or a head office in the properties tab which you can label a HQ or a cafe" (HazePURPLEx,
// 2026-12-16), with its money: the business's company pays its premises' upkeep, and its rent to him where let.
import test from "node:test";
import assert from "node:assert/strict";
import { characterSheetText, emptyCharacter, fileCharacterReply, normalizeCharacter, premisesPayerOf, settleCharacterPeriod, withPremisesPayers, yearlyUpkeep } from "./character.js";

const P = "Zandar Zandarian";
const start = (possessions = [], extra = {}) => ({
  countryStats: { [P]: { customStats: { fortune: 50000 } } },
  ventures: { ventures: [{ name: "Z Cafe", kind: "business", stage: "launched", owner: "Z Corpo Ltd" }] },
  character: { ...emptyCharacter(), businesses: [{ name: "Z Corpo Ltd", kind: "holding company", account: true, bank: 100000 }], possessions, ...extra },
});
const office = { name: "Rivington Street office", category: "Properties", location: "Shoreditch", value: 900000, upkeep: 36500, let: 73000, usedBy: "Z Corpo Ltd", use: "Head office" };

test("a company's head office: its upkeep and its rent to him come out of the company's account", () => {
  const world = start([office]);
  const c = normalizeCharacter(world.character);
  assert.equal(premisesPayerOf(c, c.possessions[0])?.name, "Z Corpo Ltd");
  assert.equal(yearlyUpkeep(c), 0, "not his to pay");
  const after = settleCharacterPeriod(world, P, "2016-03-01", "2016-03-11").world;
  const company = after.character.businesses[0];
  // Ten days: 1,000 upkeep and 2,000 rent out of the company; the rent into his Fortune.
  assert.equal(company.bank, 100000 - 1000 - 2000);
  assert.ok(company.books.some((line) => /Rent from the company for Rivington Street office/.test(line.text)));
  assert.equal(after.countryStats[P].customStats.fortune, 52000);
});

test("a venture's premises are paid by the company that owns it; one held by an identity pays its own way", () => {
  const cafe = { name: "Hackney kitchen", category: "Properties", upkeep: 3650, usedBy: "Z Cafe", use: "Café" };
  const c = withPremisesPayers(start([cafe]).character, start().ventures);
  assert.equal(c.possessions[0].paidBy, "Z Corpo Ltd");
  assert.equal(premisesPayerOf(c, c.possessions[0])?.name, "Z Corpo Ltd");
  const held = normalizeCharacter({ ...start([{ ...cafe, heldBy: "Max Vane" }]).character, identities: [{ name: "Max Vane" }] });
  assert.equal(premisesPayerOf(held, held.possessions[0]), null);
});

test("the Advisor files it, and the AI is told where each business is based", () => {
  const filed = fileCharacterReply(start(), "[CHARACTER] item add | name: Rivington Street office | category: Properties | location: Shoreditch | value: 900000 | used by: Z Corpo Ltd | used as: Head office", { player: P, date: "2016-03-01" });
  const item = filed.world.character.possessions[0];
  assert.deepEqual([item.usedBy, item.use, item.paidBy], ["Z Corpo Ltd", "Head office", "Z Corpo Ltd"]);
  const text = characterSheetText(filed.world.character, { player: P });
  assert.match(text, /Head office of Z Corpo Ltd \(its upkeep paid from Z Corpo Ltd's account\)/);
  assert.match(text, /Z Corpo Ltd \(holding company\), based at Rivington Street office, Shoreditch \(Head office\)/);
});
