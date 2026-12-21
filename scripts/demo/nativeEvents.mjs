// Native events · integration baseline (Agent 4, docs/integration/native-event-engine.md, "Prove the AI budget").
// Starts a fresh Fate: London 6.5 game, runs two 7-day time skips against a fixed mock AI, and records what each
// provider call was sent: its task, the size and SHA-256 of the prompt, the history and the answer's format. Run it
// with native events off now and on later: identical inputs must give identical requests.
//
// One operation per process (the save store keeps caches): run scripts/demo/nativeEvents.sh, which also isolates the
// data folder. Mock AI only; anything else fails closed (docs/integration/phase-1b/env.mjs).
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import JSZip from "jszip";
import * as db from "../../server/libraryStore.js";
import { refreshLibraryCatalog } from "../../src/runtime/library.js";
import { readGameStateBundle, normalizeWorldState, writeCanonicalTurnState } from "../../src/runtime/gameState.js";
import { worldWithPlayerGroup } from "../../src/runtime/newGameWorld.js";
import { normalizeStartForm, withPlayerName, startFormLines } from "../../src/runtime/startForm.js";
import { prepareHouseholdFiling } from "../../src/Game/AI/householdFiling.js";
import { withPolicy } from "../../src/runtime/companyDesk.js";
import { simulateTimelineJump } from "../../src/Game/AI/gameplay.js";
import { jumpTargetDate } from "../../src/runtime/jumpDates.js";
import { activateNativeEvents, nativeEventsOn } from "../../src/runtime/nativeEvents/host/session.js";

assert.ok(process.env.OH_DATA_DIR?.includes("native-events-"), "run through scripts/demo/nativeEvents.sh");
const [mode, out] = process.argv.slice(2);
// NE_VARIANT: "baseline" (the scenario's start), "control" (plus robotics research from day one), "on" (the control,
// with native events switched on). Control and on must send identical requests. NE_DAYS: each skip's length.
const variant = process.env.NE_VARIANT || "baseline";
// NE_VARIANT=business exercises 6.6 with a company and enough synthetic
// public history to carry a summary in the skip. Never use a player's save.
// NE_VARIANT=managed is the combined Agents 1/2/3 regression case. A second
// hire and marketing in the skip must not override the policy and player.
// NE_VARIANT=ordered is the managed case with his own Action queued to hire 20 and advertise heavily: the skip's line
// names the Action, so it wins over the CEO (BUGS.md B-2).
const ordered = variant === "ordered";
const managed = variant === "managed" || ordered;
const business = variant === "business" || managed;
const days = Number(process.env.NE_DAYS) || 7;
const id = "native-events-baseline";
const player = "Rowan Marsh";
const sha = (value) => createHash("sha256").update(typeof value === "string" ? value : JSON.stringify(value ?? null)).digest("hex").slice(0, 16);
const size = (value) => (typeof value === "string" ? value : JSON.stringify(value ?? null)).length;
const calls = [];
let target = "";
const json = (data) => Response.json(data ?? null);
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input, "http://localhost");
  const p = url.pathname;
  const m = init.method || "GET";
  if (url.origin !== "http://localhost") return globalThis.unexpected(p);
  if (p === "/api/library") return json(db.getLibraryCatalog());
  if (p.startsWith("/api/scenarios/") && m === "GET") {
    const asset = db.resolveScenarioUploadAsset(p.split("/")[3], p.split("/")[5]);
    return new Response(fs.readFileSync(asset.sourcePath), { headers: { "Content-Type": asset.mimeType || "application/octet-stream" } });
  }
  if (p.startsWith("/api/runtime/json/")) {
    const key = p.split("/").at(-1);
    if (m === "GET") return json(db.readRuntimeJsonAsset(key).data);
    if (m === "PUT") {
      const minimal = init.headers?.Prefer === "return=minimal";
      const written = db.writeRuntimeJsonAsset(key, JSON.parse(init.body), { expectedGameId: url.searchParams.get("expectedGameId") ?? undefined, readBack: !minimal });
      return minimal ? new Response(null, { status: 204 }) : json(written.data);
    }
  }
  if (p === "/api/runtime/turn-commit" && m === "PUT") return json(db.writeRuntimeTurnState(JSON.parse(init.body)));
  if (p.endsWith("/parked-turn") && m === "DELETE") { db.removeGameParkedTurn(id); return json({ ok: true }); }
  return globalThis.unexpected(`${m} ${p}`);
};
// The provider: every request recorded as sent, and one fixed answer for a skip.
globalThis.provider = async (prompt, history, opts) => {
  calls.push({ task: opts.taskKey, prompt: { chars: size(prompt), sha: sha(prompt) }, history: { chars: size(history), sha: sha(history) }, format: { chars: size(opts.tool?.schema), sha: sha(opts.tool?.schema) } });
  if (business) calls.at(-1).historyFold = JSON.stringify(opts.tool?.schema || {}).includes('"history"');
  if (opts.taskKey !== "jumpForward") return globalThis.unexpected(opts.taskKey);
  const characterUpdates = managed ? [`venture update | name: Wave | ${ordered ? "action: order-hire | staff: +20" : "staff: +1"} | audience: 210000 | marketing: heavy`] : [];
  // (NE_CLEAR=0: the answer says the orders did not all resolve, though its event carries this one out. Once is once: B-23.)
  const events = ordered ? [{ date: "2016-01-05", title: "Wave takes on twenty people", description: "Twenty new staff start at Wave, and its adverts are everywhere.", importance: "minor", kind: "world", tags: [], impacts: { actionIds: ["order-hire"] } }] : [];
  return { toolInput: { events: calls.filter((call) => call.task === "jumpForward").length === 1 && target <= "2016-01-08" ? events : [], stopDate: target, summary: "A quiet week in London.", clearActions: process.env.NE_CLEAR !== "0", characterUpdates, scienceUpdates: [], lawUpdates: [] } };
};

if (mode === "seed") {
  const zip = await JSZip.loadAsync(fs.readFileSync(business ? "scenarios/Fate-London-Roboticist-6.6-Scenario.zip" : "scenarios/Fate-London-Roboticist-6.5-Scenario.zip"));
  const pack = JSON.parse(await zip.file("scenario.json").async("string"));
  for (const asset of Object.values(pack.assets)) if (asset.mode === "file") {
    const file = zip.file(asset.file);
    asset.mode = "embedded";
    if (asset.format === "base64") { asset.data = await file.async("base64"); asset.encoding = "base64"; } else asset.data = JSON.parse(await file.async("string"));
  }
  const scenario = db.importScenarioBundle(pack);
  // The game's own "Event cards" setting (setup menu): off for the control, so only the "on" game ever plans cards.
  db.createGame({ id, name: id, scenarioId: scenario.scenario.id, setActive: true, gamePatch: { country: player },
    ...(variant === "on" ? {} : { features: { personalScreens: { nativeEvents: false } } }) });
  await refreshLibraryCatalog({ force: true });
  const bundle = await readGameStateBundle({ force: true });
  const world = normalizeWorldState(worldWithPlayerGroup(bundle.world, { name: player, kind: "person" }).world);
  const form = withPlayerName(normalizeStartForm(world.startForm), player);
  bundle.world = (await prepareHouseholdFiling(startFormLines(form, { start: "london" }).join("\n"), { advisor: true }, bundle.game))(world).world;
  // Robotics research as the Advisor files it: a new technology that builds on Robotics (which he knows from the start).
  if (!business && variant !== "baseline") bundle.world.science = { ...bundle.world.science,
    tree: [...bundle.world.science.tree, { id: "tech-humanoid", name: "Humanoid Assistant", field: "Craft", tier: 4, requires: ["Robotics"], unlocks: [], effects: [], description: "A working humanoid robot.", secret: false }],
    research: [{ id: "res-humanoid", tech: "Humanoid Assistant", funding: "low", progress: 5, started: bundle.game.gameDate }] };
  // Enough in the bank that the research is paid for, not stalled (the same in both).
  if (!business && variant !== "baseline") bundle.world.person = { ...bundle.world.person, values: { ...bundle.world.person.values, fortune: 5000000 } };
  if (variant === "on") {
    bundle.world = activateNativeEvents(bundle.world, bundle.game, { campaignId: id, activeId: id });
    // A seed whose first eligible week (8 January) offers event 1, so a card is pending through the second skip.
    bundle.world.nativeEvents = { ...bundle.world.nativeEvents, seed: `${id}:native:1` };
  }
  if (business) {
    const records = [
      "[CHARACTER] business add | name: Nova Ltd | account: yes | stake: 100",
      "[CHARACTER] business money | name: Nova Ltd | amount: 200 | from: him",
    ];
    const file = await prepareHouseholdFiling(records.join("\n"), { advisor: true }, bundle.game);
    bundle.world = file(bundle.world).world;
    assert.equal(bundle.world.character.businesses.find(b => b.name === "Nova Ltd")?.bank, 200);
    bundle.world.ventures = { ventures: [{ id: "wave", name: "Wave", owner: "Nova Ltd", kind: "app",
      stage: "growing", quality: 70, audience: 100, subscription: 5, paying: 100, rate: 0 }] };
    if (managed) {
      const firm = bundle.world.character.businesses.find(b => b.name === "Nova Ltd");
      firm.bank += 499800;
      firm.books.unshift({ date: bundle.game.gameDate, text: "Opening balance", amount: 499800 });
      Object.assign(bundle.world.ventures.ventures[0], {
        staff: 40, wage: 36500, audience: 205000, auto: true, marketing: "none",
      });
      bundle.world = withPolicy(bundle.world, player, firm.name, {
        mode: "delegate", manager: { kind: "ceo", name: "Lou", style: "ambitious" },
      });
    }
    bundle.events = Array.from({ length: 50 }, (_, i) => ({
      id: "public-" + i, createdAt: "2015-12-31T00:00:00.000Z", date: "2015-12-31",
      kind: "world", title: "Local business report " + i, description: "London firms report steady demand.",
    }));
  }
  assert.equal(nativeEventsOn(bundle.world), variant === "on");
  // (NE_VARIANT=plain-order: an Action queued by a man with no venture and no deal, for the size of what is sent.)
  if (variant === "plain-order") bundle.actions = [{ id: "order-win", kind: "action", status: "planned", title: "Lottery", text: "I win 5000000 on the lottery." }];
  if (ordered) bundle.actions = [{ id: "order-hire", kind: "action", status: "planned", title: "Hire for Wave", text: "Hire 20 more staff for Wave and start heavy marketing." }];
  await writeCanonicalTurnState({ ...bundle, colors: db.readRuntimeJsonAsset("colors").data }, { expectedGameId: id });
  console.log("SEEDED", bundle.game.gameDate);
} else if (mode === "jump") {
  db.setActiveGame(id);
  await refreshLibraryCatalog({ force: true });
  const bundle = await readGameStateBundle({ force: true });
  if (ordered && bundle.game.round === 1) {
    assert.ok(bundle.actions.some((action) => action.id === "order-hire"), "his Action is queued");
  }
  target = jumpTargetDate(bundle.game.gameDate, days);
  await simulateTimelineJump({ days, cannedTurn: false });
  const after = await readGameStateBundle({ force: true });
  if (business) {
    assert.equal(after.game.gameDate, target);
    const firm = after.world.character.businesses.find(b => b.name === "Nova Ltd");
    assert.equal(Math.round(firm.bank * 100), firm.books.reduce((s, row) => s + Math.round(row.amount * 100), 0));
    if (ordered && days === 7) {
      assert.deepEqual(after.actions.filter((action) => action.status === "planned"), [], "his Action is done, and done once");
      assert.equal(after.world.ventures.ventures.find(row => row.id === "wave").staff, 60);
    }
    if (managed && days === 7 && after.game.round === 2) {
      const v = after.world.ventures.ventures.find(row => row.id === "wave");
      assert.equal(v.staff, ordered ? 60 : 41);
      assert.equal(v.last.wages, ordered ? 42000 : 28700);
      assert.equal(v.audience, 210000);
      assert.equal(v.marketing, ordered ? "heavy" : "none");
      if (!ordered) {
        assert.equal(v.last.spent, 28700);
        assert.equal(firm.books.filter(row => row.amount === -28700).length, 1);
      }
    }
    console.log("COMPANY", firm.bank, firm.books.length);
  }
  const n = after.world.nativeEvents;
  const record = { variant, from: bundle.game.gameDate, to: after.game.gameDate, round: after.game.round, nativeEvents: n ? { pending: n.pending.length, receipts: n.receipts.length, through: n.through } : null, calls };
  fs.appendFileSync(out, `${JSON.stringify(record)}\n`);
  console.log("JUMP", JSON.stringify(record));
} else {
  throw new Error(`mode: seed | jump, not ${mode}`);
}
