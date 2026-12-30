/*! Open Historia — how the last run of the app ended: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test server/lastRun.test.js

import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const { createLastRun, memoryInUse } = createRequire(import.meta.url)("../electron/lastRun.cjs");
const place = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), "oh-last-run-")), "logs", "running.json");
const start = (file, more = {}) => {
  const lines = [];
  const run = createLastRun({ file, log: (level, event, message, data) => lines.push({ level, event, message, data }), memory: () => ({ Tab: 900 }), ...more });
  return { run, lines };
};

test("a run that closes properly leaves nothing behind, and says so once", () => {
  const file = place(), one = start(file); one.run.begin(); assert.ok(fs.existsSync(file));
  one.run.end("The app closed."); one.run.end("again");
  assert.deepEqual(one.lines.map(({ event }) => event), ["app.closed"]); assert.ok(!fs.existsSync(file));
  const two = start(file); two.run.begin(); assert.deepEqual(two.lines, []); two.run.end("");
});

test("a run that vanished is told by the next start: when, what it did, how much memory", async () => {
  const file = place(), one = start(file, { askPage: async () => "flying a ship", build: "77" }); one.run.begin(); await one.run.beat();
  const two = start(file); two.run.begin();
  const [line] = two.lines; assert.equal(line.event, "app.vanished"); assert.equal(line.level, "error");
  assert.equal(line.data.doing, "flying a ship"); assert.equal(line.data.build, "77"); assert.deepEqual(line.data.memory, { Tab: 900 }); assert.ok(line.data.seen && line.data.answered);
  two.run.end(""); one.run.end("");
});

test("a page that hangs is not waited for, and a broken file harms nothing", async () => {
  const file = place(), one = start(file, { askPage: () => new Promise(() => {}) }); one.run.begin(); void one.run.beat(); await one.run.beat();
  const held = JSON.parse(fs.readFileSync(file, "utf8")); assert.ok(held.seen); assert.equal(held.answered, undefined);
  fs.writeFileSync(file, "{half"); const two = start(file); two.run.begin(); assert.deepEqual(two.lines, []); two.run.end(""); one.run.end("");
});

test("memory is added up by kind of process, in megabytes", () => {
  assert.deepEqual(memoryInUse([{ type: "Tab", memory: { workingSetSize: 2048 } }, { type: "Tab", memory: { workingSetSize: 1024 } }, { type: "GPU" }], 5 * 1024 * 1024), { Tab: 3, GPU: 0, free: 5 });
});
