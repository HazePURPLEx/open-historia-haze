// What a government needs him for (stateContracts.js). Run with: node --test src/runtime/stateContracts.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { feelingOf, sumsOf } from "./countrySums.js";
import { runDays } from "./countryDays.js";
import { acceptDeal, applyDealOps, readDealLines, dealText, fileDealReply, normalizeDeals, walkAway, withDeal, withDealsChanged, withDealsPaid } from "./deals.js";
import { gripOf } from "./grip.js";
import { contractParts, contractSaid, runsOn, stoppedBetween } from "./stateContracts.js";

const UK = "United Kingdom", ME = "Zed Smith", DAY = "2016-08-01";
const world = (deals = {}, { fortune = 5e6 } = {}) => ({
  person: { name: ME, home: UK, stats: [{ key: "fortune", label: "Fortune", kind: "money" }], values: { fortune } }, character: { identities: [], businesses: [] }, deals: normalizeDeals(deals),
  politicalActors: { schemaVersion: 1, byPolity: { [UK]: { government: { approval: 42, stability: 80, headOfGovernment: "David Cameron" }, parties: [] }, France: { government: { approval: 40, stability: 70, headOfGovernment: "Manuel Valls" }, parties: [] } } },
});
const LINES = `He'll sign it if you will.
[DEAL] add | with: Jeremy Hunt | about: meals and cleaning in every hospital | state: Britain | does: the NHS | size: huge
[DEAL] update | with: Jeremy Hunt | does: hospitals | size: huge | state: Britain
[DEAL] offer | with: Jeremy Hunt | from: them | amount: 2m | every: month`;
const offered = (w = world()) => fileDealReply(w, LINES, { date: DAY, player: ME }).world;
const signed = (w = offered()) => ({ ...w, deals: acceptDeal(w.deals, w.deals.deals[0].id, { date: DAY }) });
const run = (w, from, to) => runDays(w, { from, to, given: {} }).world;

test("a deal can be a government's: which country, what for, how big; a word it doesn't know is no contract", () => {
  assert.deepEqual(offered().deals.deals[0].state, { country: UK, does: "hospitals", size: "huge" });
  assert.deepEqual(contractSaid({ state: "France", does: "electricity" }), { country: "France", does: "power", size: "medium" });
  assert.equal(contractSaid({ state: "France", does: "the nurses" }), null);
  assert.equal(contractSaid({ does: "hospitals" }), null);
  assert.match(dealText(signed().deals.deals[0]), /for the government of United Kingdom: hospitals, huge, so while it runs they need him, and if he ends it they go short and their leader is blamed: SIGNED/);
});

test("nothing until he signs; then the country is the better for it for as long as it runs", () => {
  assert.deepEqual(contractParts(offered().deals, UK, DAY), {});
  const w = signed(), after = run(w, DAY, "2017-08-01"), without = run(world(), DAY, "2017-08-01");
  assert.deepEqual(contractParts(w.deals, UK, DAY), { services: 14 });
  assert.equal(runsOn(w.deals.deals[0], "2016-07-31"), false);
  assert.equal(sumsOf(after, UK).yours.services, 14);
  assert.ok(feelingOf(after, UK).support > feelingOf({ ...without, countrySums: sumsOf(without, UK) ? without.countrySums : [] }, UK).support);
});

test("they need him, and it is in his standing there", () => {
  const row = (w, country = UK) => gripOf(w, country, { date: DAY }).rows.find((one) => one.key === "hold");
  assert.equal(row(offered()).got, 0);
  assert.deepEqual([row(signed()).got, row(signed()).why], [14, ["They need you for their hospitals"]]);
  assert.equal(row(signed(), "France").got, 0);
  assert.equal(gripOf(signed(), UK, { date: DAY }).says, "Hardly anybody there has heard of you. The people running it have.");
});

test("if he stops, they go short for a while and the leader is blamed; one that runs its course ends quietly", () => {
  const w = run(signed(), DAY, "2017-02-01"), before = sumsOf(w, UK).now;
  const stopped = withDealsChanged(w, walkAway(w.deals, w.deals.deals[0].id, { date: "2017-02-01" }), "2017-02-01"), now = sumsOf(stopped, UK).now;
  assert.ok(now.services < before.services - 5 && now.leader < before.leader - 2, `${before.services} to ${now.services}, ${before.leader} to ${now.leader}`);
  assert.equal(sumsOf(stopped, UK).yours.services, undefined);
  const month = run(stopped, "2017-02-01", "2017-03-01");
  assert.equal(sumsOf(month, UK).yours.services, undefined);
  assert.ok(feelingOf(month, UK).support < feelingOf(w, UK).support);
  const talked = offered(), quiet = signed({ ...talked, deals: withDeal(talked.deals, { id: talked.deals.deals[0].id, ends: "2016-10-01" }) }), ran = run(quiet, DAY, "2016-12-01");
  assert.equal(sumsOf(ran, UK).yours.services, undefined);
  assert.deepEqual(sumsOf(ran, UK).log.filter((one) => /went short/.test(one.what)), []);
  // Told to his Advisor, it is the same.
  const told = fileDealReply(w, "Done.\n[DEAL] update | with: Jeremy Hunt | status: ended", { date: "2017-02-01", player: ME });
  assert.ok(sumsOf(told.world, UK).now.services < before.services - 5);
  assert.equal(told.world.deals.deals[0].status, "ended");
});

test("a loan goes out as he signs it and pays him from then on, and letting them off hurts nobody", () => {
  const lent = fileDealReply(world(), "[DEAL] add | with: Michel Sapin | state: France | does: loan | size: large\n[DEAL] offer | with: Michel Sapin | from: them | once: 1m | amount: 30k | every: month", { date: DAY, player: ME }).world;
  const w = { ...lent, deals: acceptDeal(lent.deals, lent.deals.deals[0].id, { date: DAY }) }, first = withDealsPaid(w, ME, DAY, "2016-09-01").world, money = (one) => Math.round(one.person.values.fortune);
  assert.ok(money(first) < 4.05e6 && money(first) > 4.02e6, String(money(first)));
  const later = withDealsPaid(first, ME, "2016-09-01", "2017-09-01").world;
  assert.ok(money(later) > money(first) + 3e5);
  assert.equal(sumsOf(run(w, DAY, "2016-09-01"), "France").yours.money, 8);
  assert.deepEqual(gripOf(w, "France", { date: DAY }).rows.find((one) => one.key === "hold").why, ["They owe you money"]);
  assert.equal(sumsOf(withDealsChanged(run(w, DAY, "2016-09-01"), walkAway(w.deals, w.deals.deals[0].id, { date: "2016-09-01" }), "2016-09-01"), "France").log.length, 0);
});

test("the same however the time is cut", () => {
  const w = signed(), whole = run(w, DAY, "2017-02-01"), cut = run(run(run(w, DAY, "2016-08-09"), "2016-08-09", "2016-11-20"), "2016-11-20", "2017-02-01");
  const near = (one) => Object.fromEntries(Object.entries(sumsOf(one, UK).now).map(([key, value]) => [key, Math.round(value * 1e6) / 1e6]));
  assert.deepEqual(near(whole), near(cut));
});

test("in a skip: one his Action ended leaves them short; one they pulled out of doesn't", () => {
  const w = signed(), after = (line) => applyDealOps(w.deals, readDealLines(line, { tagged: false }), { date: "2016-10-01", skip: true }).deals;
  const his = after("deal update | with: Jeremy Hunt | status: ended"), theirs = after("deal update | with: Jeremy Hunt | status: off");
  assert.deepEqual([his.deals[0].status, theirs.deals[0].status], ["ended", "off"]);
  assert.deepEqual(stoppedBetween(w.deals, his, "2016-10-01").map(({ stat, size }) => [stat, size]), [["services", "huge"], ["leader", "large"]]);
  assert.deepEqual(stoppedBetween(w.deals, theirs, "2016-10-01"), []);
});
