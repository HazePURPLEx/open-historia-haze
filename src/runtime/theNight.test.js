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
let answer = {}, skip = {}, writes = {};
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
  if (opts.taskKey === "sceneEnd") return { toolInput: { summary: "They spent the night together.", chronicle: "They were together.", report: "", women: store.world.sceneNights.at(-1).with.map((name) => ({ name, feels: "closer to him", learned: "", personality: "", experience: "", size: "", nextText: "Morning.", fantasy: "", verdict: "Good.", firstSight: "" })), ...writes } };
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
const { PLAY_THE_REST } = await import("./restOfNight.js");
const { conquestsOf } = await import("./threeForms.js");
const { nightEnds, nightOf, standsOn } = await import("./sceneNight.js");
const { rollOf } = await import("./expectingRecords.js");
const { leftWith } = await import("./afterHim.js");
const { formBonus, lustOf, lustPage } = await import("./lust.js");
const { withFinishAt, withHersTonight } = await import("./nightCounts.js");
const game = await import("../Game/AI/gameplay.js");

const PRACTICES = [
  ...["Missionary", "Doggy", "Cowgirl", "Spooning"].map((name) => ({ name, label: "Sex" })), { name: "Blowjob", label: "Oral (him)" }, { name: "Anal", label: "Anal" },
  { name: "Inside her", counts: "cum inside", finish: true, label: "Cum inside (vaginal)" }, { name: "Inside her (anal)", counts: "cum inside anal", finish: true, label: "Cum inside (anal)" },
  { name: "On her tongue", counts: "cum swallow", finish: true, label: "Swallowed cum" }, { name: "On her back", counts: "cum on her", finish: true },
];
const LABELS = "Oral (him), Sex, Anal, Cum inside (vaginal), Cum inside (anal), Swallowed cum";
const start = (over = {}, more = {}) => {
  for (const key of Object.keys(store)) delete store[key];
  calls.length = 0; answer = {}; skip = {}; writes = {};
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
// One beat as the screen sends it: the move, what he has set, and what the pretend answer says of it.
const beat = async (move = "", said = {}, { protection = "none", again = false, ...how } = {}) => { answer = said; return (await game.playSceneBeat({ move, protection, how, ...(again ? { again } : {}) })).beats.at(-1); };
const night = () => nightOf(store.world, store.world.scene, { date: store.game.gameDate });
// Pressed on till he is on the edge, as the screen's own button does it: no answer here says who finishes, the game does.
const toTheEdge = async (how = { closeness: "all", pace: "steady" }, move = "Missionary") => { for (let at = 0; night().him.at < 100; at += 1) { assert.ok(at < 40, "he gets there"); await beat(move, {}, how); } };
const end = () => game.endScene();
const home = () => normalizeHousehold(store.world.household);

// What the beats came to, and what every page says of it.
const held = (scene) => {
  const finishes = PRACTICES.filter((one) => one.finish).map((one) => one.name), { came, acts } = sceneCounts(normalizeScene(scene), { finishes });
  return { his: came.Him || 0, hers: Object.fromEntries(scene.with.map((name) => [name, came[name] || 0])), inside: acts.find((one) => one.name === "Inside her")?.count || 0 };
};
const agrees = (scene, { nights = 1, ends = null } = {}) => {
  const h = home(), beats = held(scene);
  for (const name of scene.with) {
    const row = h.log.rows.find((one) => one.name === name), rows = h.log.nights.filter((night) => night.sceneId === scene.id && night.name === name);
    assert.equal(rows.length, 1, `${name}: one night in the log`);
    assert.equal(row.lastNight, scene.started);
    // How full she was is on her own night, the number the screen ended on, and no more of it kept anywhere else.
    if (ends) {
      const mine = ends.women[name];
      assert.equal(rows[0].fill, mine.fill, `${name}: how full she was`);
      assert.deepEqual([standsOn(store.world, name, scene.started).fill, store.world.sceneKeeps.women[name].after], [mine.fill, mine.after]);
    }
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
  await toTheEdge();
  await beat("Hold back");
  await toTheEdge({ closeness: "all", pace: "hard" }, "Cowgirl");
  await beat("Finish: Inside her");
  const { scene } = store.world, last = night(), ends = nightEnds(store.world, scene, { date: DAY }), { completion } = await end();
  const beats = agrees(scene, { ends });
  assert.deepEqual([beats.his, beats.inside, beats.hers[NADIA]], [1, 1, last.women[0].finishes], "the log, and the screen's own count");
  assert.deepEqual([last.fill[NADIA].at, last.load.at], [ends.women[NADIA].fill, ends.him.load]);
  assert.equal(home().bests.records.held.count, 1);
  assert.equal(home().bests.records.positions.count, 2);
  assert.equal(store.world.scene, undefined);
  assert.match(completion.text, /Sex: 1/);
  assert.equal(calls.filter((call) => call.task === "sceneBeat").length, scene.beats.length, "one request a beat");
  assert.equal(calls.filter((call) => call.task === "sceneEnd").length, 1);
});

test("the write-up's words go on the night already saved, and nothing of it is counted twice", async () => {
  writes = { summary: "They laughed a good deal.", chronicle: "They laughed a good deal.", report: "[HOUSEHOLD] night add | name: Nadia Vale | date: 2016-02-01 | sex: 5" };
  const { scene, ends } = await ordinary();
  agrees(scene, { ends });
  assert.equal(home().log.rows[0].counts.sex, 1);
  assert.equal(store.world.sceneNights.at(-1).summary, "They laughed a good deal.");
  assert.equal(home().dick.reviews.length, 1);
  assert.equal(store.world.recordChanges.length, 1);
});

// An ordinary night with her, all of it: a finish inside her, her own before it.
const ordinary = async (women = [NADIA], over = {}, { protection = "none" } = {}) => {
  begin(women, over);
  await beat("", {}, { protection });
  await toTheEdge({ closeness: "all", pace: "steady", protection, whom: women[0] });
  await beat("Finish: Inside her", {}, { protection, whom: women[0] });
  const { scene } = store.world, shown = night(), ends = nightEnds(store.world, scene, { date: store.game.gameDate });
  return { scene, shown, ends, ...(await end()) };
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
  assert.deepEqual([row.times, row.counts.orgasm || 0, row.counts["cum inside (vaginal)"], home().bests.places[0].count], [2, first.ends.women[NADIA].finishes + second.ends.women[NADIA].finishes, 2, 2]);
  // He comes to the second with what the first left him, and she with what it left in her.
  assert.equal(second.ends.him.load, Math.max(0, first.ends.him.load - Math.round(100 / 3)));
  assert.ok(second.ends.women[NADIA].fill > first.ends.women[NADIA].fill);
  assert.deepEqual(home().log.nights.map((one) => one.fill), [first.ends.women[NADIA].fill, second.ends.women[NADIA].fill]);
  assert.equal(store.world.sceneKeeps.women[NADIA].nights, 2);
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

test("empty, the night goes on: he still finishes, nothing more is left in her, and he holds more from then on", async () => {
  begin();
  await beat();
  const fills = [];
  // (Where she is worn out just then, she rests first and he waits for her.)
  for (let round = 0; round < 4; round += 1) { await toTheEdge(); for (let at = 0; night().him.finishes === round; at += 1) { assert.ok(at < 10, "she is rested again"); await beat("Finish: Inside her"); } fills.push(night().fill[NADIA].at); if (night().him.sensitive) { await beat("Take a shower together"); } }
  assert.equal(night().load.empty, true);
  assert.equal(night().him.finishes, 4);
  assert.equal(fills[3], fills[2], "nothing is added once he is empty");
  const { scene } = store.world, ends = nightEnds(store.world, scene, { date: DAY });
  await end();
  assert.equal(agrees(scene, { ends }).his, 4);
  assert.deepEqual([store.world.sceneKeeps.him.load, store.world.sceneKeeps.him.most], [0, 105]);
});

test("the number beside her bar is the one the morning after goes by, for woman after woman and night after night", async () => {
  let took = 0, not = 0;
  for (let at = 0; at < 24; at += 1) {
    const name = `${["Ada", "Bea", "Cleo", "Dora"][at % 4]} ${["Stone", "Finch", "Harrow", "Pell", "Quill", "Rook"][at % 6]}`, date = `2016-02-${String(1 + at).padStart(2, "0")}`;
    start({ circle: { people: [{ id: "w1", name, born: "1986-05-05", stage: "dating", status: "active", group: "friend" }] } }, { gameDate: date });
    const { ends } = await ordinary([name]), { risk } = ends.women[name];
    await skipTo(1);
    const expects = Boolean(home().expecting?.length || home().pregnancies.length);
    assert.equal(expects, rollOf(`${name.toLowerCase()}|${date}`, "night") < risk / 100, `${name}, ${date}, ${risk}%`);
    if (expects) took += 1; else not += 1;
  }
  assert.ok(took && not, "both came up");
});

test("nine months after a night that took, there is one child of his, hers, and the night that made it is still one night", async () => {
  let ended = null, date = "";
  for (let at = 1; at < 29 && !home().expecting?.length; at += 1) { date = `2016-02-${String(at).padStart(2, "0")}`; start({}, { gameDate: date }); ended = await ordinary(); told(); await ordinary(); await skipTo(1); }
  assert.equal(home().expecting.length, 1, "twice in one day is one child, not two");
  await skipTo(300);
  assert.ok(home().children.length >= 1);
  assert.ok(home().children.every((child) => child.mother === NADIA));
  assert.deepEqual([home().pregnancies.length, nightsCount(home())], [0, 2]);
  assert.equal(standsOn(store.world, NADIA, store.game.gameDate).fill, 0);
  assert.ok(ended.ends.women[NADIA].risk > 0);
});

test("how a night leaves a married woman is on her page and in her texts until their next one, a skip's too", async () => {
  const taken = { household: { lovers: [{ id: "l1", name: NADIA, cheatingOn: "Tom Vale", tie: "married", partnerKnows: "suspects", firstNight: "2015-12-01" }], profiles: [{ name: NADIA, experience: "plenty", attraction: 9 }] } };
  // He finishes at once and it is over: she hasn't.
  start(taken);
  begin();
  await beat();
  await beat("Missionary", {}, { closeness: "all", pace: "steady" });
  await beat("Finish: Inside her");
  await end();
  assert.equal(store.world.sceneKeeps.women[NADIA].after, "guilty");
  assert.deepEqual(leftWith(store.world, NADIA, "2016-02-03"), { after: "guilty", days: 2 });
  // The next night the screen says why there is more in the air, and she speaks first.
  told();
  store.game.gameDate = "2016-02-04";
  begin();
  await beat("");
  assert.ok(night().tension.why.some((why) => /last time/i.test(why)), night().tension.why.join("; "));
  await game.cancelScene(store.world.scene.id);
  // One the skip tells comes after it: how the played one left her is no longer how she is.
  store.game.gameDate = "2016-02-05";
  await skipTo(10, { characterUpdates: [`night | with: ${NADIA} | dates: 2016-02-08`] });
  assert.equal(togetherWith(home(), NADIA).last, "2016-02-08");
  assert.equal(leftWith(store.world, NADIA, store.game.gameDate), null);
});
test("and the screen stops saying it then too", async () => {
  const keptWith = (after, lastNight) => { start({ household: { lovers: [{ id: "l1", name: NADIA, cheatingOn: "Tom Vale", tie: "married" }], log: { columns: [], rows: [{ name: NADIA, times: 2, lastNight }], nights: [] } }, sceneKeeps: { him: null, women: { [NADIA]: { fill: 0, after, known: {}, nights: 1, date: "2016-01-20" } } } }); begin(); return night(); };
  for (const after of ["guilty", "glowing", "hooked"]) {
    const still = keptWith(after, "2016-01-20"), over = keptWith(after, "2016-01-30"), said = (one) => one.tension.why.some((why) => /last time|hooked/i.test(why));
    assert.deepEqual([said(still), said(over)], [true, false], after);
    assert.deepEqual([still.women[0].at, over.women[0].at], [after === "hooked" ? 15 : 5, 5], after);
    assert.equal(standsOn(store.world, NADIA, DAY).after, "");
  }
});

test("a shower, or a talk first because of how last time left her, is no boundary of hers in what the two of them have", async () => {
  start({ household: { lovers: [{ id: "l1", name: NADIA, cheatingOn: "Tom Vale", tie: "married" }] }, sceneKeeps: { him: null, women: { [NADIA]: { fill: 0, after: "guilty", known: {}, nights: 1, date: "2016-01-20" } } } });
  begin();
  assert.equal((await beat()).turn.response, "together");
  await toTheEdge();
  await beat("Finish: Inside her");
  await beat("Take a shower together");
  await end();
  const { encounters } = home().personal[0];
  assert.deepEqual([encounters.length, encounters[0].blocked], [1, false]);
  told();
  // Her no still is one.
  begin();
  await beat();
  await toTheEdge();
  await beat("Something else", { went: "no" });
  await end();
  assert.equal(home().personal[0].encounters[1].blocked, true);
});

test("a night with an older woman counts as two towards his next stage, and its Undo takes back both", async () => {
  start({ circle: { people: [{ id: "p1", name: ROSA, born: "1965-03-01", stage: "dating", status: "active", group: "friend" }] } });
  const { completion, scene } = await ordinary([ROSA]);
  assert.equal(home().log.nights.find((one) => one.sceneId === scene.id).older, true);
  assert.deepEqual([stageOf(home()).count, nightsCount(home())], [2, 1]);
  told();
  undo(completion.recordChangeId);
  assert.deepEqual([stageOf(home()).count, home().log.nights.length, store.world.sceneKeeps], [0, 0, undefined]);
});

test("nothing of a night leaves his own game: not to another seat, nor in a scenario made from it", async () => {
  const { projectWorld } = await import("../multiplayer/host/projection.js"), { scenarioRecordSeed } = await import("../../server/scenarioRecords.js");
  const before = Object.keys(projectWorld(store.world, "France", { host: HIM }));
  await ordinary();
  const sent = projectWorld(store.world, "France", { host: HIM });
  assert.deepEqual(Object.keys(sent).filter((key) => !before.includes(key)), []);
  assert.ok(!JSON.stringify(sent).includes("Nadia"));
  const { log, chronicle } = scenarioRecordSeed("household", store.world.household);
  assert.deepEqual([log.nights, log.rows, chronicle], [[], [], undefined]);
});

test("her no wins in the real thing too: a position she declines is not gone on with, written again, or brought back by the night's end", async () => {
  begin();
  await beat();
  await beat("Missionary", {}, { position: "Missionary" });
  assert.equal((await beat("Doggy", { went: "no" }, { position: "Doggy", closeness: "all" })).turn.response, "declines");
  assert.deepEqual([store.world.scene.position, night().position], ["Missionary", "Missionary"]);
  await beat("Carry on");
  assert.match(calls.at(-1).prompt, /She has said no tonight to: Doggy, All in\./);
  assert.match(calls.at(-1).prompt, /As he has it: Missionary/);
  assert.equal(store.world.scene.beats.at(-1).how.position, "Missionary");
  await game.takeBackSceneBeat();
  assert.deepEqual([store.world.scene.position, night().position], ["Missionary", "Missionary"]);
  // Written again, it is what he asked for then, and hers to answer again.
  const again = await beat("", {}, { again: true });
  assert.deepEqual([again.turn.sexual, again.how.position, again.how.closeness], [true, "Doggy", "all"]);
  await beat("", { went: "no" }, { again: true });
  calls.length = 0;
  await game.endScene({ how: PLAY_THE_REST });
  assert.match(calls.find((call) => call.task === "sceneEnd").prompt, /She has said no tonight to: Doggy, All in\./);
  assert.ok(!home().log.columns.includes("doggy"));
});

test("finishing inside her where he has it at Tease, as every night starts, is sex on the log, in the position he picked", async () => {
  begin();
  await beat();
  await beat("Missionary", {}, { position: "Missionary" });
  await beat("Cowgirl", {}, { position: "Cowgirl" });
  await beat("Finish: Inside her");
  await end();
  assert.deepEqual([home().log.rows[0].counts["cum inside (vaginal)"], home().log.rows[0].counts.sex], [1, 1]);
  assert.equal(home().bests.records.positions.count, 2);
  // With no position picked at all, it is sex still.
  start(); begin();
  await beat();
  await beat("Finish: Inside her");
  const { completion } = await end();
  assert.deepEqual([home().log.rows[0].counts["cum inside (vaginal)"], home().log.rows[0].counts.sex], [1, 1]);
  assert.match(completion.text, /Sex: 1 · .*Cum inside \(vaginal\): 1/);
  // And it is what he played that counts, not what the answer calls it: no finish he never had, no position he was never in.
  start(); begin();
  await beat();
  await beat("Missionary", { acts: ["Missionary", "Blowjob", "Inside her"] }, { position: "Missionary" });
  await end();
  const { counts } = home().log.rows[0];
  assert.deepEqual([counts.sex, counts["oral (him)"] || 0, counts["cum inside (vaginal)"] || 0], [1, 0, 0]);
});

test("a night with no place given says nothing of one, where they met too; one given is kept", async () => {
  begin([NADIA], { place: "" });
  await beat();
  await beat("Missionary", {}, { position: "Missionary" });
  await end();
  assert.doesNotMatch(JSON.stringify(store.world), /where the story was/i);
  assert.equal(home().lovers.find((one) => one.name === NADIA).met, "");
  assert.equal(home().log.nights.length, 1);
  start(); begin([NADIA], { place: "The flat" });
  await beat();
  await beat("Missionary", {}, { position: "Missionary" });
  await end();
  assert.equal(home().lovers.find((one) => one.name === NADIA).met, "The flat");
});

test("the rest of the night played out: what the write-up is told is on the log, his bests, her page and the card, and one Undo takes it back", async () => {
  begin([NADIA], { place: "" });
  await beat();
  await beat("Missionary", {}, { position: "Missionary", closeness: "all" });
  const was = store.world.scene.beats.length;
  calls.length = 0;
  const { completion } = await game.endScene({ how: PLAY_THE_REST });
  const { prompt } = calls.find((call) => call.task === "sceneEnd"), row = home().log.rows[0];
  assert.match(prompt, /The rest plays out: he finishes once \(inside her\), and she does too\./);
  assert.deepEqual([row.counts.sex, row.counts["cum inside (vaginal)"], row.counts.orgasm], [1, 1, 1]);
  assert.deepEqual([home().bests.records.his.count, home().bests.records.hers.count], [1, 1]);
  assert.match(completion.text, /Cum inside \(vaginal\): 1 .*Nadia Vale: 1/);
  assert.equal(home().log.nights[0].fill, completion.scene.ends[NADIA].fill);
  assert.ok(home().log.nights[0].fill > 0);
  // It is what he played that the write-up has read, not a beat nobody wrote.
  assert.equal(was, 2);
  assert.doesNotMatch(prompt, /\n…\n/);
  const undone = undoRecordChange(store.world, completion.recordChangeId).world;
  assert.equal(nightsCount(normalizeHousehold(undone.household)), 0);
  assert.equal(normalizeHousehold(undone.household).bests.records.his, undefined);
});

test("a night as the Warlord: it's on her night, she wants him more, and he has his week; undone, all of it goes, and played again it is the same", async () => {
  const played = async () => { begin([NADIA], { form: "warlord" }); await beat(); await toTheEdge(); await beat("Finish: Inside her"); return (await end()).completion; };
  const said = () => [home().log.nights.map((night) => night.form), lustOf(store.world, NADIA), formBonus(store.world, "warlord", DAY)];
  const completion = await played(), first = said();
  assert.deepEqual(first, [["warlord"], 8, 0.05]);
  told();
  undo(completion.recordChangeId);
  assert.deepEqual(said(), [[], 0, 0]);
  await played();
  assert.deepEqual(said(), first);
});

test("he only says that he came: it isn't counted anywhere till he says where, and what he says is what is filed", async () => {
  begin([NADIA], { form: "paragon" });
  await beat();
  await beat("Missionary", {}, { position: "Missionary", closeness: "all" });
  await beat("He lets go", { came: ["Him"], acts: [] }, { position: "Missionary", closeness: "all" });
  const { scene } = store.world;
  assert.deepEqual([scene.beats.at(-1).how.ask, scene.beats.at(-1).how.where], [true, undefined]);
  await game.putNightRight(scene.id, (now, household) => withFinishAt(now, household, now.beats.length - 1, "On her back"));
  assert.equal(store.world.scene.beats.at(-1).how.where, "elsewhere");
  await game.putNightRight(scene.id, (now, household) => withFinishAt(now, household, now.beats.length - 1, "Inside her"));
  const right = store.world.scene, ends = nightEnds(store.world, right, { date: DAY });
  await end();
  assert.equal(agrees(right, { ends }).inside, 1);
  assert.equal(home().log.nights[0].came, "open");
  assert.equal(lustOf(store.world, NADIA), 8);
});

test("nights told in skips make her want him more and give no week, and one long skip does what several short ones do", async () => {
  const arranged = { arrangements: [{ id: "a", with: NADIA, every: "week", acts: "Sex 1, Cum inside (vaginal) 1", active: true, since: DAY }] };
  const after = async (parts) => { start({ household: arranged }); for (const days of parts) await skipTo(days); return [lustOf(store.world, NADIA), home().log.nights.length, ["warlord", "architect", "paragon"].map((form) => formBonus(store.world, form, store.game.gameDate))]; };
  const long = await after([28]), short = await after([7, 7, 14]);
  assert.deepEqual(long, short);
  assert.ok(long[0] > 0 && long[2].every((by) => by === 0));
  assert.deepEqual(lustPage(store.world, store.game.gameDate).women.map((her) => her.name), [NADIA]);
});

test("her scene is told how much she wants him in one line, once, and a skip isn't told it", async () => {
  start({ household: { log: { columns: ["sex"], rows: [{ name: NADIA, times: 12, counts: { sex: 12 }, lastNight: "2016-01-20" }, { name: ROSA, times: 2, counts: { sex: 2 }, lastNight: "2016-01-20" }], nights: [] } } });
  const lines = (task) => calls.filter((call) => call.task === task).map((call) => call.prompt.split("She lusts after").length - 1);
  begin([NADIA]);
  await beat();
  assert.deepEqual(lines("sceneBeat"), [1]);
  await game.cancelScene(store.world.scene.id);
  begin([ROSA]);
  await beat();
  assert.deepEqual(lines("sceneBeat"), [1, 0]);
  await game.cancelScene(store.world.scene.id);
  await skipTo(7);
  assert.ok(lines("jumpForward").length > 0 && lines("jumpForward").every((times) => times === 0));
});

test("down her throat and her own are on her line of the log as he left them, told to her, and gone with Undo", async () => {
  start({ household: { bedroom: { labels: LABELS, practices: [...PRACTICES, { name: "Down her throat", counts: "cum swallow", finish: true, label: "Swallowed cum" }], voices: [{ name: "Dick", when: "always", sounds: "x" }] } } });
  begin();
  await beat();
  await toTheEdge();
  await beat("Finish: Down her throat");
  const { id } = store.world.scene, count = () => store.world.scene.beats.filter((one) => one.came.includes(NADIA)).length, was = count();
  await game.putNightRight(id, (now) => withHersTonight(now, NADIA));
  assert.equal(count(), was + 1);
  const { completion } = await end(), row = home().log.rows[0];
  assert.deepEqual([row.counts["down her throat"], row.counts["swallowed cum"], row.counts.orgasm], [1, 1, was + 1]);
  assert.deepEqual([actTotals(home())["down her throat"], togetherWith(home(), NADIA).acts.find((act) => /throat/i.test(act.name)).count], [1, 1]);
  begin();
  await beat();
  const { prompt } = calls.findLast((call) => call.task === "sceneBeat");
  assert.ok(prompt.includes(`, orgasm ${was + 1}, down her throat 1)`) && prompt.split("How good it is for her").length === 2);
  await game.cancelScene(store.world.scene.id);
  const undone = undoRecordChange(store.world, completion.recordChangeId);
  assert.deepEqual(normalizeHousehold((undone.world || undone).household).log.rows, []);
});
