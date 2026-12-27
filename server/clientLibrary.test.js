// Run: node --test server/clientLibrary.test.js
// The test app reads the client's scenarios and never writes to the client's folder (electron/clientLibrary.cjs).
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const require = createRequire(import.meta.url);
const { FOLLOW_MARKER, borrowClientMap, followClientScenarios } = require("../electron/clientLibrary.cjs");

const setUp = (t) => {
  const appData = fs.mkdtempSync(path.join(os.tmpdir(), "oh-client-library-"));
  t.after(() => fs.rmSync(appData, { recursive: true, force: true }));
  const clientRoot = path.join(appData, "Open Historia Fate");
  const userRoot = path.join(appData, "Open Historia Fate Test");
  const data = (root) => path.join(root, "server", "data");
  const put = (root, id, updatedAt, world = {}) => {
    const dir = path.join(data(root), "scenarios", id);
    fs.mkdirSync(path.join(dir, "storage"), { recursive: true });
    fs.writeFileSync(path.join(dir, "scenario.json"), JSON.stringify({ id, updatedAt }));
    fs.writeFileSync(path.join(dir, "world.json"), JSON.stringify(world));
    fs.writeFileSync(path.join(dir, "storage", "events.json"), "[]");
  };
  const world = (id) => JSON.parse(fs.readFileSync(path.join(data(userRoot), "scenarios", id, "world.json"), "utf8"));
  const has = (id) => fs.existsSync(path.join(data(userRoot), "scenarios", id));
  const snapshot = () => fs.readdirSync(clientRoot, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile())
    .map((entry) => { const file = path.join(entry.parentPath, entry.name); return [file, fs.statSync(file).mtimeMs, fs.readFileSync(file, "utf8")]; });
  return { clientRoot, data, follow: () => followClientScenarios({ clientRoot, userRoot }), has, put, snapshot, userRoot, world };
};

test("the client's scenarios are there at the first start, with its order and choice, and its folder is untouched", (t) => {
  const s = setUp(t);
  s.put(s.clientRoot, "default", "1");
  s.put(s.clientRoot, "fate-rise-to-power", "1", { year: 2016 });
  const manifest = { order: ["fate-rise-to-power", "default"], selectedScenarioId: "fate-rise-to-power", version: 2 };
  fs.writeFileSync(path.join(s.data(s.clientRoot), "scenario-manifest.json"), JSON.stringify(manifest));
  fs.writeFileSync(path.join(s.data(s.clientRoot), "bundled-scenarios.json"), JSON.stringify({ default: { revision: "r", stamp: "s" }, gone: { revision: "x", stamp: "" } }));
  fs.mkdirSync(path.join(s.data(s.clientRoot), "games", "his-game"), { recursive: true });
  const before = s.snapshot();
  const done = s.follow();
  assert.deepEqual([done.found, done.added.sort(), done.failed], [true, ["default", "fate-rise-to-power"], []]);
  assert.deepEqual(s.world("fate-rise-to-power"), { year: 2016 });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(s.data(s.userRoot), "scenario-manifest.json"), "utf8")), manifest);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(s.data(s.userRoot), "bundled-scenarios.json"), "utf8")), { default: { revision: "r", stamp: "s" } });
  assert.equal(fs.existsSync(path.join(s.data(s.userRoot), "games")), false, "his saves are not brought in");
  assert.deepEqual(s.snapshot(), before);
  assert.deepEqual(s.follow().added, [], "and nothing more is copied at the next start");
});

test("a scenario changed in the client comes in again, and one edited in the test app is never written over", (t) => {
  const s = setUp(t);
  s.put(s.clientRoot, "a", "1", { v: 1 });
  s.put(s.clientRoot, "b", "1", { v: 1 });
  s.follow();
  s.put(s.userRoot, "b", "mine", { v: "mine" });
  s.put(s.clientRoot, "a", "2", { v: 2 });
  s.put(s.clientRoot, "b", "2", { v: 2 });
  s.put(s.clientRoot, "c", "1", { v: 1 });
  const done = s.follow();
  assert.deepEqual([done.updated, done.kept, done.added], [["a"], ["b"], ["c"]]);
  assert.deepEqual([s.world("a").v, s.world("b").v], [2, "mine"]);
});

test("one deleted in the test app stays deleted, and one deleted in the client stays in the test app", (t) => {
  const s = setUp(t);
  s.put(s.clientRoot, "a", "1");
  s.put(s.clientRoot, "b", "1");
  s.follow();
  fs.rmSync(path.join(s.data(s.userRoot), "scenarios", "a"), { recursive: true });
  fs.rmSync(path.join(s.data(s.clientRoot), "scenarios", "b"), { recursive: true });
  s.put(s.clientRoot, "a", "2");
  s.follow();
  assert.deepEqual([s.has("a"), s.has("b")], [false, true]);
});

test("a scenario that cannot be read is tried again later, and no client at all is no trouble", (t) => {
  const s = setUp(t);
  assert.equal(s.follow().found, false);
  s.put(s.clientRoot, "a", "1");
  fs.writeFileSync(path.join(s.data(s.clientRoot), "scenarios", "a", "scenario.json"), "{ half");
  assert.deepEqual(s.follow().added, []);
  assert.equal(fs.existsSync(path.join(s.userRoot, FOLLOW_MARKER)), false);
  s.put(s.clientRoot, "a", "1");
  assert.deepEqual(s.follow().added, ["a"]);
});

test("the client's map is taken when it is the one this version wants, and only then", (t) => {
  const s = setUp(t);
  fs.mkdirSync(s.clientRoot, { recursive: true });
  const file = (name) => ({ source: path.join(s.clientRoot, name), target: path.join(s.userRoot, "map", name), bytes: 3 });
  fs.writeFileSync(file("right").source, "map");
  fs.writeFileSync(file("other").source, "older map");
  assert.equal(borrowClientMap([file("right"), file("other"), file("none")]), 1);
  assert.equal(fs.readFileSync(file("right").target, "utf8"), "map");
  assert.equal(fs.existsSync(file("other").target), false);
  assert.equal(borrowClientMap([file("right")]), 0);
});
