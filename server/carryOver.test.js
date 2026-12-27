// Run: node --test server/carryOver.test.js
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const { carryOverLibrary, CARRY_OVER_MARKER } = require("../electron/carryOver.cjs");
const quiet = { log() {}, warn() {} };
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), "oh-carry-"));
const put = (file, text = "{}") => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };

test("the renamed app's first start copies the old library and map in, once, leaving the old folder as it was", () => {
  const appData = temp();
  const oldRoot = path.join(appData, "Open Historia");
  const userRoot = path.join(appData, "Open Historia Fate");
  put(path.join(oldRoot, "server", "data", "games", "g1", "game.json"), '{"name":"Republic"}');
  put(path.join(oldRoot, "server", "data", "scenarios", "s1", "scenario.json"));
  put(path.join(oldRoot, "public", "assets", "world.pmtiles"), "tiles");
  const done = carryOverLibrary({ appData, userRoot, log: quiet });
  assert.deepEqual(done, { from: oldRoot, copied: ["library", "map"] });
  assert.equal(fs.readFileSync(path.join(userRoot, "server", "data", "games", "g1", "game.json"), "utf-8"), '{"name":"Republic"}');
  assert.ok(fs.existsSync(path.join(userRoot, "public", "assets", "world.pmtiles")));
  assert.ok(fs.existsSync(path.join(oldRoot, "server", "data", "games", "g1", "game.json")));
  assert.ok(fs.existsSync(path.join(userRoot, CARRY_OVER_MARKER)));
  // Once: a game the old folder gains later is not copied.
  put(path.join(oldRoot, "server", "data", "games", "g2", "game.json"));
  assert.equal(carryOverLibrary({ appData, userRoot, log: quiet }), null);
  assert.equal(fs.existsSync(path.join(userRoot, "server", "data", "games", "g2")), false);
});

test("an unpackaged run's old folder is found by its package name", () => {
  const appData = temp();
  const oldRoot = path.join(appData, "open-historia");
  put(path.join(oldRoot, "server", "data", "games", "g1", "game.json"));
  assert.equal(carryOverLibrary({ appData, userRoot: path.join(appData, "Open Historia Fate"), log: quiet })?.from, oldRoot);
});

test("an app that already has a library is never written to, and nothing found copies nothing", () => {
  const appData = temp();
  const userRoot = path.join(appData, "Open Historia Fate");
  put(path.join(appData, "Open Historia", "server", "data", "games", "old", "game.json"));
  put(path.join(userRoot, "server", "data", "games", "mine", "game.json"));
  assert.equal(carryOverLibrary({ appData, userRoot, log: quiet }), null);
  assert.equal(fs.existsSync(path.join(userRoot, "server", "data", "games", "old")), false);
  const empty = temp();
  assert.equal(carryOverLibrary({ appData: empty, userRoot: path.join(empty, "Open Historia Fate"), log: quiet }), null);
});

test("the desktop app carries over before its server reads the data folder, stable app only", () => {
  const main = fs.readFileSync(new URL("../electron/main.cjs", import.meta.url), "utf-8");
  const carry = main.indexOf("carryOverLibrary({ appData: app.getPath(\"appData\"), userRoot: USER_ROOT })");
  assert.ok(carry > main.indexOf("const DATA_DIR = path.join(USER_ROOT"));
  assert.ok(carry < main.indexOf("process.env.OH_DATA_DIR = DATA_DIR"));
  assert.match(main, /if \(!IS_BETA && !IS_MULTIPLAYER && !IS_TEST\) \{\n  try \{\n    carryOverLibrary/);
});
