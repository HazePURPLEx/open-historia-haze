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
import { simulateTimelineJump } from "../../src/Game/AI/gameplay.js";
import { jumpTargetDate } from "../../src/runtime/jumpDates.js";

assert.ok(process.env.OH_DATA_DIR?.includes("native-events-"), "run through scripts/demo/nativeEvents.sh");
const [mode, out] = process.argv.slice(2);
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
  if (opts.taskKey !== "jumpForward") return globalThis.unexpected(opts.taskKey);
  return { toolInput: { events: [], stopDate: target, summary: "A quiet week in London.", clearActions: true, characterUpdates: [], scienceUpdates: [], lawUpdates: [] } };
};

if (mode === "seed") {
  const zip = await JSZip.loadAsync(fs.readFileSync("scenarios/Fate-London-Roboticist-6.5-Scenario.zip"));
  const pack = JSON.parse(await zip.file("scenario.json").async("string"));
  for (const asset of Object.values(pack.assets)) if (asset.mode === "file") {
    const file = zip.file(asset.file);
    asset.mode = "embedded";
    if (asset.format === "base64") { asset.data = await file.async("base64"); asset.encoding = "base64"; } else asset.data = JSON.parse(await file.async("string"));
  }
  const scenario = db.importScenarioBundle(pack);
  db.createGame({ id, name: id, scenarioId: scenario.scenario.id, setActive: true, gamePatch: { country: player } });
  await refreshLibraryCatalog({ force: true });
  const bundle = await readGameStateBundle({ force: true });
  const world = normalizeWorldState(worldWithPlayerGroup(bundle.world, { name: player, kind: "person" }).world);
  const form = withPlayerName(normalizeStartForm(world.startForm), player);
  bundle.world = (await prepareHouseholdFiling(startFormLines(form, { start: "london" }).join("\n"), { advisor: true }, bundle.game))(world).world;
  await writeCanonicalTurnState({ ...bundle, colors: db.readRuntimeJsonAsset("colors").data }, { expectedGameId: id });
  console.log("SEEDED", bundle.game.gameDate);
} else if (mode === "jump") {
  db.setActiveGame(id);
  await refreshLibraryCatalog({ force: true });
  const bundle = await readGameStateBundle({ force: true });
  target = jumpTargetDate(bundle.game.gameDate, 7);
  await simulateTimelineJump({ days: 7, cannedTurn: false });
  const after = await readGameStateBundle({ force: true });
  const record = { from: bundle.game.gameDate, to: after.game.gameDate, round: after.game.round, nativeEvents: after.world.nativeEvents ?? null, calls };
  fs.appendFileSync(out, `${JSON.stringify(record)}\n`);
  console.log("JUMP", JSON.stringify(record));
} else {
  throw new Error(`mode: seed | jump, not ${mode}`);
}
