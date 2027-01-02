/*! Open Historia — the one main screen: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/GameUI/main/main.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { yearlyMoney } from "../../../runtime/character.js";
import { named } from "./find.js";
import { oldGame, withPerson } from "./oldGame.js";
import { decisionsOf, quietOf } from "./today.js";
import { homeAndWork, startDay, yoursOf } from "./yours.js";

const poor = (more = {}) => ({ character: { possessions: [{ id: "h", name: "Rented room", home: true, upkeep: 6600 }], jobs: [], ...more }, person: { stats: [] } });

test("somebody who begins sees a home and no work, and no heading without a row", () => {
  const rows = homeAndWork(poor(), "2016-06-01");
  assert.deepEqual([rows[0].name, rows[0].cost], ["Rented room", 550]);
  assert.equal(rows[1]?.key, "nowork"); assert.ok(rows[1].jobs > 0);
  assert.deepEqual(yoursOf(poor(), { player: "United Kingdom", date: "2016-06-01" }).map(({ key }) => key), ["life"]);
});
test("with a job it is the job and its pay a month", () => {
  const [, job] = homeAndWork(poor({ jobs: [{ id: "j", name: "Parcel House", role: "Delivery driver", pay: 18000, status: "working" }] }), "2016-06-01");
  assert.deepEqual([job.name, job.sum], ["Delivery driver", 1500]);
});
test("nothing of a game without a world", () => { assert.deepEqual(yoursOf(null), []); assert.deepEqual(decisionsOf(null), []); assert.equal(quietOf(null), null); });
test("Today: what is still to decide, then work to find, then how the month ends", () => {
  const cards = [{ occurrenceId: "a", status: "pending", title: "A neighbour calls" }, { occurrenceId: "b", status: "resolved", title: "Done" }];
  assert.deepEqual(decisionsOf(poor(), { cards, offered: { title: "A dinner" } }).map(({ title }) => title), ["A neighbour calls", "A dinner"]);
  assert.deepEqual(quietOf(poor(), { months: 3.4, monthly: -900 }), { kind: "find", months: 3, cost: 900 });
  assert.deepEqual(quietOf(poor({ jobs: [{ role: "Delivery driver", status: "working" }] }), { months: null, monthly: 185.4 }), { kind: "work", name: "Delivery driver", left: 185 });
  assert.deepEqual(quietOf(poor()), { kind: "find", months: null, cost: 0 });
  assert.equal(quietOf(poor(), { months: null, monthly: 0 }), null);
});
test("Today: what stopped the time stands first of all, and the other cards stay waiting", () => {
  const cards = ["A neighbour calls", "A letter", "A parcel"].map((title, at) => ({ occurrenceId: String(at), status: "pending", title }));
  const space = { age: { pirates: { meet: { by: "band-1" } }, choices: { open: [{ id: "a", kind: "sea", about: "mars", name: "Mars", on: "2060-01-01" }, { id: "b", kind: "raid", about: "vega", band: "pirates", by: "band-1", where: "Vega", says: "Pirates are making for Vega", on: "2060-01-02", stops: true }], done: [] } } };
  const all = decisionsOf({ ...poor(), hisSpace: space }, { cards });
  assert.deepEqual(all.map(({ key }) => key), ["space:b", "life:0", "life:1", "life:2", "space:a"]);
  assert.equal(all[0].stops, true);
});
test("somebody away in space himself is offered no job on the Earth; with the ship sent alone he still is", () => {
  const DATE = "2016-06-01", up = (him) => ({ ...poor(), hisSpace: { age: { ...(him ? { him } : {}), fleets: [{ id: "fleet-1", to: "mars", left: DATE, due: "2017-01-01" }] } } });
  const gone = { at: "mars", since: DATE, left: DATE, due: "2017-01-01", with: [] }, short = { months: 3.4, monthly: -900 }, noWork = (world, date = DATE) => homeAndWork(world, date).some(({ key }) => key === "nowork");
  assert.equal(quietOf(up(gone), short, DATE), null); assert.equal(quietOf(up(gone), null, DATE), null); assert.equal(noWork(up(gone)), false);
  assert.equal(quietOf(up(null), short, DATE).kind, "find"); assert.equal(noWork(up(null)), true);
  const back = { ...gone, back: { left: "2017-02-01", due: "2017-09-01" } };
  assert.equal(noWork(up(back), "2017-08-31"), false); assert.equal(noWork(up(back), "2017-09-01"), true); assert.equal(quietOf(up(back), short, "2017-09-01").kind, "find");
});
test("a firm that is sold or closed hides neither way to work; one that trades does", () => {
  const DATE = "2016-06-01", short = { months: 2, monthly: -900 }, firm = (status) => ({ id: "f", name: "Firm", status, stake: 100 }), shop = (stage) => ({ ventures: [{ id: "v", name: "Shop", kind: "product", stage }] });
  const both = (world) => [homeAndWork(world, DATE).some(({ key }) => key === "nowork"), quietOf(world, short, DATE)?.kind === "find"];
  assert.deepEqual(both(poor()), [true, true]);
  assert.deepEqual(both(poor({ businesses: [firm("sold")] })), [true, true]); assert.deepEqual(both(poor({ businesses: [firm("closed")] })), [true, true]);
  assert.deepEqual(both({ ...poor({ businesses: [firm("sold")] }), ventures: shop("closed") }), [true, true]);
  assert.deepEqual(both(poor({ businesses: [firm("sold"), firm("trading")] })), [false, false]); assert.deepEqual(both({ ...poor(), ventures: shop("launched") }), [false, false]);
});
test("a job that starts later says its first day, and its pay only from then on", () => {
  const job = { id: "j", name: "Bank", role: "Clerk", pay: 18000, status: "working", started: "2016-07-01" }, his = poor({ jobs: [job] }), money = { months: null, monthly: 950 };
  const row = (world, date) => homeAndWork(world, date).find(({ key }) => key === "job:j"), before = row(his, "2016-06-30"), on = row(his, "2016-07-01");
  assert.equal(before.sum, undefined); assert.equal(before.starts, "2016-07-01"); assert.equal(on.sum, 1500); assert.equal(on.starts, undefined);
  assert.equal(yearlyMoney(his.character, "", { date: "2016-06-30" }).in, 0); assert.ok(yearlyMoney(his.character, "", { date: "2016-07-01" }).in > 0);
  assert.deepEqual(quietOf(his, money, "2016-06-30"), { kind: "work", name: "Clerk", starts: "2016-07-01" }); assert.deepEqual(quietOf(his, money, "2016-07-01"), { kind: "work", name: "Clerk", left: 950 });
  const two = poor({ jobs: [job, { id: "k", role: "Waiter", pay: 9000, status: "working", started: "2016-01-01" }] }); assert.equal(quietOf(two, money, "2016-06-30").name, "Waiter");
  assert.equal(startDay("2016-07-01", "2016-06-30"), "1 July"); assert.equal(startDay("2017-01-01", "2016-06-30"), "1 January 2017");
});
test("the writing box finds by how a name begins, never by words inside a sentence", () => {
  const all = [{ name: "Business" }, { name: "Élise Laurent" }, { name: "Port Louis" }];
  assert.deepEqual(named(all, "eli").map(({ name }) => name), ["Élise Laurent"]);
  assert.deepEqual(named(all, "lou").map(({ name }) => name), ["Port Louis"]);
  assert.deepEqual(named(all, "start a business"), []); assert.deepEqual(named(all, "b"), []);
});
test("a game of one person never opens as the old one without saying why", () => {
  const his = { person: { home: "France" }, groups: { Robin: { name: "Robin", kind: "person" } }, regionOwnershipOverrides: { a: "France" } }, lost = { ...his, groups: {} };
  assert.equal(oldGame(his, "Robin", { can: true, person: true }), ""); assert.equal(oldGame(his, "Robin", { can: false, person: true }), "map");
  assert.equal(oldGame(lost, "Robin", { can: false, person: false }), "person"); assert.equal(oldGame(his, "France", { can: false, person: false }), "country");
  assert.equal(oldGame({ regionOwnershipOverrides: { a: "France" } }, "France", { can: false, person: false }), "");
  assert.equal(withPerson(lost, "Robin").groups.Robin.kind, "person");
});

test("what space asks him leads to that very question, wherever the map is", async () => {
  const { askedOnEarth, choiceAsked } = await import("../../Space/openSpace.js");
  const world = { hisSpace: { age: { on: "2041-01-27", choices: { open: [{ id: "runner:moon", kind: "runner", on: "2041-01-27", about: "moon", name: "The Moon" }] } } } };
  const [one] = decisionsOf(world, { date: "2041-01-27" }).filter(({ key }) => key.startsWith("space:"));
  assert.deepEqual(one.go.space, askedOnEarth("runner:moon")); assert.equal(choiceAsked(one.go.space.form), "runner:moon"); assert.equal(choiceAsked("ship"), "");
});
