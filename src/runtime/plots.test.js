/*! Open Historia — buying plots, building on them and what they bring, tested © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { normalizeCharacter, purseOf } from "./character.js";
import { buildOn, buyPlot, middleOf, plotPlan, plotPrice, plotRent, plotsOf, plotWorth, ratesAt, saleOf, sellPlot, settlePlots } from "./plots.js";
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
  for (const { id, usual: number } of PLOT_NUMBERS) for (const said of [String(number * 2), ""]) {
    const now = plan({ ...world(), builtInRules: withRule({}, id, said) });
    assert.ok(!/null|NaN|Infinity/.test(now), `${id} ${said}: ${now}`);
    if (id !== "n-plot-open" || said) assert.notEqual(now, usual, `${id} "${said}"`);
  }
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
