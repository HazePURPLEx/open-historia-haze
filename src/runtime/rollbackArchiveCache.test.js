/*! Open Historia — the restore-point archive is not kept in memory © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: npm ci && node --test src/runtime/rollbackArchiveCache.test.js
//
// Needs a full install: assets.js -> maplibre-gl.
//
// The restore-point archive (snapshots.json) holds up to a score of whole worlds,
// 250 MB in memory on a long game. Kept from the first turn on it stayed for as
// long as the game was open. Now nobody keeps it: it stays for the moment after
// it was read, a write lets go of it, and the readers ask for the index and one
// restore point by its id. Only the newest is held, by the turn that made it.

import test from "node:test";
import assert from "node:assert/strict";
import { JSON_URLS, holdRestorePoint, loadRollbackSnapshot, loadRollbackSnapshotIndex, loadTurnRestorePoint, readJson, readRollbackSnapshotIndex, setRuntimeAssetEndpoints, writeJson } from "./assets.js";

const stored = new Map();
const gets = [];
globalThis.fetch = async (url, { method = "GET", body } = {}) => {
  const key = String(url);
  if (method === "PUT") {
    stored.set(key, body);
    return new Response(null, { status: 204 });
  }
  gets.push(key);
  // One restore point by id (/api/runtime/snapshots/:id): a 404 when there is none.
  if (key.includes("/api/runtime/snapshots/") && !stored.has(key)) return new Response("{}", { status: 404 });
  return new Response(stored.get(key) ?? "[]", { status: 200, headers: { "Content-Type": "application/json" } });
};

const read = () => readJson(JSON_URLS.snapshots, { defaultValue: [], clone: false });

test("two reads close together are one fetch, and a write lets go of what was read", async () => {
  setRuntimeAssetEndpoints({ token: "game-a" });
  stored.set(String(JSON_URLS.snapshots), JSON.stringify([{ id: "snap-1", fromDate: "1914-06-28", toDate: "1914-07-28" }]));
  gets.length = 0;
  const first = await read();
  assert.equal(await read(), first, "the same shared list, not a copy");
  assert.equal(gets.length, 1);
  await writeJson(JSON_URLS.snapshots, [{ id: "snap-2" }, ...first], { cacheClone: false, cloneResult: false, echo: false });
  assert.deepEqual((await read()).map((snap) => snap.id), ["snap-2", "snap-1"]);
  assert.equal(gets.length, 2, "read from the store, not kept from the write");
});

test("another game's archive is read from the store, never the last game's", async () => {
  setRuntimeAssetEndpoints({ token: "game-b" });
  gets.length = 0;
  assert.deepEqual(await read(), []);
  assert.equal(gets.length, 1);
});

test("a turn's read of the index says when it failed, and takes 404 for none", async () => {
  setRuntimeAssetEndpoints({ token: "game-f" });
  const real = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response("{}", { status: 500 });
    await assert.rejects(readRollbackSnapshotIndex());
    assert.deepEqual(await loadRollbackSnapshotIndex(), []);
    globalThis.fetch = async () => new Response("{}", { status: 404 });
    assert.deepEqual(await readRollbackSnapshotIndex(), []);
  } finally { globalThis.fetch = real; }
});

// The staged reveal and viewAsSeen want the one world a turn started from.
const oneRestorePoint = { id: "snap-9", fromDate: "1915-01-01", toDate: "1915-02-01", state: { world: { note: "before" } } };

test("the newest, held by its turn, is taken from memory, with no fetch, till the game changes", async () => {
  setRuntimeAssetEndpoints({ token: "game-c" });
  holdRestorePoint(oneRestorePoint);
  gets.length = 0;
  assert.equal(await loadRollbackSnapshot("snap-9"), oneRestorePoint);
  assert.equal(await loadTurnRestorePoint({ fromDate: "1915-01-01", toDate: "1915-02-01" }), oneRestorePoint);
  assert.deepEqual(gets, []);
  setRuntimeAssetEndpoints({ token: "game-e" });
  assert.equal(await loadRollbackSnapshot("snap-9"), null, "a copy of the game has the same ids");
});

test("without it, the index and that one restore point are read, never the archive", async () => {
  setRuntimeAssetEndpoints({ token: "game-d" });
  const one = `/api/runtime/snapshots/snap-9?v=game-d`;
  stored.set(String(JSON_URLS.snapshotsIndex), JSON.stringify({ entries: [{ id: "snap-9", fromDate: "1915-01-01", toDate: "1915-02-01" }] }));
  stored.set(one, JSON.stringify(oneRestorePoint));
  gets.length = 0;
  assert.deepEqual(await loadTurnRestorePoint({ fromDate: "1915-01-01", toDate: "1915-02-01" }), oneRestorePoint);
  assert.deepEqual(gets, [String(JSON_URLS.snapshotsIndex), one]);
  assert.equal(await loadTurnRestorePoint({ fromDate: "1915-02-01", toDate: "1915-03-01" }), null, "no restore point spans that turn");
  assert.equal(await loadRollbackSnapshot("snap-gone"), null, "a 404 is none");
  assert.equal(gets.includes(String(JSON_URLS.snapshots)), false);
});
