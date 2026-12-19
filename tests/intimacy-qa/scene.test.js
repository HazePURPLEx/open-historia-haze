// Open Historia — independent offline regression checks. See LICENSE.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { date, fixture, harness } from "./harness.js";
import { withRecordChange, undoRecordChange } from "../../src/runtime/recordChanges.js";
import { privateAction } from "../../src/runtime/privateContinuity.js";
import { normalizeScene, sceneBuildUp } from "../../src/runtime/scene.js";

const move = "Ask about the concert";
const stale = /scene changed before this response could be saved/i;

// Wait for provider entry, never for a guessed number of milliseconds.
// A setup failure must surface instead of leaving the test waiting.
async function pending(h, options = {}) {
  const delay = h.delay();
  const result = h.playSceneBeat({ move, ...options });
  const request = await Promise.race([delay.started, result.then(() => assert.fail("No mock request"))]);
  return { request, result, finish: () => delay.finish("Late garden reply") };
}

test("abort mid-reply preserves the opening across reload and releases the lock", async () => {
  const h = harness();
  const original = structuredClone(h.worlds.A);
  const stop = new AbortController();
  const job = await pending(h, { signal: stop.signal });
  stop.abort();
  job.finish();
  await assert.rejects(job.result, stale);
  assert.deepEqual(h.worlds.A, original);
  h.worlds.A = JSON.parse(JSON.stringify(h.worlds.A));
  h.worlds.A.scene = normalizeScene(h.worlds.A.scene);
  const resumed = await h.playSceneBeat({ move });
  assert.equal(resumed.beats.length, 2);
  assert.equal(resumed.beats[1].text, "They discuss the concert.");
  assert.deepEqual(resumed.beats[0], original.scene.beats[0]);
  assert.equal(h.requests.length, 2);
});

test("cancel after interruption files nothing and needs no new reply", async () => {
  const h = harness();
  const { scene, ...remaining } = structuredClone(h.worlds.A);
  const stop = new AbortController();
  const job = await pending(h, { signal: stop.signal });
  stop.abort();
  job.finish();
  await assert.rejects(job.result, stale);
  assert.equal(await h.cancelScene(scene.id), true);
  assert.deepEqual(h.worlds.A, remaining);
  assert.equal(h.requests.length, 1);
});

test("A to B with identical actor, URL and scene rejects the delayed write", async () => {
  const h = harness();
  const before = structuredClone(h.worlds);
  const job = await pending(h);
  h.switchTo("B");
  job.finish();
  await assert.rejects(job.result, stale);
  assert.deepEqual(h.worlds, before);
});

test("A to B stops forwarding A's streamed draft", async () => {
  const h = harness();
  const drafts = [];
  const job = await pending(h, { onText: text => drafts.push(text) });
  job.request.onToolProgress({ args: { text: "First fragment" } });
  h.switchTo("B");
  job.request.onToolProgress({ args: { text: "Late fragment" } });
  job.finish();
  await assert.rejects(job.result, stale);
  assert.deepEqual(drafts, ["First fragment"]);
});

test("switching A to B and back invalidates the original request", async () => {
  const h = harness();
  const before = structuredClone(h.worlds);
  const job = await pending(h);
  h.switchTo("B");
  h.switchTo("A");
  job.finish();
  await assert.rejects(job.result, stale);
  assert.deepEqual(h.worlds, before);
});

test("undo and replay reproduce one accepted move without a duplicate", async () => {
  const h = harness();
  const original = structuredClone(h.worlds.A);
  await h.playSceneBeat({ move });
  const accepted = structuredClone(h.worlds.A);
  assert.equal(accepted.scene.beats.length, 2);
  assert.match(accepted.scene.beats[1].text, /discuss the concert/);
  await h.takeBackSceneBeat(original.scene.id);
  assert.deepEqual(h.worlds.A, original);
  assert.equal(h.requests.length, 1);
  await h.playSceneBeat({ move });
  assert.deepEqual(h.worlds.A, accepted);
  assert.equal(h.requests.length, 2);
});

const template = JSON.parse(readFileSync(new URL("../../src/Game/AI/defaultPrompts.json", import.meta.url))).tasks.sceneBeat;
const secret = "Cedar Lantern 47";
async function promptFor(name, before = "") {
  let world = fixture(name, before);
  const mark = { label: "Finch", kind: "tattoo" };
  for (const action of [
    { ...mark, type: "appearance", visible: true, meaning: secret },
    { ...mark, type: "observe" },
    { ...mark, type: "explain" },
  ]) world = privateAction(world, "m", action, date);
  const h = harness(world);
  await h.playSceneBeat({ move });
  const variables = h.requests[0];
  assert.ok(variables.sceneWho.includes(name));
  return Object.keys(variables).filter(key =>
    template.includes("${" + key + "}") && String(variables[key]).includes(secret));
}

test("only the informed character receives the private meaning from records", async () => {
  assert.ok((await promptFor("Mira Lane")).includes("sceneWomen"));
  assert.deepEqual(await promptFor("Jo Reed"), []);
});

test("private Advisor history does not expose the meaning to an uninformed character", async () => {
  const history = "In private, Sam told only Mira that the finch means " + secret + ".";
  assert.deepEqual(await promptFor("Jo Reed", sceneBuildUp([{ role: "advisor", text: history }])), []);
});

test("journal undo after reload removes private knowledge and replay restores it once", async () => {
  const mark = { label: "Finch", kind: "tattoo", visible: true, meaning: secret };
  const shown = privateAction(fixture(), "m", { ...mark, type: "appearance" }, date);
  const seen = privateAction(shown, "m", { type: "observe", label: mark.label }, date);
  const explain = w => privateAction(w, "m", { type: "explain", label: mark.label }, date);
  const journal = w => withRecordChange(w, explain(w), { id: "explanation", date, round: 1 });
  const first = JSON.parse(JSON.stringify(journal(seen)));
  const undone = undoRecordChange(first, "explanation");
  assert.ok(!undone.blocked);
  assert.deepEqual(undone.world.household.personal, seen.household.personal);
  const replay = journal(undone.world);
  assert.deepEqual(replay.household.personal, first.household.personal);
  for (const [world, knows] of [[first, true], [undone.world, false], [replay, true]]) {
    const h = harness(world);
    await h.playSceneBeat({ move });
    assert.equal(h.requests[0].sceneWomen.includes(secret), knows);
  }
});

test("a boundary edited while the model is answering invalidates the turn",async()=>{
  const h=harness();
  const job=await pending(h);
  h.worlds.A=privateAction(h.worlds.A,"m",{type:"preferences",limit:"dancing"},date);
  job.finish();
  await assert.rejects(job.result, stale);
  assert.equal(h.worlds.A.scene.beats.length,1);
});

test("ordinary close links an accepted affair, drive and overnight memory exactly once when recap fails",async()=>{
  const w=fixture();
  const [m,j]=w.circle.people;
  m.status="active";
  m.partner=j.name+", exclusive";
  w.scene.beats.push({text:"A slow dance.",asked:"Try dancing",acts:["dancing"],
    liked:"dancing",turn:{response:"welcomes",kind:"liked",sexual:true,action:"They dance."}});
  const {withEncounterKept}=await import("../../src/runtime/sceneDrive.js");
  const h=harness(withEncounterKept(w,w.scene,{date}));
  const {completion}=await h.endScene();
  const saved=JSON.parse(JSON.stringify(h.worlds.A));
  assert.equal(saved.pendingSceneCompletion.id,completion.id);
  assert.equal(saved.household.personal[0].familiarity,1);
  assert.equal(saved.household.lovers[0].cheatingOn,j.name);
  assert.equal(saved.sceneDrive.encounters.length,1);
  assert.equal(saved.sceneNights.length,1);
  assert.equal(await h.endScene(),null);
  assert.deepEqual(JSON.parse(JSON.stringify(h.worlds.A)),saved);
  const undo=undoRecordChange(saved,completion.recordChangeId).world;
  assert.equal(undo.household.lovers.length,0);
  assert.equal(undo.sceneDrive?.encounters?.length||0,0);
  assert.equal(undo.sceneNights?.length||0,0);
});

test("a multiplayer guest never receives the host's private drive and encounter history",async()=>{
  const {projectWorld,HOST_ONLY_WORLD_KEYS}=await import("../../src/multiplayer/host/projection.js");
  assert.ok(HOST_ONLY_WORLD_KEYS.includes("sceneDrive"));
  const world={sceneDrive:{baseline:{Sam:{libido:60}},encounters:[{highlight:"private evidence"}]}};
  const guest=projectWorld(world,"guest",{host:"host"});
  assert.equal(Object.hasOwn(guest,"sceneDrive"),false);
  assert.ok(!JSON.stringify(guest).includes("private evidence"));
  assert.equal(world.sceneDrive.encounters.length,1);
});
