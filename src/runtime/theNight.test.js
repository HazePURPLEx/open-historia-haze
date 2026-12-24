/*! Open Historia — tests: whole nights, from the first beat to the records and back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "It works correctly with other scenes / updating stats etc. Spend time getting it right" (HazePURPLEx, 2026-12-24). Every night here is played by the
// game's own functions (AI/gameplay.js playSceneBeat, takeBackSceneBeat, cancelScene, endScene, simulateTimelineJump) on a world kept in memory, with a
// pretend answer in place of the model's, and what the log, her page, his bests, his book, the ledger and the days after say is held to the beats. No AI
// is called and nothing leaves the process (docs/integration/phase-1b/env.mjs).
import "../../docs/integration/phase-1b/env.mjs";
import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";

const DAY = "2016-02-01", HIM = "Alex Marsh", NADIA = "Nadia Vale", ROSA = "Rosa Lind", MIA = "Mia Torres";
const store = {}, calls = [];
let answer = {}, skip = {};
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
// The pretend AI: a beat, a night's end or a skip, in the form each is asked for.
globalThis.provider = async (prompt, _history, opts) => {
  calls.push({ task: opts.taskKey, prompt: String(prompt) });
  if (opts.taskKey === "sceneBeat") {
    const { scene } = store.world;
    return { toolInput: { text: "They go on.", him: 30, her: 30, women: scene.with.map((name) => ({ name, bar: 30, part: "with" })), own: 0, depth: 50, herMove: "", herMoveBy: "", choices: ["Go on", "Slow down", "Stop"], acts: [], came: [], liked: "", went: "on", kept: [], betTaken: false, ...answer } };
  }
  if (opts.taskKey === "sceneEnd") return { toolInput: { summary: "They spent the night together.", chronicle: "They were together.", report: "", women: store.world.scene.with.map((name) => ({ name, feels: "closer to him", learned: "", personality: "", experience: "", size: "", nextText: "Morning.", fantasy: "", verdict: "Good.", firstSight: "" })) } };
  if (opts.taskKey === "jumpForward") return { toolInput: { events: [], stopDate: skip.to, summary: "Quiet days.", clearActions: false, characterUpdates: [], ...skip } };
  return globalThis.unexpected(opts.taskKey);
};

// (There is no map here, and a skip says what it did at length.)
for (const say of ["log", "info", "warn"]) { const was = console[say]; console[say] = (...said) => (/region tiles|\[OH |no operational|no event carries/.test(String(said[0])) ? undefined : was(...said)); }
const { normalizeWorldState } = await import("./gameState.js");
const { newScene, sceneCounts, normalizeScene, sceneFromAdvisorReply } = await import("./scene.js");
const { normalizeHousehold, togetherWith, nightsCount, stageOf, actTotals } = await import("./household.js");
const { affairsOf } = await import("./affairs.js");
const { boastsOf, moodOf } = await import("./dicksBook.js");
const { undoRecordChange } = await import("./recordChanges.js");
const { conquestsOf } = await import("./threeForms.js");
const game = await import("../Game/AI/gameplay.js");

const PRACTICES = [
  ...["Missionary", "Doggy", "Cowgirl", "Spooning"].map((name) => ({ name, label: "Sex" })), { name: "Blowjob", label: "Oral (him)" }, { name: "Anal", label: "Anal" },
  { name: "Inside her", counts: "cum inside", finish: true, label: "Cum inside (vaginal)" }, { name: "Inside her (anal)", counts: "cum inside anal", finish: true, label: "Cum inside (anal)" },
  { name: "On her tongue", counts: "cum swallow", finish: true, label: "Swallowed cum" }, { name: "On her back", counts: "cum on her", finish: true },
];
const LABELS = "Oral (him), Sex, Anal, Cum inside (vaginal), Cum inside (anal), Swallowed cum";
const start = (over = {}, more = {}) => {
  for (const key of Object.keys(store)) delete store[key];
  calls.length = 0; answer = {}; skip = {};
  Object.assign(store, { game: { country: HIM, gameDate: DAY, startDate: "2016-01-01", round: 3, language: "English" }, events: [], actions: [], chat: [], advisor: [] });
  const { household = {}, ...world } = over;
  store.world = normalizeWorldState({
    character: { name: HIM, born: "1980-01-01" }, person: { name: HIM },
    circle: { people: [NADIA, ROSA, MIA].map((name, at) => ({ id: `p${at + 1}`, name, born: `198${4 + at}-03-01`, stage: "dating", status: "active", group: "friend" })) },
    household: { bedroom: { labels: LABELS, practices: PRACTICES, voices: [{ name: "Dick", when: "always", sounds: "x" }] }, settings: { begins: "let", tiers: "New 0 x3, Steady 10 x4", tiersBy: "scenes" }, ...household },
    ...world,
  });
  Object.assign(store.game, more);
};
const begin = (women = [NADIA], over = {}) => { store.world = { ...store.world, scene: newScene({ with: women, place: "The flat", date: store.game.gameDate, ...over }) }; };
const beat = async (move = "", said = {}, { protection = "none", pace = "steady", ...how } = {}) => { answer = said; return (await game.playSceneBeat({ move, protection, pace, ...how })).beats.at(-1); };
const end = () => game.endScene();
const home = () => normalizeHousehold(store.world.household);

// What the beats came to, and what every page says of it.
const held = (scene) => {
  const finishes = PRACTICES.filter((one) => one.finish).map((one) => one.name), { came, acts } = sceneCounts(normalizeScene(scene), { finishes });
  return { his: came.Him || 0, hers: Object.fromEntries(scene.with.map((name) => [name, came[name] || 0])), inside: acts.find((one) => one.name === "Inside her")?.count || 0 };
};
const agrees = (scene, { nights = 1 } = {}) => {
  const h = home(), beats = held(scene);
  for (const name of scene.with) {
    const row = h.log.rows.find((one) => one.name === name), rows = h.log.nights.filter((night) => night.sceneId === scene.id && night.name === name);
    assert.equal(rows.length, 1, `${name}: one night in the log`);
    assert.equal(row.lastNight, scene.started);
    if (nights === 1) {
      assert.equal(row.counts.orgasm || 0, beats.hers[name], `${name}: her own in the log`);
      assert.equal(row.counts["cum inside (vaginal)"] || 0, beats.inside);
    }
    assert.equal(togetherWith(h, name).nights, nights, `${name}: her page`);
    assert.equal(conquestsOf(store.world).filter((one) => one.name === name).length, 1);
  }
  assert.equal(nightsCount(h), nights);
  assert.equal(boastsOf(h).nights, nights);
  assert.equal(moodOf(h, scene.started).days, 0);
  if (nights === 1) {
    assert.equal(h.bests.records.his?.count || 0, beats.his, "his best");
    assert.equal(h.bests.records.hers?.count || 0, Math.max(...Object.values(beats.hers)), "hers");
    assert.equal(boastsOf(h).orgasms, Object.values(beats.hers).reduce((sum, value) => sum + value, 0), "his book");
    assert.equal(stageOf(h).count, 1);
  }
  return beats;
};
beforeEach(() => start());

test("an ordinary night is one night on every page, with what the beats came to", async () => {
  begin();
  await beat();
  await beat("Missionary", { acts: ["Missionary"] });
  await beat("Cowgirl", { acts: ["Cowgirl"], came: [NADIA] });
  await beat("Finish: Inside her", { acts: ["Inside her"], came: ["Him"] });
  const { scene } = store.world, { completion } = await end();
  const beats = agrees(scene);
  assert.deepEqual([beats.his, beats.inside], [1, 1]);
  assert.equal(store.world.scene, undefined);
  assert.match(completion.text, /Sex: 1/);
  assert.equal(calls.filter((call) => call.task === "sceneBeat").length, 4, "one request a beat");
});

// An ordinary night with her, all of it: a finish inside her, her own before it.
const ordinary = async (women = [NADIA], over = {}, { protection = "none" } = {}) => {
  begin(women, over);
  await beat("", {}, { protection });
  await beat("Missionary", { acts: ["Missionary"], came: [women[0]] }, { protection });
  await beat("Finish: Inside her", { acts: ["Inside her"], came: ["Him"] }, { protection });
  const { scene } = store.world;
  return { scene, ...(await end()) };
};
// The Advisor's chat has its summary: what the panel does once it is saved there.
const told = () => { const { pendingSceneCompletion: _told, ...rest } = store.world; store.world = rest; };
const undo = (id) => { store.world = undoRecordChange(store.world, id).world; };
const skipTo = async (days, more = {}) => {
  told();
  const { jumpTargetDate } = await import("./jumpDates.js");
  skip = { to: jumpTargetDate(store.game.gameDate, days), ...more };
  await game.simulateTimelineJump({ days, cannedTurn: false });
};

test("a night with several: one night of his, each with her own, and what was done counted once", async () => {
  begin([NADIA, ROSA]);
  await beat();
  await beat("Missionary", { acts: ["Missionary"], came: [NADIA], women: [{ name: NADIA, bar: 60, part: "inside" }, { name: ROSA, bar: 20, part: "other" }] });
  await beat("Cowgirl", { acts: ["Cowgirl"], came: [ROSA, NADIA], women: [{ name: NADIA, bar: 60, part: "other" }, { name: ROSA, bar: 60, part: "inside" }] });
  await beat("Finish: Inside her", { acts: ["Inside her"], came: ["Him"], women: [{ name: NADIA, bar: 20, part: "watching" }, { name: ROSA, bar: 60, part: "inside" }] });
  const { scene } = store.world;
  await end();
  const beats = agrees(scene);
  assert.deepEqual([beats.his, beats.hers], [1, { [NADIA]: 2, [ROSA]: 1 }]);
  assert.equal(boastsOf(home()).groups, 1);
  assert.equal(home().bests.records.women.count, 2);
  assert.equal(actTotals(home())["cum inside (vaginal)"], 1);
});

test("one she stops: nothing after her no is counted, and with nothing before it there is no night", async () => {
  begin();
  await beat();
  await beat("Take her upstairs", { went: "no", acts: ["Missionary"], came: ["Him", NADIA] });
  const { completion } = await end();
  assert.equal(completion.scene.nothing, true);
  assert.deepEqual([home().log.nights.length, home().log.rows.length, home().bests.records.his], [0, 0, undefined]);
  assert.equal(home().lovers.length, 0);
  told();
  // Stopped after something had passed between them: a night, with only what came before it.
  begin();
  await beat();
  await beat("Missionary", { acts: ["Missionary"], came: [NADIA] });
  await beat("Stop", { acts: ["Doggy"], came: ["Him"] });
  const { scene } = store.world;
  await end();
  const beats = agrees(scene);
  assert.deepEqual([beats.his, beats.hers[NADIA]], [0, 1]);
  assert.equal(store.world.sceneNights.at(-1).stopped, true);
});

test("on the pill and with a condom: both are nights, and no child comes of either, however long after", async () => {
  start({ household: { profiles: [{ name: NADIA, control: "yes" }] } });
  let night = await ordinary();
  agrees(night.scene);
  await skipTo(60);
  assert.deepEqual([home().pregnancies.length, home().expecting], [0, undefined]);
  start();
  night = await ordinary([NADIA], {}, { protection: "used" });
  agrees(night.scene);
  assert.equal(home().log.nights[0].came, "safe");
  await skipTo(60);
  assert.deepEqual([home().pregnancies.length, home().expecting], [0, undefined]);
});

test("a married woman whose husband suspects: the affair's page and its record stay what they were, with the night on it", async () => {
  start({ household: { lovers: [{ id: "l1", name: NADIA, cheatingOn: "Tom Vale", tie: "married", partnerKnows: "suspects", firstNight: "2015-12-01", status: "ongoing" }] } });
  const { scene } = await ordinary();
  agrees(scene);
  const [affair] = affairsOf(home());
  assert.deepEqual([affair.lover.name, affair.lover.tie, affair.lover.partnerKnows, affair.lover.firstNight, affair.lastNight, affair.times], [NADIA, "married", "suspects", "2015-12-01", DAY, 1]);
});

test("a night undone leaves nothing of it anywhere", async () => {
  await ordinary();
  told();
  const before = JSON.parse(JSON.stringify(store.world));
  const { completion } = await ordinary([ROSA, MIA]);
  told();
  undo(completion.recordChangeId);
  for (const key of ["household", "sceneNights", "sceneDrive", "sceneKeeps", "circle", "character", "phone"]) assert.deepEqual(store.world[key], before[key], key);
});

test("two nights on one day are two, and the second is not the first again", async () => {
  // (She wants him as much the second time: tired of it she would rather rest, and then nothing he presses is counted.)
  start({ sceneDrive: { baseline: { [NADIA]: { libido: 95, by: "you" } } } });
  const first = await ordinary();
  told();
  const second = await ordinary();
  agrees(second.scene, { nights: 2 });
  assert.notEqual(first.scene.id, second.scene.id);
  const row = home().log.rows[0];
  assert.deepEqual([row.times, row.counts.orgasm, row.counts["cum inside (vaginal)"], home().bests.places[0].count], [2, 2, 2, 2]);
});

test("a beat taken back takes what it did, and one written again repeats it once", async () => {
  begin();
  await beat();
  await beat("Missionary", { acts: ["Missionary"], came: [NADIA] });
  const one = JSON.stringify(store.world.scene), drive = JSON.stringify(store.world.sceneDrive);
  await beat("Cowgirl", { acts: ["Cowgirl"], came: [NADIA] });
  await game.takeBackSceneBeat(store.world.scene.id);
  assert.deepEqual([JSON.stringify(store.world.scene), JSON.stringify(store.world.sceneDrive)], [one, drive]);
  await beat("Cowgirl", { acts: ["Cowgirl"], came: [NADIA] });
  await beat("", { acts: ["Cowgirl"], came: [NADIA] }, { again: true });
  const { scene } = store.world;
  await end();
  assert.equal(agrees(scene).hers[NADIA], 2);
});

test("cancelled half way: no night, and nothing kept of it", async () => {
  await ordinary([ROSA]);
  told();
  const before = JSON.parse(JSON.stringify(store.world));
  begin();
  await beat();
  await beat("Missionary", { acts: ["Missionary"], came: [NADIA, "Him"] });
  await game.cancelScene(store.world.scene.id);
  assert.deepEqual(JSON.parse(JSON.stringify(store.world)), before);
});

test("started from the planner, its plan is done with it; started in the Advisor's chat, that reply is its first beat", async () => {
  start({ schedule: { plans: [{ id: "plan-1", date: DAY, what: "Dinner", with: NADIA, kind: "date", status: "planned" }] } });
  let night = await ordinary([NADIA], { plan: "plan-1" });
  agrees(night.scene);
  assert.equal(store.world.schedule.plans.find((plan) => plan.id === "plan-1").status, "done");
  start();
  store.world = { ...store.world, scene: sceneFromAdvisorReply("She takes his hand.\n\n[Her: 0 | Him: 0]\n1. Kiss her\n2. Wait", { household: store.world.household, date: DAY, id: "m1", inStory: NADIA }) };
  await beat("Missionary", { acts: ["Missionary"], came: [NADIA] });
  await beat("Finish: Inside her", { acts: ["Inside her"], came: ["Him"] });
  const { scene } = store.world;
  await end();
  assert.deepEqual([scene.id, scene.with], ["advisor-m1", [NADIA]]);
  agrees(scene);
});

test("a night, then nine months: the log stands, one night the skip tells is one more, and a child is born once or not at all", async () => {
  const { scene } = await ordinary();
  const h = home();
  await skipTo(30, { characterUpdates: [`night | with: ${NADIA} | dates: 2016-02-14`] });
  assert.deepEqual([nightsCount(home()), togetherWith(home(), NADIA).nights, home().log.rows[0].lastNight], [2, 2, "2016-02-14"]);
  assert.equal(home().log.nights.find((night) => night.sceneId === scene.id).came, "open");
  await skipTo(270);
  assert.equal(nightsCount(home()), 2);
  assert.deepEqual(home().bests, h.bests);
  assert.ok(home().children.length + home().pregnancies.length <= 2);
});
