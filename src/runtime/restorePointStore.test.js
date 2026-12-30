/*! Open Historia — tests: a turn and an Undo without holding every restore point © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: npm ci && node --test src/runtime/restorePointStore.test.js
//
// Needs a full install: assets.js -> maplibre-gl.
import test from "node:test";
import assert from "node:assert/strict";
import { setRuntimeAssetEndpoints } from "./assets.js";
import { loadRestorePointEntries, otherRestorePoints, storeRestorePoints, wholeRestorePoint } from "./restorePointStore.js";
import { undoableTurns } from "./turnCommit.js";
import { planRestorePointSlots, publicRestorePointIndex } from "../../server/restorePoints.js";

// A store as both of ours keep them: an index and one record a slot (server/restorePoints.js).
let index, slots, gets, puts;
const answer = (value, status = 200) => new Response(JSON.stringify(value), { status });
globalThis.fetch = async (url, { method = "GET", body } = {}) => {
  const path = String(url).split("?")[0];
  if (method === "PUT") {
    const list = JSON.parse(body);
    puts.push(list);
    let plan;
    try { plan = planRestorePointSlots(index, list, { slotFor: (id, attempt) => `${id || "none"}-${attempt}` }); } catch (error) { return answer({ error: error.message }, 400); }
    for (const { slot, snapshot } of plan.writes) slots.set(slot, snapshot);
    for (const slot of plan.drops) slots.delete(slot);
    index = plan.entries;
    return new Response(null, { status: 204 });
  }
  gets.push(path);
  if (path.includes("/snapshots/")) {
    const found = index.find((entry) => path.endsWith(`/${entry.id}`));
    return found ? answer(slots.get(found.slot)) : answer({}, 404);
  }
  return answer(/index/i.test(path) ? publicRestorePointIndex(index) : index.map((entry) => slots.get(entry.slot)));
};
const point = (round, extra = {}) => {
  const snap = { id: `snap-${round}`, round, fromDate: `d${round}`, toDate: `d${round + 1}`, capturedAt: `c${round}`, state: { world: { note: `before ${round}` } }, ...extra };
  return { ...snap, bytes: extra.bytes === null ? undefined : JSON.stringify(snap).length };
};
let games = 0;
const open = (points) => {
  setRuntimeAssetEndpoints({ token: `restore-${games += 1}` });
  index = points.map((one, at) => ({ ...publicRestorePointIndex([one]).entries[0], slot: `s${at}` }));
  slots = new Map(points.map((one, at) => [`s${at}`, one]));
  gets = []; puts = [];
};
const all = () => index.map((entry) => slots.get(entry.slot));
const asked = (what) => gets.filter((path) => path.endsWith(what)).length;

test("a turn puts its own in front without reading the others, and they stay as they were", async () => {
  const [two, one] = [point(2), point(1)], three = point(3);
  open([two, one]);
  await storeRestorePoints((others) => [three, ...others], await otherRestorePoints(), { fresh: three });
  assert.deepEqual(gets.length, 1, "only the index");
  assert.deepEqual(puts[0].map((sent) => Boolean(sent.state)), [true, false, false]);
  assert.deepEqual(all(), JSON.parse(JSON.stringify([three, two, one])));
  assert.ok(index.every((entry) => entry.bytes > 0));
});

test("those stored before the index told their size are read whole once, and never again", async () => {
  const three = point(3), four = point(4);
  open([point(2, { bytes: null }), point(1, { bytes: null })]);
  await storeRestorePoints((others) => [three, ...others], await otherRestorePoints(), { fresh: three });
  assert.equal(asked("/snapshots"), 1);
  assert.ok(index.every((entry) => entry.bytes > 40), "the size of the whole, not of the entry");
  await storeRestorePoints((others) => [four, ...others], await otherRestorePoints(), { fresh: four });
  assert.equal(asked("/snapshots"), 1);
  assert.deepEqual(all().map((one) => one.state.world.note), ["before 4", "before 3", "before 2", "before 1"]);
});

test("a store that doesn't have one of them is sent all of them whole", async () => {
  const two = point(2);
  open([point(1)]);
  const others = [{ ...point(1), state: undefined, capturedAt: "another moment" }];
  let checked = 0;
  await storeRestorePoints((list) => [two, ...list], others, { fresh: two, check: () => { checked += 1; } });
  assert.equal(checked, 1);
  assert.deepEqual(all().map((one) => one.state.world.note), ["before 2", "before 1"]);
});

test("a game changed meanwhile is not written into", async () => {
  const two = point(2);
  open([point(1)]);
  await assert.rejects(storeRestorePoints((list) => [two, ...list], [{ ...point(1), capturedAt: "x" }], { fresh: two, check: () => { throw new Error("changed"); } }), /changed/);
  assert.deepEqual(all(), [point(1)]);
});

test("one from an old game without an id is still found, and moves along whole", async () => {
  const two = point(2);
  open([point(1, { id: "" })]);
  const entries = await loadRestorePointEntries();
  assert.equal((await wholeRestorePoint(entries[0])).state.world.note, "before 1");
  await storeRestorePoints((list) => [two, ...list], await otherRestorePoints(), { fresh: two });
  assert.deepEqual(all().map((one) => one.state.world.note), ["before 2", "before 1"]);
});

test("one of them whole is read alone", async () => {
  open([point(2), point(1)]);
  const entries = await loadRestorePointEntries();
  assert.equal((await wholeRestorePoint(entries[1])).state.world.note, "before 1");
  assert.equal(asked("/snapshots"), 0);
  assert.equal(await wholeRestorePoint(undefined), null);
});

test("after an Undo only those that can be undone in a row are counted", () => {
  // 9 and 8 since he left the Earth, 3 and 2 kept from before it.
  const kept = [point(9), point(8), point(3), point(2)];
  assert.equal(undoableTurns(kept, { round: 10 }), 2);
  assert.equal(undoableTurns(kept.slice(1), { round: 9 }), 1);
});
