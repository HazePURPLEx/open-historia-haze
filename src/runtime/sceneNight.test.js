/*! Open Historia © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The night's sums, line by line as docs/integration/the-night/README.md has them. No AI: a beat is what the answer to one
// would be, held to what the game set.
import test from "node:test";
import assert from "node:assert/strict";
import { chanceWith } from "./expecting.js";
import { lovedCloseness, lovedPace, secretSpotOf } from "./herSpot.js";
import { normalizeHousehold } from "./household.js";
import { fillOn, howOf, loadOn, riskPct } from "./nightSums.js";
import { beatFromAnswer, newScene, normalizeScene, runOfScene, sceneMessage, withSceneBeat, withoutLastBeat } from "./scene.js";
import { groupTurn, nextTurn, turnAsPlayed } from "./sceneDrive.js";
import { pictureFor } from "./smallScenes.js";
import { SHOWER_MOVE, SUMS, creamStage, nightAhead, nightEnds, nightKeeps, nightOf, olderThanHim, refusedText, riskOf, standsOn, withNight } from "./sceneNight.js";
import { giftsTonight } from "./sceneOpeners.js";

const HER = "Nadia Holt", DAY = "2016-01-10";
const PRACTICES = [
  { name: "Missionary", label: "Sex" }, { name: "Doggy", label: "Sex" }, { name: "Cowgirl", label: "Sex" }, { name: "Edge of the Bed", label: "Sex" },
  { name: "Blowjob", label: "Oral (him)" }, { name: "Going down on her" }, { name: "Anal", label: "Anal" },
  { name: "Inside her", finish: true, label: "Cum inside (vaginal)" }, { name: "Inside her (anal)", finish: true, label: "Cum inside (anal)" }, { name: "On her tongue", finish: true, label: "Swallowed cum" }, { name: "On her back", finish: true },
];
// `played`: nights before, which set his stage (0 the first, 5 the second, 20 the third).
const worldOf = ({ names = [HER], profile = {}, powers = [], played = 5, nights = 3, lover = null, forms = [], household = {}, born = "1991-01-01", ...world } = {}) => ({
  character: { born: "1990-01-01", powers },
  circle: { people: names.map((name, at) => ({ id: `p${at}`, name, born, status: "active" })) },
  household: {
    settings: { tiers: "First 0 x3, Second 5 x4, Third 20 x6, Last 60", tiersBy: "scenes", begins: "let" }, bedroom: { practices: PRACTICES }, forms,
    profiles: names.map((name) => ({ name, attraction: 7, experience: "some", ease: 50, ...profile })), lovers: lover ? names.map((name) => ({ name, ...lover })) : [],
    log: { rows: nights ? names.map((name) => ({ name, times: nights, lastNight: DAY })) : [], nights: Array.from({ length: played }, (_, at) => ({ date: "2015-06-01", name: `Earlier ${at}`, sceneId: `e${at}`, report: "a night" })) }, ...household,
  },
  ...world,
});
const YES = { kind: "move", response: "welcomes", sexual: true };
const sceneOf = (more = {}) => ({ id: "s1", with: [HER], started: DAY, beats: [{ asked: "Begin the scene", text: "x", women: [], turn: { ...YES, kind: "begin" } }], ...more });
// One beat as playSceneBeat commits it. `answer`: what came back for it.
const play = (world, scene, asked = "Go on", how = {}, { turn = YES, ...answer } = {}) => {
  const ahead = nightAhead(world, scene, { asked, how, turn });
  const beat = withNight({ asked, text: "x", turn, acts: [], came: [], women: scene.with.map((name) => ({ name })), ...answer }, ahead, { world, scene });
  const next = { ...scene, beats: [...scene.beats, beat] };
  return { ahead, beat, scene: next, now: nightOf(world, next) };
};
const many = (world, scene, moves) => moves.reduce((was, move) => play(world, was.scene, ...[move].flat()), { scene });
const AT = { position: "Missionary", closeness: "close", pace: "steady" };
// A name whose loves are none of these, so that nothing but what a test asks for moves her.
const NAMES = "Ana Bea Cat Dee Eve Fay Gia Hana Isla Jo Kat Lea Mia Olga Pia Quin Rosa Sue Tess Una Vera Wren Yara Zoe".split(" ").flatMap((name) => ["Holt", "Lane", "Vale", "Marsh"].map((last) => `${name} ${last}`));
const PLAIN = NAMES.find((name) => lovedPace(name) === "gentle" && lovedCloseness(name) === "tease");
const near = (a, b, by = 1) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test("the opening moves nothing, a press moves both, and what is told, saved and drawn is one number", () => {
  const world = worldOf(), start = nightOf(world, sceneOf());
  assert.equal(start.step, "mood");
  assert.equal(nightAhead(world, sceneOf({ beats: [] }), { asked: "Begin the scene" }).line, "");
  const one = play(world, sceneOf(), "Missionary", AT);
  assert.equal(one.now.step, "together");
  assert.equal(one.now.position, "Missionary");
  assert.ok(one.now.him.at > start.him.at && one.now.women[0].at > start.women[0].at);
  assert.deepEqual([one.ahead.him.at, one.ahead.women[0].at], [one.beat.him, one.beat.women[0].pct]);
  assert.deepEqual([one.now.him.at, one.now.women[0].at], [one.beat.him, one.beat.women[0].pct]);
  assert.match(one.now.last.line, /^Her \+\d+.*You \+\d+\.$/);
  assert.equal(nightOf(world, { ...one.scene, ended: true }), null);
  // Kissing before a position is picked is only warming up.
  const kiss = play(world, sceneOf(), "Kiss her", { closeness: "close", pace: "steady" });
  assert.equal(kiss.now.step, "close");
  assert.ok(kiss.now.him.at < one.now.him.at && kiss.now.women[0].at < one.now.women[0].at);
  // What the answer says of a bar is not read.
  assert.deepEqual(play(world, sceneOf(), "Missionary", AT, { him: 99, women: [{ name: HER, pct: 97 }] }).beat, one.beat);
});

test("how long he lasts: by how attractive she is and his stage, closeness, pace, tension and position", () => {
  const rise = (about, how = {}) => { const world = worldOf({ names: [PLAIN], ...about }), scene = sceneOf({ with: [PLAIN] }); return play(world, scene, "Go on", { ...AT, ...how }).now.last.him; };
  const T = 1; // (no reasons to be tense: she is nobody else's, and it is the same day)
  near(rise({}), (100 / 5) * 0.9 * 0.9 * T);
  near(rise({ played: 25 }), (100 / 7) * 0.9 * 0.9);
  near(rise({ played: 70 }), (100 / 9) * 0.9 * 0.9);
  near(rise({ profile: { attraction: 10 } }), (100 / 3) * 0.9 * 0.9);
  near(rise({ profile: { attraction: 6 } }), (100 / 6) * 0.9 * 0.9);
  near(rise({}, { closeness: "all", pace: "rough" }), 20 * 1.15 * 1.6 * 0.9);
  near(rise({}, { closeness: "tease", pace: "gentle" }), 20 * 0.65 * 0.6 * 0.9);
  near(rise({}, { position: "Doggy" }), 20 * 0.9 * 1.15 * 0.9);
  near(rise({}, { position: "Cowgirl" }), 20 * 0.9 * 0.9 * 0.9);
  assert.ok(rise({ profile: { band: "Virgin" } }) > rise({}) && rise({ profile: { band: "Accommodating" } }) < rise({}));
  assert.ok(rise({ powers: [{ name: "The Grip", settings: "Off, Low", setting: "Low" }] }) > rise({}));
  assert.equal(rise({ powers: [{ name: "The Grip", settings: "Off, Low", setting: "Off" }] }), rise({}));
  // His own choice for a practice wins over the one we start it with.
  assert.ok(rise({ household: { bedroom: { practices: [{ name: "Cowgirl", label: "Sex", favours: "him" }] } } }, { position: "Cowgirl" }) > rise({}, { position: "Cowgirl" }));
  // An older woman counts two more in his first stage, and only there.
  const OLD = "1970-01-01";
  assert.equal(rise({ played: 1, born: OLD }), rise({ played: 1, profile: { attraction: 9 } }));
  assert.equal(rise({ born: OLD }), rise({}));
});

test("The Grip brings them both on by its setting, only in a position of sex, and moves no beat already played", () => {
  const gripped = (setting) => worldOf({ names: [PLAIN], powers: [{ name: "The Grip", settings: "Off, Low, Slow waves, Flutter, Hold, Something else", setting }] }), scene = () => sceneOf({ with: [PLAIN] });
  const rises = (setting, how = {}) => { const { now, beat } = play(gripped(setting), scene(), "Go on", { ...AT, ...how }); return { him: now.last.him, her: now.last.her, why: now.last.why.her, beat }; };
  const off = rises("Off");
  for (const [setting, him, her] of [["Low", 1.15, 1.15], ["Slow waves", 1.25, 1.45], ["Flutter", 1.45, 1.25], ["Hold", 1.5, 1.5], ["Something else", 1.15, 1.15]]) {
    const now = rises(setting);
    near(now.him, off.him * him); near(now.her, off.her * her);
    assert.ok(now.why.includes("The Grip"), setting);
  }
  // Nothing before a position is picked.
  const kiss = (setting) => play(gripped(setting), scene(), "Kiss her", { closeness: "close", pace: "steady" }).now;
  assert.deepEqual([kiss("Hold").him.at, kiss("Hold").women[0].at], [kiss("Off").him.at, kiss("Off").women[0].at]);
  // Switched halfway: what was played stays as it was played, and the next one goes by the new setting.
  const after = play(gripped("Off"), scene(), "Go on", AT).scene, bars = (setting) => { const now = nightOf(gripped(setting), after); return [now.him.at, now.women[0].at]; };
  assert.deepEqual(bars("Hold"), bars("Off"));
  // A beat from before the setting was kept on it counts as it did: his bar alone.
  const old = { ...after, beats: after.beats.map((beat) => { const { grip: _set, ...how } = beat.how || {}; return { ...beat, how }; }) }, seen = (setting) => { const now = nightOf(gripped(setting), old); return [now.him.at, now.women[0].at]; };
  assert.ok(seen("Hold")[0] > seen("Off")[0]);
  assert.equal(seen("Hold")[1], seen("Off")[1]);
  assert.deepEqual(seen("Hold"), seen("Low"));
});

test("he always gets two presses in a round, and a 10/10 has him further on from the start", () => {
  const world = worldOf({ played: 1, profile: { attraction: 10, band: "Virgin" }, lover: { cheatingOn: "Tom", tie: "married" }, nights: 0 });
  assert.equal(nightOf(world, sceneOf()).him.at, 25);
  assert.equal(nightOf(worldOf({ played: 1, profile: { attraction: 9 } }), sceneOf()).him.at, 15);
  assert.equal(nightOf(worldOf({ played: 1 }), sceneOf()).him.at, 5);
  near(nightOf(worldOf({ profile: { attraction: 10 } }), sceneOf()).him.at, 12.5, 0.5);
  const first = play(world, sceneOf(), "Doggy", { closeness: "all", pace: "rough", position: "Doggy" });
  assert.equal(first.now.him.at, SUMS.firstPressMost);
  const second = play(world, first.scene, "Go on", { closeness: "all", pace: "rough", position: "Doggy" });
  assert.equal(second.now.him.at, 100);
});

test("at 100 he is on the edge and nothing finishes for him; holding back, then letting go", () => {
  const world = worldOf();
  let night = many(world, sceneOf(), Array(9).fill(["Go on", AT]));
  assert.equal(night.now.him.at, 100);
  assert.equal(night.now.him.finishes, 0);
  assert.equal(night.now.step, "peak");
  assert.ok(night.ahead.edge);
  assert.match(night.ahead.line, /on the edge: he does not finish unless/);
  assert.ok(!night.beat.came.includes("Him"));
  const load = night.now.load.at, tension = night.now.tension.at;
  const levels = [];
  for (let n = 0; n < 5; n += 1) { night = play(world, night.scene, "Hold back", AT); levels.push(night.now.him.at); night = many(world, night.scene, Array(3).fill(["Go on", AT])); assert.equal(night.now.him.at, 100); }
  assert.deepEqual(levels, [72, 79, 86, 92, 92]);
  assert.equal(night.now.load.at, Math.min(120, load + 20));
  assert.ok(night.now.tension.at >= tension);
  const go = play(world, night.scene, "Finish: Inside her (protection: none)", AT);
  assert.equal(go.ahead.where, "inside");
  assert.deepEqual([go.beat.him, go.beat.how.where, go.beat.came.includes("Him")], [100, "inside", true]);
  assert.equal(go.now.him.finishes, 1);
  near(go.now.tension.at, 100 / 3, 1);
  // Away from the edge there is nothing to hold back from: no load for the pressing of it.
  const early = play(world, play(world, sceneOf(), "Go on", AT).scene, "Hold back", AT);
  assert.equal(early.now.load.at, 100);
  assert.equal(early.now.last.him, 0);
});

test("his own words finish him too, where they say; where they don't, it is asked and never guessed", () => {
  const world = worldOf(), start = play(world, sceneOf(), "Go on", AT).scene;
  const how = (acts, at = AT) => play(world, start, "He lets go", at, { came: ["Him"], acts }).beat.how, says = (...at) => how(...at).where;
  for (const unsaid of [how(["Missionary"]), how([], { ...AT, position: "Blowjob" })]) assert.deepEqual([unsaid.where, unsaid.ask], [undefined, true]);
  assert.equal(says(["On her tongue"]), "swallowed");
  assert.equal(says(["On her back"]), "elsewhere");
  assert.equal(says(["Inside her (anal)"], { ...AT, position: "Anal" }), "anal");
  const no = play(world, start, "Finish: Inside her", AT, { turn: { kind: "move", response: "declines", sexual: false } });
  assert.equal(no.now.him.finishes, 0);
});

test("her bar: what she loves, what she likes, her own timing, and a rough night on autopilot is the worse one", () => {
  const her = (about, how = {}, name = PLAIN) => { const world = worldOf({ names: [name], ...about }); return play(world, sceneOf({ with: [name] }), "Go on", { ...AT, ...how }).now.last.her; };
  assert.ok(her({}, { pace: "gentle" }) > her({}, { pace: "rough" }), "the pace she loves is never the slower way for her");
  assert.ok(her({ profile: { likes: "long walks, missionary" } }) > her({}));
  assert.ok(her({ profile: { experience: "none", ease: 5 } }) < her({}) && her({}) < her({ profile: { experience: "plenty", ease: 90 } }));
  assert.ok(her({ profile: { band: "Mature" }, born: "" }) < her({ born: "" }));
  const spot = secretSpotOf({ practices: PRACTICES }, PLAIN), world = worldOf({ names: [PLAIN] });
  const off = play(world, sceneOf({ with: [PLAIN] }), "Go on", { ...AT, position: spot });
  assert.deepEqual([off.now.spot.found, off.now.spot.position, off.now.spot.pace], [false, "", ""]);
  const on = play(world, off.scene, "Go on", { position: spot, closeness: "tease", pace: "gentle" });
  assert.deepEqual([on.now.spot.found, on.now.spot.position, on.now.spot.closeness, on.now.spot.pace, on.now.spot.on], [true, spot, "tease", "gentle", true]);
  assert.ok(on.now.last.moments.includes("spot"));
  const finishes = (how) => many(world, sceneOf({ with: [PLAIN] }), Array(20).fill(["Go on", how])).now.women[0].finishes;
  assert.ok(finishes({ position: spot, closeness: "tease", pace: "gentle" }) > finishes({ position: spot === "Doggy" ? "Missionary" : "Doggy", closeness: "all", pace: "rough" }));
});

test("she finishes in the beat her bar gets there, is told so beforehand, and starts again at 15, very sensitive for two beats", () => {
  const world = worldOf();
  let night = { scene: sceneOf() };
  while (!night.beat?.came.includes(HER)) night = play(world, night.scene, "Go on", AT);
  assert.ok(night.ahead.women[0].peak);
  assert.match(night.ahead.line, /Nadia Holt finishes in it: "Nadia Holt" in came/);
  assert.deepEqual([night.beat.women[0].pct, night.now.women[0].at, night.now.women[0].finishes, night.now.women[0].sensitive], [100, 15, 1, true]);
  night = play(world, night.scene, "Go on", AT);
  assert.ok(night.now.women[0].sensitive && night.now.last.why.her.includes("she's very sensitive"));
  night = play(world, night.scene, "Go on", AT);
  assert.ok(!night.now.women[0].sensitive);
  assert.ok(!play(world, night.scene, "Go on", AT).now.last.why.her.includes("she's very sensitive"));
});

test("both in one beat is a moment of its own", () => {
  const world = worldOf();
  const both = play(world, play(world, sceneOf(), "Go on", AT).scene, "Go on", AT, { came: ["Him", HER] });
  assert.ok(both.now.last.moments.includes("together"));
  assert.match(both.now.last.line, /^They finish together\./);
});

test("friction builds in them both, a change gives it to her at once, and holding back at the edge doubles it", () => {
  const world = worldOf(), scene = sceneOf();
  let night = many(world, scene, [["Go on", AT], ["Go on", AT], ["Go on", AT]]);
  assert.equal(night.now.friction, 10);
  const change = play(world, night.scene, "Cowgirl", { ...AT, position: "Cowgirl" });
  assert.equal(change.now.friction, 0);
  assert.match(change.now.last.line, /the change lets it all go at once/);
  night = many(world, scene, Array(9).fill(["Go on", AT]));
  assert.equal(night.now.friction, 25);
  assert.equal(play(world, night.scene, "Hold back", AT).now.friction, 50);
});

test("comfort: past it is allowed and said, and it climbs with every press and with The Creamer", () => {
  const world = worldOf({ profile: { ease: 5 }, household: { bedroom: { body: "As it is.", practices: PRACTICES } } });
  const one = play(world, sceneOf(), "Go on", { ...AT, closeness: "all" });
  assert.equal(one.now.comfort.past, true);
  assert.ok(one.now.last.why.her.includes("it's more than she's used to"));
  assert.match(one.ahead.line, /more than she is used to/);
  const wet = worldOf({ profile: { ease: 5 }, household: { bedroom: { body: "As it is.", practices: PRACTICES } }, powers: [{ name: "The Creamer", settings: "Off, Low, Full", setting: "Full" }] });
  assert.ok(play(wet, sceneOf(), "Go on", AT).now.comfort.at > one.now.comfort.at);
  assert.equal(nightOf(worldOf(), sceneOf()).comfort.at, 100, "with no body written there is nothing to be used to");
});

test("tension: each reason it starts from, by the numbers, and what moves it", () => {
  const at = (about, more = {}) => nightOf(worldOf(about), sceneOf(more)).tension;
  assert.deepEqual(at({}), { at: 0, why: [] });
  assert.equal(at({ nights: 0 }).at, 15);
  assert.equal(at({ lover: { cheatingOn: "Tom" } }).at, 10);
  assert.equal(at({ lover: { cheatingOn: "Tom", tie: "engaged" } }).at, 18);
  assert.deepEqual(at({ lover: { cheatingOn: "Tom", tie: "married" } }), { at: 25, why: ["She's married"] });
  assert.equal(at({ lover: { cheatingOn: "Tom", tie: "married", partnerKnows: "suspects" } }).at, 33);
  assert.equal(at({ lover: { cheatingOn: "Tom", tie: "married" }, nights: 0 }).at, 48);
  assert.equal(at({ lover: { cheatingOn: "", tie: "married" } }).at, 0);
  assert.equal(at({}, { started: "2016-01-13" }).at, 6);
  assert.equal(at({}, { started: "2016-03-13" }).at, 12);
  assert.equal(at({}, { opener: "quiet" }).at, 6);
  assert.equal(at({}, { opener: "slow" }).at, 0);
  const tattoo = [{ kind: "tattoo", name: HER, what: "his initials", status: "done" }];
  assert.equal(at({ forms: tattoo }).at, 8);
  assert.equal(at({ forms: tattoo, lover: { cheatingOn: "Tom" } }).at, 22);
  for (const [after, much] of [["glowing", 5], ["hooked", 10], ["guilty", 10]]) assert.equal(at({ sceneKeeps: { women: { [HER]: { after, date: DAY } } } }).at, much);
  const world = worldOf();
  for (const [pace, much] of [["gentle", 4], ["steady", 7], ["hard", 10], ["rough", 14]]) assert.equal(play(world, sceneOf(), "Go on", { ...AT, pace }).now.tension.at, much);
});

test("what he gave her is worth more the first time it comes out, on another night too", () => {
  const world = worldOf({ profile: { gifts: [{ item: "Black lace set", date: "2016-01-01" }] } }), move = giftsTonight(normalizeHousehold(world.household), HER)[0].move;
  const one = play(world, sceneOf(), move, AT), two = play(world, one.scene, "Go on", { ...AT, gift: "black lace set" });
  assert.equal(one.beat.how.gift, "Black lace set");
  assert.equal(one.now.tension.at, 12 + 7);
  assert.equal(two.now.tension.at, 19 + 5 + 7);
  assert.ok(one.now.last.her >= play(world, sceneOf(), "Go on", AT).now.last.her + 10);
  const kept = nightKeeps(world, two.scene);
  assert.equal(play(kept, sceneOf({ id: "s2" }), move, AT).now.last.why.her[0], "she likes what you gave her");
});

test("The Creamer: by pace, half on Low, nothing when Off, and its stages", () => {
  const cream = (setting, pace = "steady", presses = 1) => many(worldOf({ powers: [{ name: "The Creamer", settings: "Off, Low, Full", setting }] }), sceneOf(), Array(presses).fill(["Go on", { ...AT, pace }])).now.creamer;
  assert.deepEqual(["gentle", "steady", "hard", "rough"].map((pace) => cream("Full", pace).at), [5, 8, 11, 14]);
  assert.equal(cream("Low").at, 4);
  assert.deepEqual(cream("Off", "rough", 5), { on: false, at: 0, stage: "" });
  assert.deepEqual([0, 1, 22, 50, 78, 100].map(creamStage), [0, 1, 2, 3, 4, 4]);
  assert.equal(cream("Full", "rough", 6).stage, "Everywhere");
});

test("his load: what a finish takes, empty, refilled by the days, and more for good after a night he emptied it", () => {
  const world = worldOf(), go = ["Finish: Inside her", AT];
  const one = many(world, sceneOf(), [["Go on", AT], go]);
  assert.deepEqual([one.now.load.at, one.now.fill[HER].at, one.now.load.rounds], [75, 25, 4]);
  const all = many(world, one.scene, [go, go, go]);
  assert.equal(all.now.load.empty, true);
  assert.equal(all.now.fill[HER].at, 100);
  const more = play(world, all.scene, ...go);
  assert.equal(more.now.him.finishes, 5);
  assert.match(more.now.last.line, /empty, so nothing is added/);
  assert.equal(nightOf(worldOf({ played: 70 }), sceneOf()).load.rounds, 6, "no limit: a sixth");
  const kept = nightKeeps(world, all.scene);
  assert.deepEqual(kept.sceneKeeps.him, { load: 0, most: 105, date: DAY });
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 30].map((days) => loadOn({ load: 0, date: "2016-01-01" }, `2016-01-${String(1 + days).padStart(2, "0")}`)), [0, 50, 100, 105, 110, 115, 120, 120]);
  assert.equal(loadOn({ load: 50, date: "2016-01-01" }, "2016-01-02"), 100);
  assert.equal(loadOn(null, DAY), 100);
  assert.ok(nightKeeps({ ...world, sceneKeeps: { him: { load: 100, most: 200, date: DAY } } }, all.scene).sceneKeeps.him.most === 200);
  assert.equal(many({ ...world, sceneKeeps: { him: { load: 100, most: 200, date: DAY } } }, sceneOf(), [["Go on", AT], go]).now.fill[HER].at, 50, "a finish's size goes by the most he can hold");
});

test("her fill bar only by what went in her: a condom, the pill, swallowed, anal and elsewhere", () => {
  const end = (move, about = {}, how = AT, more = {}) => many(worldOf(about), sceneOf(more), [["Go on", how], [move, how]]).now;
  const condom = end("Finish: Inside her (pace: steady; protection: used)");
  assert.deepEqual([condom.fill[HER].at, condom.fill[HER].why, condom.load.at], [0, "condom", 75]);
  assert.match(condom.last.line, /condom/);
  assert.equal(end("Finish: Inside her", {}, AT, { protection: "used" }).fill[HER].at, 0);
  assert.deepEqual([end("Finish: Inside her", { profile: { control: "yes" } }).fill[HER]], [{ at: 25, risk: 0, why: "pill" }]);
  assert.deepEqual([end("Finish: On her tongue").swallowed[HER], end("Finish: On her tongue").fill[HER].at], [25, 0]);
  assert.equal(end("Finish: Inside her (anal)", {}, { ...AT, position: "Anal" }).anal[HER], 25);
  const other = end("Finish: On her back");
  assert.deepEqual([other.fill[HER].at, other.anal[HER], other.swallowed[HER], other.load.at], [0, 0, 0, 75]);
  assert.deepEqual([0, 1, 2, 30].map((days) => fillOn({ fill: 80, date: "2016-01-01" }, `2016-01-${String(1 + days).padStart(2, "0")}`)), [80, 40, 20, 0]);
  assert.equal(nightOf(worldOf({ sceneKeeps: { women: { [HER]: { fill: 80, date: "2016-01-09" } } } }), sceneOf()).fill[HER].at, 40);
});

test("a condom put on later leaves what was already in her, and one taken off covers only the beats it was worn in", () => {
  const world = worldOf(), bare = many(world, sceneOf(), [["Go on", AT], ["Finish: Inside her", AT]]);
  assert.equal(bare.now.fill[HER].at, 25);
  // As playSceneBeat saves it: the scene keeps the newest setting.
  const wears = (scene, protection, move, how = AT) => { const next = play(world, { ...scene, protection }, `${move} (protection: ${protection})`, { ...how, protection }); return { ...next, scene: { ...next.scene, protection } }; };
  const on = wears(bare.scene, "used", "Go on"), again = wears(on.scene, "used", "Finish: Inside her");
  assert.deepEqual([on.now.fill[HER].at, again.now.fill[HER].at, again.now.load.at], [25, 25, 50]);
  assert.equal(nightKeeps(world, again.scene).sceneKeeps.women[HER].fill, 25);
  const off = wears(again.scene, "none", "Go on"), last = wears(off.scene, "none", "Finish: Inside her");
  assert.deepEqual([off.beat.how.protection, off.now.fill[HER].at, last.now.fill[HER].at], ["none", 25, 50]);
  assert.deepEqual(nightOf(world, { ...last.scene, protection: "used" }).fill[HER].at, 50);
});

test("the chance of a child is the day's own by how full she is, 0 at an empty bar, and his setting and records say no first", () => {
  const world = worldOf(), days = Array.from({ length: 31 }, (_, at) => `2016-01-${String(at + 1).padStart(2, "0")}`);
  const day = days.find((date) => chanceWith(world, normalizeHousehold(world.household), HER, date) >= 0.2), off = days.find((date) => !chanceWith(world, normalizeHousehold(world.household), HER, date));
  const chance = chanceWith(world, normalizeHousehold(world.household), HER, day);
  assert.equal(riskOf(world, HER, day, 0).pct, 0);
  assert.equal(riskOf(world, HER, day, 60).pct, Math.round(chance * (0.35 + 1.45 * 0.6) * 100));
  assert.ok(riskOf(world, HER, day, 100).pct <= 50 && riskPct(1, 100) === 50 && riskPct(0.001, 1) === 1);
  assert.deepEqual(riskOf(world, HER, off, 100), { pct: 0, why: "days" });
  assert.deepEqual(riskOf(world, HER, day, 100, { condom: true }), { pct: 0, why: "condom" });
  assert.equal(riskOf(worldOf({ profile: { control: "yes" } }), HER, day, 100).why, "pill");
  assert.equal(riskOf(worldOf({ household: { settings: { begins: "never" } } }), HER, day, 100).why, "never");
  assert.equal(riskOf(worldOf({ household: { pregnancies: [{ mother: HER, due: "2016-06-01", kind: "lover" }] } }), HER, day, 100).why, "carrying");
  const scene = many(world, sceneOf({ started: day }), [["Go on", AT], ["Finish: Inside her", AT]]);
  assert.equal(scene.now.fill[HER].risk, riskOf(world, HER, day, scene.now.fill[HER].at).pct);
});

test("ready again: two beats, one where she is a 9, sooner with the powers that heal him; a shower clears it", () => {
  const rests = (about) => { let night = many(worldOf(about), sceneOf(), [["Go on", AT], ["Finish: Inside her", AT]]), n = 0; while (night.now.him.sensitive) { night = play(worldOf(about), night.scene, "Go on", AT); assert.equal(night.now.last.him, 0); n += 1; } return n; };
  assert.equal(rests({}), 2);
  assert.equal(rests({ profile: { attraction: 9 } }), 1);
  assert.equal(rests({ powers: [{ name: "Regeneration Protocol" }] }), 1);
  assert.equal(rests({ powers: [{ name: "Regeneration Protocol" }, { name: "Mend" }] }), 0);
  assert.equal(rests({ powers: [{ name: "Mend", settings: "Off, On", setting: "Off" }] }), 2);
  assert.equal(rests({ powers: [{ name: "Mended Fences" }] }), 2, "by the exact name and no other");
  const world = worldOf(), done = many(world, sceneOf(), [["Go on", AT], ["Finish: Inside her", AT, { came: [HER] }]]);
  assert.deepEqual([done.now.him.sensitive, done.now.women[0].sensitive], [true, true]);
  const wash = play(world, done.scene, SHOWER_MOVE, AT);
  assert.deepEqual([wash.now.him.sensitive, wash.now.women[0].sensitive, wash.now.step], [false, false, "after"]);
  assert.deepEqual([wash.now.him.at, wash.now.women[0].at, wash.now.fill, wash.now.load], [done.now.him.at, done.now.women[0].at, done.now.fill, done.now.load]);
  const slow = (powers) => many(worldOf({ powers }), sceneOf(), [["Go on", AT]]).now;
  assert.ok(slow([{ name: "Slow Time" }]).him.at < slow([]).him.at);
  assert.ok(slow([{ name: "Slow Time" }]).last.why.him.includes("Slow Time makes you last"));
});

test("a shower as her own turn has it (time together, no contact) clears what it should, for one and for several, and taken back it hasn't", () => {
  for (const names of [[HER], ["Ana Holt", "Bea Holt"]]) {
    const world = worldOf({ names }), hers = (scene, move) => (names.length > 1 ? groupTurn(scene, move) : nextTurn(world, scene, move, { date: DAY }));
    // One beat as playSceneBeat commits it: her turn decided by sceneDrive.js, the scene kept as it is saved.
    const go = (scene, move, how = {}, came = []) => { const turn = hers(scene, move), one = play(world, scene, move, how, { turn, came }); return { turn, beat: one.beat, scene: withSceneBeat(scene, one.beat), get now() { return nightOf(world, this.scene); } }; };
    let night = go(newScene({ with: names, date: DAY }), "Begin the scene");
    night = go(night.scene, "Missionary", { ...AT, whom: names[0] });
    night = go(night.scene, "Finish: Inside her", {}, [names[0]]);
    assert.deepEqual([night.now.him.sensitive, night.now.women[0].sensitive], [true, true]);
    for (const move of [SHOWER_MOVE, `${SHOWER_MOVE}. (pace: hard; protection: none)`]) {
      const wash = go(night.scene, move);
      assert.deepEqual([wash.turn.kind, wash.turn.response, wash.turn.sexual, wash.beat.how.shower], ["shower", "together", false, true]);
      assert.deepEqual([wash.now.him.sensitive, wash.now.women[0].sensitive, wash.now.step], [false, false, "after"]);
      assert.match(wash.now.last.line, /^A shower together/);
      assert.deepEqual([wash.now.him.at, wash.now.women.map((woman) => woman.at), wash.now.fill, wash.now.load, wash.now.tension], [night.now.him.at, night.now.women.map((woman) => woman.at), night.now.fill, night.now.load, night.now.tension]);
      assert.deepEqual(nightOf(world, withoutLastBeat(wash.scene)), night.now);
    }
    // Not one where she said no to it, nor by any other time together.
    const no = play(world, night.scene, SHOWER_MOVE, {}, { turn: { kind: "shower", response: "declines", sexual: false } });
    assert.deepEqual([no.beat.how.shower, no.now.last.line], [undefined, ""]);
    assert.equal(go(night.scene, "Spend time together: just talk").now.last.line, "");
  }
});

test("what he sets in a rest of his own is still set after it: how close, how fast, and whom he is with", () => {
  const names = ["Ana Holt", "Bea Holt"], world = worldOf({ names }), scene = play(world, sceneOf({ with: names }), "Missionary", { ...AT, whom: "Ana Holt" }).scene;
  for (const [kind, response] of [["together", "together"], ["pause", "pauses"], ["shower", "together"]]) {
    const talk = play(world, scene, "Spend time together: just talk", { closeness: "tease", pace: "hard", whom: "Bea Holt" }, { turn: { kind, response, sexual: false } });
    assert.deepEqual([talk.now.closeness, talk.now.pace, talk.now.whom, talk.now.position, talk.beat.how.declined], ["tease", "hard", "Bea Holt", "Missionary", undefined]);
    assert.equal(nightAhead(world, talk.scene, { asked: "Speed up", turn: YES }).how.pace, "rough");
  }
});

// As playSceneBeat commits it: her turn from sceneDrive.js, her own no where the answer has one (`went`), and the scene as it is saved and read again.
const drive = (world, scene, move, how = {}, went = "on") => {
  const set = nightAhead(world, scene, { asked: move, how }).how || {}, asked = sceneMessage(move, { pace: set.pace }) || "Begin the scene";
  const turn = scene.with.length > 1 ? groupTurn(scene, asked) : nextTurn(world, scene, asked, { date: DAY, pace: set.pace }), did = turn.pace ? { ...set, pace: turn.pace } : set, hers = turnAsPlayed(turn, went, { name: HER });
  const answered = beatFromAnswer(scene, { text: "x", women: [], acts: [], came: [] }, { asked, turn: hers, how: did, household: world.household });
  return normalizeScene(JSON.parse(JSON.stringify(withSceneBeat(scene, withNight(answered, nightAhead(world, scene, { asked, how: did, turn: hers }), { world, scene, how: answered.how })))));
};
const setOf = (world, scene) => { const now = nightOf(world, scene), next = nightAhead(world, scene, { asked: "Go on", turn: YES }).how; assert.deepEqual([scene.position, next.position, next.closeness, next.pace], [now.position, now.position, now.closeness, now.pace]); return [now.position, now.closeness, now.pace]; };
test("her no wins: Missionary, Doggy declined, Go on is Missionary, after a reload and after Take back too", () => {
  const world = worldOf();
  let scene = drive(world, drive(world, newScene({ with: [HER], date: DAY }), ""), "Missionary", AT);
  const agreed = scene, bars = nightOf(world, scene);
  scene = drive(world, scene, "Doggy", { position: "Doggy" }, "no");
  assert.equal(scene.beats.at(-1).turn.response, "declines");
  assert.deepEqual(scene.beats.at(-1).how.declined, { position: "Doggy" });
  assert.deepEqual(setOf(world, scene), ["Missionary", "close", "steady"]);
  assert.match(refusedText(scene), /^She has said no tonight to: Doggy\./);
  assert.equal(refusedText(scene, { asked: "Doggy" }), "", "asking her again is his to do");
  const picture = (now) => pictureFor({ step: "together", position: now.position, practices: PRACTICES, beats: 3 });
  assert.equal(picture(nightOf(world, scene)), picture(bars));
  assert.notEqual(picture(bars), picture({ position: "Doggy" }));
  const on = drive(world, scene, "Go on");
  assert.equal(on.beats.at(-1).how.position, "Missionary");
  assert.ok(!on.beats.at(-1).acts.includes("Doggy"));
  assert.deepEqual(setOf(world, on), ["Missionary", "close", "steady"]);
  assert.deepEqual(setOf(world, withoutLastBeat(on)), ["Missionary", "close", "steady"]);
  assert.deepEqual(nightOf(world, withoutLastBeat(withoutLastBeat(on))), nightOf(world, agreed));
  // Asked again, and she says yes: it is theirs from then on.
  const yes = drive(world, on, "Doggy", { position: "Doggy" });
  assert.equal(nightOf(world, yes).position, "Doggy");
  assert.equal(refusedText(yes), "");
  // A scene saved with the declined one as its setting, from before this.
  const old = { ...scene, position: "Doggy", closeness: "all", pace: "rough", beats: scene.beats.map((beat, at, all) => (at === all.length - 1 ? { ...beat, how: { position: "Doggy", closeness: "all", pace: "rough" } } : beat)) };
  assert.deepEqual([nightOf(world, old).position, nightAhead(world, old, { asked: "Go on", turn: YES }).how], ["Missionary", { position: "Missionary", closeness: "close", pace: "steady", whom: HER }]);
});
test("nor is a closeness, a pace, a gift or anything else of hers to refuse kept, whether she says no, rests or would rather talk", () => {
  const world = worldOf({ profile: { gifts: [{ item: "Ring" }] } }), scene = drive(world, drive(world, newScene({ with: [HER], date: DAY }), ""), "Missionary", AT);
  for (const went of ["no", "pause", "talk", "stop"]) {
    const no = drive(world, scene, "Fuck rough", { closeness: "all", gift: "Ring" }, went), now = nightOf(world, no);
    assert.deepEqual(setOf(world, no), ["Missionary", "close", "steady"], went);
    assert.deepEqual(no.beats.at(-1).how.declined, { closeness: "all", pace: "rough", gift: "Ring" });
    assert.deepEqual([no.beats.at(-1).how.gift, now.tension], [undefined, nightOf(world, scene).tension]);
  }
  assert.match(refusedText(drive(world, scene, "Fuck rough", { closeness: "all" }, "no")), /to: All in, Rough pace\./);
  assert.match(refusedText(drive(world, scene, "Ask her for a photo", {}, "no")), /"Ask her for a photo"/);
  assert.equal(refusedText(drive(world, scene, "Carry on", {}, "no")), "");
  // Her spot is not found by a beat she turned down.
  const spot = secretSpotOf({ practices: PRACTICES }, HER), tried = drive(world, scene, spot, { position: spot, closeness: lovedCloseness(HER) }, "no");
  assert.equal(nightOf(world, tried).spot.found, false);
  // Asked to go faster, where she would rather not, it goes no faster than she last went along with.
  const likes = worldOf({ profile: { likes: "slow and gentle" } }), begun = drive(likes, drive(likes, newScene({ with: [HER], date: DAY }), ""), "Missionary", { ...AT, pace: "gentle" }), faster = drive(likes, begun, "Speed up"), was = nightOf(likes, faster).pace, more = drive(likes, faster, "Speed up");
  assert.equal(more.beats.at(-1).turn.response, "redirects");
  assert.deepEqual([was, nightOf(likes, more).pace], ["steady", "steady"]);
  // And a "Take her to bed" she declines has not taken them there.
  assert.ok(!runOfScene(drive(world, scene, "Take her to bed", {}, "no")).agreed.includes("Take her to bed"));
});
test("with several, one who declines her own part is not the one he is with, and nothing is counted as hers", () => {
  const names = ["Ana Holt", "Bea Holt"], both = [...PRACTICES, { name: "Stacked", label: "Sex", women: 2 }], world = worldOf({ names, household: { bedroom: { practices: both } } });
  const women = (parts) => names.map((name, at) => ({ name, part: parts[at] })), start = play(world, sceneOf({ with: names }), "Missionary", { ...AT, whom: "Ana Holt" }, { women: women(["inside", "with"]) });
  for (const part of ["out", "watching", "other"]) {
    const no = play(world, start.scene, "Go on", { ...AT, whom: "Bea Holt" }, { women: women(["with", part]) });
    assert.deepEqual([no.now.whom, no.beat.how.whom], ["Ana Holt", "Ana Holt"], part);
    const done = play(world, start.scene, "Finish: Inside her", { ...AT, whom: "Bea Holt" }, { women: women(["with", part]), acts: ["Inside her"] });
    assert.deepEqual([done.now.fill["Bea Holt"].at, done.now.fill["Ana Holt"].at], [0, 25], part);
    const none = play(world, start.scene, "Finish: Inside her", { ...AT, whom: "Bea Holt" }, { women: women(["watching", part]), acts: ["Inside her", "Missionary"] });
    assert.deepEqual([none.beat.how.where, none.beat.acts, none.now.fill["Ana Holt"].at, none.now.fill["Bea Holt"].at], ["elsewhere", ["Missionary"], 0, 0], part);
  }
  // Once she has stopped she isn't chosen again, and a position that takes them both is not kept without her.
  const out = play(world, start.scene, "Stacked", { ...AT, position: "Stacked" }, { women: women(["with", "out"]), acts: ["Stacked"] });
  assert.deepEqual([out.now.position, out.beat.how.position, out.beat.acts], ["Missionary", "Missionary", []]);
  assert.equal(play(world, out.scene, "Go on", { whom: "Bea Holt" }, { women: women(["with", "out"]) }).now.whom, "Ana Holt");
  assert.equal(play(world, start.scene, "Stacked", { ...AT, position: "Stacked" }, { women: women(["inside", "with"]) }).now.position, "Stacked");
});

test("her piercings are felt where they are, by the ledger's exact words, once done", () => {
  const rise = (what, position, status = "done") => play(worldOf({ forms: what ? [{ kind: "piercing", name: HER, what, status }] : [] }), sceneOf(), "Go on", { ...AT, position }).now.last;
  assert.ok(rise("tongue", "Blowjob").him > rise("", "Blowjob").him);
  assert.equal(rise("tongue", "Missionary").him, rise("", "Missionary").him);
  assert.ok(rise("nipples", "Missionary").her > rise("", "Missionary").her && rise("clit hood", "Going down on her").her > rise("", "Going down on her").her);
  assert.ok(rise("nipples", "Missionary").why.her.includes("her nipple piercings"));
  assert.equal(rise("nipples", "Missionary", "asked").her, rise("", "Missionary").her);
});

test("lasting with a 10/10 is marked once, and finishing early in his first stage is told kindly", () => {
  const ten = worldOf({ profile: { attraction: 10 } }), slow = { position: "Cowgirl", closeness: "tease", pace: "gentle" };
  const long = many(ten, sceneOf(), [...Array(6).fill(["Go on", slow]), ["Finish: Inside her", slow]]);
  assert.ok(long.now.last.moments.includes("lasted"));
  assert.match(long.ahead.line, /never lasted like this/);
  const kept = nightKeeps(ten, long.scene);
  assert.equal(standsOn(kept, HER, DAY).lasted, DAY);
  assert.ok(!many(kept, sceneOf({ id: "s2" }), [...Array(6).fill(["Go on", slow]), ["Finish: Inside her", slow]]).now.last.moments.includes("lasted"));
  const early = many(worldOf({ played: 1 }), sceneOf(), [["Go on", AT], ["Finish: Inside her", AT]]);
  assert.ok(early.now.last.moments.includes("early"));
  assert.match(early.ahead.line, /never as a failure/);
  assert.ok(!many(worldOf(), sceneOf(), [["Go on", AT], ["Finish: Inside her", AT]]).now.last.moments.includes("early"));
});

test("older than he is: ten years by their recorded births, else by her band", () => {
  assert.equal(olderThanHim(worldOf({ born: "1980-01-01" }), HER, DAY), true);
  assert.equal(olderThanHim(worldOf({ born: "1981-06-01", profile: { band: "Mature" } }), HER, DAY), false);
  assert.equal(olderThanHim(worldOf({ born: "", profile: { band: "Mature" } }), HER, DAY), true);
  assert.equal(olderThanHim(worldOf({ born: "" }), HER, DAY), false);
});

test("a beat without contact moves no bar, whatever it was told or answered", () => {
  const world = worldOf(), was = many(world, sceneOf(), [["Go on", AT], ["Go on", AT]]);
  for (const response of ["declines", "pauses", "together", "rests", "stops"]) {
    const no = play(world, was.scene, "Fuck rough", { ...AT, pace: "rough", gift: "ring" }, { turn: { kind: "move", response, sexual: false }, him: 99, women: [{ name: HER, pct: 99 }] });
    assert.equal(no.ahead.line, "");
    assert.deepEqual([no.beat.him, no.beat.women[0].pct], [was.beat.him, was.beat.women[0].pct]);
    for (const key of ["tension", "load", "fill", "creamer", "comfort"]) assert.deepEqual(no.now[key], was.now[key], key);
  }
});

test("taking a beat back takes back exactly what it did, and writing it again does it again", () => {
  const world = worldOf({ powers: [{ name: "The Creamer", setting: "Full" }], profile: { gifts: [{ item: "Ring" }] } });
  const moves = [["Go on", AT], ["Bring out the Ring he gave Nadia Holt", AT], ["Doggy", { ...AT, closeness: "all" }], ["Hold back", AT], ["Finish: Inside her", AT], [SHOWER_MOVE, {}], ["Speed up", AT], ["Finish: On her tongue", AT]];
  let scene = sceneOf();
  const seen = [nightOf(world, scene)];
  for (const move of moves) { ({ scene } = play(world, scene, ...move)); seen.push(nightOf(world, scene)); }
  for (let n = moves.length; n > 0; n -= 1) {
    const last = scene.beats.at(-1);
    scene = { ...scene, beats: scene.beats.slice(0, -1) };
    assert.deepEqual(nightOf(world, scene), seen[n - 1]);
    assert.deepEqual(play(world, scene, last.asked, last.how).beat, last);
  }
  // The same through a save.
  assert.deepEqual(nightOf(JSON.parse(JSON.stringify(world)), JSON.parse(JSON.stringify(play(world, scene, ...moves[0]).scene))), seen[1]);
});

test("the screen's own buttons, by their exact words and no others", () => {
  const world = worldOf(), scene = play(world, sceneOf(), "Go on", AT).scene, pace = (asked) => nightAhead(world, scene, { asked, how: AT, turn: YES }).how.pace;
  assert.deepEqual(["Slow down", "Speed up (pace: slow)", "Fuck harder", "Fuck rough", "Slow down the car", "Go on"].map(pace), ["gentle", "hard", "hard", "rough", "steady", "steady"]);
  assert.equal(nightAhead(world, scene, { asked: "Doggy (pace: hard; protection: none)", how: AT, turn: YES }).how.position, "Doggy");
  assert.equal(nightAhead(world, scene, { asked: "Doggy again, please", how: AT, turn: YES }).how.position, "Missionary");
  assert.equal(nightAhead(world, scene, { asked: "Hold back her hair", how: AT, turn: YES }).how.held, undefined);
  assert.deepEqual(howOf({ pace: "intense", closeness: "far", held: "yes", where: "moon", whom: " Nadia " }), { pace: "hard", whom: "Nadia" });
  assert.equal(howOf({}), null);
});

test("several women: each her own bar, comfort, fill and moments, by whom he is with", () => {
  const names = ["Ana Holt", "Bea Holt", "Cat Holt"], world = worldOf({ names }), scene = sceneOf({ with: names });
  const women = (parts) => names.map((name, at) => ({ name, part: parts[at] }));
  const one = play(world, scene, "Go on", { ...AT, whom: "Bea Holt" }, { women: women(["watching", "inside", "other"]) });
  const at = Object.fromEntries(one.now.women.map((woman) => [woman.name, woman.at]));
  assert.ok(at["Bea Holt"] > at["Cat Holt"] && at["Cat Holt"] > at["Ana Holt"]);
  const done = play(world, one.scene, "Finish: Inside her", { ...AT, whom: "Bea Holt" }, { women: women(["with", "inside", "out"]) });
  assert.deepEqual(names.map((name) => done.now.fill[name].at), [0, 25, 0]);
  assert.equal(done.now.women[2].at, at["Cat Holt"], "one who has stopped stays where she was");
  assert.match(done.ahead.line, /with Bea Holt/);
  // Chosen or not, the one he is inside is the one he is with.
  assert.equal(play(world, scene, "Go on", AT, { women: women(["with", "with", "inside"]) }).now.whom, "Cat Holt");
  const ends = nightEnds(world, play(world, scene, "Go on", AT, { women: women(["inside", "watching", "out"]) }).scene);
  assert.deepEqual(Object.keys(ends.women), ["Ana Holt"]);
});

test("the end of a night: how it left her, what is kept, on the night's own row, and only once", () => {
  const taken = { cheatingOn: "Tom", tie: "married" }, sceneWith = (world, came) => many(world, sceneOf(), came.map((who) => ["Go on", AT, { came: who }])).scene;
  const looks = (about) => { const world = worldOf(about); return { ...world, character: { ...world.character, looks: 10 } }; };
  assert.equal(nightEnds(worldOf(), sceneOf()), null);
  assert.equal(nightKeeps(worldOf(), sceneOf()).sceneKeeps, undefined);
  const after = (world, came) => nightEnds(world, sceneWith(world, came)).women[HER].after;
  const drawn = looks({ lover: taken });
  assert.equal(after(drawn, [[HER], [HER]]), "hooked");
  assert.equal(after(worldOf({ lover: taken }), [[HER], [HER]]), "glowing", "not where she isn't drawn to him");
  assert.equal(after(drawn, [[HER]]), "glowing");
  assert.equal(after(drawn, [[]]), "guilty");
  assert.equal(after(worldOf(), [[HER]]), "", "nobody else to feel anything about");
  const row = { date: DAY, name: HER, sceneId: "s1", report: "x" }, base = worldOf({ lover: taken, born: "1970-01-01" }), world = { ...base, household: { ...base.household, log: { ...base.household.log, nights: [...base.household.log.nights, row] } } };
  const scene = many(world, sceneOf(), [["Go on", AT], ["Finish: Inside her", AT, { came: [HER] }]]).scene, kept = nightKeeps(world, scene);
  assert.deepEqual(kept.household.log.nights.at(-1), { ...row, fill: 25, older: true });
  assert.deepEqual(kept.household.log.nights.slice(0, -1), base.household.log.nights);
  const hers = kept.sceneKeeps.women[HER];
  assert.deepEqual([hers.fill, hers.after, hers.nights, hers.date], [25, "glowing", 1, DAY]);
  assert.ok(hers.drawn > 0 && hers.drawn <= 0.5);
  assert.deepEqual(nightKeeps(kept, scene), kept);
  assert.equal(world.sceneKeeps, undefined, "the world given is not changed");
  const stands = standsOn(kept, HER.toLowerCase(), "2016-01-11");
  assert.deepEqual([stands.fill, stands.after], [13, "glowing"]);
  assert.equal(standsOn(world, HER, DAY), null);
  assert.equal(nightOf({ ...worldOf(), sceneKeeps: { women: { [HER]: { after: "hooked", date: DAY } } } }, sceneOf()).women[0].at, 15);
  // With a condom nothing of it is rolled, whatever was left from another night.
  const safe = many(world, sceneOf({ protection: "used" }), [["Go on", AT], ["Finish: Inside her", AT]]).scene;
  assert.equal(nightKeeps(world, safe).household.log.nights.at(-1).fill, 0);
});

// Every number on the night, in its range.
const sound = (night) => {
  const walk = (value, path) => { if (typeof value === "number") assert.ok(Number.isFinite(value), `${path} is ${value}`); else if (value && typeof value === "object") for (const [key, inner] of Object.entries(value)) walk(inner, `${path}.${key}`); };
  walk(night, "night");
  for (const at of [night.him.at, night.tension.at, night.creamer.at, night.comfort.at, ...night.women.flatMap((woman) => [woman.at, woman.comfort]), ...Object.values(night.fill).flatMap((one) => [one.at, one.risk]), ...Object.values(night.anal), ...Object.values(night.swallowed)]) assert.ok(at >= 0 && at <= 100, `${at}`);
  assert.ok(night.load.at >= 0 && night.load.at <= 120);
  assert.ok(["mood", "close", "together", "peak", "after"].includes(night.step));
};
test("missing and broken records: never a crash, never a number out of range", () => {
  assert.equal(nightOf(null, null), null);
  assert.equal(nightOf({}, { with: [] }), null);
  assert.equal(nightAhead({}, null), null);
  assert.equal(nightKeeps(null, null), null);
  assert.deepEqual(riskOf(null, "", "", NaN), { pct: 0, why: "never" });
  assert.equal(standsOn({ sceneKeeps: null }, HER, DAY), null);
  const worlds = [null, {}, { household: null, character: null }, { household: { bedroom: {}, profiles: [{ name: HER }] } }, { household: { settings: { tiers: "" } }, sceneKeeps: null }, { sceneKeeps: { him: { load: "lots", most: -4, date: "soon" }, women: { [HER]: { fill: "x", drawn: "y", known: null, nights: NaN, out: 7 } } } }, { sceneKeeps: { women: [] }, circle: null, phone: 4 }, worldOf({ profile: { attraction: 99, ease: "a lot" } })];
  for (const world of worlds) for (const beats of [undefined, [], [null, 4, { text: "" }], [{ text: "x", asked: null, how: "fast", women: null, came: null, acts: null }, { text: "x", how: { position: "The Moon", pace: 9 }, women: [null, {}], came: ["Him", "Somebody"] }]]) {
    const scene = { id: "s", with: [HER], beats };
    sound(nightOf(world, scene));
    const one = play(world, { ...scene, beats: beats || [] }, "Finish: Nowhere in particular", { whom: "Nobody", where: "x" });
    sound(one.now);
    nightKeeps(world, one.scene);
  }
});
test("a few thousand beats of anything at all: every number in its range, and the total is what the beats say", () => {
  let seed = 7;
  const roll = (n) => { seed = (Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return (seed >>> 8) % n; }, any = (all) => all[roll(all.length)];
  for (let night = 0; night < 90; night += 1) {
    const names = ["Ana Holt", "Bea Lane", "Cat Vale"].slice(0, 1 + roll(3)), world = worldOf({ names, played: any([0, 5, 20, 70]), nights: roll(3), profile: { attraction: roll(11), band: any(["Virgin", "Tight", "Mature", ""]), ease: roll(101), experience: any(["none", "some", "plenty", ""]) }, lover: any([null, { cheatingOn: "Tom", tie: any(["", "engaged", "married"]) }]), powers: [any([{ name: "The Creamer", setting: "Full" }, { name: "Mend" }, { name: "Slow Time" }])], sceneKeeps: any([undefined, { him: { load: roll(121), most: 100 + roll(101), date: "2016-01-09" }, women: { "Ana Holt": { fill: roll(101), after: any(["", "hooked"]), date: "2016-01-09" } } }]) });
    let scene = sceneOf({ with: names, id: `n${night}` }), his = 0;
    for (let n = 0; n < 24; n += 1) {
      const one = play(world, scene, any(["Go on", "Hold back", "Doggy", "Speed up", "Finish: Inside her", "Finish: On her tongue", "Finish: Inside her (anal)", SHOWER_MOVE, "Say something"]), { closeness: any(["tease", "close", "all", undefined]), pace: any(["gentle", "steady", "hard", "rough", undefined]), position: any(["Missionary", "Cowgirl", "Anal", "", undefined]), whom: any(names) },
        { turn: roll(8) ? YES : { kind: "move", response: "pauses", sexual: false }, came: roll(8) ? [] : [any(["Him", ...names])], women: names.map((name) => ({ name, ...(names.length > 1 ? { part: any(["inside", "with", "other", "watching", "out", ""]) } : {}) })) });
      sound(one.now);
      assert.ok(one.beat.him >= 0 && one.beat.him <= 100 && one.beat.women.every((woman) => woman.pct >= 0 && woman.pct <= 100));
      if (one.beat.turn.sexual && one.beat.came.includes("Him") && !one.beat.how?.shower) his += 1;
      assert.equal(one.now.him.finishes, his);
      ({ scene } = one);
    }
    sound(nightOf(nightKeeps(world, scene), sceneOf({ with: names, id: "after", started: "2016-01-12" })));
  }
});
