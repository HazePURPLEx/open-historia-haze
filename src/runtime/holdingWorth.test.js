// A holding company is worth what it owns (character.js withHoldingWorths). Invented test data only.
import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCharacter, withCompanyWorths, withHoldingWorths } from "./character.js";
import { empireOf, shareholdersOf, withCompanyParent } from "./corporation.js";
import { offerPreview, resolveBusinessOffer } from "./businessOffers.js";

const firm = (name, value, extra = {}) => ({ id: `biz-${name}`, name, kind: "company", stake: 100, value, account: true, bank: 0, status: "running", ...extra });
// Holdco owns 90% of Appco; Appco owns all of Labco.
const tree = () => ({ businesses: [firm("Holdco Ltd", 1800, { stake: 100 }), firm("Appco Ltd", 10000000, { parent: "Holdco Ltd", stake: 90 }), firm("Labco Ltd", 200000, { parent: "Appco Ltd" })] });
const valueOf = (character, name) => normalizeCharacter(character).businesses.find((b) => b.name === name).value;

test("a holding is worth its own and its share of each company under it, down the tree", () => {
  const c = withHoldingWorths(tree());
  assert.equal(valueOf(c, "Appco Ltd"), 10200000, "its own 10m and all of Labco");
  assert.equal(valueOf(c, "Holdco Ltd"), 1800 + 9180000, "its own and 90% of Appco, Labco included");
  assert.equal(valueOf(withHoldingWorths(c), "Holdco Ltd"), 9181800, "worked again: never counted twice");
});

test("every skip revalues it the same way, and its own worth stays its own", () => {
  let world = { character: tree(), ventures: { ventures: [] }, deals: { deals: [] } };
  for (let skip = 0; skip < 3; skip += 1) world = withCompanyWorths(world, { date: "2016-02-01" }).world;
  assert.equal(valueOf(world.character, "Holdco Ltd"), 9181800);
  assert.equal(normalizeCharacter(world.character).businesses[0].held, 9180000);
});

test("a company closed, sold or moved out no longer counts; moved back, it does", () => {
  const c = withHoldingWorths(tree());
  const closed = withHoldingWorths({ businesses: normalizeCharacter(c).businesses.map((b) => (b.name === "Labco Ltd" ? { ...b, status: "closed" } : b)) });
  assert.deepEqual([valueOf(closed, "Appco Ltd"), valueOf(closed, "Holdco Ltd")], [10000000, 9001800]);
  const out = withCompanyParent(c, "Appco Ltd", "");
  assert.equal(valueOf(out, "Holdco Ltd"), 1800, "only its own again");
  assert.equal(valueOf(withCompanyParent(out, "Appco Ltd", "Holdco Ltd"), "Holdco Ltd"), 9181800);
});

test("a loop of parents counts as none", () => {
  const loop = withHoldingWorths({ businesses: [firm("A Ltd", 100, { parent: "B Ltd" }), firm("B Ltd", 200, { parent: "A Ltd" })] });
  assert.deepEqual([valueOf(loop, "A Ltd"), valueOf(loop, "B Ltd")], [100, 200]);
});

test("his empire is his top companies: worth and his part, nothing counted twice", () => {
  const world = { character: withHoldingWorths(tree()), ventures: { ventures: [] }, deals: {} };
  const empire = empireOf(world, "Test Player");
  assert.equal(empire.worth, 9181800);
  assert.equal(empire.yours, 9181800, "all of Holdco, which holds the rest");
  assert.deepEqual(shareholdersOf(world, "Appco Ltd", "Test Player").map((row) => [row.who, row.percent]), [["Holdco Ltd", 90], ["Other owners", 10]]);
});

test("part of a company under a holding, sold: the holding is paid, into its account", () => {
  const world = {
    countryStats: { P: { customStats: { fortune: 500 } } },
    character: { settings: { fortuneStat: "fortune" }, ...withHoldingWorths(tree()) },
    deals: { offers: [{ id: "o-app", kind: "slice", who: "Example Capital", what: "Appco Ltd", percent: 10, money: 1000000, status: "offered", date: "2016-01-10", until: "2016-02-09", basis: "company" }] },
  };
  assert.equal(offerPreview(world, "o-app", { into: "him" }).recipient, "Holdco Ltd");
  const sold = resolveBusinessOffer(world, { offerId: "o-app", decision: "accept", into: "him", date: "2016-01-12", player: "P" });
  assert.equal(sold.status, "accepted");
  const after = normalizeCharacter(sold.world.character).businesses;
  assert.equal(after.find((b) => b.name === "Holdco Ltd").bank, 1000000);
  assert.equal(after.find((b) => b.name === "Appco Ltd").stake, 80);
  assert.equal(sold.world.countryStats.P.customStats.fortune, 500, "not his pocket");
});
