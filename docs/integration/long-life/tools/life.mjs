// One skip of a long life, with a stand-in AI: node --import docs/integration/phase-1b/env.mjs /tmp/lf/life.mjs <to date> <out.jsonl>
// (One skip a process, as the save store keeps caches.) LIFE_BUSY=1: the stand-in tells things; else it says a quiet stretch.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
const R = process.env.LIFE_ROOT || "/home/claude/ohh-life";
const imp = (f) => import(pathToFileURL(`${R}/${f}`));
const db = await imp("server/libraryStore.js");
const { refreshLibraryCatalog } = await imp("src/runtime/library.js");
const { readGameStateBundle, writeCanonicalTurnState } = await imp("src/runtime/gameState.js");
const { simulateTimelineJump } = await imp("src/Game/AI/gameplay.js");
const { diffGameDays } = await imp("src/runtime/gameDates.js");
const [to, out] = process.argv.slice(2), id = "native-events-baseline";
const calls = []; let target = to, n = 0;
const json = (data) => Response.json(data ?? null);
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input, "http://localhost"), p = url.pathname, m = init.method || "GET";
  if (url.origin !== "http://localhost") return globalThis.unexpected(p);
  if (p === "/api/library") return json(db.getLibraryCatalog());
  if (p.startsWith("/api/scenarios/") && m === "GET") { const a = db.resolveScenarioUploadAsset(p.split("/")[3], p.split("/")[5]); return new Response(fs.readFileSync(a.sourcePath), { headers: { "Content-Type": a.mimeType || "application/octet-stream" } }); }
  if (p.startsWith("/api/runtime/json/")) {
    const key = p.split("/").at(-1);
    if (m === "GET") return json(db.readRuntimeJsonAsset(key).data);
    if (m === "PUT") { const minimal = init.headers?.Prefer === "return=minimal"; const w = db.writeRuntimeJsonAsset(key, JSON.parse(init.body), { expectedGameId: url.searchParams.get("expectedGameId") ?? undefined, readBack: !minimal }); return minimal ? new Response(null, { status: 204 }) : json(w.data); }
  }
  if (p === "/api/runtime/turn-commit" && m === "PUT") return json(db.writeRuntimeTurnState(JSON.parse(init.body)));
  if (p.endsWith("/parked-turn") && m === "DELETE") { db.removeGameParkedTurn(id); return json({ ok: true }); }
  return globalThis.unexpected(`${m} ${p}`);
};
const size = (v) => (typeof v === "string" ? v : JSON.stringify(v ?? null)).length;
const busy = process.env.LIFE_BUSY ? (await import("/tmp/lf/busy.mjs")).busy : null;
globalThis.provider = async (prompt, history, opts) => {
  calls.push([opts.taskKey, size(prompt), size(history), size(opts.tool?.schema)]);
  if (process.env.LIFE_DUMP) fs.writeFileSync(`${process.env.LIFE_DUMP}-${calls.length}-${opts.taskKey}.txt`, `${prompt}\n\n=====\n${typeof history === "string" ? history : JSON.stringify(history, null, 1)}\n=====\n${JSON.stringify(opts.tool?.schema)}`);
  if (opts.taskKey === "jumpForward") return { toolInput: { events: [], stopDate: target, summary: "A quiet stretch in London.", clearActions: true, ...(busy ? busy({ from: before.game.gameDate, to: target, world: before.world, prompt }) : {}) } };
  return globalThis.unexpected(opts.taskKey);
};
db.setActiveGame(id); await refreshLibraryCatalog({ force: true });
const before = await readGameStateBundle({ force: true });
if (process.env.LIFE_ACTION) { before.actions = [...(before.actions || []), { id: `a-${Date.now()}`, kind: "action", status: "planned", title: "Life", text: process.env.LIFE_ACTION }]; await writeCanonicalTurnState({ ...before, colors: db.readRuntimeJsonAsset("colors").data }, { expectedGameId: id }); }
const days = diffGameDays(before.game.gameDate, to), at = performance.now(), errs = []; const ce = console.error, cw = console.warn;
console.error = (...a) => errs.push(a.map((x) => x?.message || String(x)).join(" ").slice(0, 300)); console.warn = (...a) => errs.push(`w ${a.map((x) => x?.message || String(x)).join(" ").slice(0, 200)}`);
await simulateTimelineJump({ days, cannedTurn: false });
console.error = ce; console.warn = cw;
const after = await readGameStateBundle({ force: true });
fs.appendFileSync(out, `${JSON.stringify({ from: before.game.gameDate, to: after.game.gameDate, asked: to, ms: Math.round(performance.now() - at), calls, errs, bytes: Object.fromEntries(["world", "events", "game", "chat", "advisor", "actions"].filter((k) => after[k]).map((k) => [k, size(after[k])])), world: Object.fromEntries(Object.entries(after.world).map(([k, v]) => [k, size(v)]).sort((a, b) => b[1] - a[1]).slice(0, 14)), mem: Math.round(process.memoryUsage().rss / 1e6) })}\n`);
console.log(`${before.game.gameDate} -> ${after.game.gameDate} (asked ${to}) ${Math.round(performance.now() - at)} ms, prompt ${calls.map((c) => `${c[0]} ${c[1] + c[2]}`).join(", ")}${errs.length ? ` ! ${errs.length} ${errs[0]}` : ""}`);
