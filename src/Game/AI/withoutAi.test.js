/*! Open Historia — tests: a life played without the AI © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/AI/withoutAi.test.js
//
// The switch (runtime/aiSwitch.js) and what a time skip is while it is on: the game's own simulateTimelineJump on a world kept in memory. The pretend AI
// fails the test when it is asked anything it should not be. Nothing leaves the process (docs/integration/phase-1b/env.mjs). That callAI itself refuses
// is checked in GameUI/apiSetupChoices.test.js, which has the real one.
import "../../../docs/integration/phase-1b/env.mjs";
import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";

const kept = new Map();
globalThis.localStorage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, String(value)), removeItem: (key) => kept.delete(key) };
const HIM = "Alex Marsh", store = {}, asked = [];
let answer = null;
const json = (data) => Response.json(data ?? null);
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input, "http://localhost"), key = url.pathname.split("/").at(-1);
  if (url.origin !== "http://localhost") return globalThis.unexpected(url.href);
  if (url.pathname.startsWith("/api/runtime/json/")) {
    if (init.method === "PUT") { store[key] = JSON.parse(init.body); return init.headers?.Prefer === "return=minimal" ? new Response(null, { status: 204 }) : json(store[key]); }
    return json(store[key]);
  }
  if (url.pathname === "/api/runtime/turn-commit") { const sent = JSON.parse(init.body); Object.assign(store, sent.documents || sent.state || sent); return json(sent); }
  return new Response("nothing", { status: 404 });
};
globalThis.provider = async (_prompt, _history, opts) => { asked.push(opts.taskKey); if (!answer) throw new Error(`asked for ${opts.taskKey}`); return { toolInput: answer() }; };

const game = await import("./gameplay.js");
const { normalizeWorldState } = await import("../../runtime/gameState.js");
const { AI_OFF_SAID, aiOff, aiOffError, playWithoutAi: press } = await import("../../runtime/aiSwitch.js");
// (The page hears of the change by an event: there is no page here.)
const playWithoutAi = (on) => { globalThis.window = { dispatchEvent: () => true }; try { press(on); } finally { delete globalThis.window; } };
const { withPlan } = await import("../../runtime/schedule.js");

beforeEach(() => {
  for (const key of Object.keys(store)) delete store[key];
  asked.length = 0; answer = null; kept.clear();
  Object.assign(store, {
    game: { country: HIM, gameDate: "2016-02-01", startDate: "2016-01-01", round: 3, language: "English" }, events: [], chat: [], advisor: [],
    actions: [{ id: "gym", text: "I open a boxing gym.", status: "planned" }],
  });
  store.world = normalizeWorldState({ character: { name: HIM, born: "1990-01-01" }, person: { name: HIM } });
});
const skip = (days, more = {}) => game.simulateTimelineJump({ days, cannedTurn: false, ...more });
const gym = () => store.actions.find((action) => action.id === "gym");

test("the switch is off until he turns it on, and says why nothing is answered", () => {
  assert.equal(aiOff(), false);
  playWithoutAi(true);
  assert.equal(aiOff(), true);
  assert.equal(aiOffError().message, AI_OFF_SAID);
  assert.equal(aiOffError().aiOff, true);
  playWithoutAi(false);
  assert.equal(aiOff(), false);
});

test("a skip without the AI passes the days, asks nothing, and says the game wrote it", async () => {
  playWithoutAi(true);
  const done = await skip(7);
  assert.deepEqual([store.game.gameDate, store.game.round], ["2016-02-08", 4]);
  assert.equal(store.world.simulationHistory[0].source, "game");
  assert.equal(done.generation.source, "game");
  assert.deepEqual(store.events, []);
  assert.deepEqual(asked, []);
});

test("what he wrote under Actions waits, never late, and is played once the AI is on again", async () => {
  playWithoutAi(true);
  await skip(7);
  assert.deepEqual([gym().status, gym().overdue], ["planned", undefined]);
  playWithoutAi(false);
  answer = () => ({ events: [{ date: "2016-02-10", title: "The gym opens", description: "Twelve kids turn up on the first evening.", importance: "major", impacts: { actionIds: ["gym"] } }], stopDate: "2016-02-15", summary: "A gym opens.", clearActions: true });
  await skip(7);
  assert.equal(asked[0], "jumpForward");
  assert.equal(gym().status, "resolved");
  assert.equal(store.world.simulationHistory[0].source, "ai");
  assert.deepEqual(store.events.map((event) => event.title), ["The gym opens"]);
});

test("Auto-jump without the AI goes to his next plan, and a month on where nothing waits", async () => {
  playWithoutAi(true);
  store.world = { ...store.world, schedule: withPlan(store.world.schedule, { what: "Dinner", date: "2016-02-12" }) };
  await game.simulateAutoJump({ days: 365 });
  assert.equal(store.game.gameDate, "2016-02-12");
  await game.simulateAutoJump({ days: 365 });
  assert.equal(store.game.gameDate, "2016-03-13");
  assert.deepEqual(asked, []);
});

test("the switch pressed while a skip is on its way counts from the next one", async () => {
  playWithoutAi(true);
  const going = skip(7);
  playWithoutAi(false);
  await going;
  assert.equal(store.world.simulationHistory[0].source, "game");
  assert.deepEqual(asked, []);
});
