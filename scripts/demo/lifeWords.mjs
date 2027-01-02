// What the AI is sent outside the skip and the Advisor, caught whole with a pretend AI: for the words of a game about one person (src/Game/AI/lifeWords.js).
// Run it in two checkouts and compare the two files: in a game about a country nothing may differ, in a life only the passages of AI-WORDS.md.
//   OH_DATA_DIR=$(mktemp -d -t native-events-XXXX) node --import ./docs/integration/phase-1b/env.mjs scripts/demo/lifeWords.mjs <plain|rise|country|poor> <output.json>
import assert from "node:assert/strict";
import fs from "node:fs";
import JSZip from "jszip";
import * as db from "../../server/libraryStore.js";
import { refreshLibraryCatalog } from "../../src/runtime/library.js";
import { readGameStateBundle, normalizeWorldState, writeCanonicalTurnState } from "../../src/runtime/gameState.js";
import { worldWithPlayerGroup } from "../../src/runtime/newGameWorld.js";
import { normalizeStartForm, withPlayerName, startFormLines } from "../../src/runtime/startForm.js";
import { prepareHouseholdFiling } from "../../src/Game/AI/householdFiling.js";
import { normalizePhone } from "../../src/runtime/phoneTexts.js";
import { withNewGroup } from "../../src/runtime/phoneGroups.js";
import * as play from "../../src/Game/AI/gameplay.js";

assert.ok(process.env.OH_DATA_DIR?.includes("native-events-"), "a data folder of its own");
const [variant, out] = process.argv.slice(2), id = "life-words", life = variant !== "country", player = life ? "Rowan Marsh" : "United Kingdom";
const json = (data) => Response.json(data ?? null), caught = [];
let asking = "", answer = null;
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input, "http://localhost"), p = url.pathname, m = init.method || "GET";
  if (p === "/api/library") return json(db.getLibraryCatalog());
  if (p.startsWith("/api/scenarios/") && m === "GET") { const asset = db.resolveScenarioUploadAsset(p.split("/")[3], p.split("/")[5]); return new Response(fs.readFileSync(asset.sourcePath)); }
  if (p.startsWith("/api/runtime/json/")) {
    const key = p.split("/").at(-1);
    if (m === "GET") return json(db.readRuntimeJsonAsset(key).data);
    const written = db.writeRuntimeJsonAsset(key, JSON.parse(init.body), { expectedGameId: url.searchParams.get("expectedGameId") ?? undefined, readBack: init.headers?.Prefer !== "return=minimal" });
    return init.headers?.Prefer === "return=minimal" ? new Response(null, { status: 204 }) : json(written.data);
  }
  if (p === "/api/runtime/turn-commit") return json(db.writeRuntimeTurnState(JSON.parse(init.body)));
  return new Response("{}", { status: 404 });
};
globalThis.provider = async (prompt, history, opts) => {
  caught.push({ asking, task: opts.taskKey, prompt, history, tool: opts.tool ?? null });
  if (answer) return { toolInput: answer };
  throw Object.assign(new Error("caught"), { name: "AbortError" });
};

const zip = await JSZip.loadAsync(fs.readFileSync("scenarios/Fate-Rise-to-Power-1.2-Scenario.zip")), pack = JSON.parse(await zip.file("scenario.json").async("string"));
for (const asset of Object.values(pack.assets)) if (asset.mode === "file") {
  asset.mode = "embedded";
  if (asset.format === "base64") { asset.data = await zip.file(asset.file).async("base64"); asset.encoding = "base64"; } else asset.data = JSON.parse(await zip.file(asset.file).async("string"));
}
if (variant !== "rise") pack.data.prompts = {};
const scenario = db.importScenarioBundle(pack);
db.createGame({ id, name: id, scenarioId: scenario.scenario.id, setActive: true, gamePatch: { country: player } });
await refreshLibraryCatalog({ force: true });
const bundle = await readGameStateBundle({ force: true });
if (life) {
  const world = normalizeWorldState(worldWithPlayerGroup(bundle.world, { name: player, kind: "person" }).world);
  bundle.world = (await prepareHouseholdFiling(startFormLines(withPlayerName(normalizeStartForm(world.startForm), player), { start: "london" }).join("\n"), { advisor: true }, bundle.game))(world).world;
  bundle.world.character = { ...bundle.world.character, born: "1990-05-01" };
  bundle.world.circle = { ...bundle.world.circle, people: [...(bundle.world.circle?.people || []), { name: "Ann Lee", role: "friend", born: "1986-03-01" }, { name: "Tom Reed", role: "friend", born: "1985-03-01" }] };
  bundle.world.phone = withNewGroup(normalizePhone(bundle.world.phone), { id: "g1", name: "Garage", members: ["Ann Lee", "Tom Reed"] });
  bundle.world.person = { ...bundle.world.person, values: { ...bundle.world.person.values, fortune: variant === "poor" ? 0 : 5000 } };
}
const date = bundle.game.gameDate;
bundle.events = Array.from({ length: 130 }, (_, i) => ({ id: `event-${i}`, createdAt: "2015-12-31T00:00:00.000Z", date, kind: "world", title: `Local report ${i}`, description: "London firms report steady demand." }));
bundle.world.playerGoals = { [player]: { text: "Own the best garage in London", setRound: 1, setDate: date } };
bundle.world.projects = [{ id: "p1", name: "Old van", ownerCode: player, kind: "project", status: "active", progress: 20, funding: "normal", plan: { durationDays: 60, monthlyCost: 40, milestones: [], effects: [] } }];
await writeCanonicalTurnState({ ...bundle, colors: db.readRuntimeJsonAsset("colors").data }, { expectedGameId: id });
const change = async (patch) => { const now = await readGameStateBundle({ force: true }); await writeCanonicalTurnState({ ...now, world: { ...now.world, ...patch }, colors: db.readRuntimeJsonAsset("colors").data }, { expectedGameId: id }); };
const ask = async (name, run, given = null) => { asking = name; answer = given; try { return await run(); } catch (error) { if (!caught.some((one) => one.asking === name)) console.log(`NOT ASKED: ${name}: ${error?.message}`); return null; } };

const plan = { name: "Workshop", summary: "A workshop.", kind: "project", secrecy: "public", tags: [], durationDays: 90, monthlyCost: 200, milestones: [{ title: "Keys", atProgress: 30 }], effects: [] };
const planned = await ask("project", () => play.planProject({ name: "Workshop", goal: "Fix vans, in constant-2026 USD or not" }), plan);
console.log("PLAN", planned ? JSON.stringify({ cost: planned.plan.monthlyCost, days: planned.plan.durationDays }) : "none");
await ask("project with a ceiling", () => play.planProject({ name: "Workshop", goal: "Fix vans", monthlyCeilingMinor: 20000 }));
await ask("suggestions", () => play.generateActionSuggestions());
await ask("action", () => play.refinePlayerAction("I go to the garage and ask for a jobb", { persist: false }));
await ask("goal", () => play.assessGoalProgress());
await ask("rostra", () => play.generateRostraPosts());
await ask("place", () => play.generatePlaceFeed({ place: { polity: "United Kingdom" } }));
await ask("rostra message", () => play.answerRostraMessage({ person: { author: "Ann Lee" }, text: "Hello" }));
await ask("text", () => play.answerPhoneText({ person: { author: "Ann Lee", role: "friend" }, text: "Hello" }));
await ask("group chat", () => play.answerPhoneGroup({ id: "g1", text: "Hello both" }));
await ask("dates", () => play.findDates());
await ask("somebody new", () => play.findSomebodyNew({ words: "a mechanic" }));
await ask("talk", () => play.writeTableReply({ chat: { id: "c1", countries: [{ name: "France" }], messages: [{ role: "user", speaker: player, text: "Good morning" }] }, playerCountry: player, playerMessage: "Good morning", governments: ["France"] }));
await ask("parties", () => play.assessPoliticalLandscape("France"));
await ask("figures", () => play.generateCountryStatSheet({ name: "France", forceReassess: true }));
// (Here the summary travels in the skip: on its own it is asked only where there is a window. Nothing else in the skip may differ.)
await ask("skip with the summary due", () => play.simulateTimelineJump({ days: 7, cannedTurn: false }));
await change({ interactiveOffer: { eventId: "event-129", hook: "Go in" } });
await ask("scene begins", () => play.createInteractive({ eventId: "event-129" }));
const scene = { title: "The garage", premise: "He asks for work.", opening: "The owner looks up.", choices: ["Ask"], history: [{ choice: "Ask", summary: "He asked." }], origin: "player", startedOn: date };
await change({ interactiveOffer: null, activeInteractive: scene });
await ask("scene goes on", () => play.advanceActiveInteractive("Shake hands"));
await ask("scene summed up", () => play.endActiveInteractive());
await change({ activeInteractive: null, scene: { id: "s1", with: [{ name: "Ann Lee" }], place: "A cafe", started: date, closeness: "kiss", beats: [{ asked: "Hello", text: "They talk over coffee.", date }] } });
await ask("scene screen", () => play.playSceneBeat({ move: "Order another coffee" }));
await ask("scene screen ends", () => play.endScene({ how: "Say goodnight" }));
fs.writeFileSync(out, JSON.stringify(caught, null, 1));
console.log(`${variant}: ${caught.map((one) => `${one.asking} (${one.task}, ${one.prompt.length})`).join("; ")}`);
