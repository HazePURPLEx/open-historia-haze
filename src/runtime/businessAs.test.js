// Run: node --test src/runtime/businessAs.test.js
// A firm bought or a business started while he is one of his identities is that man's, and paid for by him ("The Emperor pays and owns it",
// HazePURPLEx, 2026-12-27); whoever is named instead pays and has it, himself included.
import test from "node:test";
import assert from "node:assert/strict";
import { settleBusiness } from "./businessDays.js";
import { normalizeCharacter, fortuneOf } from "./character.js";
import { startBusiness, whatItTakes } from "./companyDesk.js";
import { fileFirmLines, firmsFor, settleFirmsBought, withFirmBought } from "./firmsForSale.js";
import { addGameDays } from "./gameDates.js";
import { acceptOffer } from "./investors.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { fileVentureReply } from "./ventures.js";

const ME = "Rowan Marsh", AS = "The Grey Man", DAY = "2016-01-08", CAFE = { country: "United Kingdom", trade: "cafe", size: "small" };
const world = ({ his = 2e6, own = 5e6, worn = true } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "money" }], values: { fortune: own } },
  character: { settings: { fortuneStat: "fortune" }, wearing: worn ? "i1" : "", identities: [{ id: "i1", name: AS, status: "active", fortune: his, cash: 0 }], businesses: [{ id: "b1", name: "Marsh Holdings", status: "running", account: true, bank: 3e6 }] },
  ventures: { ventures: [] },
});
const bank = (w) => normalizeCharacter(w.character).identities[0].fortune, own = (w) => fortuneOf(w, ME), last = (w) => w.ventures.ventures.at(-1);
const price = firmsFor(world(), { ...CAFE, date: DAY }).find((one) => one.size === "small").price;

test("a firm he buys as that man is paid from that man's bank, and is his; as himself, or where he says so, his own", () => {
  const as = withFirmBought(world(), ME, CAFE, { date: DAY }).world;
  assert.deepEqual([bank(as), own(as), last(as).owner], [2e6 - price, 5e6, AS]);
  const plain = withFirmBought(world({ worn: false }), ME, CAFE, { date: DAY }).world;
  assert.deepEqual([bank(plain), own(plain), last(plain).owner || ""], [2e6, 5e6 - price, ""]);
  const said = withFirmBought(world(), ME, { ...CAFE, owner: "him" }, { date: DAY }).world;
  assert.deepEqual([bank(said), own(said), last(said).owner || ""], [2e6, 5e6 - price, ""]);
  const firm = withFirmBought(world(), ME, { ...CAFE, owner: "Marsh Holdings" }, { date: DAY }).world;
  assert.deepEqual([bank(firm), own(firm), last(firm).owner], [2e6, 5e6, "Marsh Holdings"]);
  // As himself he can still say it's that man's.
  const other = withFirmBought(world({ worn: false }), ME, { ...CAFE, owner: AS }, { date: DAY }).world;
  assert.deepEqual([bank(other), own(other), last(other).owner], [2e6 - price, 5e6, AS]);
});

test("where that man can't pay, nothing is bought and nobody's money moves", () => {
  const poor = world({ his: 0 }), done = withFirmBought(poor, ME, CAFE, { date: DAY });
  assert.match(done.problem, /The Grey Man has £0\. Nothing was bought\./);
  assert.equal(done.world, poor);
});

test("the Advisor's line and an Action's go the same way, each as it names who pays", () => {
  const line = (more = "") => `[VENTURE] buy | country: United Kingdom | kind: cafe | size: small${more}`;
  const plain = fileFirmLines(world(), line(), { date: DAY, player: ME }).world, his = fileFirmLines(world(), line(" | owner: him"), { date: DAY, player: ME }).world;
  assert.deepEqual([bank(plain), own(plain)], [2e6 - price, 5e6]);
  assert.deepEqual([bank(his), own(his)], [2e6, 5e6 - price]);
  const order = (more = "") => settleFirmsBought(world(), ME, [`venture buy | country: United Kingdom | kind: cafe | size: small | action: action-77${more}`], { date: DAY, orders: ["action-77"] }).world;
  assert.deepEqual([bank(order()), own(order())], [2e6 - price, 5e6]);
  assert.deepEqual([bank(order(" | owner: himself")), own(order(" | owner: himself"))], [2e6, 5e6 - price]);
  const add = (more = "") => last(fileVentureReply(world(), `[VENTURE] add | name: Pump | kind: app | stage: building${more}`, { date: DAY, as: AS }).world);
  assert.equal(add().owner, AS);
  assert.equal(add(" | owner: himself").owner, "himself");
  // One there already stays whose it is.
  const mine = fileVentureReply(world({ worn: false }), "[VENTURE] add | name: Pump | kind: app | stage: building", { date: DAY }).world;
  assert.equal(last(fileVentureReply(mine, "[VENTURE] update | name: Pump | quality: 60", { date: DAY, as: AS }).world).owner || "", "");
});

test("one an Action of his starts in a skip is that man's too, unless its line names another; the story's own lines start none", () => {
  const start = (more, { worn = true, orders = ["action-77"], from = DAY } = {}) => settleBusiness(world({ worn }), ME, { from, to: addGameDays(DAY, 30), lines: [`venture add | name: Pump | kind: app | stage: building${more}`], orders }).world.ventures.ventures;
  for (const from of [DAY, addGameDays(DAY, 30)]) {
    assert.equal(start(" | action: action-77", { from })[0].owner, AS);
    assert.equal(start(" | action: action-77", { from, worn: false })[0].owner || "", "");
    assert.equal(start(" | action: action-77 | owner: Marsh Holdings", { from })[0].owner, "Marsh Holdings");
    assert.equal(start("", { from }).length, 0);
  }
});

test("what it makes, costs and sells for goes to that man, also once he is himself again", () => {
  const bought = withFirmBought(world(), ME, CAFE, { date: DAY }).world, himself = { ...bought, character: { ...bought.character, wearing: "" } };
  for (const start of [bought, himself]) {
    const done = settleBusiness(start, ME, { from: DAY, to: addGameDays(DAY, 91) }).world;
    assert.equal(own(done), 5e6);
    assert.equal(Math.round((bank(done) - bank(start)) * 100), Math.round(last(done).history.reduce((sum, row) => sum + row.earned, 0) * 100));
    const offered = { ...done, deals: { offers: [{ id: "o1", kind: "whole", who: "Ardent", what: last(done).name, money: 1.6e6, status: "offered", until: addGameDays(DAY, 200) }] } };
    const sold = acceptOffer(offered, "o1", { date: addGameDays(DAY, 91), player: ME, leader: ME });
    assert.deepEqual([bank(sold) - bank(done) > 1e6, own(sold)], [true, 5e6]);
  }
});

test("Start a business: in that man's name and from his account, or his own where he picks himself", () => {
  const start = (options, w = world()) => startBusiness(w, ME, DAY, { kind: "cafe", name: "Corner Coffee", ...options });
  assert.equal(last(start({}).world).owner, AS);
  assert.match(start({}).text, /started in The Grey Man's name\./);
  assert.equal(last(start({ by: "him" }).world).owner || "", "");
  const firm = start({ ownership: "company", newCompany: "Grey Trading", startingCash: 50000 }).world, kept = firm.character.businesses.at(-1);
  assert.deepEqual([bank(firm), own(firm), kept.heldBy, kept.bank, last(firm).owner], [1950000, 5e6, AS, 50000, "Grey Trading"]);
  const mine = start({ ownership: "company", newCompany: "Marsh Trading", startingCash: 50000, by: "him" }).world;
  assert.deepEqual([bank(mine), own(mine), mine.character.businesses.at(-1).heldBy || ""], [2e6, 4950000, ""]);
  assert.throws(() => start({ ownership: "company", newCompany: "Grey Trading", startingCash: 50000 }, world({ his: 0 })), /The Grey Man's account holds £0/);
  assert.equal(whatItTakes(world({ his: 1234 }), ME, DAY, { kind: "cafe" }).held, 1234);
  assert.equal(whatItTakes(world({ his: 1234 }), ME, DAY, { kind: "cafe", by: "him" }).held, 5e6);
});

test("Undo after a buy as that man puts his money back and the firm away", () => {
  const before = world(), after = withRecordChange(before, withFirmBought(before, ME, CAFE, { date: DAY }).world, { id: "c1", source: "You (Ventures)", date: DAY, player: ME });
  assert.deepEqual([bank(after), after.ventures.ventures.length], [2e6 - price, 1]);
  const undone = undoRecordChange(after, "c1"), back = undone.world || undone;
  assert.deepEqual([bank(back), own(back), back.ventures.ventures.length, back.character.wearing], [2e6, 5e6, 0, "i1"]);
});
