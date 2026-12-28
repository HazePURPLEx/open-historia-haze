// Run: node --test server/lockedScenarios.test.js
// The locks of a scenario, all the way: saved by the admin, in the game made from it, through a player's saves and turns, and refused where they were
// changed. The game's own server code is used as it is, in a copy that knows a key made for this run (adminKeys.js holds the real ones).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), copy = fs.mkdtempSync(path.join(os.tmpdir(), "locked-")), data = path.join(copy, "data");
process.env.OH_DATA_DIR = data; process.env.OH_UPDATE_CHECKS = "0";
fs.mkdirSync(path.join(copy, "server"));
for (const name of fs.readdirSync(path.join(root, "server"))) if (name !== "data" && !name.endsWith(".test.js")) { const from = path.join(root, "server", name); if (fs.statSync(from).isDirectory()) fs.symlinkSync(from, path.join(copy, "server", name)); else fs.copyFileSync(from, path.join(copy, "server", name)); }
for (const name of ["src", "public", "node_modules", "package.json"]) fs.symlinkSync(path.join(root, name), path.join(copy, name));
test.after(() => fs.rmSync(copy, { recursive: true, force: true }));

const { createGameRules } = await import("./gameRules.js"), PASSWORD = "a long password", RULE = "0123456789";
const maker = createGameRules({ dir: path.join(data, "rules"), adminKey: "", spareKey: "" }); maker.admin.make({ password: PASSWORD, sparePassword: PASSWORD });
const { lines } = maker.state({ local: true }).admin, keys = path.join(copy, "server/adminKeys.js");
fs.writeFileSync(keys, fs.readFileSync(keys, "utf8").replace(/ADMIN_KEY = "[^"]*"/, `ADMIN_KEY = "${lines.admin}"`).replace(/SPARE_KEY = "[^"]*"/, `SPARE_KEY = "${lines.spare}"`));
const store = await import(pathToFileURL(path.join(copy, "server/libraryStore.js"))), { gameRules } = await import(pathToFileURL(path.join(copy, "server/gameRulesHere.js")));
const draft = (rules) => JSON.stringify({ body: JSON.stringify({ scenario: "", rules }) });
const worldFile = (kind, id) => path.join(data, kind, id, "world.json"), readWorld = (kind, id) => JSON.parse(fs.readFileSync(worldFile(kind, id), "utf8"));
const change = (kind, id, how) => fs.writeFileSync(worldFile(kind, id), JSON.stringify(how(readWorld(kind, id))));
const wordsOf = (world) => JSON.parse(JSON.parse(world.lockedRules).body).rules;

test("a scenario's locks go with every copy of it and every game, whatever a player saves over them", () => {
  const made = store.createScenario({ name: "Locked one" }).scenario.id;
  assert.throws(() => store.updateScenario(made, { worldPatch: { lockedRules: draft({ [RULE]: "Mine." }) } }), /Only the admin/); assert.equal(readWorld("scenarios", made).lockedRules, undefined);
  gameRules.admin.open({ password: PASSWORD }); store.updateScenario(made, { worldPatch: { lockedRules: draft({ [RULE]: "Mine." }) } }); gameRules.admin.close();
  const locked = readWorld("scenarios", made); assert.deepEqual(wordsOf(locked), { [RULE]: "Mine." }); assert.ok(locked.lockedScenario);
  // A player's own saves, whole and in part.
  store.updateScenario(made, { worldPatch: { builtInRules: `{"${RULE}":"Theirs."}` } }); const { lockedRules: _, lockedScenario: __, ...without } = locked; store.updateScenario(made, { world: without }); assert.equal(readWorld("scenarios", made).lockedRules, locked.lockedRules);
  assert.throws(() => store.updateScenario(made, { worldPatch: { lockedRules: "" } }), /Only the admin/);
  const game = store.createGame({ name: "Played", scenarioId: made, setActive: true }).game.id; assert.equal(readWorld("games", game).lockedRules, locked.lockedRules); assert.equal(readWorld("games", game).lockedScenario, locked.lockedScenario);
  store.updateGame(game, { worldPatch: { lockedRules: "", lockedScenario: "", simulationRules: "x" } }); assert.equal(readWorld("games", game).lockedRules, locked.lockedRules); assert.equal(readWorld("games", game).simulationRules, "x");
  store.updateGame(game, { world: without }); assert.equal(readWorld("games", game).lockedRules, locked.lockedRules);
  store.writeRuntimeJsonAsset("world", { ...without, simulationRules: "y" }, { expectedGameId: game }); assert.equal(readWorld("games", game).lockedRules, locked.lockedRules); assert.equal(store.readRuntimeJsonAsset("world").data.lockedScenario, locked.lockedScenario);
  // Given to somebody else as a file, and taken in.
  const bundle = JSON.parse(JSON.stringify(store.exportScenarioBundle(made))), taken = store.importScenarioBundle(bundle).scenario.id; assert.equal(readWorld("scenarios", taken).lockedRules, locked.lockedRules);
  const copied = store.createScenario({ name: "Copy", seedScenarioId: made }).scenario.id; assert.equal(readWorld("scenarios", copied).lockedRules, locked.lockedRules);
  for (const how of [(world) => ({ ...world, lockedRules: world.lockedRules.replace("Mine.", "Ours.") }), ({ lockedRules: gone, ...world }) => world, (world) => ({ ...world, lockedRules: JSON.parse(world.lockedRules), builtInRules: `{"${RULE}":"Theirs."}` }), (world) => ({ ...world, lockedRules: [world.lockedRules] })]) {
    const changed = structuredClone(bundle); changed.data.world = how(changed.data.world); const before = fs.readdirSync(path.join(data, "scenarios")).length;
    assert.throws(() => store.importScenarioBundle(changed), /locked rules were changed or taken out/); assert.throws(() => store.updateScenarioFromBundle(made, changed), /locked rules were changed or taken out/); assert.equal(fs.readdirSync(path.join(data, "scenarios")).length, before, "and nothing of it is left behind");
    change("scenarios", copied, how); assert.throws(() => store.createGame({ name: "No", scenarioId: copied }), /locked rules were changed or taken out/); fs.writeFileSync(worldFile("scenarios", copied), JSON.stringify(locked));
    const played = structuredClone(store.exportGameBundle(game)); played.data.world = how(played.data.world); assert.throws(() => store.importGameBundle(played), /locked rules were changed or taken out/);
    const good = readWorld("games", game); change("games", game, how); assert.throws(() => store.readRuntimeJsonAsset("world"), /can't be opened/); assert.throws(() => store.setActiveGame(game), /can't be opened/); fs.writeFileSync(worldFile("games", game), JSON.stringify(good)); store.setActiveGame(game); store.readRuntimeJsonAsset("world");
  }
  // A version with every trace of them gone, over the one that has them here.
  const bare = structuredClone(bundle); delete bare.data.world.lockedRules; delete bare.data.world.lockedScenario; const name = readWorld("scenarios", taken);
  assert.throws(() => store.updateScenarioFromBundle(taken, bare), /locked rules were changed or taken out/); assert.deepEqual(readWorld("scenarios", taken), name); store.updateScenarioFromBundle(taken, bundle); assert.equal(readWorld("scenarios", taken).lockedRules, locked.lockedRules);
  // The admin unlocks the last one: that version can be taken, and nothing is locked in it any more.
  gameRules.admin.open({ password: PASSWORD }); store.updateScenario(made, { worldPatch: { lockedRules: draft({}) } }); gameRules.admin.close();
  store.updateScenarioFromBundle(taken, JSON.parse(JSON.stringify(store.exportScenarioBundle(made)))); assert.deepEqual(wordsOf(readWorld("scenarios", taken)), {}); store.createGame({ name: "Free", scenarioId: taken });
});
test("a scenario and a game without locks are saved as they always were", () => {
  const made = store.createScenario({ name: "Open one" }).scenario.id; store.updateScenario(made, { worldPatch: { simulationRules: "x", lockedRules: "" } });
  const game = store.createGame({ name: "Open game", scenarioId: made }).game.id, world = readWorld("games", game); assert.equal(world.simulationRules, "x"); assert.ok(!world.lockedRules && !world.lockedScenario);
});
