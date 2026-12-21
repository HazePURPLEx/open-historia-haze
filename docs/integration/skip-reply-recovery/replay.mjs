/*! Open Historia — offline skip reply regression check. */
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const driver = new URL("../phase-1b/step.mjs", import.meta.url);
const here = fileURLToPath(import.meta.url);
const game = "base-65";

if (process.argv[1] === here) {
  // Each step starts a fresh game process, with the existing offline adapter.
  const root = mkdtempSync(join(tmpdir(), "phase1b-replies-"));
  const run = (dir, operation, variant) => {
    const args = ["--import", new URL("../phase-1b/env.mjs", import.meta.url).href];
    if (operation === "jump") args.push("--import", import.meta.url);
    const child = spawnSync(process.execPath, [...args, fileURLToPath(driver), operation, "6.5", game, "7"], {
      cwd: fileURLToPath(new URL("../../../", import.meta.url)),
      env: { ...process.env, OH_DATA_DIR: dir, OH_TEST_REPLY: variant },
      timeout: 120000, encoding: "utf8",
    });
    assert.equal(child.status, 0, child.error?.message || child.stderr + child.stdout);
  };
  try {
    const seed = join(root, "seed");
    run(seed, "seed", "clean");
    let control;
    for (const variant of ["clean", "brace", "echo", "indented", "truncated"]) {
      const dir = join(root, variant);
      cpSync(seed, dir, { recursive: true });
      run(dir, "jump", variant);
      run(dir, "verify", variant);
      const read = name => JSON.parse(readFileSync(join(dir, "games", game, name + ".json"), "utf8"));
      const world = read("world"), events = read("storage/events");
      for (const row of world.recordChanges) { delete row.at; delete row.id; }
      for (const event of events) delete event.createdAt;
      const state = [read("game"), world, events, ...["actions","chat","advisor"].map(k => read("storage/" + k))];
      assert.equal(state[0].round, 2);
      assert.equal(state[0].gameDate, "2016-01-08");
      assert.deepEqual(world.character.possessions.filter(p => p.name === "Workshop key").map(p => p.quantity), [1]);
      assert.equal(events.filter(e => e.title === "The spare key arrives").length, 1);
      assert.ok(!JSON.stringify(state).includes("Discarded draft"));
      control ??= state;
      assert.deepEqual(state, control, variant);
      console.log(variant, "passed");
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
} else {
  // Decorate the driver's mock only. Its own checks require one canonical
  // commit and one call to the successful mock. Count failed attempts here.
  registerHooks({ load(url, ctx, next) {
    if (url !== driver.href) return next(url, ctx);
    const source = readFileSync(driver, "utf8");
    const call = "await simulateTimelineJump({days:+param,cannedTurn:false});";
    assert.equal(source.split(call).length, 2);
    return { shortCircuit: true, format: "module",
      source: source.replace(call, "await globalThis.replaySkip(simulateTimelineJump);") };
  }});
  globalThis.replaySkip = async jump => {
    const variant = process.env.OH_TEST_REPLY;
    const mock = globalThis.provider;
    let attempts = 0;
    globalThis.provider = async (prompt, history, opts) => {
      assert.equal(opts.taskKey, "jumpForward");
      if (++attempts === 1 && variant === "truncated") {
        return { rawText: '{"characterUpdates":["item add | name: Discarded draft | quantity: 1"],"events":[{"date":"' };
      }
      const { toolInput } = await mock(prompt, history, opts);
      toolInput.characterUpdates = ["item add | name: Workshop key | category: Gear | quantity: 1"];
      toolInput.events = [{
        date: "2016-01-03", title: "The spare key arrives", description: "The caretaker sends a spare workshop key.",
        life: "life", playerRelated: true, knownBy: [], because: "others",
        impacts: { puppetUpdates: "", storylineUpdates: "" }, scriptedBeat: "",
      }];
      let rawText = JSON.stringify(toolInput, null, variant === "indented" ? 2 : 0);
      if (variant === "brace") rawText = rawText.replace('"scriptedBeat":""}]', '"scriptedBeat":""}}]');
      if (variant === "echo" || variant === "indented") {
        rawText = rawText.replace(/"storylineUpdates":\s*""/, '"storylineUpdates":"storylineUpdates":"');
      }
      if (["brace", "echo", "indented"].includes(variant)) assert.throws(() => JSON.parse(rawText), SyntaxError);
      return { rawText };
    };
    await jump({ days: 7, cannedTurn: false });
    assert.equal(attempts, variant === "truncated" ? 2 : 1);
  };
}
