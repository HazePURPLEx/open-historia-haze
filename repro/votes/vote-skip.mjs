// The game's own mock time skip (scripts/demo/nativeEvents.mjs, trunk 304b121a) with Actions queued and an AI that
// answers from a case file. Run it with run.sh, which copies it into the checkout and takes it out again.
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
import { simulateTimelineJump, retryPendingJumpSegment } from "../../src/Game/AI/gameplay.js";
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
const managed = variant === "managed";
const business = variant === "business" || managed;
const days = Number(process.env.DAYS) || Number(process.env.NE_DAYS) || 7;
const id = "native-events-baseline";
const player = "Rowan Marsh";
const sha = (value) => createHash("sha256").update(typeof value === "string" ? value : JSON.stringify(value ?? null)).digest("hex").slice(0, 16);
const size = (value) => (typeof value === "string" ? value : JSON.stringify(value ?? null)).length;
const calls = [];
let target = "";
if (process.env.SEGMENTS) globalThis.localStorage = { getItem: (k) => (k === "ai_chunk_long_jumps" ? "1" : null), setItem() {}, removeItem() {} };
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
  fs.appendFileSync(process.env.PROMPTS, `\n=====CALL ${opts.taskKey}=====\n${typeof prompt === "string" ? prompt : JSON.stringify(prompt)}\n--HISTORY--\n${typeof history === "string" ? history : JSON.stringify(history)}`);
  if (opts.taskKey !== "jumpForward") return globalThis.unexpected(opts.taskKey);
  if (process.env.FAIL_AT && !globalThis.__failed && calls.filter((c) => c.task === "jumpForward").length >= Number(process.env.FAIL_AT)) { if (!globalThis.__stopFailing) throw new Error("503 stand-in outage"); }
  const CASE = JSON.parse(fs.readFileSync(process.env.CASE, "utf8")); const text = JSON.stringify(history) + String(prompt);
  const n = (globalThis.__seg = (globalThis.__seg || 0) + 1); const part = CASE.answers ? (CASE.answers[n - 1] || {}) : CASE;
  return { toolInput: { events: part.events || [], stopDate: (text.match(/set [^A-Za-z]*stopDate[^A-Za-z]* to (\d{4}-\d\d-\d\d)/) || [])[1] || target, summary: "A period.", clearActions: true, characterUpdates: part.lines || [], scienceUpdates: part.science || [], lawUpdates: part.laws || [] } };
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
  { const CASE = JSON.parse(fs.readFileSync(process.env.CASE, "utf8")); bundle.actions = (CASE.actions || []).map((a) => ({ kind: "action", status: "planned", source: "manual", ...a }));
    if (CASE.difficulty) bundle.game.difficulty = CASE.difficulty;
    for (const key of ["deals", "circle", "laws", "science", "household"]) if (CASE[key]) bundle.world[key] = { ...(bundle.world[key] || {}), ...CASE[key], ...(key === "circle" ? { people: [...(bundle.world.circle?.people || []), ...CASE.circle.people] } : {}) }; }
  if (process.env.HOME_IN) bundle.world.person = { ...bundle.world.person, home: process.env.HOME_IN };
  await writeCanonicalTurnState({ ...bundle, colors: db.readRuntimeJsonAsset("colors").data }, { expectedGameId: id });
  console.log("SEEDED", bundle.game.gameDate);
} else if (mode === "back") {
  db.setActiveGame(id); await refreshLibraryCatalog({ force: true });
  const { interveneAfterEvent, rollBackToSnapshot } = await import("../../src/Game/AI/gameplay.js");
  const say = async (n) => { const b = await readGameStateBundle({ force: true }); const g = b.world.politicalActors.byPolity["United Kingdom"].government; console.log(n, b.game.gameDate, JSON.stringify(b.world.votes ?? null).slice(0, 330), "sums on", b.world.countrySums?.[0]?.on, "support", g.approval, "events", b.events.length - 50, b.events.at(-1).title); };
  await say("BEFORE"); const done = await interveneAfterEvent(Number(process.env.KEEP)); console.log("STEPPED IN", done?.kept, done?.dropped, done?.closingDate); await say("AFTER"); await rollBackToSnapshot(0); await say("UNDONE");
} else if (mode === "chat") {
  db.setActiveGame(id); await refreshLibraryCatalog({ force: true });
  const bundle = await readGameStateBundle({ force: true });
  const { withMoment, backTo } = await import("../../src/runtime/rewind.js");
  const uk = (w) => { const g = w.politicalActors.byPolity["United Kingdom"].government; return `support ${g.approval} stability ${g.stability}`; };
  const before = withMoment({ ...bundle.world, character: { ...bundle.world.character, powers: [{ name: "Rewind", act: "back" }] } }, { id: "m1", date: bundle.game.gameDate, text: "I put the advert out", actions: [] });
  for (const reply of fs.readFileSync(process.env.CASE, "utf8").split("\n===\n")) {
    const done = (await prepareHouseholdFiling(reply, { advisor: true }, bundle.game))(before);
    console.log("CHAT", bundle.game.gameDate, JSON.stringify({ reply: done.reply, notes: done.notes, votes: done.world.votes, uk: uk(done.world), recent: (done.world.recordChanges || []).slice(-1).map((c) => c.sections || c.lines) }).slice(0, 900));
    const back = backTo(done.world, "m1").world;
    console.log("  BACK", JSON.stringify(back.votes ?? null), uk(back), "sums" in back, back.countrySums === undefined);
  }
} else if (mode === "jump") {
  db.setActiveGame(id);
  await refreshLibraryCatalog({ force: true });
  const bundle = await readGameStateBundle({ force: true });
  target = jumpTargetDate(bundle.game.gameDate, days);
  { const CASE = JSON.parse(fs.readFileSync(process.env.CASE, "utf8")); if (CASE.queue) { bundle.actions = [...bundle.actions, ...CASE.queue.map((a) => ({ kind: "action", status: "planned", source: "manual", ...a }))]; await writeCanonicalTurnState({ ...bundle, colors: db.readRuntimeJsonAsset("colors").data }, { expectedGameId: id }); } }
  if (process.env.FAIL_AT) {
    let held = null; try { await simulateTimelineJump({ days, cannedTurn: false }); } catch (error) { held = error; }
    console.log("HELD", String(held?.message || held).slice(0, 200)); globalThis.__stopFailing = true; await retryPendingJumpSegment({});
  } else await simulateTimelineJump({ days, cannedTurn: false });
  const after = await readGameStateBundle({ force: true });
  if (false) {
    const firm = after.world.character.businesses.find(b => b.name === "Nova Ltd");
    assert.equal(Math.round(firm.bank * 100), firm.books.reduce((s, row) => s + Math.round(row.amount * 100), 0));
    if (managed && days === 7 && after.game.round === 2) {
      const v = after.world.ventures.ventures.find(row => row.id === "wave");
      assert.equal(v.staff, 41);
      assert.equal(v.last.wages, 28700);
      assert.equal(v.last.spent, 28700);
      assert.equal(v.audience, 210000);
      assert.equal(v.marketing, "none");
      assert.equal(firm.books.filter(row => row.amount === -28700).length, 1);
    }
    console.log("COMPANY", firm.bank, firm.books.length);
  }
  fs.writeFileSync(process.env.AFTER, JSON.stringify({ world: after.world, actions: after.actions, events: after.events, game: after.game, before: bundle.world }));
  const n = after.world.nativeEvents;
  const record = { variant, from: bundle.game.gameDate, to: after.game.gameDate, round: after.game.round, nativeEvents: n ? { pending: n.pending.length, receipts: n.receipts.length, through: n.through } : null, calls };
  fs.appendFileSync(out, `${JSON.stringify(record)}\n`);
  console.log("JUMP", JSON.stringify(record));
} else {
  throw new Error(`mode: seed | jump, not ${mode}`);
}
