/*! Open Historia — his channels speak for what he began: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { runDays } from "../countryDays.js";
import { behindIt, movementsOf, withMovementIn } from "../movements.js";
import { undoRecordChange, withRecordChange } from "../recordChanges.js";
import { provinceTable } from "../regions/provinces.js";
import { normalizeReligions, religionsOf } from "../religions/kept.js";
import { followersOf, withReligion } from "../religions/religions.js";
import { elsewhereOf } from "../elsewhere.js";
import { normalizeMovement } from "../paragonsLedgerRecords.js";
import { BARS, withYourStatsBegun, yourStatRows } from "../yourStats.js";
import { channelsFor, isChannel, mayAgain, withChannel } from "./channels.js";

const GB = "United Kingdom", HIM = "Rowan Marsh", DAY = "2016-05-05", at = { date: DAY }, ruled = (rules) => ({ builtInRules: JSON.stringify(rules) });
const map = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const channel = (more = {}) => ({ id: "v1", name: "Night Radio", kind: "podcast", stage: "big", audience: 1e6, staff: 0, started: "2015-06-01", releases: [], history: [], ...more });
const game = (ventures = [channel()], more = {}) => { const start = withYourStatsBegun({ regionOwnershipOverrides: map, person: { home: GB, name: HIM, stats: yourStatRows(), values: Object.fromEntries(BARS.map(({ key }) => [key, 0])) }, schedule: { settings: { home: "London" } }, character: { cash: 0, turf: [], identities: [] }, politicalActors: { byPolity: { [GB]: { parties: [], government: { approval: 50, stability: 60 } } } }, ventures: { ventures }, ...more });
  const moved = runDays(withMovementIn(start, { name: "Open Hands", creed: "Work for all", place: "London" }, at).world, { from: DAY, to: "2016-05-06", beats: [], given: {} }).world; return withReligion(moved, { name: "New Dawn", colour: "#ffc04a", teaches: "Be kind", place: "London" }, at).world; };
const key = (world) => religionsOf(world).founded[0].id, behind = (world) => behindIt(world, movementsOf(world)[0], GB, DAY).n, near = (a, b) => assert.ok(Math.abs(a - b) <= 200, `${a} ${b}`);

test("one in a hundred of those who follow it joins a movement and a religion, once a month for each", () => {
  const start = game(), movement = { movement: "Open Hands" }, religion = { religion: key(start) }; assert.equal(channelsFor(start, movement, GB, DAY)[0].brings, 10000);
  const one = withChannel(start, { ...movement, channel: "v1", country: GB }, at); assert.equal(one.problem, undefined); near(behind(one.world) - behind(start), 10000);
  const two = withChannel(one.world, { ...religion, channel: "v1", country: GB }, at); assert.equal(two.problem, undefined); near(followersOf(two.world, religion.religion, { country: GB }) - followersOf(start, religion.religion, { country: GB }), 10000);
  for (const cause of [movement, religion]) { assert.ok(withChannel(two.world, { ...cause, channel: "v1", country: GB }, { date: "2016-05-31" }).problem); assert.equal(withChannel(two.world, { ...cause, channel: "v1", country: GB }, { date: "2016-06-01" }).problem, undefined); }
  assert.equal(normalizeMovement(movementsOf(two.world)[0]).backers.spoke.v1, "2016-05");
  const later = runDays(two.world, { from: DAY, to: "2016-06-03", beats: [], given: {} }).world; assert.equal(movementsOf(later)[0].backers.spoke.v1, "2016-05"); assert.equal(normalizeReligions(later.religions).founded[0].spoke.v1, "2016-05");
});
test("only a channel of his that is out, in its own country, and by his rule", () => {
  const cause = { movement: "Open Hands" }, can = (world, country = GB) => channelsFor(world, cause, country, DAY).length;
  assert.equal(can(game([channel({ kind: "app" })])), 0); assert.equal(can(game([channel({ stage: "building" })])), 0); assert.equal(can(game([channel({ aiRun: true })])), 0); assert.equal(can(game([channel({ audience: 50 })])), 0); assert.equal(can(game(), "France"), 0); assert.equal(can(game()), 1);
  assert.equal(can({ ...game(), ...ruled({ "l-listeners": "" }) }), 0); assert.equal(channelsFor({ ...game(), ...ruled({ "l-listeners": "50" }) }, cause, GB, DAY)[0].brings, 20000);
});
test("in a vote a channel speaks again the next month, another company once", () => {
  assert.equal(mayAgain({}, channel(), "2016-05-05", "2016-05-31"), false); assert.equal(mayAgain({}, channel(), "2016-05-05", "2016-06-01"), true); assert.equal(mayAgain({}, channel({ kind: "app" }), "2016-05-05", "2016-06-01"), false); assert.equal(mayAgain(ruled({ "l-monthly": "" }), channel(), "2016-05-05", "2016-06-01"), false); assert.equal(isChannel({ kind: "music" }), false);
});
test("the business page's list says what a channel can bring", () => {
  const said = (ventures) => elsewhereOf(game(ventures), "companies", { date: DAY, player: HIM }).map((one) => one.does).filter((line) => /each month it speaks/.test(line)); assert.deepEqual(said([channel()]), ["10,000 more people each month it speaks for a movement or religion of yours"]); assert.deepEqual(said([channel({ kind: "app" })]), []);
});
test("an Undo takes back those who joined, and lets it speak again", () => {
  const start = game(), put = withRecordChange(start, withChannel(start, { movement: "Open Hands", channel: "v1", country: GB }, at).world, { id: "a", date: DAY, player: HIM }), back = undoRecordChange(put, "a").world; assert.equal(behind(back), behind(start)); assert.equal(channelsFor(back, { movement: "Open Hands" }, GB, DAY)[0].off, "");
});
