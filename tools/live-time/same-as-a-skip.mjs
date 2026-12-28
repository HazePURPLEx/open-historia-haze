// Does time that runs by itself come to the same as quiet skips? A real game, in node, no AI: the days run in stretches as Play runs them
// (runtime/live/liveDays.js), and beside it a copy of the same game skipped to the same dates with an AI answer that has nothing in it. Every value of
// the world and the game is compared, and what differs is listed by kind.
//
//   node --import ./tools/game-speed/env.mjs tools/live-time/same-as-a-skip.mjs <data folder> <until, as 2016-07-22>
//
// <data folder>: a server's data folder with one game in it, played as one person; copies are made, the folder itself is never written. The clock and
// chance are held still. A step added to a skip that needs no AI shows up here until liveDays.js has it too.
//
// Meant to differ: the turns and what is kept of the AI's prompts (AI_ONLY), and how the time row of a month is worded.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [from, until] = process.argv.slice(2);
const root = path.resolve(import.meta.dirname, "../.."), data = fs.mkdtempSync(path.join(os.tmpdir(), "live-time-"));
fs.cpSync(from, data, { recursive: true });
process.on("exit", () => fs.rmSync(data, { recursive: true, force: true }));
process.env.OH_DATA_DIR = data;
process.env.OH_ASSETS_DIR ||= path.join(root, "public/assets");
const get = (file) => import(pathToFileURL(path.join(root, file)).href);

const RealDate = Date, STILL = Date.UTC(2026, 11, 27, 12);
globalThis.Date = class extends RealDate { constructor(...given) { super(...(given.length ? given : [STILL])); } static now() { return STILL; } };
let seed, ids;
const still = () => { seed = 12345; ids = 0; };
Math.random = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
crypto.randomUUID = () => `00000000-0000-4000-8000-${String(ids += 1).padStart(12, "0")}`;
still();

const db = await get("server/libraryStore.js"), id = db.getLibraryCatalog().games[0].id;
const json = (value) => Response.json(value ?? null);
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input, "http://localhost"), at = url.pathname, method = init.method || "GET";
  if (at === "/api/library") return json(db.getLibraryCatalog());
  if (at.startsWith("/api/runtime/json/")) {
    const key = at.split("/").at(-1);
    if (method === "GET") return json(db.readRuntimeJsonAsset(key).data);
    return json(db.writeRuntimeJsonAsset(key, JSON.parse(init.body), { expectedGameId: url.searchParams.get("expectedGameId") ?? undefined, readBack: true }).data);
  }
  if (at === "/api/runtime/turn-commit") return json(db.writeRuntimeTurnState(JSON.parse(init.body)));
  if (at.endsWith("/parked-turn")) return json({ ok: true });
  if (at.startsWith("/api/scenarios/") && method === "GET") {
    const asset = db.resolveScenarioUploadAsset(at.split("/")[3], at.split("/")[5]);
    if (asset) return new Response(fs.readFileSync(asset.sourcePath), { headers: { "Content-Type": asset.mimeType || "application/octet-stream" } });
  }
  return new Response("null", { status: 404 });
};
db.setActiveGame(id);
const { refreshLibraryCatalog } = await get("src/runtime/library.js");
await refreshLibraryCatalog({ force: true });
const { normalizeWorldState, readGameStateBundle } = await get("src/runtime/gameState.js");
const { diffGameDays } = await get("src/runtime/gameDates.js");
const { getActiveWorldDirection, isActiveFeatureEnabled, warsPlayOut } = await get("src/runtime/gameFeatures.js");
const { nativeEventsSwitchOn } = await get("src/runtime/nativeEvents/host/switch.js");
const { lifeFocusOn } = await get("src/Game/AI/lifeFocus.js");
const { liveDays, nextStretch } = await get("src/runtime/live/liveDays.js");
const { simulateTimelineJump } = await get("src/Game/AI/gameplay.js");

const started = await readGameStateBundle({ force: true }), beats = getActiveWorldDirection()?.scriptedEvents || [], dates = [];
const played = { campaignId: id, life: lifeFocusOn(started.world, started.game.country), social: isActiveFeatureEnabled("socialMedia"), native: nativeEventsSwitchOn(), playsOut: warsPlayOut() };
let live = structuredClone({ world: started.world, game: started.game });
const T = performance.now();
while (live.game.gameDate < until) {
  let { to } = nextStretch(live.world, { from: live.game.gameDate, beats, player: live.game.country });
  if (to > until) to = until;
  live = liveDays(live, { to, beats, ...played });
  dates.push(to);
}
console.log(`live: ${dates.length} stretches to ${live.game.gameDate}, ${Math.round((performance.now() - T) / dates.length)} ms each`);

still();
let to = "";
globalThis.provider = async () => ({ toolInput: { events: [], stopDate: to, summary: "Quiet.", clearActions: false, characterUpdates: [], scienceUpdates: [], lawUpdates: [] } });
for (to of dates) await simulateTimelineJump({ days: diffGameDays((await readGameStateBundle({ force: true })).game.gameDate, to), cannedTurn: false });
const skipped = await readGameStateBundle({ force: true });
console.log(`skips: ${dates.length} to ${skipped.game.gameDate}`);

const AI_ONLY = new Set(["promptSnapshot", "promptReference", "interactiveOffer", "lastInteractiveOfferRound", "lifeMix"]);
const kinds = new Map(), short = (value) => String(JSON.stringify(value)).slice(0, 110);
const differ = (at, a, b) => { const kind = at.replace(/\/\d+(?=\/|$)/gu, "/#"); kinds.set(kind, [...(kinds.get(kind) || []), `${at}  skip ${short(a)}  live ${short(b)}`]); };
const compare = (a, b, at) => {
  if (Object.is(a, b)) return;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) { differ(at, a, b); return; }
  if (Array.isArray(a) && a.length !== b.length) differ(`${at}/length`, a.length, b.length);
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) if (!(at === "world" && AI_ONLY.has(key))) compare(a[key], b[key], `${at}/${key}`);
};
const plain = (value) => JSON.parse(JSON.stringify(value));
// (Both as the save keeps them: only so many offers, names and so on.)
compare(plain(normalizeWorldState(skipped.world)), plain(normalizeWorldState(live.world)), "world");
compare(plain(skipped.game), plain(live.game), "game");
for (const [, all] of kinds) console.log(`${all.length}×  ${all[0]}`);
console.log(kinds.size ? `${kinds.size} kinds of difference` : "the same");
process.exit(0);
