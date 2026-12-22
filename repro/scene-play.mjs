// repro/scene-play.mjs: whole beats of the scene screen through the game's own playSceneBeat, in a fresh 6.6 game, with
// an AI that answers from a list. No AI is called. Run it with scene-play.sh <checkout>.
import assert from "node:assert/strict";
import fs from "node:fs";
import * as db from "../../server/libraryStore.js";
import { refreshLibraryCatalog } from "../../src/runtime/library.js";
import { readGameStateBundle } from "../../src/runtime/gameState.js";
import { mutateWorldState } from "../../src/runtime/gameState.js";
import { playSceneBeat } from "../../src/Game/AI/gameplay.js";
import { newScene, normalizeScene, sceneNightReport } from "../../src/runtime/scene.js";
assert.ok(process.env.OH_DATA_DIR?.includes("native-events-"));
const id = "native-events-baseline";
const json = (data) => Response.json(data ?? null);
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input, "http://localhost"), p = url.pathname, m = init.method || "GET";
  if (url.origin !== "http://localhost") return globalThis.unexpected(p);
  if (p === "/api/library") return json(db.getLibraryCatalog());
  if (p.startsWith("/api/scenarios/") && m === "GET") { const a = db.resolveScenarioUploadAsset(p.split("/")[3], p.split("/")[5]); return new Response(fs.readFileSync(a.sourcePath)); }
  if (p.startsWith("/api/runtime/json/")) {
    const key = p.split("/").at(-1);
    if (m === "GET") return json(db.readRuntimeJsonAsset(key).data);
    if (m === "PUT") { const minimal = init.headers?.Prefer === "return=minimal"; const w = db.writeRuntimeJsonAsset(key, JSON.parse(init.body), { expectedGameId: url.searchParams.get("expectedGameId") ?? undefined, readBack: !minimal }); return minimal ? new Response(null, { status: 204 }) : json(w.data); }
  }
  return globalThis.unexpected(`${m} ${p}`);
};
let next = {}; const sent = [];
globalThis.provider = async (prompt, history, opts) => {
  const all = (typeof prompt === "string" ? prompt : JSON.stringify(prompt));
  sent.push({ prompt: all, history: JSON.stringify(history), schema: JSON.stringify(opts.tool?.schema || {}) });
  const fields = opts.tool?.schema?.properties || {};
  const women = (next.women || []).map((w) => (fields.women.items.properties.part ? w : { name: w.name, bar: w.bar }));
  const { went, ...rest } = next;
  return { toolInput: { text: "The story of the beat.", him: 0, her: 0, own: 0, herMove: "", herMoveBy: "", choices: ["One", "Two"], acts: ["Kissing"], came: [], liked: "", betTaken: false, kept: [], ...rest, women, ...(fields.went && went !== undefined ? { went } : {}) } };
};
const L = console.log; if (!process.env.V) for (const k of ["info", "warn", "debug"]) console[k] = () => {};
db.setActiveGame(id); await refreshLibraryCatalog({ force: true });
const A = "Ada Reed", B = "Mia Cole";
const start = async (names, place = "his flat") => {
  await mutateWorldState((world) => ({ ...world, sceneDrive: undefined, scene: newScene({ with: names, place, date: "2016-02-01" }),
    character: { ...world.character, born: "1990-01-01" },
    household: { ...world.household, profiles: names.map((name) => ({ name, age: 28, likes: "dancing", limits: "being filmed", attraction: 7 })), girlfriends: names.map((name) => ({ name, age: 28 })) } }));
};
const beat = async (move, answer = {}) => { next = answer; const scene = await playSceneBeat({ move, pace: "intense" }); const b = normalizeScene(scene).beats.at(-1); return b; };
const line = (move, b) => L(`  ${String(move || "(begin)").padEnd(44)} ${String(b.turn?.response ?? "none").padEnd(11)} contact ${b.turn?.sexual === false ? "no " : "yes"}  him ${String(b.him).padStart(3)}  ${b.women.map((w) => `${w.name.split(" ")[0]} ${w.pct}${w.part ? ` (${w.part})` : ""}`).join(", ")}${b.came.length ? `  came: ${b.came}` : ""}`);
L("One woman, moves in his own words (the AI answers as it should)");
await start([A]);
for (const [move, went] of [["", "on"], ["Hold her against the wall and kiss her", "on"], ["Wait for her to undress", "on"], ["Hold on to her hips", "on"], ["Stop teasing and kiss her", "on"], ["Let's just talk for a bit", "talk"], ["Kiss her again", "on"], ["Not tonight", "stop"], ["Kiss her", "on"]]) line(move, await beat(move, { went, women: [{ name: A, bar: 0 }] }));
L("An answer with no `went`, one with nonsense in it, and the Stop button answered `on`");
await start([A]); line("", await beat("", { women: [{ name: A, bar: 0 }] })); line("Kiss her", await beat("Kiss her", { went: "perhaps", women: [{ name: A, bar: 0 }] })); line("Stop", await beat("Stop", { went: "on", came: ["Him"], women: [{ name: A, bar: 0 }] }));
L("Two women");
await start([A, B]);
const two = (a, b) => [{ name: A, bar: 0, part: a }, { name: B, bar: 0, part: b }];
for (const [move, a, b] of [["", "with", "with"], ["Go to Ada", "inside", "watching"], ["Stay with Ada", "inside", "other"], ["Go to Mia", "other", "inside"], ["Keep going", "inside", "out"], ["Kiss Mia", "inside", "inside"]]) line(move, await beat(move, { went: "on", women: two(a, b), depth: 60 }));
line("Stop", await beat("Stop", { went: "on", women: two("inside", "inside") }));
line("Kiss her", await beat("Kiss her", { went: "on", women: two("inside", "inside") }));
fs.writeFileSync(process.env.OUT, JSON.stringify(sent));
L("sent, characters (prompt + history + answer's form):"); sent.forEach((s, i) => L(`  ${String(i + 1).padStart(2)}  ${s.prompt.length} + ${s.history.length} + ${s.schema.length} = ${s.prompt.length + s.history.length + s.schema.length}`));
