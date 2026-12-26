/*! Open Historia — his suppliers by chat, by an Action and as the AI is told of them: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/turf/suppliersTold.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { buyGround } from "./ground.js";
import { SUPPLIERS } from "./supplierList.js";
import { advisorSuppliers, skipSuppliers, splitSupplierLines, supplierBlock, supplierSaid, withSupplierOrders } from "./suppliersTold.js";
import { buyOut, dealWith, fightSupplier, meetSupplier, settleSuppliers, suppliersOf } from "./suppliers.js";
import { bossBlock, fileStreetsReply, streetsBlock } from "./told.js";
import { hireDealer, settleTrade } from "./trade.js";

const date = "2016-01-01", to = "2016-01-31";
const world = (cash = 1e7) => ({ character: { cash, turf: [], rivals: [] } });
const start = (cash) => hireDealer(buyGround(world(1e7), "p", { gang: "gasworks-firm", area: "hackney", date }).world, "p", { id: "a", area: "hackney", drug: "cocaine", date }).world;
const row = (w, id) => suppliersOf(w).find((one) => one.id === id), cashOf = (w) => w.character.cash;
const say = (w, ...lines) => fileStreetsReply(w, ["Done.", ...lines.map((line) => `[LEDGER] streets | ${line}`)].join("\n"), { player: "p", date });
const act = (...lines) => splitSupplierLines(lines, { events: [{ date: "2016-01-10", impacts: { actionIds: ["a1"] } }], orders: ["a1", "a2"], from: date, to });

test("nothing is told till he holds streets or has met one", () => {
  assert.equal(streetsBlock(world()), ""); assert.equal(streetsBlock(world(), { skip: true, orders: true }), ""); assert.equal(advisorSuppliers({}), "");
  const met = meetSupplier(world(), "india", date).world;
  for (const { name } of SUPPLIERS) { assert.ok(advisorSuppliers(met).includes(name)); assert.ok(advisorSuppliers(start()).includes(name)); }
  assert.equal(skipSuppliers(met), "", "nor in a skip, till he deals with one"); assert.match(skipSuppliers(met, { orders: true }), /supplier \| do: meet/);
});
test("a skip is told in a line whom he deals with and how it stands", () => {
  let w = dealWith(start(), "colombia", date).world; w = fightSupplier(w, { id: "mexico", date }).world; w = buyOut(w, "p", { id: "morocco", date }).world;
  assert.equal(skipSuppliers(w), `His drugs come from: Ximena Arbeláez (a deal), Ignacio Belmar (met, no deal; he wins the business on ${row(w, "mexico").fight.due}), Samira Benyaz (his business). The game pays it.`);
});
test("by chat he meets one, makes a deal, gets a better one, ends it, buys and fights, as the page would", () => {
  const one = say(start(), "do: deal | where: Ximena Arbelaez", "do: meet | where: Ignacio", "do: better | where: Ximena");
  assert.equal(one.reply, "Done."); assert.equal(one.changed, true); assert.equal(row(one.world, "colombia").better, date); assert.equal(row(one.world, "mexico").met, date); assert.ok(one.notes.includes("Streets: A deal with Ximena Arbeláez"));
  const two = say(one.world, "do: cut | where: Ximena Arbeláez", "do: buy | where: Samira Benyaz", "do: run | where: Samira Benyaz | what: Dan Cole", "do: fight | where: Lotte Hazelhof");
  assert.equal(row(two.world, "colombia").deal, ""); assert.equal(cashOf(one.world) - cashOf(two.world), row(two.world, "morocco").price); assert.equal(row(two.world, "morocco").runBy, "Dan Cole"); assert.ok(row(two.world, "netherlands").fight);
  const three = say(two.world, "do: stop | where: Lotte Hazelhof", "do: run | where: Samira Benyaz | what: Samira"); assert.equal(row(three.world, "netherlands").fight, null); assert.equal(row(three.world, "morocco").runBy, "");
});
test("what the page wouldn't do by chat is said in the reply, and nothing changes", () => {
  const poor = { ...start(), character: { ...start().character, cash: 5 } }, done = say(poor, "do: buy | where: Ximena Arbeláez", "do: better | where: Ilir Dragusha", "do: deal | where: Nobody Known");
  assert.equal(done.changed, false); assert.match(done.reply, /Not done: Ximena Arbeláez\./); assert.match(done.reply, /Make a deal with them first/); assert.match(done.reply, /called Nobody Known/);
  assert.equal(fileStreetsReply(poor, "Ximena Arbeláez would give you a deal.", { player: "p", date }).changed, false, "and nothing is read from what is only said");
});
test("a name or either half of it is that supplier, and no two share one", () => {
  for (const { name, id } of SUPPLIERS) for (const said of [name, ...name.split(" ")]) assert.equal(supplierSaid(said).id, id);
  assert.equal(supplierSaid(""), null); assert.equal(supplierSaid("Hackney"), null);
});
test("an Action happens as he wrote it, on the day of its event", () => {
  const { orders, rest, refused } = act("supplier | do: buy | who: Ximena Arbeláez | paid: £500,000 | action: a1", "supplier | do: better | who: Ilir Dragusha | action: a1", "supplier | do: take | who: Lotte Hazelhof | action: a1", "supplier | do: deal | who: Samira Benyaz | action: a2", "supplier | do: sing | who: Samira Benyaz | action: a1", "health | x");
  assert.deepEqual(rest, ["health | x"]); assert.deepEqual(refused.map((one) => one.his), [false, true]); assert.equal(orders.length, 3);
  const w = start(), now = withSupplierOrders(w, "p", orders);
  assert.equal(row(now, "colombia").his, "2016-01-10"); assert.equal(cashOf(w) - cashOf(now), 500000, "his figure, not the page's"); assert.equal(row(now, "albania").better, "2016-01-10"); assert.equal(row(now, "netherlands").his, "2016-01-10");
  const poor = { ...w, character: { ...w.character, cash: 5 } }; assert.equal(row(withSupplierOrders(poor, "p", orders), "colombia").his, "2016-01-10"); assert.equal(cashOf(withSupplierOrders(poor, "p", orders)), 5);
  assert.equal(cashOf(w) - cashOf(withSupplierOrders(w, "p", act("supplier | do: buy | who: Samira Benyaz | action: a1").orders)), 350000, "with no figure of his, its price");
});
test("a deal an Action ends still pays for the period, and a fight one begins is won in it", () => {
  const w = dealWith(start(), "colombia", date).world, cut = act("supplier | do: cut | who: Ximena Arbeláez | action: a1").orders, before = withSupplierOrders(w, "p", cut);
  assert.equal(before, w); assert.deepEqual(settleTrade(before, date, to).payments, settleTrade(w, date, to).payments); assert.equal(row(withSupplierOrders(w, "p", cut, { ending: true }), "colombia").deal, "");
  const fought = settleSuppliers(withSupplierOrders(w, "p", act("supplier | do: fight | who: Arjun Pillathil | action: a1").orders), to).world; assert.ok(row(fought, "india").his > "2016-01-10");
});
test("in a chat with him a supplier knows what they have with him; a gang's boss is told as before", () => {
  assert.match(supplierBlock(world(), "Samira Benyaz", { leader: "Nat" }), /You sell weed and Viagra from Tangier.*Nat has no deal with you/); assert.match(bossBlock(buyOut(start(), "p", { id: "morocco", date }).world, "Samira Benyaz", { leader: "Nat" }), /Nat's now, and you run it/);
  assert.equal(supplierBlock(world(), "Somebody Else"), ""); assert.match(bossBlock(world(), "Frankie Pell"), /You run The Dockmen/);
});
