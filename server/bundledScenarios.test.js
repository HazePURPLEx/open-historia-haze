// Run: node --test server/bundledScenarios.test.js
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { BUNDLED_SEED_ROOT, seedBundledScenarios } from "./bundledScenarios.js";

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), "oh-bundled-"));
const seedWith = (root, scenario = {}) => {
  const dir = path.join(root, "fate");
  fs.mkdirSync(path.join(dir, "assets"), { recursive: true });
  fs.writeFileSync(path.join(dir, "assets", "regions.geojson"), JSON.stringify({ type: "FeatureCollection", features: [] }));
  fs.writeFileSync(path.join(dir, "scenario.json"), JSON.stringify({
    schema: "x", scenario: { id: "fate", name: "Fate", ...scenario }, data: {},
    assets: { regionsGeojson: { fileName: "regions.geojson", mode: "file", file: "assets/regions.geojson", format: "json" } },
  }));
};
const fakeStore = () => {
  const library = new Map();
  const calls = [];
  return {
    library, calls,
    importScenarioBundle: (bundle, options) => { calls.push(["import", bundle.scenario.id, options]); library.set(bundle.scenario.id, bundle); },
    updateScenarioFromBundle: (id, bundle) => { calls.push(["update", id]); library.set(id, bundle); },
    scenarioExists: (id) => library.has(id),
    // Its export: what it holds, with a stamp an export puts on that must not count as an edit.
    exportScenarioBundle: (id) => ({ ...structuredClone(library.get(id)), exportedAt: String(Math.random()) }),
  };
};
// The player edits the library's copy (its rules, say).
const edit = (store, id) => { const copy = store.library.get(id); store.library.set(id, { ...copy, data: { ...copy.data, world: { chatRules: "my own rules" } } }); };

test("a first run adds it, selected, with its files put back; a restart does nothing", async () => {
  const seedRoot = temp(), dataDir = temp(), store = fakeStore();
  seedWith(seedRoot);
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), ["added fate"]);
  assert.deepEqual(store.calls[0], ["import", "fate", { setSelected: true }]);
  assert.deepEqual(store.library.get("fate").assets.regionsGeojson, { fileName: "regions.geojson", mode: "embedded", data: { type: "FeatureCollection", features: [] } });
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), []);
  assert.equal(store.calls.length, 1);
});

test("a newer bundled copy updates the library's in place", async () => {
  const seedRoot = temp(), dataDir = temp(), store = fakeStore();
  seedWith(seedRoot);
  await seedBundledScenarios({ store, dataDir, seedRoot });
  seedWith(seedRoot, { subtitle: "new rules" });
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), ["updated fate"]);
  assert.equal(store.library.get("fate").scenario.subtitle, "new rules");
});

test("one the player deleted stays deleted, even when a newer copy ships", async () => {
  const seedRoot = temp(), dataDir = temp(), store = fakeStore();
  seedWith(seedRoot);
  await seedBundledScenarios({ store, dataDir, seedRoot });
  store.library.delete("fate");
  seedWith(seedRoot, { subtitle: "new rules" });
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), []);
  assert.equal(store.library.has("fate"), false);
});

test("one the player imported themselves is never written over: the new version comes in beside it", async () => {
  const seedRoot = temp(), dataDir = temp(), store = fakeStore();
  seedWith(seedRoot);
  store.library.set("fate", { scenario: { id: "fate", name: "Fate" }, data: { world: { chatRules: "mine" } } });
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), ["kept your fate; added fate-latest"]);
  assert.equal(store.library.get("fate").data.world.chatRules, "mine");
  assert.equal(store.library.get("fate-latest").scenario.name, "Fate (latest version)");
  assert.deepEqual(store.calls.at(-1), ["import", "fate-latest", { setSelected: false }]);
  // The next update reaches the latest-version copy, never the player's.
  seedWith(seedRoot, { subtitle: "new rules" });
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), ["kept your fate; updated fate-latest"]);
  assert.equal(store.library.get("fate").data.world.chatRules, "mine");
  assert.equal(store.library.get("fate-latest").scenario.subtitle, "new rules");
});

test("one the player edited after it was seeded is kept, and the new version comes in beside it", async () => {
  const seedRoot = temp(), dataDir = temp(), store = fakeStore();
  seedWith(seedRoot);
  await seedBundledScenarios({ store, dataDir, seedRoot });
  edit(store, "fate");
  seedWith(seedRoot, { subtitle: "new rules" });
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), ["kept your fate; added fate-latest"]);
  assert.equal(store.library.get("fate").data.world.chatRules, "my own rules");
  assert.equal(store.library.get("fate").scenario.subtitle, undefined);
  assert.equal(store.library.get("fate-latest").scenario.subtitle, "new rules");
  // Edited latest-version copy: left alone too, and nothing more is added.
  edit(store, "fate-latest");
  seedWith(seedRoot, { subtitle: "newer rules" });
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), ["kept your fate and your edited fate-latest; the new version was not brought in"]);
  assert.equal(store.library.get("fate-latest").data.world.chatRules, "my own rules");
});

test("a record from before edits were told apart counts the copy as the player's", async () => {
  const seedRoot = temp(), dataDir = temp(), store = fakeStore();
  seedWith(seedRoot);
  await seedBundledScenarios({ store, dataDir, seedRoot });
  const markerPath = path.join(dataDir, "bundled-scenarios.json");
  const marker = JSON.parse(fs.readFileSync(markerPath, "utf-8"));
  fs.writeFileSync(markerPath, JSON.stringify({ fate: marker.fate.revision }));
  seedWith(seedRoot, { subtitle: "new rules" });
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), ["kept your fate; added fate-latest"]);
  assert.equal(store.library.get("fate").scenario.subtitle, undefined);
});

// Fate is the scenario author's own: bundled on the testing branch only, never on release.
test("Fate ships in the seed, and the installer packs it", { skip: !fs.existsSync(path.join(BUNDLED_SEED_ROOT, "fate", "scenario.json")) && "Fate is not bundled on this branch" }, () => {
  const fate = JSON.parse(fs.readFileSync(path.join(BUNDLED_SEED_ROOT, "fate", "scenario.json"), "utf-8"));
  assert.equal(fate.scenario.id, "fate-sandbox-2-0");
  for (const descriptor of Object.values(fate.assets)) if (descriptor.mode === "file") assert.ok(fs.existsSync(path.join(BUNDLED_SEED_ROOT, "fate", descriptor.file)), descriptor.file);
  const files = JSON.parse(fs.readFileSync(path.join(BUNDLED_SEED_ROOT, "..", "..", "..", "package.json"), "utf-8")).build.files;
  assert.ok(files.includes("server/**") && !files.some((entry) => /^!server\/seed/.test(entry)));
});
