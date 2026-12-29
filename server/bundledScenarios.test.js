// Run: node --test server/bundledScenarios.test.js
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { BUNDLED_SEED_ROOT, isAsShipped, seedBundledScenarios } from "./bundledScenarios.js";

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

test("one the player had imported before the game shipped it is left alone where it is this version, and has the new one beside it where it isn't", async () => {
  const seedRoot = temp(), dataDir = temp(), store = fakeStore(), first = fakeStore();
  seedWith(seedRoot);
  await seedBundledScenarios({ store: first, dataDir: temp(), seedRoot });
  // (What an import adds of its own is no difference.)
  store.library.set("fate", { ...first.library.get("fate"), data: { added: true } });
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), []); assert.deepEqual([...store.library.keys()], ["fate"]);
  seedWith(seedRoot, { subtitle: "newer" });
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), ["kept your fate; added fate-latest"]);
  const other = fakeStore(); other.library.set("fate", { ...first.library.get("fate"), scenario: { id: "fate", name: "Fate", subtitle: "older" } });
  assert.deepEqual(await seedBundledScenarios({ store: other, dataDir: temp(), seedRoot }), ["kept your fate; added fate-latest"]);
});

test("Rise to Power ships as the file in scenarios/ has it", async () => {
  const { default: JSZip } = await import("jszip"), zip = await JSZip.loadAsync(fs.readFileSync(new URL("../scenarios/Fate-Rise-to-Power-1.2-Scenario.zip", import.meta.url))), dir = path.join(BUNDLED_SEED_ROOT, "rise-to-power");
  for (const [name, file] of Object.entries(zip.files)) if (!file.dir) assert.ok(fs.readFileSync(path.join(dir, name)).equals(await file.async("nodebuffer")), name);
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

test("Rise to Power ships in the seed, it alone, and the installer packs it", () => {
  assert.deepEqual(fs.readdirSync(BUNDLED_SEED_ROOT), ["rise-to-power"]);
  const fate = JSON.parse(fs.readFileSync(path.join(BUNDLED_SEED_ROOT, "rise-to-power", "scenario.json"), "utf-8"));
  assert.equal(fate.scenario.id, "fate-rise-to-power");
  for (const descriptor of Object.values(fate.assets)) if (descriptor.mode === "file") assert.ok(fs.existsSync(path.join(BUNDLED_SEED_ROOT, "rise-to-power", descriptor.file)), descriptor.file);
  const files = JSON.parse(fs.readFileSync(path.join(BUNDLED_SEED_ROOT, "..", "..", "..", "package.json"), "utf-8")).build.files;
  assert.ok(files.includes("server/**") && !files.some((entry) => /^!server\/seed/.test(entry)));
});

// On our Community page too: a store that keeps each copy's link, as the real one does (an import has none, an Update marks it edited).
const linkStore = () => {
  const store = fakeStore(), links = new Map();
  return { ...store, links, scenarioHubOrigin: (id) => links.get(id) ?? null, linkScenarioToPost: (id, link) => links.set(id, link) };
};
const onPage = (root, version) => {
  const post = { postId: 1000001, bundleUrl: `https://x/${version}.zip`, fileAt: `2026-12-${20 + version}T00:00:00.000Z` };
  fs.writeFileSync(path.join(root, "fate", "community.json"), JSON.stringify(post));
  return post;
};

test("one that is on the Community page is linked to it, as an import from there would be", async () => {
  const seedRoot = temp(), dataDir = temp(), store = linkStore();
  seedWith(seedRoot);
  // A game from before the link: the next start links it, once, unless the player changed it.
  await seedBundledScenarios({ store, dataDir, seedRoot });
  assert.equal(store.links.size, 0);
  const first = onPage(seedRoot, 1);
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), []);
  assert.deepEqual(store.links.get("fate"), first);
  store.links.clear(); // (unlinked by the player: not linked again)
  await seedBundledScenarios({ store, dataDir, seedRoot });
  assert.equal(store.links.size, 0);
  // A new game, and then a new version with the game.
  const fresh = linkStore(), freshDir = temp();
  await seedBundledScenarios({ store: fresh, dataDir: freshDir, seedRoot });
  assert.deepEqual(fresh.links.get("fate"), first);
  seedWith(seedRoot, { subtitle: "new rules" });
  const second = onPage(seedRoot, 2);
  assert.deepEqual(await seedBundledScenarios({ store: fresh, dataDir: freshDir, seedRoot }), ["updated fate"]);
  assert.deepEqual(fresh.links.get("fate"), second);
});

test("a changed copy from before the link is not linked: it is the player's", async () => {
  const seedRoot = temp(), dataDir = temp(), store = linkStore();
  seedWith(seedRoot);
  await seedBundledScenarios({ store, dataDir, seedRoot });
  edit(store, "fate");
  onPage(seedRoot, 1);
  await seedBundledScenarios({ store, dataDir, seedRoot });
  assert.equal(store.links.size, 0);
});

test("a copy updated from the Community page is still the game's: no older version replaces it, no second one comes in", async () => {
  const seedRoot = temp(), dataDir = temp(), store = linkStore();
  seedWith(seedRoot); onPage(seedRoot, 1);
  await seedBundledScenarios({ store, dataDir, seedRoot });
  store.library.get("fate").scenario.subtitle = "third, from the page";
  store.links.set("fate", { postId: 1000001, bundleUrl: "https://x/3.zip", fileAt: "2026-12-23T00:00:00.000Z" });
  seedWith(seedRoot, { subtitle: "second" }); onPage(seedRoot, 2);
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), []);
  assert.equal(store.library.get("fate").scenario.subtitle, "third, from the page");
  seedWith(seedRoot, { subtitle: "fourth" }); const fourth = onPage(seedRoot, 4);
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), ["updated fate"]);
  assert.deepEqual(store.links.get("fate"), fourth);
  // Edited since: the player's, with the new one beside it.
  store.links.set("fate", { ...fourth, editedAt: "2026-12-25T00:00:00.000Z" }); edit(store, "fate");
  seedWith(seedRoot, { subtitle: "fifth" }); const fifth = onPage(seedRoot, 5);
  assert.deepEqual(await seedBundledScenarios({ store, dataDir, seedRoot }), ["kept your fate; added fate-latest"]);
  assert.deepEqual(store.links.get("fate-latest"), fifth);
  assert.deepEqual([...store.library.keys()], ["fate", "fate-latest"]);
});

test("a copy as it was brought in is one every machine with the game has; an edited one, and one of the player's own, isn't (B-588)", async () => {
  const seedRoot = temp(), dataDir = temp(), store = fakeStore();
  seedWith(seedRoot);
  assert.equal(isAsShipped({ store, dataDir }, "fate"), false, "nothing brought in yet");
  await seedBundledScenarios({ store, dataDir, seedRoot });
  assert.equal(isAsShipped({ store, dataDir }, "fate"), true);
  edit(store, "fate");
  assert.equal(isAsShipped({ store, dataDir }, "fate"), false);
  store.library.set("mine", { scenario: { id: "mine" } });
  assert.equal(isAsShipped({ store, dataDir }, "mine"), false);
  // Its map still goes with the game, as the other machine may have another version of it; only the question isn't asked (gameZip.js).
  const zip = fs.readFileSync(new URL("../src/runtime/gameZip.js", import.meta.url), "utf8");
  assert.match(zip, /if \(confirmCarryingScenario && !scenarioRef\.shipped\) \{/);
  assert.doesNotMatch(zip.match(/const gameZipNeedsScenario = [\s\S]*?;/)[0], /shipped/);
});
