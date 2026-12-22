// A holding company is worth what it owns (character.js withHoldingWorths). Invented test data only.
import test from "node:test";
import assert from "node:assert/strict";
import { netWorthOf, normalizeCharacter, withCompanyWorths, withHoldingWorths } from "./character.js";
import { floatCompany, settleInvestors, tradeShares } from "./investors.js";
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

// The review of 21 December: what the first version got wrong.
const richWorld = (businesses, fortune = 1000) => ({ countryStats: { P: { customStats: { fortune } } }, character: { settings: { fortuneStat: "fortune" }, ...withHoldingWorths({ businesses }) }, ventures: { ventures: [] }, deals: {} });

test("his wealth counts what a holding owns once, and an account under it at his share through it", () => {
  const worth = netWorthOf({ businesses: [firm("Holdco Ltd", 0, { stake: 80, bank: 1000 }), firm("Appco Ltd", 10000000, { parent: "Holdco Ltd", stake: 90, bank: 2000 })] }, 500);
  assert.equal(worth.businesses, 7200000, "80% of the holding, which is worth 90% of Appco");
  assert.equal(worth.accounts, 800 + 2000 * 0.72);
  assert.equal(worth.total, 500 + 7200000 + 800 + 1440);
  assert.equal(netWorthOf({ businesses: [firm("One Ltd", 100), firm("Two Ltd", 200, { stake: 50 })] }, 0).businesses, 200, "companies side by side: as before");
});

test("a company in a secret identity's name is never part of one in his own", () => {
  const c = withHoldingWorths({ identities: [{ name: "Nightjar" }], businesses: [firm("Holdco Ltd", 5000), firm("Hidden Ltd", 3000000, { parent: "Holdco Ltd", heldBy: "Nightjar" })] });
  assert.equal(valueOf(c, "Holdco Ltd"), 5000);
});

test("a worth set below what it holds stays as it was set", () => {
  const c = withHoldingWorths(tree());
  const set = { businesses: normalizeCharacter(c).businesses.map((b) => (b.name === "Holdco Ltd" ? { ...b, value: 9000000 } : b)) };
  assert.equal(valueOf(withHoldingWorths(set), "Holdco Ltd"), 9000000);
});

test("a listed holding: a year of prices moving never makes it worth more than it owns", () => {
  let world = floatCompany(richWorld([firm("Holdco Ltd", 0), firm("Appco Ltd", 10000000, { parent: "Holdco Ltd" })]), "Holdco Ltd", 20, { date: "2016-01-01", player: "P", into: "company" });
  let day = "2016-01-01";
  for (let month = 2; month <= 12; month += 1) {
    const to = `2016-${String(month).padStart(2, "0")}-01`;
    const c = normalizeCharacter(world.character);
    world = { ...world, character: { ...c, businesses: c.businesses.map((b) => (b.name === "Appco Ltd" ? { ...b, value: Math.round(b.value * 1.01) } : b)) } };
    world = settleInvestors(withCompanyWorths(world, { date: to }).world, day, to, { before: world }).world;
    day = to;
    const [listed] = world.deals.floats;
    assert.equal(listed.base, valueOf(world.character, "Appco Ltd"), `its worth by what it owns, ${to}`);
    assert.equal(listed.marked, valueOf(world.character, "Holdco Ltd"));
  }
});

test("shares of a listed company under a holding are the holding's to sell and buy, and its worth moves at once", () => {
  const start = floatCompany(richWorld([firm("Holdco Ltd", 0, { bank: 100 }), firm("Appco Ltd", 10000000, { parent: "Holdco Ltd" })]), "Appco Ltd", 20, { date: "2016-01-01", player: "P", into: "him" });
  assert.equal(normalizeCharacter(start.character).businesses[0].bank, 2000100, "the float paid the holding");
  assert.equal(valueOf(start.character, "Holdco Ltd"), 8000000);
  const sold = tradeShares(start, "Appco Ltd", -10, { date: "2016-01-02", player: "P" });
  assert.equal(normalizeCharacter(sold.character).businesses[0].bank, 3000100);
  assert.equal(valueOf(sold.character, "Holdco Ltd"), 7000000);
  assert.equal(tradeShares(sold, "Appco Ltd", 30, { date: "2016-01-03", player: "P" }) === sold, false, "it can afford 30% back with exactly that");
  assert.equal(sold.countryStats.P.customStats.fortune, 1000, "his own money never moved");
});

test("a holding that keeps no account has no money apart from his: he is paid", () => {
  const world = { ...richWorld([firm("Holdco Ltd", 0, { account: false }), firm("Appco Ltd", 10000000, { parent: "Holdco Ltd" })]), deals: { offers: [{ id: "o", kind: "slice", who: "Example Capital", what: "Appco Ltd", percent: 10, money: 5000, status: "offered", date: "2016-01-10", until: "2016-02-09", basis: "company" }] } };
  const sold = resolveBusinessOffer(world, { offerId: "o", decision: "accept", into: "him", date: "2016-01-12", player: "P" });
  assert.equal(sold.status, "accepted");
  assert.equal(sold.world.countryStats.P.customStats.fortune, 6000);
});
