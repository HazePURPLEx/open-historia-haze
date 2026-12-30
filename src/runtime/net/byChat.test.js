/*! Open Historia — the Net by chat, by an Action, and as the AI is told of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf } from "../character.js";
import { runDays } from "../countryDays.js";
import { sumsOf } from "../countrySums.js";
import { addGameDays } from "../gameDates.js";
import { siphonMonth } from "./banks.js";
import { bordersAre } from "./borders.js";
import { fileNetReply, splitNetLines } from "./byChat.js";
import { advisorNetBlock, skipNetBlock } from "./forAi.js";
import { netMoved, normalizeNet, withNetOrders } from "./kept.js";
import { MONTH, SYSTEMS } from "./numbers.js";
import { settleNet } from "./program.js";
import { settleUses } from "./works.js";

const HIM = "Zed Smith", DAY = "2017-07-15", when = { date: DAY, player: HIM };
const all = (use) => Object.fromEntries(SYSTEMS.map((system) => [system, use]));
const start = (countries = [], sites = 1) => ({
  person: { name: HIM, home: "United Kingdom", values: { fortune: 1000 }, stats: [{ key: "fortune", name: "Fortune" }] }, character: { settings: { fortuneStat: "fortune" }, ais: [{ id: "c", name: "Atlas", tier: "core", count: 1 }] },
  countryStats: { [HIM]: { customStats: { fortune: 1000 } } },
  politicalActors: { byPolity: Object.fromEntries(["United Kingdom", "Spain", "France", "Egypt"].map((name) => [name, { polityName: name, government: { approval: 50, stability: 60 } }])) },
  net: { on: DAY, ais: ["c"], sites: Array.from({ length: sites }, (_, n) => ({ id: `site-${n + 1}`, town: "London", country: "United Kingdom", lng: 0, lat: 51.5, since: DAY })), countries: countries.map((one) => ({ held: all(""), coming: [], notice: 0, caught: null, ...one })) },
});
const rowOf = (world, name) => normalizeNet(world.net).countries.find((one) => one.name === name);
const file = (world, line) => fileNetReply(world, `Done.\n${line}`, when);

test("\"banks and power\" are two of its systems, whatever the country is called", () => {
  const done = file(start(), "[NET] do: take | where: Holland | what: the banks and power.");
  assert.deepEqual([done.reply, rowOf(done.world, "Netherlands").coming.map(({ system }) => system)], ["Done.", ["banks", "power"]]);
});

test("a line of his Advisor's does what the button would, and is taken out of the reply", () => {
  const done = file(start(), "[NET] do: take | where: France | what: banks, power");
  assert.equal(done.reply, "Done."); assert.equal(done.changed, true);
  assert.deepEqual(rowOf(done.world, "France").coming.map(({ system, done: day }) => [system, day]), [["banks", "2017-07-18"], ["power", "2017-07-18"]]);
  assert.deepEqual(done.notes, ["France: breaking into banks and power, done on 18 July 2017"]);
  const siphon = file(start([{ name: "Spain" }]), "**[NET]** do: siphon | where: Spain | what: banks");
  assert.equal(rowOf(siphon.world, "Spain").held.banks, "siphon");
  const chaos = file(start([{ name: "Spain" }]), "[NET] do: chaos | where: Spain | what: all | claimed");
  assert.ok(Object.values(rowOf(chaos.world, "Spain").held).every((use) => use === "chaos")); assert.equal(rowOf(chaos.world, "Spain").claimed, true);
  assert.ok(chaos.notes.includes("Spain: you said it was you")); assert.equal(rowOf(file(chaos.world, "[NET] do: stop | where: Spain").world, "Spain").held.banks, "");
});
test("what the card would refuse is refused by chat, and the reply says why", () => {
  assert.equal(file(start([], 0), "[NET] do: take | where: France | what: all").reply, "Done.\n\nFrance, on the Net: You need more servers.");
  assert.equal(file(start(), "[NET] do: siphon | where: France | what: banks").reply, "Done.\n\nFrance, on the Net: You don't hold that.");
  for (const line of ["[NET] do: take | where: Atlantis | what: banks", "[NET] do: melt | where: France | what: banks", "[NET] do: take | where: France | what: trains"]) { const done = file(start(), line); assert.equal(done.changed, false, line); assert.notEqual(done.reply, "Done.", line); }
  const plain = "He talks of the net | do: take | where: France."; assert.deepEqual(fileNetReply(start(), plain, when).reply, plain);
});
test("a country beside one that is all his takes half the days by chat as well, once the map has said who borders whom", () => {
  bordersAre(new Map([["France", new Set(["Spain", ""])]]));
  assert.equal(rowOf(file(start([{ name: "Spain" }]), "[NET] do: take | where: France | what: banks").world, "France").coming[0].done, "2017-07-17");
  bordersAre(new Map());
});
test("a control is pointed at names: who is frozen, which cities are dark, and what the headlines are for", () => {
  const point = (what, at) => { const done = file(start([{ name: "Spain" }]), `[NET] do: control | where: Spain | what: ${what} | at: ${at}`); return [rowOf(done.world, "Spain").at?.[what] || [], done.reply.replace(/^Done\.\s*/, "")]; };
  assert.deepEqual(point("banks", "Mariano Rajoy, Felipe VI"), [["Mariano Rajoy", "Felipe VI"], ""]);
  assert.deepEqual(point("power", "madrid"), [["Madrid"], ""]);
  assert.deepEqual(point("cameras", "Madrid, Gotham"), [["Madrid"], "Nothing in Spain on the Net is called Gotham."]);
  assert.deepEqual(point("news", "against"), [["Less support for its government"], ""]);
});

const event = (id, date) => ({ date, impacts: { actionIds: [id] } });
const split = (world, lines, events = [event("a1", "2017-07-25")], to = addGameDays(DAY, 40)) => splitNetLines(world, lines, { events, orders: ["a1", "a2"], from: DAY, to });
test("in a skip only an Action of his that was carried out does anything there", () => {
  const { orders, rest, refused } = split(start(), ["net | do: siphon | where: France | what: banks | action: a1", "net | do: chaos | where: Egypt | what: all", "net | do: take | where: Egypt | what: all | action: a2", "net | do: take | where: Atlantis | action: a1", "circle update | name: Ann | role: spy"]);
  assert.deepEqual(orders.map(({ date, do: does, country, systems }) => [date, does, country, systems]), [["2017-07-25", "siphon", "France", ["banks"]]]);
  assert.deepEqual(rest, ["circle update | name: Ann | role: spy"]); assert.deepEqual(refused.map(({ his }) => his), [false, false, true]);
});
// A skip as the game has it (gameplay.js), with his Actions in it.
const skip = (world, from, days, orders = []) => {
  const to = addGameDays(from, days), began = withNetOrders(world, orders, from), settled = settleNet(began, HIM, from, to, { unseen: true }), used = settleUses(settled.world, HIM, from, to, { before: began });
  return JSON.parse(JSON.stringify(runDays(used.world, { from, to, at: world, given: { net: orders }, wars: false }).world));
};
test("an Action happens as he wrote it, whatever the days and the servers say, from the day of its event", () => {
  const world = start([], 0), { orders } = split(world, ["net | do: siphon | where: Spain | what: banks | action: a1"]), after = skip(world, DAY, 40, orders), row = rowOf(after, "Spain");
  assert.equal(row.held.banks, "siphon"); assert.equal(after.net.orders, undefined);
  assert.equal(fortuneOf(after, HIM) - 1000, Math.round(siphonMonth(world, "Spain") / MONTH) * 30, "thirty of the forty days");
  // The same skip cut where the Action happens, and once more after it.
  const cut = skip(skip(skip(world, DAY, 10, orders), "2017-07-25", 12), addGameDays(DAY, 22), 18);
  assert.deepEqual(cut.net, after.net); assert.equal(fortuneOf(cut, HIM), fortuneOf(after, HIM)); assert.deepEqual(sumsOf(cut, "Spain"), sumsOf(after, "Spain"));
});
test("what an Action begins and what another ends count for the days between", () => {
  const world = start([{ name: "Spain" }]), to = addGameDays(DAY, 40), { orders } = split(world, ["net | do: siphon | where: Spain | what: banks | action: a1", "net | do: stop | where: Spain | what: banks | action: a2"], [event("a1", "2017-07-20"), event("a2", "2017-07-30")], to), after = skip(world, DAY, 40, orders);
  assert.equal(fortuneOf(after, HIM) - 1000, Math.round(siphonMonth(world, "Spain") / MONTH) * 10); assert.equal(rowOf(after, "Spain").held.banks, "");
  const hours = settleNet(withNetOrders(world, [{ ...orders[0], date: DAY }], DAY), HIM, DAY, DAY); assert.equal(rowOf(hours.world, "Spain").held.banks, "siphon"); assert.equal(hours.world.net.orders, undefined);
});
test("an Action that has him caught leaves him his days to answer, and one nobody notices adds no Notice", () => {
  const world = start([{ name: "Egypt", notice: 80 }]), chaos = (more = "") => split(world, [`net | do: chaos | where: Egypt | what: all${more} | action: a1`]).orders;
  const caught = rowOf(skip(world, DAY, 40, chaos()), "Egypt"); assert.equal(caught.caught.since, "2017-07-25"); assert.equal(caught.caught.on, addGameDays(DAY, 54)); assert.equal(Object.keys(caught.held).length, 6);
  const quiet = rowOf(skip(world, DAY, 40, chaos(" | unseen")), "Egypt"); assert.equal(quiet.caught, null); assert.ok(quiet.notice < 80);
});

test("the AI is told one short line for each country, and with nothing held only how to write his", () => {
  const world = start([{ name: "Spain", held: { ...all(""), banks: "siphon", power: "control" }, at: { power: ["Madrid"] }, notice: 34.6 }, { name: "Egypt", held: all("chaos"), notice: 100, caught: { system: "cameras", since: "2017-07-10", on: "2017-07-24", how: "" }, claimed: true }]);
  const told = advisorNetBlock(world, when).split("\n");
  assert.equal(told[1], "Egypt: chaos of all six. Notice 100 of 100. It caught him on 10 July and takes back its cameras on 24 July. He has said it was him.");
  assert.equal(told[2], "Spain: control of power (no light in Madrid); siphon of banks; cameras, phones, news and military held, not used. Notice 34 of 100.");
  assert.match(told.at(-1), /\[NET\] do: take/); assert.match(told.at(-1), /hold, quiet or let go/);
  const none = advisorNetBlock({ ...start([], 0), net: undefined }, when); assert.ok(none.length < 550, String(none.length)); assert.doesNotMatch(none, /quiet/);
  assert.equal(skipNetBlock({ ...start(), net: undefined }, { from: DAY, to: addGameDays(DAY, 30) }), "");
  assert.match(skipNetBlock(world, { from: DAY, to: addGameDays(DAY, 30), player: HIM }), /In this period: 24 July, Egypt is held off by his servers\./);
  assert.doesNotMatch(skipNetBlock(world, { from: DAY, to: addGameDays(DAY, 30), player: HIM }), /action:/);
});
test("nobody's finding out is his own rule, and is not written into the game", () => { assert.doesNotMatch(advisorNetBlock(start([{ name: "Spain" }]), when), /secret|nobody knows|finds out/i); });
test("saying it was him is on the history of changes, and goes when he holds nothing there", () => {
  assert.deepEqual(netMoved(start([{ name: "Spain" }]).net, start([{ name: "Spain", claimed: true }]).net), ["Spain: you said it was you"]);
  assert.equal(normalizeNet({ countries: [{ name: "Spain", held: {}, notice: 5, claimed: true }] }).countries[0].claimed, undefined);
});
