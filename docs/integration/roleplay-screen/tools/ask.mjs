// What somebody he is with is told and asked for, out of the real game with a pretend AI, and that a text, a call and a talk in a city are asked as they were. No network.
// OH_DATA_DIR=<empty folder> node --import ./docs/integration/phase-1b/env.mjs docs/integration/roleplay-screen/tools/ask.mjs <folder for the requests>
// The game it makes stays in the data folder, so that it can be opened and played as well.
import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(process.env.OH_REPO || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..")), imp = (p) => import(path.join(R, p)), out = path.resolve(process.argv[2] || "/tmp/with-them"), old = process.env.OH_BEFORE === "1";
const JSZip = (await imp("node_modules/jszip/lib/index.js")).default, db = await imp("server/libraryStore.js"), { refreshLibraryCatalog } = await imp("src/runtime/library.js");
const { readGameStateBundle, normalizeWorldState, writeCanonicalTurnState } = await imp("src/runtime/gameState.js"), { worldWithPlayerGroup } = await imp("src/runtime/newGameWorld.js");
const { speakFaceToFace, answerPhoneText, speakOnPhone } = await imp("src/Game/AI/gameplay.js"), { textThreadWith, unreadTexts } = await imp("src/runtime/phoneTexts.js");
const id = "with-them", player = "Alex Reed", DAY = "2016-03-04", json = (d) => Response.json(d ?? null); let answer = {}, asked = [];
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input, "http://localhost"), p = url.pathname, m = init.method || "GET";
  if (p === "/api/library") return json(db.getLibraryCatalog());
  if (p.startsWith("/api/scenarios/") && m === "GET") { const a = db.resolveScenarioUploadAsset(p.split("/")[3], p.split("/")[5]); return new Response(fs.readFileSync(a.sourcePath), { headers: { "Content-Type": a.mimeType || "application/octet-stream" } }); }
  if (p.startsWith("/api/runtime/json/")) { const key = p.split("/").at(-1); if (m === "GET") return json(db.readRuntimeJsonAsset(key).data); const min = init.headers?.Prefer === "return=minimal", w = db.writeRuntimeJsonAsset(key, JSON.parse(init.body), { expectedGameId: url.searchParams.get("expectedGameId") ?? undefined, readBack: !min }); return min ? new Response(null, { status: 204 }) : json(w.data); }
  if (p === "/api/runtime/turn-commit") return json(db.writeRuntimeTurnState(JSON.parse(init.body)));
  return new Response("null", { status: 404 });
};
globalThis.provider = async (prompt, history, opts) => { asked.push({ prompt: String(prompt), history, tool: opts.tool }); return { toolInput: { from: "", role: "", text: "Hello.", more: [], style: "", planAction: "none", planWhat: "", planDate: "", planTime: "", planWhere: "", feeling: "same", feelingWhy: "", memory: "", photo: "", heat: 0, endsCall: false, records: [], ...answer } }; };
const zip = await JSZip.loadAsync(fs.readFileSync(path.join(R, "scenarios/Fate-Rise-to-Power-1.2-Scenario.zip"))), pack = JSON.parse(await zip.file("scenario.json").async("string"));
for (const a of Object.values(pack.assets)) if (a.mode === "file") { const f = zip.file(a.file); a.mode = "embedded"; if (a.format === "base64") { a.data = await f.async("base64"); a.encoding = "base64"; } else a.data = JSON.parse(await f.async("string")); }
const sc = db.importScenarioBundle(pack); db.createGame({ id, name: id, scenarioId: sc.scenario.id, setActive: true, gamePatch: { country: player, gameDate: DAY }, features: { personalScreens: { nativeEvents: false } } });
await refreshLibraryCatalog({ force: true }); const b = await readGameStateBundle({ force: true }); let w = normalizeWorldState(worldWithPlayerGroup(b.world, { name: player, kind: "person" }).world);
// (Nobody of the scenario's: three made-up people and him.)
w = { ...w, household: {}, circle: { people: [{ id: "marcus", name: "Marcus Bell", group: "friend", stage: "friend", standing: "warm", born: "1982-05-02", role: "a friend, a courier", drawn: "him" }, { id: "ruth", name: "Ruth Reed", group: "people", title: "his sister", stage: "family", standing: "warm", born: "1975-02-20", role: "his sister, a nurse", drawn: "her" }, { id: "pike", name: "Gordon Pike", group: "people", standing: "cold", stage: "known", born: "1958-01-09", role: "his boss", drawn: "him" }] },
  character: { ...w.character, name: player, born: "1984-06-01", cash: 40, bank: 260 }, person: { ...w.person, name: player } };
await writeCanonicalTurnState({ ...b, game: { ...b.game, gameDate: DAY }, world: w, colors: db.readRuntimeJsonAsset("colors").data }, { expectedGameId: id });
const now = async () => normalizeWorldState((await readGameStateBundle({ force: true })).world); fs.mkdirSync(out, { recursive: true });
const keep = (name) => { const one = asked.at(-1); fs.writeFileSync(path.join(out, `${name}.txt`), `${one.prompt}\n\n=== ${JSON.stringify(one.history)}\n\n=== ${JSON.stringify(one.tool, null, 1)}`); console.log(name, one.prompt.length, "characters"); return one; };
const marcus = { author: "Marcus Bell", role: "a friend, a courier" }, place = "King's Arms, London";
answer = { text: "Pub later?" }; await answerPhoneText({ person: marcus, text: "You about tonight?" }); keep("a-text");
await speakOnPhone({ person: marcus, call: "call-1", text: "Where are you?" }); keep("a-call");
await speakFaceToFace({ person: marcus, text: "Evening.", talk: "talk-0", here: { place: "London", spot: { at: "street" }, hour: 20 } }); keep("a-talk-in-a-street");
if (!old) {
  const here = { does: true, place, spot: { at: "pub" }, hour: 20 };
  answer = { text: "There you are.", does: "He slides along the bench to make room.", face: "Smile" }; let back = await speakFaceToFace({ person: marcus, text: "How's the new job?", talk: "talk-1", here }), one = keep("with-him-said");
  assert.deepEqual([back.reply, back.does, back.face], ["There you are.", "He slides along the bench to make room.", "smile"]); assert.deepEqual(one.tool.schema.properties.face.enum, ["smile", "laugh", "serious", "surprised", "cross", "worried", "sad"]); assert.ok(one.tool.schema.required.includes("does"));
  answer = { text: "", does: "He lifts the glass before it has touched the table.", face: "winking" }; back = await speakFaceToFace({ person: marcus, text: "Buy a round", done: true, talk: "talk-1", here }); one = keep("with-him-done");
  assert.deepEqual([back.replied, back.reply, back.face], [true, "", ""]); assert.match(one.prompt, /His last line above is what he has just done, not said\. It has happened, exactly as it is written\. Answer it as Marcus Bell would, in what you do, what you say, or both\. "from" is your own name\./);
  const thread = textThreadWith((await now()).phone, "Marcus Bell"); console.log(JSON.stringify(thread.messages.filter((each) => each.call === "talk-1"), null, 1)); assert.equal(unreadTexts((await now()).phone) > 1, false);
}
process.exit(0);
