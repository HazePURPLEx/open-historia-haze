/*! Open Historia — the one main screen: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/GameUI/main/main.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { named } from "./find.js";
import { oldGame, withPerson } from "./oldGame.js";
import { decisionsOf, quietOf } from "./today.js";
import { homeAndWork, yoursOf } from "./yours.js";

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
