import test from "node:test";
import assert from "node:assert/strict";
import { SECTORS, priceOn, registryOf, searchIssuers, seededUniverse } from "./marketRegistry.js";
import { businessCommand, enterpriseOf, ensureMarket, quoteOf, settleEnterprise, withMarketLines } from "./enterprise.js";
import { executeAdvisorCommand } from "./advisorCommands.js";
import { fortuneOf } from "./character.js";
import { listedAsVenture } from "./firmsForSale.js";
import { undoRecordChange } from "./recordChanges.js";
import { whereSaid } from "./regions/whereSaid.js";
import { provinceOfBranch, staffAbroad } from "./ventureAbroad.js";

const date = "2016-01-06";
const ctx = { player: "P1", date, round: 1, chief: true };
const fresh = () => ({ countryStats: { P1: { customStats: { fortune: 20000 } } }, character: { businesses: [] } });

test("one demonstration universe a campaign: eight sectors, several competitors each, the same every time", () => {
  const universe = seededUniverse("P1|2016-01-06", date);
  assert.ok(new Set(universe.map((row) => row.sector)).size >= 6);
  for (const sector of SECTORS) assert.ok(universe.filter((row) => row.sector === sector.key).length >= 2, sector.key);
  assert.deepEqual(seededUniverse("P1|2016-01-06", date), universe);
  assert.equal(new Set(universe.map((row) => row.ticker)).size, universe.length);
  const world = ensureMarket(fresh(), "P1", date);
  const registry = registryOf(enterpriseOf(world));
  assert.ok(registry.issuers.some((row) => row.id === "northstar" && row.provenance === "legacy"));
  // Made once: asking again keeps the same registry.
  assert.equal(ensureMarket(world, "P1", date), world);
});

test("search by company, ticker, sector or place; an invented name buys nothing", () => {
  const world = ensureMarket(fresh(), "P1", date);
  const e = enterpriseOf(world);
  const robotics = searchIssuers(e, "robotics", { date });
  assert.ok(robotics.length >= 3);
  assert.ok(searchIssuers(e, robotics[1].ticker, { date }).some((row) => row.id === robotics[1].id));
  const invented = executeAdvisorCommand(world, "Buy 10 Zorblax Dynamics at up to £50", { ...ctx, id: "x1" });
  assert.match(invented.text, /No listed company called Zorblax Dynamics/);
  assert.equal(fortuneOf(invented.world, "P1"), 20000);
  assert.match(executeAdvisorCommand(world, "Search the market for robotics", { ...ctx, id: "q" }).text, /Simulated prices/);
});

test("prices come from dated drivers: repeatable, a shock hits exposed manufacturers only, and never early", () => {
  const world = ensureMarket(fresh(), "P1", date);
  const registry = registryOf(enterpriseOf(world));
  const robot = registry.issuers.find((row) => row.sector === "robotics" && !row.model);
  const bank = registry.issuers.find((row) => row.sector === "banking");
  assert.deepEqual(priceOn(registry, robot, "2016-03-01"), priceOn(registry, robot, "2016-03-01"));
  assert.equal(priceOn(registry, robot, "2016-03-01").drivers.length, 2);
  const shocked = withMarketLines(world, "P1", "2016-02-01", ["[MARKET] shock | sector: robotics | effect: -20% | until: 2016-06-01 | text: a supplier fire"]).world;
  const after = registryOf(enterpriseOf(shocked));
  assert.ok(priceOn(after, robot, "2016-03-01").price < priceOn(registry, robot, "2016-03-01").price);
  assert.equal(priceOn(after, bank, "2016-03-01").price, priceOn(registry, bank, "2016-03-01").price);
  // A date before the shock sees nothing of it.
  assert.equal(priceOn(after, robot, "2016-01-20").price, priceOn(registry, robot, "2016-01-20").price);
});

test("a third company listed in play: bought by chat, reloaded, sold in the panel, a dividend paid once, undo and a rename", () => {
  let world = ensureMarket(fresh(), "P1", date);
  world = withMarketLines(world, "P1", date, ["[MARKET] list | name: Halden Robotics | sector: robotics | price: 4.00 | shares: 20000000"]).world;
  assert.ok(quoteOf(world, "Halden Robotics", date).tradable);
  const price = quoteOf(world, "Halden Robotics", date).price;
  const bought = executeAdvisorCommand(world, "Buy 1000 Halden Robotics at up to £10", { ...ctx, id: "buy1" });
  assert.match(bought.text, /Bought 1000 Halden Robotics/);
  assert.equal(fortuneOf(bought.world, "P1"), 20000 - (price * 1000) / 100);
  // Undo the chat order: the cash and the shares come back as they were.
  const undone = undoRecordChange(bought.world, "buy1").world;
  assert.equal(fortuneOf(undone, "P1"), 20000);
  // Reloaded, then a quarter passes: one dividend, paid once.
  let reloaded = JSON.parse(JSON.stringify(bought.world));
  const skipped = settleEnterprise(reloaded, date, "2016-04-10");
  const holding = enterpriseOf(skipped).market.find((row) => row.name === "Halden Robotics");
  assert.ok(holding.dividends > 0);
  assert.equal(settleEnterprise(skipped, date, "2016-04-10"), skipped);
  // A stale quote moves nothing.
  assert.throws(() => businessCommand(skipped, "P1", "2016-04-10", { type: "market", id: "stale", issuer: holding.id, side: "sell", units: 100, date: holding.date, price: holding.price + 1, limit: 1 }));
  // Renamed: the same holding, found by its new name; sold from the panel.
  const renamed = withMarketLines(skipped, "P1", "2016-04-10", ["[MARKET] rename | name: Halden Robotics | to: Halden Automation"]).world;
  const q = quoteOf(renamed, "Halden Automation", "2016-04-10");
  assert.equal(q.id, holding.id);
  assert.equal(q.held, 1000);
  const m = enterpriseOf(renamed).market.find((row) => row.id === holding.id);
  const sold = businessCommand(renamed, "P1", "2016-04-10", { type: "market", id: "sell1", issuer: m.id, side: "sell", units: 1000, date: m.date, price: m.price, limit: 1 });
  const cashAfter = fortuneOf(sold, "P1");
  assert.equal(Math.round(cashAfter * 100), Math.round(fortuneOf(renamed, "P1") * 100) + m.price * 1000);
  assert.equal(enterpriseOf(sold).market.find((row) => row.id === m.id).units, 0);
});

test("each company is in a country, known to the map: about half in Britain, the rest all over the world, and a second of a name in Britain", () => {
  for (const seed of ["P1|2016-01-06", "a", "b"]) {
    const where = seededUniverse(seed, date).map((row) => ({ ...whereSaid(row.location), row }));
    for (const { country, row } of where) {
      assert.ok(country && row.location.endsWith(country), row.location);
      assert.ok(provinceOfBranch(listedAsVenture({ ...row, owner: row.name }, "acq", date)), `${row.location} is on the map`);
    }
    const home = where.filter(({ country }) => country === "United Kingdom").length;
    assert.ok(home >= 12 && home <= 34, `${home} at home`);
    assert.ok(new Set(where.map(({ country }) => country)).size >= 8);
  }
  for (const sector of SECTORS) assert.equal(sector.at.length, sector.words.length, sector.key);
});

test("one abroad taken over is his there, with its people; the companies of a market already made stay where they were", () => {
  const rich = { ...fresh(), countryStats: { P1: { customStats: { fortune: 5e10 } } }, person: { home: "United Kingdom" } };
  const world = ensureMarket(rich, "P1", date), issuer = registryOf(enterpriseOf(world)).issuers.find((row) => row.id.startsWith("sim-") && whereSaid(row.location).country !== "United Kingdom");
  const { country } = whereSaid(issuer.location);
  assert.ok(searchIssuers(enterpriseOf(world), country, { date }).some((row) => row.id === issuer.id), "found by its country");
  const w = businessCommand(world, "P1", date, { id: "t", type: "takeover", issuer: issuer.id, premium: 0.3 }), firm = w.ventures.ventures.find((row) => row.name === issuer.name);
  assert.equal(firm.country, country);
  assert.ok(staffAbroad(w.ventures, "United Kingdom")[country] === firm.staff && firm.staff > 0);
  // By any name the game knows a country by.
  assert.deepEqual(searchIssuers(enterpriseOf(world), "Britain", { date }).map((row) => row.id), searchIssuers(enterpriseOf(world), "United Kingdom", { date }).map((row) => row.id));
  // Sold, it goes with its people; closed, nobody works there.
  const after = (status) => settleEnterprise({ ...w, character: { ...w.character, businesses: w.character.businesses.flatMap((row) => (row.name !== issuer.name ? [row] : status ? [{ ...row, status }] : [])) } }, date, "2016-02-06").ventures;
  assert.ok(settleEnterprise(w, date, "2016-02-06").ventures.ventures.some((row) => row.name === issuer.name && row.stage !== "closed"));
  for (const status of ["sold", ""]) assert.ok(!after(status).ventures.some((row) => row.name === issuer.name));
  assert.equal(after("closed").ventures.find((row) => row.name === issuer.name).stage, "closed");
  // One from before: a town with no country said.
  const old = JSON.parse(JSON.stringify(world));
  for (const row of registryOf(enterpriseOf(old)).issuers) row.location = "Leeds";
  assert.ok(registryOf(enterpriseOf(ensureMarket(old, "P1", date))).issuers.every((row) => row.location === "Leeds"));
});
