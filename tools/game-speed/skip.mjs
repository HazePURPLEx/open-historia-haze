// One time skip of a real game, in node, with a pretend AI: how long the game's own work takes, and what came of it.
//
//   node --import ./tools/game-speed/env.mjs tools/game-speed/skip.mjs <checkout> <data folder> [skips] [days]
// UNDO=1 then takes the skips back one by one, and says whether each save is the one that stood before it.
//
// <checkout>: the copy of the game to try (this one, or another to compare with). <data folder>: a server's data folder with one game in it; a
// copy is made, and the folder itself is never written. The clock and chance are held still, so that two copies of the game that do the same
// give the same answer: the last line is a hash of the save, and of what the AI was sent. OUT=<file> keeps both, for looking at a difference.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { answer } from "./pretend.mjs";

const [checkout, from, skips = "1", days = "30"] = process.argv.slice(2);
const root = path.resolve(checkout), data = fs.mkdtempSync(path.join(os.tmpdir(), "game-speed-"));
fs.cpSync(from, data, { recursive: true });
process.on("exit", () => fs.rmSync(data, { recursive: true, force: true }));
process.env.OH_DATA_DIR = data;
process.env.OH_ASSETS_DIR ||= path.join(root, "public/assets");
const get = (file) => import(pathToFileURL(path.join(root, file)).href);

let seed = 12345;
Math.random = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
let ids = 0;
crypto.randomUUID = () => `00000000-0000-4000-8000-${String(ids += 1).padStart(12, "0")}`;
const RealDate = Date, STILL = Date.UTC(2026, 11, 27, 12);
globalThis.Date = class extends RealDate { constructor(...given) { super(...(given.length ? given : [STILL])); } static now() { return STILL; } };

const db = await get("server/libraryStore.js");
const json = (value) => Response.json(value ?? null);
const id = db.getLibraryCatalog().games[0].id;
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input, "http://localhost"), at = url.pathname, method = init.method || "GET";
  if (at === "/api/library") return json(db.getLibraryCatalog());
  if (at.startsWith("/api/runtime/json/")) {
    const key = at.split("/").at(-1);
    if (method === "GET") return json(db.readRuntimeJsonAsset(key).data);
    const minimal = init.headers?.Prefer === "return=minimal";
    const written = db.writeRuntimeJsonAsset(key, JSON.parse(init.body), { expectedGameId: url.searchParams.get("expectedGameId") ?? undefined, readBack: !minimal });
    return minimal ? new Response(null, { status: 204 }) : json(written.data);
  }
  if (at === "/api/runtime/turn-commit") return json(db.writeRuntimeTurnState(JSON.parse(init.body)));
  if (at.endsWith("/parked-turn")) { if (method === "DELETE") db.removeGameParkedTurn(id); return json({ ok: true }); }
  if (at.startsWith("/api/scenarios/") && method === "GET") {
    const asset = db.resolveScenarioUploadAsset(at.split("/")[3], at.split("/")[5]);
    if (asset) return new Response(fs.readFileSync(asset.sourcePath), { headers: { "Content-Type": asset.mimeType || "application/octet-stream" } });
  }
  return new Response("null", { status: 404 });
};
const sent = [];
let target = "";
globalThis.provider = async (prompt, history, opts) => { sent.push(JSON.stringify([opts.taskKey, prompt, history])); return { toolInput: answer(opts.taskKey, target, opts.tool?.schema) }; };

db.setActiveGame(id);
const { refreshLibraryCatalog } = await get("src/runtime/library.js");
const { readGameStateBundle } = await get("src/runtime/gameState.js");
const { rollBackToSnapshot, simulateTimelineJump } = await get("src/Game/AI/gameplay.js");
const { jumpTargetDate } = await get("src/runtime/jumpDates.js");
await refreshLibraryCatalog({ force: true });
const hash = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16);
const times = [], stood = [];
for (let turn = 0; turn < Number(skips); turn += 1) {
  const { game, world } = await readGameStateBundle({ force: true });
  stood.push([game.gameDate, hash({ game, world })]);
  target = jumpTargetDate(game.gameDate, Number(days));
  const cpu = process.cpuUsage(), began = performance.now();
  await simulateTimelineJump({ days: Number(days), cannedTurn: false });
  const used = process.cpuUsage(cpu);
  times.push(Math.round(performance.now() - began));
  console.log(`${game.gameDate} to ${target}: ${times.at(-1)} ms (${Math.round((used.user + used.system) / 1000)} ms of processor)`);
}
const after = await readGameStateBundle({ force: true });
console.log(`the save ${hash(after)}   what the AI was sent ${hash(sent)} (${sent.length} requests, ${sent.join("").length} characters)   date ${after.game.gameDate}`);
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ after, sent }, null, 1));
if (process.env.UNDO) {
  while (stood.length) {
    const [date, was] = stood.pop();
    await rollBackToSnapshot(0);
    const { game, world } = await readGameStateBundle({ force: true });
    console.log(`undone to ${date}: ${hash({ game, world }) === was ? "the same save" : "NOT the same save"} (${game.gameDate})`);
  }
}
