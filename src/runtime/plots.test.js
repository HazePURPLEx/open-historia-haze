/*! Open Historia — buying plots, building on them and what they bring, tested © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { normalizeCharacter, purseOf } from "./character.js";
import { buildOn, buyPlot, middleOf, plotPlan, plotPrice, plotRent, plotsOf, plotWorth, ratesAt, plotsChanged, saleOf, sellPlot, settleBuilding, settleRent } from "./plots.js";
import { plotsBlock } from "./plotsTold.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { PLOT_NUMBERS } from "./rules/numbers.js";
import { withRule } from "./rules/builtIn.js";

const PLAYER = "Rowan Marsh", DATE = "2026-08-03", LONDON = "United Kingdom|London", FORTUNE = 1e10;
const square = (x, y, size) => [x, y, x + size, y, x + size, y + size, x, y + size, x, y];
// (Kingsway and Kean Street, as the street map has it.)
const LAND = { id: "8383073:5578310", name: "Kingsway and Kean Street", place: LONDON, rings: [square(-13.29, -6712.84, 0.15)], m2: 7475, floor: 38594, open: false, high: 11 };
const world = (cash = FORTUNE, more = {}) => ({ character: normalizeCharacter({ cash }), ...more });
const money = (now) => purseOf(now, PLAYER).cash;
const near = (a, b, share = 0.05) => assert.ok(Math.abs(a - b) <= Math.abs(b) * share, `${a} is not near ${b}`);
const settlePlots = (now, player, from, to) => settleBuilding(settleRent(now, player, from, to), player, from, to);
const bought = (now = world()) => { const done = buyPlot(now, PLAYER, LAND, DATE); assert.equal(done.problem, ""); return done; };

test("the plot agreed with the owner comes to what was said: its price, its homes, half the time to build them, and what they bring", () => {
  const now = world(), rates = ratesAt(now, LAND, DATE);
  assert.ok(middleOf(LONDON, { lng: -0.12, lat: 51.52 }) > 0.95 && middleOf(LONDON, { lng: 1.5, lat: 51.5 }) === 0);
  near(plotPrice(LAND, rates), 361e6, 0.12);
  const ten = plotPlan(now, LAND, rates, { use: "homes", floors: 10 }), forty = plotPlan(now, LAND, rates, { use: "homes", floors: 40 });
  assert.equal(ten.units, 472);
  assert.equal(ten.people, 1086);
  near(ten.days, 31 * 30.4 / 2, 0.02);
  near(ten.cost, 154e6, 0.12); near(ten.worth, 320e6, 0.12); near(ten.rent, ten.worth * 0.04, 0.001);
  assert.ok(forty.worth - forty.cost - plotPrice(LAND, rates) > 2e8);
  assert.ok(plotPrice({ ...LAND, floor: 0, open: true }, rates) < 1e5);
});

test("everywhere in the world has a price", () => {
  for (const place of ["Nigeria|Lagos", "North Korea|Pyongyang", ""]) { const rates = ratesAt(world(), { place, rings: LAND.rings }, DATE); assert.ok(rates.floor > 0 && rates.build > 0, place); }
});

test("bought at the price said, out of his money; nothing happens where he hasn't enough", () => {
  const now = world(), price = plotPrice(LAND, ratesAt(now, LAND, DATE)), { world: after, id } = bought(now);
  assert.equal(money(after), FORTUNE - price);
  assert.deepEqual(plotsOf(after).map((one) => [one.id, one.paid, one.floor]), [[id, price, LAND.floor]]);
  const poor = world(100), tried = buyPlot(poor, PLAYER, LAND, DATE);
  assert.equal(tried.world, poor); assert.match(tried.problem, /don't have/);
  assert.equal(buyPlot(after, PLAYER, LAND, DATE).id, `${LAND.id}#2`);
});

test("building: paid as it goes up, ready on the day said, then rent; the same in one skip or many", () => {
  const { world: had, id } = bought(), begun = buildOn(had, id, { use: "homes", floors: 10 }, DATE).world, { build } = plotsOf(begun)[0];
  assert.equal(money(begun), money(had));
  assert.equal(plotRent(begun, plotsOf(begun)[0], ratesAt(begun, LAND, DATE)), 0);
  const month = settlePlots(begun, PLAYER, DATE, "2026-09-02");
  near(money(had) - money(month.world), (build.cost * 30) / build.days, 0.001);
  assert.equal(month.done.length, 0);
  let steps = begun, day = DATE, done = [];
  for (const next of ["2026-12-01", "2027-06-01", "2027-11-10", "2027-11-20", "2028-01-01"]) { const step = settlePlots(steps, PLAYER, day, next); steps = step.world; done.push(...step.done); day = next; }
  assert.deepEqual(done, [LAND.name]);
  const [row] = plotsOf(steps);
  assert.deepEqual([row.use, row.floors, row.units, row.build], ["homes", 10, 472, null]);
  const once = settlePlots(begun, PLAYER, DATE, "2028-01-01");
  assert.deepEqual([plotsOf(once.world)[0].units, once.done], [472, [LAND.name]]);
  near(money(once.world), money(steps), 0.001);
  near(plotWorth(steps, row, ratesAt(steps, LAND, day)), 320e6, 0.15);
});

test("out of money, the building waits and nothing of it is lost", () => {
  const { world: had, id } = bought(), begun = buildOn(had, id, { use: "offices", floors: 5 }, DATE).world, { build } = plotsOf(begun)[0], broke = { ...begun, character: normalizeCharacter({ cash: 1e6 }) };
  const after = settlePlots(broke, PLAYER, DATE, "2027-02-03");
  assert.deepEqual(after.waiting, [LAND.name]);
  assert.equal(money(after.world), 0);
  const row = plotsOf(after.world)[0];
  assert.equal(row.build.spent, 1e6);
  near(row.build.done, (1e6 / build.cost) * build.days, 0.001);
  const none = settlePlots(after.world, PLAYER, "2027-02-03", "2027-05-03");
  assert.deepEqual(plotsOf(none.world)[0].build, row.build);
});

test("sold for its worth; one being built on for its ground and what was spent", () => {
  const { world: had, id } = bought(), rates = ratesAt(had, LAND, DATE), price = plotPrice(LAND, rates);
  assert.equal(money(sellPlot(had, PLAYER, id, DATE).world), FORTUNE);
  assert.equal(plotsOf(sellPlot(had, PLAYER, id, DATE).world).length, 0);
  const begun = settlePlots(buildOn(had, id, { use: "homes", floors: 10 }, DATE).world, PLAYER, DATE, "2026-10-02").world, row = plotsOf(begun)[0];
  assert.ok(row.build.spent > 0 && saleOf(begun, row, rates) > row.build.spent && saleOf(begun, row, rates) < price);
});

test("every one of its numbers is the player's to change or delete", () => {
  const plan = (now) => { const rates = ratesAt(now, LAND, DATE); return JSON.stringify([rates, plotPlan(now, LAND, rates, { use: "homes", floors: 10 }), plotPrice(LAND, rates)]); }, usual = plan(world());
  for (const { id, usual: number } of PLOT_NUMBERS) if (!["n-plot-tallest", "n-plot-part", "n-plot-country"].includes(id)) for (const said of [String(number * 2), ""]) {
    const now = plan({ ...world(), builtInRules: withRule({}, id, said) });
    assert.ok(!/null|NaN|Infinity/.test(now), `${id} ${said}: ${now}`);
    if (id !== "n-plot-open" || said) assert.notEqual(now, usual, `${id} "${said}"`);
  }
});

test("the most floors are the player's to change, and to do without", () => {
  const floors = (rules) => { const had = { ...bought().world, builtInRules: rules }; return plotsOf(buildOn(had, LAND.id, { use: "homes", floors: 5000 }, DATE).world)[0].build.floors; };
  assert.deepEqual([floors({}), floors(withRule({}, "n-plot-tallest", "40")), floors(withRule({}, "n-plot-tallest", ""))], [1000, 40, 5000]);
});

test("what an identity of his buys is that identity's: it pays the builders, and has the rent and the price", () => {
  const start = { character: normalizeCharacter({ cash: 1000, identities: [{ id: "emp", name: "The Emperor", status: "active", fortune: 1e9, cash: 0 }], wearing: "emp" }) }, his = (now) => now.character.identities[0].fortune;
  const { world: had, id, problem } = buyPlot(start, PLAYER, LAND, DATE);
  assert.equal(problem, "");
  assert.equal(plotsOf(had)[0].of, "emp");
  const himself = { ...had, character: normalizeCharacter({ ...had.character, wearing: "" }) }, rented = settleRent(himself, PLAYER, DATE, "2027-08-03");
  assert.ok(his(rented) > his(had) + 1e7);
  assert.equal(money(rented), 1000);
  const begun = settleBuilding(buildOn(himself, id, { use: "homes", floors: 10 }, DATE).world, PLAYER, DATE, "2026-10-02").world;
  assert.ok(his(begun) < his(had) && money(begun) === 1000);
  const sold = sellPlot(himself, PLAYER, id, DATE).world;
  assert.ok(his(sold) > his(had) + 3e8 && money(sold) === 1000);
  assert.equal(plotsBlock(himself, DATE, { skip: true }), "");
  assert.match(plotsBlock(himself, DATE), /Kingsway/);
});

test("the page of what changed says what is ready, and what stopped for want of money", () => {
  const { world: had, id } = bought(), begun = buildOn(had, id, { use: "homes", floors: 10 }, DATE).world, broke = { ...begun, character: normalizeCharacter({ cash: 1e6 }) };
  const said = (from, to) => plotsChanged(from, settlePlots(from, PLAYER, DATE, to).world, { from: DATE, to });
  assert.deepEqual(said(begun, "2026-09-03"), []);
  assert.deepEqual(said(begun, "2028-08-03"), ["Homes are ready: Kingsway and Kean Street."]);
  assert.deepEqual(said(broke, "2026-09-03"), ["Building stopped, as the money ran out: Kingsway and Kean Street."]);
});

test("Undo takes back buying and building, exactly", () => {
  const start = world(), one = bought(start), told = withRecordChange(start, one.world, { source: "You (The map)", date: DATE, round: 1, player: PLAYER });
  assert.match(told.recordChanges.at(-1).notes.join(), /Bought a plot: Kingsway and Kean Street/);
  const built = withRecordChange(told, buildOn(told, one.id, { use: "homes", floors: 10 }, DATE).world, { source: "You (The map)", date: DATE, round: 1, player: PLAYER });
  const back = undoRecordChange(built, built.recordChanges.at(-1).id, { player: PLAYER }), first = back.world || back;
  assert.deepEqual(plotsOf(first), plotsOf(told));
  const all = undoRecordChange(first, first.recordChanges[0].id, { player: PLAYER }), end = all.world || all;
  assert.equal(plotsOf(end).length, 0);
  assert.equal(money(end), FORTUNE);
});

test("the AI reads the line the owner said yes to for each plot, and nothing while he has none", () => {
  const HEAD = "Land he owns (the game keeps it; don't change it or its money):", ready = { ...LAND, paid: 356e6, since: DATE, use: "homes", floors: 10, units: 472, floor: 44850, build: null };
  assert.equal(plotsBlock(world(), DATE), "");
  const told = (plot) => plotsBlock({ ...world(), plots: [plot] }, DATE).split("\n"), money = "£[\\d.]+ million";
  assert.equal(told(ready)[0], HEAD);
  assert.match(told(ready)[1], new RegExp(`^- Kingsway and Kean Street, London: 0\\.7 hectares\\. Homes, 10 floors, 472 homes\\. Worth ${money}, rent ${money} a year\\.$`));
  const field = { ...ready, name: "Leeds Road and Long Lane", place: "United Kingdom|Yorkshire", m2: 200_000, floor: 0, open: true, use: "", floors: 0, units: 0 };
  assert.equal(told({ ...field, build: { use: "offices", floors: 4, cost: 1e6, days: 100, spent: 0, done: 0, began: DATE } })[1], "- Leeds Road and Long Lane, Yorkshire: 20 hectares. Offices being built, 4 floors, ready November 2026.");
  assert.match(told(field)[1], /^- Leeds Road and Long Lane, Yorkshire: 20 hectares\. Worth £[\d.,]+(?: million)?\.$/);
});
