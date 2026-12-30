// Run: node --test src/runtime/savedInPieces.test.js
//
// Changing a long game reads it, changes it, writes it and tells the page of it. Done in one go the page stood still for all of that
// (landing a ship: 0.27 s with a game of 2 MB): now it can draw between them.
import assert from "node:assert/strict";
import test from "node:test";

import { JSON_URLS, readJson, writeJson } from "./assets.js";
import { mutateWorldState } from "./gameState.js";

const pages = new EventTarget(); globalThis.window ??= pages;
let stored = "{}"; const rows = [];
globalThis.fetch = async (url, { method = "GET", body = "" } = {}) => {
  if (method === "PUT") { stored = String(body); rows.push("sent"); }
  return new Response(stored, { status: 200, headers: { "content-type": "application/json" } });
};
// What else the page has to do, a picture say: noted wherever it gets its turn.
const beside = async (work) => { let on = true; const turn = () => { if (!on) return; if (rows.at(-1) !== "page") rows.push("page"); setImmediate(turn); }; setImmediate(turn); try { return await work(); } finally { on = false; } };

test("the page draws between changing a game, sending it and telling of it", async () => {
  const hear = () => rows.push("told"); globalThis.window.addEventListener("oh:world-updated", hear);
  const saved = await beside(() => mutateWorldState((world) => { rows.push("changed"); return { ...world, lastJumpSummary: "x".repeat(300_000) }; }));
  globalThis.window.removeEventListener("oh:world-updated", hear);
  assert.equal(saved.lastJumpSummary.length, 300_000);
  assert.deepEqual(rows.filter((one) => one !== "page"), ["changed", "sent", "told"]);
  const [changed, sent, told] = ["changed", "sent", "told"].map((one) => rows.indexOf(one));
  assert.ok(changed >= 0 && rows[sent - 1] === "page" && rows[told - 1] === "page", rows.join(" "));
});

test("what comes back is a copy of what was saved, and a second change begins from the first", async () => {
  const value = { words: "y".repeat(300_000), row: [{ a: 1 }] }, back = await writeJson(JSON_URLS.advisor, value, {}); assert.deepEqual(back, value); back.row[0].a = 2;
  assert.equal((await readJson(JSON_URLS.advisor)).row[0].a, 1);
  await Promise.all([mutateWorldState((world) => ({ ...world, lastJumpSummary: "one" })), mutateWorldState((world) => ({ ...world, lastJumpSummary: `${world.lastJumpSummary} two` }))]);
  assert.equal(JSON.parse(stored).lastJumpSummary, "one two");
});
