/*! Open Historia — his own bars in the game's sums: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/yourStatsCount.test.js
// Each sum in a game without the new bars, with a bar at 0 and with it at 100: at 0 nothing is less than it was.
import assert from "node:assert/strict";
import { test } from "node:test";
import { settleCharacterPeriod } from "./character.js";
import { askMore, offersComing } from "./investors.js";
import { pressOdds } from "./press.js";
import { boostOf, growthOf, monthlyIncome, normalizeVentures, venturesOwners } from "./ventures.js";
import { skipWantsText } from "./wants.js";
import { BARS, LIVES, POWER_CONTROL, withYourStatsBegun, yourStatRows } from "./yourStats.js";

const KEYS = [...BARS, ...LIVES, POWER_CONTROL].map((one) => one.key), DAY = "2016-01-01", player = "Me";
const person = (values) => ({ home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }, ...yourStatRows()], values: { fortune: 100000, ...Object.fromEntries(KEYS.map((key) => [key, 0])), ...values } });
// The same game three times: without the new bars, with these at 0, and at 100 (or as said).
const old = (more = {}) => ({ character: { settings: { fortuneStat: "fortune" } }, ...more, person: person({}) });
const at = (key, value, more = {}) => withYourStatsBegun({ ...old(more), person: person({ [key]: value }) });
const three = (key, more, sum) => [old(more), at(key, 0, more), at(key, 100, more)].map(sum);
const near = (a, b, why) => assert.ok(Math.abs(a - b) < 0.02 * Math.max(1, Math.abs(b)), `${why || ""} ${a} for ${b}`);

const app = { id: "v1", name: "Pocket", kind: "app", stage: "growing", audience: 5000, staff: 3, quality: 60, price: 2, paying: 10, costs: 400, momentum: "steady", started: "2015-01-01", releases: [], history: [] };
const shop = { ventures: { ventures: [app] } };
const normalizeVenture = (one) => normalizeVentures({ ventures: [one] }).ventures[0];
const boost = (world) => boostOf(normalizeVenture(app), venturesOwners(world, player));

test("Business: his companies grow up to a fifth faster; Leadership: his staff do up to a quarter more; the Architect: a tenth less to run", () => {
  const [was, none, top] = three("business", shop, (world) => growthOf(normalizeVenture(app), 30, { boost: boost(world) }).monthly);
  assert.equal(none, was); assert.ok(top > was * 1.1, `${top} for ${was}`);
  near(boost(at("business", 100, shop)).growth / boost(old(shop)).growth, 1.2);
  near(boost(at("leadership", 100, shop)).capacity / (boost(old(shop)).capacity || 1), 1.25);
  near(boost(at("architect", 100, shop)).costs / boost(old(shop)).costs, 0.9);
  assert.ok(monthlyIncome(normalizeVenture(app), boost(at("architect", 100, shop))) >= monthlyIncome(normalizeVenture(app), boost(old(shop))));
  assert.deepEqual(boost(at("architect", 0, shop)), boost(old(shop)));
  const theirs = normalizeVenture({ ...app, owner: "Somebody Else" });
  assert.deepEqual(boostOf(theirs, venturesOwners(at("business", 100, shop), player)), boostOf(theirs, venturesOwners(old(shop), player)), "only what is his");
});

const firm = { character: { settings: { fortuneStat: "fortune" }, businesses: [{ name: "Pocket Ltd", value: 2000000, stake: 100, account: true, bank: 50000 }] }, deals: { seeking: ["Pocket Ltd"] } };
// (The first month somebody comes: the day and who are the same in all of them.)
const from = Array.from({ length: 24 }, (_, n) => `${2016 + Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, "0")}-01`).find((day) => offersComing(old(firm), day, "2019-01-01").length && offersComing(old(firm), day, "2019-01-01")[0]);
const offer = (world) => offersComing(world, from, "2019-01-01")[0];
test("those who come offer up to twice the money for who he knows, and a quarter more for his head for business", () => {
  const [was, none, top] = three("connections", firm, (world) => offer(world).money);
  assert.equal(none, was); assert.ok(Math.abs(top / was - 2) < 0.08, `${top} for ${was}`); // (a round figure)
  const mid = at("business", 60, firm); assert.ok(Math.abs(offer(mid).money / was - 1.15) < 0.05);
  const best = offer(at("business", 100, firm));
  assert.equal(best.opened, true); assert.ok(best.money > was * 1.25 * 1.07, "they open with the most they had in mind");
  assert.equal(offer(at("connections", 100, firm)).id, offer(old(firm)).id, "never one more of them");
});
test("asked for more, they go up to twice as far for one they trust", () => {
  const open = (world) => { const one = offer(old(firm)); return { ...world, deals: { offers: [one] } }; };
  const most = (world) => { let best = 0; const one = world.deals.offers[0]; for (let by = 1; by < 2.2; by += 0.005) { const now = askMore(world, one.id, one.money * by).deals.offers[0]; if (now.money > one.money) best = by; } return best; };
  const [was, none, top] = three("reputation", firm, (world) => most(open(world)));
  assert.equal(none, was); assert.ok(was > 1.07); near(top - 1, (was - 1) * 2);
  const opened = at("business", 100, firm), all = { ...opened, deals: { offers: [offer(opened)] } };
  assert.equal(most(all), 0, "one who opened with it all has no more");
});
test("a mortgage costs up to a quarter less in interest, and half at level 5; its payment stays", () => {
  const house = { character: { settings: { fortuneStat: "fortune" }, possessions: [{ id: "h", name: "Flat", category: "Properties", value: 300000, owed: 200000, rate: 5, years: 25 }] } };
  const month = (world) => { const done = settleCharacterPeriod(world, player, DAY, "2016-01-31"), [flat] = done.world.character.possessions; return { paid: done.mortgages, interest: flat.owed + done.mortgages - 200000 }; };
  const [was, none, top] = three("reputation", house, month), good = month(at("reputation", 60, house));
  assert.deepEqual(none, was); assert.equal(top.paid, was.paid);
  near(top.interest / was.interest, 0.5); near(good.interest / was.interest, 0.85);
});
test("whoever runs a company for him takes nothing for it at level 5, and anybody else is paid", () => {
  const run = { character: { settings: { fortuneStat: "fortune" }, businesses: [{ name: "Pocket Ltd", value: 1, stake: 100, account: true, bank: 50000, directors: [{ name: "Ann Lee", role: "CEO", salary: 36500 }, { name: "Bo Tate", role: "CFO", salary: 3650 }] }] } };
  const paid = (world) => 50000 - settleCharacterPeriod(world, player, DAY, "2016-01-11").world.character.businesses[0].bank;
  const [was, none, top] = three("leadership", run, paid);
  assert.equal(was, 1100); assert.equal(none, was); assert.equal(top, 100);
});
test("the papers say yes sooner to one who knows people, and one of those who ask him is somebody powerful", () => {
  const [was, none, top] = three("connections", {}, (world) => pressOdds(world, "online"));
  assert.equal(none, was); assert.ok(top > was, `${top} for ${was}`);
  assert.doesNotMatch(skipWantsText({ told: 2, room: 2 }).join(" "), /powerful/); assert.match(skipWantsText({ told: 2, room: 2, powerful: true }).join(" "), /At most 2 may ask .*one of them is somebody powerful/);
});
