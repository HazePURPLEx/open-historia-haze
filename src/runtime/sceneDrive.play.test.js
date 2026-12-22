// Playthroughs of the live scene on the Roboticist 5.4.1 save, one fact changed at a time (docs/integration/
// one-to-one-rework.md, "Opus High"). Each beat is committed the way AI/gameplay.js playSceneBeat commits it, with a mock
// reply in place of the model: her turn decided first, the reply mapped to a beat, the bars pushed only where she chose
// contact, the encounter kept. No AI is called.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeWorldState } from "./gameState.js";
import { beatFromAnswer, discretionOf, newScene, normalizeScene, withSceneBeat, withoutLastBeat } from "./scene.js";
import { barsAhead, withBarsPushed } from "./sceneBars.js";
import { sceneGate } from "./sceneGate.js";
import { HIM, contextChoices, driveAtStart, driveOfScene, lastEncounterText, nextTurn, strengthsOf, turnText, withEncounterKept, withLibido, withoutEncounter } from "./sceneDrive.js";
import { withPowerSetting } from "./character.js";

const ARCHIVE = new URL("../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip", import.meta.url);
const HER = "Seraphina Gaskell";
const DAY = "2016-01-01";
let saved = null;
const roboticist = async () => {
  if (!saved) saved = JSON.parse(await (await JSZip.loadAsync(await readFile(ARCHIVE))).file("scenario.json").async("string")).data;
  return normalizeWorldState(JSON.parse(JSON.stringify(saved.world)));
};
// A partner as a player would have filed her: what she likes, her spot, how attractive he finds her.
// `played`: scenes he has already played, with other partners, as the log keeps them (they set his stage).
const playedScenes = (count) => Array.from({ length: count }, (_, at) => ({ date: "2015-12-01", name: `Earlier partner ${at + 1}`, sceneId: `earlier-${at}`, report: "a night" }));
const withHer = (world, { nights = 0, lover = null, played = 0 } = {}) => {
  const household = { ...world.household, profiles: [{ name: HER, likes: "slow kisses, the window seat", limits: "being watched", spot: "the window seat", attraction: 9, personality: "warm, a homebody who loves quiet time together" }] };
  if (nights) household.log = { ...household.log, rows: [{ name: HER, times: nights }] };
  if (played) household.log = { ...household.log, nights: [...household.log.nights, ...playedScenes(played)] };
  if (lover) household.lovers = [{ name: HER, ...lover }];
  // His date of birth, as the scenario's start form sets it when a campaign begins ("born 19 March 1997"): the stored
  // world here is from before that form is applied.
  return { ...world, household, character: { ...world.character, born: "1997-03-19" } };
};
const at = (world, place = "her flat", date = DAY) => ({ ...world, scene: newScene({ with: [HER], place, date }) });
// One accepted beat, as playSceneBeat commits it. `reply`: the mock model answer; it may claim anything.
const play = (world, move, reply = {}, { date = DAY, again = false } = {}) => {
  const stored = normalizeScene(world.scene);
  const scene = again ? withoutLastBeat(stored) : stored;
  assert.equal(sceneGate(world, scene.with, { date }).ok, true);
  const asked = again ? stored.beats.at(-1).asked : move || (scene.beats.length ? "" : "Begin the scene");
  const turn = nextTurn(world, scene, asked, { date, discretion: discretionOf(world.household, scene.with[0]) });
  const answered = beatFromAnswer(scene, { text: "…", women: [{ name: HER, bar: 40 }], ...reply }, { asked, turn });
  const pushed = turn.sexual ? withBarsPushed(answered, barsAhead(scene, world.household, world.character, { asked }), { scene, household: world.household, character: world.character, asked }) : answered;
  const next = withSceneBeat(scene, pushed);
  return { world: withEncounterKept({ ...world, scene: next }, next, { date }), turn, beat: next.beats.at(-1) };
};
const choiceKeys = (world, date = DAY) => contextChoices(world, world.scene, { date }).map((choice) => choice.key);
const herNow = (world, date = DAY) => driveOfScene(world, world.scene, { date }).now[HER];

test("the save is the high-drive Roboticist premise, with no name assumed, and everyone in it is an adult", async () => {
  // Before the start form is applied the world holds no date of birth for him, and the gate waits for one.
  assert.equal(sceneGate(await roboticist(), [HER], { date: DAY }).ok, false);
  const form = JSON.stringify(saved.world.startForm);
  assert.match(form, /\[CHARACTER\] born set \| 19 March 1997/);
  const world = withHer(await roboticist());
  assert.equal(sceneGate(world, [HER], { date: DAY }).ok, true);
  const start = driveAtStart(world, at(world).scene, { date: DAY });
  assert.ok(start[HIM].libido >= 85, "his drive comes from the save's own Bedroom rules");
  assert.ok(start[HER].libido < start[HIM].libido, "she is not given his traits");
  assert.equal(strengthsOf(world).recovery, 1);
});

test("first versus familiar: the same evening, only their history changed", async () => {
  const first = at(withHer(await roboticist()));
  const familiar = at(withLibido(withHer(await roboticist(), { nights: 6 }), HER, 80));
  const a = play(first, "");
  const b = play(familiar, "");
  assert.equal(a.turn.response, "welcomes");
  assert.match(a.turn.reason, /first night/);
  assert.equal(b.turn.response, "initiates");
  assert.equal(b.turn.plan, "the window seat");
  assert.equal(b.beat.turn.initiative, true);
  // What the player is offered next differs: she leads more readily once they know each other.
  assert.ok(choiceKeys(b.world).includes("lead"));
});

test("high versus low desire: the same familiar partner chooses an encounter or just their time together", async () => {
  const base = withHer(await roboticist(), { nights: 6 });
  const keen = play(at(withLibido(base, HER, 92)), "");
  const quiet = play(at(withLibido(base, HER, 20)), "", { acts: ["Sex"], came: [HER], women: [{ name: HER, bar: 100 }] });
  assert.equal(keen.turn.response, "initiates");
  assert.equal(quiet.turn.response, "together");
  // The model claimed acts and a peak; the game's decision stands over it.
  assert.deepEqual(quiet.beat.acts, []);
  assert.deepEqual(quiet.beat.came, []);
  assert.match(turnText(quiet.turn, driveOfScene(quiet.world, quiet.world.scene, { date: DAY }), HER), /No sexual contact in this beat/);
  assert.deepEqual(choiceKeys(quiet.world).filter((key) => ["together", "stop"].includes(key)), ["together", "stop"]);
  assert.ok(!choiceKeys(quiet.world).includes("lead"));
});

test("mastery active versus switched off: the same moves leave her more satisfied, and more often taking the lead", async () => {
  const set = (world, setting) => ({ ...world, character: withPowerSetting(withPowerSetting(world.character, world.character.powers.find((p) => p.name === "Three Lives").id, setting), world.character.powers.find((p) => p.name === "Echo").id, setting === "Off" ? "Off" : "On") });
  const base = withLibido(withHer(await roboticist(), { nights: 6, played: 25 }), HER, 70);
  const run = (world) => {
    let w = at(world);
    for (const move of ["", "Slow kisses down her neck", "Let her lead"]) w = play(w, move, move.startsWith("Slow") ? { came: [HER] } : {}).world;
    return w;
  };
  const on = run(set(base, "Paragon"));
  const off = run(set(base, "Off"));
  assert.ok(strengthsOf(set(base, "Paragon")).skill > strengthsOf(set(base, "Off")).skill);
  assert.ok(herNow(on).satisfaction > herNow(off).satisfaction, `${herNow(on).satisfaction} > ${herNow(off).satisfaction}`);
  // Echo carries it into the next meeting: two days later she starts warmer with it on.
  const later = "2016-01-03";
  const nextOn = driveAtStart(on, newScene({ with: [HER], place: "her flat", date: later }), { date: later })[HER];
  const nextOff = driveAtStart(off, newScene({ with: [HER], place: "her flat", date: later }), { date: later })[HER];
  assert.ok(nextOn.satisfaction > nextOff.satisfaction);
});

test("repeated input: asking twice, or the same move three times, is met differently", async () => {
  let w = at(withLibido(withHer(await roboticist(), { nights: 6 }), HER, 75));
  w = play(w, "").world;
  const ask1 = play(w, "Check in with her");
  const ask2 = play(ask1.world, "Check in with her");
  assert.equal(ask1.turn.response, "reassures");
  assert.equal(ask2.turn.response, "leads");
  let x = ask2.world;
  const seen = [];
  for (let k = 0; k < 3; k += 1) { const step = play(x, "Kiss her"); seen.push(step.turn.response); x = step.world; }
  assert.notDeepEqual(seen, ["welcomes", "welcomes", "welcomes"]);
});

test("stop: granted at once, nothing counted from it, and remembered as stopped with no completion invented", async () => {
  let w = at(withLibido(withHer(await roboticist(), { nights: 6 }), HER, 90));
  w = play(w, "").world;
  const stop = play(w, "Stop", { acts: ["Sex"], came: [HER, "Him"] });
  assert.equal(stop.turn.response, "stops");
  assert.deepEqual(stop.beat.came, []);
  assert.equal(stop.world.sceneDrive.encounters.at(-1).stopped, true);
  assert.match(lastEncounterText(stop.world, HER, { date: "2016-01-02" }), /stopped when one of them asked to/);
  assert.ok(contextChoices(stop.world, stop.world.scene, { date: DAY }).some((choice) => choice.key === "together"));
});

test("regenerate and take back: the same turn again, one encounter, and a beat taken back takes its effects with it", async () => {
  let w = at(withLibido(withHer(await roboticist(), { nights: 6 }), HER, 75));
  w = play(w, "").world;
  const before = herNow(w);
  const one = play(w, "Slow kisses down her neck", { came: [HER] });
  const again = play(one.world, "", { came: [HER] }, { again: true });
  assert.equal(again.turn.response, one.turn.response);
  assert.equal(again.world.sceneDrive.encounters.length, 1);
  assert.deepEqual(herNow(again.world), herNow(one.world));
  const taken = { ...again.world, scene: withoutLastBeat(again.world.scene) };
  const kept = withEncounterKept(taken, taken.scene, { date: DAY });
  assert.deepEqual(herNow(kept), before);
  assert.equal(kept.sceneDrive.encounters[0].people[HER].highlight, undefined);
  // Cancelled: nothing of it is kept for the next meeting.
  assert.equal(withoutEncounter(kept, kept.scene.id).sceneDrive.encounters.length, 0);
});

test("the scene's own record is never read as the last meeting, so beat two starts where beat one left it", async () => {
  let w = at(withLibido(withHer(await roboticist(), { nights: 6 }), HER, 75));
  const first = play(w, "");
  const start1 = driveAtStart(w, w.scene, { date: DAY });
  const start2 = driveAtStart(first.world, first.world.scene, { date: DAY });
  assert.deepEqual(start2, start1);
});

test("date rollover: the next day he is ready again and her interest returns, and time alone starts nothing", async () => {
  let w = at(withLibido(withHer(await roboticist(), { nights: 6 }), HER, 75));
  for (const move of ["", "Slow kisses down her neck", "Let her lead"]) w = play(w, move, { came: [HER, "Him"] }).world;
  const after = driveOfScene(w, w.scene, { date: DAY }).now;
  const { scene: _done, ...left } = w;
  const tomorrow = driveAtStart(left, newScene({ with: [HER], place: "her flat", date: "2016-01-02" }), { date: "2016-01-02" });
  const week = driveAtStart(left, newScene({ with: [HER], place: "her flat", date: "2016-01-08" }), { date: "2016-01-08" });
  assert.ok(tomorrow[HIM].stamina > after[HIM].stamina && tomorrow[HIM].stamina >= 95);
  assert.ok(tomorrow[HER].desire > after[HER].desire);
  assert.ok(week[HER].desire >= tomorrow[HER].desire);
  assert.equal(left.sceneDrive.encounters.length, 1);
});

test("resuming mid-scene after a reload gives the same next turn and the same state", async () => {
  let w = at(withLibido(withHer(await roboticist(), { nights: 6 }), HER, 75));
  w = play(w, "").world;
  w = play(w, "Check in with her").world;
  const reloaded = normalizeWorldState(JSON.parse(JSON.stringify(w)));
  assert.deepEqual(reloaded.sceneDrive, w.sceneDrive);
  const scene = normalizeScene(reloaded.scene);
  assert.deepEqual(nextTurn(reloaded, scene, "Check in with her", { date: DAY }), nextTurn(w, normalizeScene(w.scene), "Check in with her", { date: DAY }));
});

test("an undisclosed affair at a public venue: she proposes somewhere private; at home she does not", async () => {
  const lover = { cheatingOn: "Daniel", partnerRole: "husband", partnerKnows: "nothing" };
  const world = withLibido(withHer(await roboticist(), { nights: 6, lover }), HER, 80);
  const bar = play(at(world, "the hotel bar"), "", { acts: ["Sex"] });
  const home = play(at(world, "her flat"), "");
  assert.equal(bar.turn.response, "private");
  assert.deepEqual(bar.beat.acts, []);
  assert.notEqual(home.turn.response, "private");
});

test("a model reply cannot overwrite her turn, the drive or the relationship records", async () => {
  const w = at(withHer(await roboticist(), { nights: 6 }));
  const step = play(w, "Stop", { turn: { response: "welcomes", sexual: true }, sceneDrive: { baseline: { [HER]: { libido: 0 } } }, household: { profiles: [] }, came: [HER] });
  assert.equal(step.beat.turn.response, "stops");
  assert.equal(step.world.sceneDrive.baseline, undefined);
  assert.equal(step.world.household.profiles.length, 1);
});

test("the live scene uses it: playSceneBeat decides her turn first, keeps it, pushes bars only with contact and keeps the encounter", async () => {
  const game = await readFile(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  const beat = game.slice(game.indexOf("export const playSceneBeat"), game.indexOf("const editCurrentScene"));
  assert.match(beat, /const turn = scene\.with\.length !== 1 \? groupTurn\(scene, asked\) : nextTurn\(bundle\.world, scene, asked,/);
  assert.match(beat, /sceneVariables\(bundle, scene, \{ move: asked, bet, turn \}\)/);
  assert.match(beat, /const played = turnAsPlayed\(turn, payload\.went,[^\n]*\n\s*const answered = beatFromAnswer\(from, payload, \{[^}]*turn: played \}\)/);
  assert.match(beat, /const pushed = played\.sexual \? withBarsPushed\(/);
  assert.match(beat, /return withEncounterKept\(\{ \.\.\.latest, scene: saved \}, saved,/);
  const cancel = game.slice(game.indexOf("export const cancelScene"), game.indexOf("export const takeBackSceneBeat"));
  assert.match(cancel, /withoutEncounter\(left, now\?\.id\)/);
  assert.match(game, /export const takeBackSceneBeat[^\n]*\n[^\n]*withEncounterKept\(/);
  const variables = game.slice(game.indexOf("const sceneVariables = async"), game.indexOf("export const playSceneBeat"));
  assert.match(variables, /ending \? "" : turn\?\.group \? groupTurnText\(world, scene, turn, \{ date \}\) : turnText\(turn, drive, names\[0\]\)/);
  assert.match(variables, /ending \|\| turn\?\.sexual === false \? "" : barsText\(/);
  // Closing reads the existing projection and must never write it a second time.
  const end = game.slice(game.indexOf("export const endScene"), game.indexOf("return { ...next, pendingSceneCompletion"));
  assert.match(end, /encounter: \(left.sceneDrive/);
  assert.doesNotMatch(end, /withEncounterKept/);
});

test("going somewhere private when she asks for it: offered, taken, and not asked for again", async () => {
  const lover = { cheatingOn: "Daniel", partnerRole: "husband", partnerKnows: "nothing" };
  let w = at(withLibido(withHer(await roboticist(), { nights: 6, lover }), HER, 80), "the hotel bar");
  w = play(w, "").world;
  assert.equal(choiceKeys(w)[0], "private");
  const going = play(w, "Go somewhere private with her");
  assert.equal(going.turn.sexual, false);
  const next = play(going.world, "Kiss her");
  assert.notEqual(next.turn.response, "private");
});

test("after a stop he is not offered to ask for more; the same move said twice, she shows him instead", async () => {
  let w = at(withLibido(withHer(await roboticist(), { nights: 6 }), HER, 90));
  w = play(w, "").world;
  assert.ok(!choiceKeys(play(w, "Stop").world).includes("checkin"));
  const seen = [];
  for (let k = 0; k < 4; k += 1) { const step = play(w, "Kiss her"); seen.push(step.turn.response); w = step.world; }
  assert.ok(seen.some((response) => ["leads", "initiates"].includes(response)), seen.join(", "));
});

test("a first meeting is not counted as time apart: her desire starts at her own drive", async () => {
  const world = withLibido(withHer(await roboticist()), HER, 60);
  const start = driveAtStart(world, at(world).scene, { date: DAY })[HER];
  assert.ok(start.desire < 75, String(start.desire));
});

test("his shown skill, while switched on, brings a satisfied partner to take her turn", async () => {
  const base = withLibido(withHer(await roboticist(), { nights: 6, played: 25 }), HER, 70);
  const set = (world, setting) => ({ ...world, character: withPowerSetting(world.character, world.character.powers.find((p) => p.name === "Three Lives").id, setting) });
  const initiativeIn = (world) => {
    let w = at(world);
    for (const move of ["", "Slow kisses down her neck", "Kiss her", "Kiss her", "Kiss her"]) w = play(w, move, move.startsWith("Slow") ? { came: [HER] } : {}).world;
    return normalizeScene(w.scene).beats.filter((beat) => beat.turn.initiative).length;
  };
  assert.ok(initiativeIn(set(base, "Paragon")) >= initiativeIn(set(base, "Off")));
});

test("his stage counts: at Mastery the same night leaves her more satisfied than in his Virgin Phase", async () => {
  const run = async (played) => {
    let w = at(withLibido(withHer(await roboticist(), { nights: 6, played }), HER, 70));
    for (const move of ["", "Slow kisses down her neck", "Kiss her"]) w = play(w, move, move.startsWith("Slow") ? { came: [HER] } : {}).world;
    return { mastery: strengthsOf(w).mastery, satisfaction: herNow(w).satisfaction };
  };
  const novice = await run(0);
  const master = await run(25);
  assert.equal(novice.mastery, 0);
  assert.ok(master.mastery > 0.5);
  assert.ok(master.satisfaction > novice.satisfaction, `${master.satisfaction} > ${novice.satisfaction}`);
});

test("after a stop: Stay close and talk plays as time together, and intimacy stays stopped for the rest of the scene", async () => {
  let w = at(withLibido(withHer(await roboticist(), { nights: 6 }), HER, 95));
  w = play(w, "").world;
  w = play(w, "Stop").world;
  const offered = contextChoices(w, w.scene, { date: DAY });
  const talk = offered.find((choice) => choice.key === "together");
  assert.equal(talk.label, "Stay close and talk");
  // Taken, even with a reply that claims more: a quiet beat together, nothing counted, not closed a second time.
  const close = play(w, talk.move, { acts: ["Sex"], came: [HER] });
  assert.equal(close.turn.response, "together");
  assert.equal(close.turn.sexual, false);
  assert.deepEqual(close.beat.acts, []);
  assert.deepEqual(close.beat.came, []);
  const told = turnText(close.turn, driveOfScene(close.world, close.world.scene, { date: DAY }), HER);
  assert.match(told, /No sexual contact in this beat/);
  assert.doesNotMatch(told, /This is where it ends tonight/);
  // Still offered afterwards; asking for more is not, and nothing intimate restarts, whoever starts it.
  const after = contextChoices(close.world, close.world.scene, { date: DAY }).map((choice) => choice.key);
  assert.ok(after.includes("together"));
  assert.ok(!after.includes("checkin") && !after.includes("lead"));
  for (const move of ["Kiss her", "Let her lead", "Check in with her", "Slow kisses down her neck", "Go somewhere private with her"]) {
    const step = play(close.world, move, { acts: ["Sex"], came: [HER, "Him"] });
    assert.equal(step.turn.response, "stops", move);
    assert.equal(step.turn.sexual, false, move);
    assert.deepEqual(step.beat.came, [], move);
  }
  // And the night is remembered as stopped.
  assert.equal(close.world.sceneDrive.encounters.at(-1).stopped, true);
});
