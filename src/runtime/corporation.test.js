/*! Open Historia — his Corporation page's numbers, tree and shareholders © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { companyTree, empireOf, shareholdersOf, withCompanyParent, withProductOwner } from "./corporation.js";
import { acceptOffer } from "./investors.js";
import { fileCharacterReply, normalizeCharacter, withHoldingWorths } from "./character.js";

const world = () => ({
  character: { businesses: [
    { name: "Zandarian", kind: "holding company", stake: 100, value: 900000, income: 0, status: "running", account: true, bank: 5000 },
    { name: "Lorraine Labs", kind: "medical", stake: 100, value: 100000, income: 12000, status: "running", account: true, bank: 2000, parent: "Zandarian", directors: [{ name: "Ada Okoro", role: "Head of research", salary: 50000 }, { name: "him", role: "Director", salary: 1 }] },
    { name: "Nightshade Ltd", stake: 100, value: 50000, status: "running", heldBy: "Nightshade" },
    { name: "Old Shop", stake: 100, value: 0, status: "sold" },
  ], identities: [{ name: "Nightshade" }] },
  ventures: { ventures: [
    { id: "v1", name: "Zed", kind: "app", stage: "launched", owner: "Zandarian", costs: 100, staff: 3 },
    { id: "v2", name: "Spotter", kind: "app", stage: "building", owner: "Lorraine Labs", costs: 50, staff: 1 },
    { id: "v3", name: "Regent", kind: "app", stage: "launched", owner: "", costs: 0 },
    { id: "v4", name: "Shade Net", kind: "app", stage: "launched", owner: "Nightshade Ltd", costs: 0 },
    { id: "v5", name: "Dead", kind: "app", stage: "closed", owner: "Zandarian", costs: 0 },
  ] },
});

test("the tree puts a company under the one it is part of, with the products each owns, and his own apart", () => {
  const tree = companyTree(world(), "Zandar Zandarian");
  assert.deepEqual(tree.roots.map((row) => row.name), ["Zandarian"]);
  assert.deepEqual(tree.roots[0].children.map((row) => row.name), ["Lorraine Labs"]);
  assert.deepEqual(tree.roots[0].products.map((p) => p.name), ["Zed"]);
  assert.deepEqual(tree.roots[0].children[0].products.map((p) => p.name), ["Spotter"]);
  assert.deepEqual(tree.own.map((p) => p.name), ["Regent"], "an identity's company's products and closed ones stay off");
});

test("a company under one that does not exist, or in a loop, shows at the top", () => {
  const w = world();
  w.character.businesses[0].parent = "Lorraine Labs";
  assert.deepEqual(companyTree(w).roots.map((row) => row.name).sort(), ["Lorraine Labs", "Zandarian"]);
  w.character.businesses[0].parent = "Nobody Ltd";
  assert.deepEqual(companyTree(w).roots.map((row) => row.name), ["Zandarian"]);
});

test("the empire card adds up his companies: worth, his part, cash, staff and products", () => {
  // Worth by his top companies: the holding's worth holds Lorraine Labs (withHoldingWorths), counted once.
  const w = world();
  const e = empireOf({ ...w, character: withHoldingWorths(w.character) }, "Zandar Zandarian");
  assert.equal(e.companies, 2);
  assert.equal(e.worth, 1000000);
  assert.equal(e.yours, 1000000);
  assert.equal(e.bank, 7000);
  assert.equal(e.staff, 3 + 1 + 1, "product staff and directors other than him");
  assert.equal(e.products, 3);
  assert.ok(e.year < 12000, "running costs come off what they make");
});

test("shareholders: him, each investor by the share their slice gave them, and the public for the rest", () => {
  const w = world();
  w.character.businesses[0].stake = 60;
  w.deals = { offers: [
    { id: "o1", kind: "slice", who: "Northgate Capital", what: "Zandarian", percent: 20, share: 20, money: 200000, status: "accepted" },
    { id: "o2", kind: "slice", who: "Old Money", what: "Zandarian", percent: 10, money: 90000, status: "accepted" },
    { id: "o3", kind: "slice", who: "Ignored", what: "Zandarian", percent: 10, money: 1, status: "refused" },
  ], floats: [{ company: "Zandarian", price: 2, history: [{ date: "2016-01-01", price: 1 }, { date: "2016-02-01", price: 2 }] }] };
  assert.deepEqual(shareholdersOf(w, "zandarian", "Zandar"), [
    { who: "Zandar", kind: "him", percent: 60 },
    { who: "Northgate Capital", kind: "investor", percent: 20, money: 200000 },
    { who: "Old Money", kind: "investor", percent: 10, money: 90000 },
    { who: "The public, on the stock market", kind: "public", percent: 10 },
  ]);
  assert.deepEqual(empireOf(w).listed, [{ company: "Zandarian", price: 2, change: 100 }]);
  assert.deepEqual(shareholdersOf(world(), "Zandarian"), [{ who: "You", kind: "him", percent: 100 }]);
});

test("a slice he takes keeps the share of the whole it gave them", () => {
  const w = world();
  w.character.businesses[0].stake = 50;
  w.deals = { offers: [{ id: "o1", kind: "slice", who: "Northgate Capital", what: "Zandarian", percent: 20, money: 200000, status: "offered" }] };
  const after = acceptOffer(w, "o1", { date: "2016-03-01", into: "company" });
  assert.equal(after.deals.offers[0].share, 10);
  assert.deepEqual(shareholdersOf(after, "Zandarian").map((row) => [row.who, row.percent]), [["You", 40], ["Other owners", 50], ["Northgate Capital", 10]]);
});

test("he sets a company under another, never under itself or its own, and takes it out again", () => {
  const c = world().character;
  assert.equal(withCompanyParent(c, "Zandarian", "Lorraine Labs").businesses[0].parent, undefined, "a loop is refused");
  assert.equal(withCompanyParent(c, "Zandarian", "Zandarian").businesses[0].parent, undefined);
  assert.equal(withCompanyParent(c, "Lorraine Labs", "").businesses[1].parent, undefined);
  assert.equal(withCompanyParent(c, "Lorraine Labs", "Nobody").businesses[1].parent, "Zandarian", "a company he does not have changes nothing");
  assert.equal(withCompanyParent(withCompanyParent(c, "Lorraine Labs", ""), "Lorraine Labs", "zandarian").businesses[1].parent, "zandarian");
});

test("a product moves to another company of his, or to him", () => {
  const moved = withProductOwner(world().ventures, "v3", "Lorraine Labs");
  assert.equal(moved.ventures.find((v) => v.id === "v3").owner, "Lorraine Labs");
  assert.equal(withProductOwner(moved, "v3", "").ventures.find((v) => v.id === "v3").owner, "");
});

test("the Advisor can file a company as part of another", () => {
  const { character } = fileCharacterReply({ character: world().character }, "[CHARACTER] business update | name: Zandarian | part of: Lorraine Labs\n[CHARACTER] business add | name: Regent Robotics | stake: 100 | part of: Zandarian", { player: "Zandar", date: "2016-01-02" }).world;
  const c = normalizeCharacter(character);
  assert.equal(c.businesses.find((b) => b.name === "Regent Robotics").parent, "Zandarian");
});

test("shares he gives someone come out of his stake, show by name, and can be taken back", async () => {
  const { giveShares, takeShares, applyInvestorOps, readInvestorLines, giftsOf } = await import("./investors.js");
  let w = giveShares(world(), "Zandarian", "Priya Natarajan", 10, { date: "2016-04-01" });
  w = giveShares(w, "zandarian", "priya natarajan", 5);
  assert.equal(normalizeCharacter(w.character).businesses[0].stake, 85);
  assert.deepEqual(shareholdersOf(w, "Zandarian", "Zandar"), [{ who: "Zandar", kind: "him", percent: 85 }, { who: "Priya Natarajan", kind: "gift", percent: 15 }]);
  assert.equal(giveShares(w, "Zandarian", "Greedy", 500) === w, false, "never more than he holds");
  assert.equal(normalizeCharacter(giveShares(w, "Zandarian", "Greedy", 500).character).businesses[0].stake, 0);
  w = takeShares(w, "Zandarian", "Priya Natarajan", 5);
  assert.equal(giftsOf(w, "Zandarian")[0].percent, 10);
  w = takeShares(w, "Zandarian", "Priya Natarajan");
  assert.deepEqual(giftsOf(w), []);
  assert.equal(normalizeCharacter(w.character).businesses[0].stake, 100);
  const filed = applyInvestorOps(world(), readInvestorLines("[INVESTOR] give | company: Lorraine Labs | to: Marian Tulloch | percent: 20%"), { date: "2016-04-02" });
  assert.deepEqual(shareholdersOf(filed.world, "Lorraine Labs").map((row) => [row.who, row.percent]), [["Zandarian", 80], ["Marian Tulloch", 20]], "a company under his holding is the holding's");
  assert.match(filed.notes[0], /20% given to Marian Tulloch/);
});

test("a company still setting up makes nothing a year, on the page as in the bank", () => {
  const company = (status) => ({ character: { businesses: [{ name: "Corner Shop", kind: "newsagent", income: 40000, status }] } });
  assert.equal(empireOf(company("setting up")).year, 0);
  assert.equal(empireOf(company("running")).year, 40000);
  assert.equal(companyTree(company("setting up")).roots[0].year, 0);
});
