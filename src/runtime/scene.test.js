import test from "node:test";
import assert from "node:assert/strict";
import { herMoments, holdBacksIn, nightStep, positionMark, pregnancyChance, discretionOf, readBeat, readBars, readTally, sceneMessage, sceneRun } from "./scene.js";
import { SCENE_SCREEN_RULE, bedroomBlock, normalizeBedroom } from "./bedroom.js";
import { readFileSync } from "node:fs";

const beat = (text, tracker, tally, choices = []) => [text, tracker, tally, ...choices.map((c, i) => `${i + 1}. ${c}`)].filter(Boolean).join("\n");

test("a beat is read: its text, his and her bars, his own bar, the tally, his choices and her move", () => {
  const reply = beat("[Story of the beat.]\nHer move: She takes the lead", "Him [######----] 60% | Joanne [########--] 80% | Heat 40%", "[Joanne: 1 | Him: 0]", ["Slow down", "Kiss her"]);
  const read = readBeat(reply, { bar: "Heat" });
  assert.equal(read.beat, true);
  assert.equal(read.text, "[Story of the beat.]");
  assert.equal(read.him, 60);
  assert.equal(read.her, 80);
  assert.equal(read.own, 40);
  assert.equal(read.herName, "Joanne");
  assert.deepEqual(read.tally, [{ name: "Joanne", count: 1 }, { name: "Him", count: 0 }]);
  assert.deepEqual(read.choices, ["Slow down", "Kiss her"]);
  assert.equal(read.herMove, "She takes the lead");
  assert.equal(readBeat("Just a reply.\n1. Go home").beat, false);
  assert.deepEqual(readBeat("Just a reply.\n1. Go home").choices, []);
  assert.deepEqual(readBars("Him: 20% | Her: 35%").map((b) => b.pct), [20, 35]);
  assert.deepEqual(readTally("[Her: 2 | Him: 1]"), [{ name: "Her", count: 2 }, { name: "Him", count: 1 }]);
});

test("the scene is the run of the Advisor's newest beats, and its step follows the bars and the tally", () => {
  const messages = [
    { role: "user", text: "Where are we?" },
    { id: "a1", role: "advisor", text: "An ordinary reply." },
    { role: "user", text: "SEX > Joanne" },
    { id: "a2", role: "advisor", text: beat("Begins.", "", "[Her: 0 | Him: 0]") },
    { role: "user", text: "Hold back" },
    { id: "a3", role: "advisor", text: beat("Goes on.", "Him 50% | Her 60%", "[Her: 0 | Him: 0]") },
  ];
  const run = sceneRun(messages);
  assert.equal(run.beats.length, 2);
  assert.equal(run.start, "a2");
  assert.deepEqual(run.asked, ["Hold back"]);
  assert.equal(holdBacksIn(run), 1);
  assert.equal(nightStep(run), "together");
  assert.equal(nightStep(sceneRun(messages.slice(0, 4))), "mood");
  const peaked = [...messages, { role: "user", text: "Go on" }, { id: "a4", role: "advisor", text: beat("Peak.", "Him 100% | Her 90%", "[Her: 1 | Him: 1]") }];
  assert.equal(nightStep(sceneRun(peaked)), "peak");
  const reported = [...peaked, { role: "user", text: "REPORT" }, { id: "a5", role: "advisor", text: "The night's report." }];
  const after = sceneRun(reported);
  assert.equal(after.reported, true);
  assert.equal(after.report, "The night's report.");
  assert.equal(nightStep(after), "after");
  assert.equal(sceneRun(messages.slice(0, 2)), null);
});

test("what he picks is sent with his settings, and her records say what the screen shows of her", () => {
  assert.equal(sceneMessage("Kiss her", { pace: "slow", protection: "used" }), "Kiss her (pace: slow; protection: used)");
  assert.equal(sceneMessage("Kiss her"), "Kiss her");
  const household = {
    profiles: [{ name: "Joanne Kettering", likes: "missionary, spooning", limits: "anything in public", notes: "on the pill" }],
    lovers: [{ name: "Joanne Kettering", cheatingOn: "Marcus", partnerRole: "her husband", partnerKnows: "suspects" }],
    pregnancies: [{ mother: "Mia Torres" }],
    chronicle: [{ date: "2016-01-08", text: "Joanne Kettering: First night at the cottage." }, { date: "2016-01-01", text: "Christmas at home." }],
  };
  assert.equal(positionMark(household, "Joanne", "Spooning"), "liked");
  assert.equal(positionMark(household, "Joanne", "Cowgirl"), "");
  assert.equal(pregnancyChance(household, "Joanne Kettering"), "unlikely");
  assert.equal(pregnancyChance(household, "Mia"), "none");
  assert.equal(pregnancyChance({}, "Clem", { protection: "none" }), "possible");
  assert.deepEqual(discretionOf(household, "Joanne"), { partner: "Marcus", role: "her husband", knows: "suspects" });
  assert.equal(discretionOf(household, "Clem"), null);
  assert.deepEqual(herMoments(household, "Joanne Kettering"), [{ date: "2016-01-08", text: "First night at the cottage." }]);
});

test("the Advisor is told to open a scene on its zero tally, and the scene screen's own beats are not", () => {
  const bedroom = normalizeBedroom({ rules: "[his rules]", scenes: "[how scenes go]", bar: { name: "Heat", moves: "[what moves it]" } });
  assert.deepEqual(bedroom.bar, { name: "Heat", moves: "[what moves it]" });
  assert.match(bedroomBlock(bedroom, { for: "advisor", scene: true }), /first beat of a sex scene, and only that one, ends on the tally line with nothing counted/);
  assert.doesNotMatch(bedroomBlock(bedroom, { for: "advisor", scene: true, screen: true }), /scene screen/);
  assert.match(bedroomBlock(bedroom, { for: "advisor", scene: true, screen: true }), /\[how scenes go\]/);
  assert.doesNotMatch(bedroomBlock(bedroom, { for: "advisor", scene: false }), /scene screen/);
  assert.match(SCENE_SCREEN_RULE(), /scene screen/);
});

test("a tracker kept on every reply opens no scene: only its opening tally, SEX > or his own opening does, and his \"finish the scene\" ends it", async () => {
  const { beatWithoutScene, barOf } = await import("./scene.js");
  const fate = (text, him, her, choices = ["Kiss her", "Wait"]) => `${text}\n\nHim [##--------] ${him}% | Her [###-------] ${her}%\n\n${choices.map((c, i) => `${i + 1}. ${c}`).join("\n")}`;
  const coffee = [{ role: "user", text: "go to coffee with Clem" }, { id: "c1", role: "advisor", text: fate("[A coffee.]", 15, 30) }];
  assert.equal(sceneRun(coffee), null);
  assert.equal(beatWithoutScene(coffee), "", "too cool to offer the screen");
  const warm = [...coffee, { role: "user", text: "Kiss her" }, { id: "c2", role: "advisor", text: fate("[Warmer.]", 22, 68) }];
  assert.equal(beatWithoutScene(warm), "c2");
  const opened = sceneRun(warm, { from: "c2" });
  assert.equal(opened.start, "c2");
  assert.equal(nightStep(opened), "mood");
  const cottage = [
    { role: "user", text: "RIGHT arrived to the cottage" },
    { id: "k1", role: "advisor", text: "[She lets him in.]\n\n[Her: 0 | Him: 0]\n\n1. Kiss her" },
    { role: "user", text: "Kiss her" },
    { id: "k2", role: "advisor", text: fate("[A beat.]", 30, 92) },
    { role: "user", text: "finish this scene" },
    { id: "k3", role: "advisor", text: fate("[Afterwards.]", 18, 35) },
  ];
  assert.equal(nightStep(sceneRun(cottage.slice(0, 2))), "mood");
  assert.equal(nightStep(sceneRun(cottage.slice(0, 4))), "peak");
  const after = sceneRun(cottage);
  assert.equal(after.reported, true);
  assert.equal(after.report.startsWith("[Afterwards.]"), true);
  assert.equal(sceneRun([...cottage, { role: "user", text: "text her goodnight" }, { id: "k4", role: "advisor", text: fate("[A text.]", 18, 35) }]), null, "the scene is over");
  assert.equal(barOf({ him: null, her: null, tally: [{ name: "Her", count: 20 }, { name: "Him", count: 30 }] }, "him"), 30, "a tally of percentages is read as the bars");
  assert.equal(barOf({ him: null, her: null, tally: [{ name: "Her", count: 1 }, { name: "Him", count: 0 }] }, "him"), null, "a tally of counts is no bar");
});

test("a group scene: every woman's bar, her move by name, and the peak when any of them reaches the top", async () => {
  const { sceneWomen } = await import("./scene.js");
  const beat1 = "[Beat.]\nHer move (Ava): She pulls him closer\nHim [####] 40% | Mia [#####] 50% | Ava [######] 60% | Heat 30%\n1. Kiss Mia\n2. Focus on Ava";
  const read = readBeat(beat1, { bar: "Heat" });
  assert.deepEqual(read.women, [{ name: "Mia", pct: 50 }, { name: "Ava", pct: 60 }]);
  assert.equal(read.herMove, "She pulls him closer");
  assert.equal(read.herMoveBy, "Ava");
  assert.equal(read.own, 30);
  assert.deepEqual(readBeat("[Opening.]\n[Mia: 0 | Ava: 0 | Him: 0]").women, [{ name: "Mia", pct: null }, { name: "Ava", pct: null }]);
  const messages = [
    { role: "user", text: "SEX > Mia and Ava" },
    { id: "g1", role: "advisor", text: "[Opening.]\n[Mia: 0 | Ava: 0 | Him: 0]\n1. Kiss Mia" },
    { role: "user", text: "Kiss Mia" },
    { id: "g2", role: "advisor", text: beat1 },
    { role: "user", text: "Focus on Ava" },
    { id: "g3", role: "advisor", text: "[Beat.]\nHim 60% | Mia 55% | Ava 95%\n1. Go on" },
  ];
  const run = sceneRun(messages, { bar: "Heat" });
  assert.deepEqual(sceneWomen(run), [{ name: "Mia", pct: 55 }, { name: "Ava", pct: 95 }]);
  assert.equal(nightStep(run), "peak");
  assert.equal(nightStep(sceneRun(messages.slice(0, 4), { bar: "Heat" })), "together");
});

test("a scene played on its own screen: started from SEX > or the picker, each beat in its fixed form, kept on the world", async () => {
  const { newScene, readSceneAsk, beatFromAnswer, withSceneBeat, runOfScene, sceneTranscript, normalizeScene, sceneWomen } = await import("./scene.js");
  assert.deepEqual(readSceneAsk("SEX > Joanne and Clemency at the cottage"), { with: ["Joanne", "Clemency"], place: "the cottage" });
  assert.deepEqual(readSceneAsk("SEX > Joanne"), { with: ["Joanne"], place: "" });
  assert.equal(readSceneAsk("Take Joanne to dinner"), null);
  let scene = newScene({ with: ["Joanne", "Clemency"], place: "the cottage", date: "2016-01-14", before: "[The story before.]" });
  assert.equal(runOfScene(scene).waiting, true, "no beat yet: the screen asks for its opening");
  scene = withSceneBeat(scene, beatFromAnswer(scene, { text: "[Opening.]", him: 10, women: [{ name: "clemency", bar: 30 }], own: 5, herMove: "", herMoveBy: "", choices: ["Kiss Joanne", "Focus on Clemency"] }, { asked: "Begin the scene", bar: "Heat" }));
  scene = withSceneBeat(scene, beatFromAnswer(scene, { text: "[Next.]", him: 40, women: [{ name: "Joanne", bar: 55 }, { name: "Clemency", bar: 92 }], own: 0, herMove: "She takes the lead", herMoveBy: "Clemency", choices: ["Go on"] }, { asked: "Focus on Clemency (pace: slow)", bar: "" }));
  const run = runOfScene(scene);
  assert.equal(run.waiting, false);
  assert.equal(run.beats.length, 2);
  assert.deepEqual(run.beats[0].women, [{ name: "Joanne", pct: null }, { name: "Clemency", pct: 30 }]);
  assert.equal(run.beats[0].own, 5);
  assert.equal(run.beats[1].own, null, "no bar of his own kept: none read");
  assert.equal(run.beats[1].herMoveBy, "Clemency");
  assert.deepEqual(sceneWomen(run), [{ name: "Joanne", pct: 55 }, { name: "Clemency", pct: 92 }]);
  assert.equal(nightStep(run), "peak");
  assert.match(sceneTranscript(scene, { him: "Zandar" }), /Zandar: Focus on Clemency \(pace: slow\)\n\[Next\.\]/);
  assert.equal(normalizeScene({ ...scene, ended: true }), null);
  assert.equal(normalizeScene({ with: [] }), null);
});

test("the scene screen's wiring: its own task, the end filed with its own Undo, never an empty chat saved over the real one", () => {
  const advisor = readFileSync(new URL("../Game/GameUI/advisor.jsx", import.meta.url), "utf8");
  assert.match(advisor, /fileHouseholdReply\(lines, \{ advisor: true, journalId: recordChangeId, source: "Scene" \}\)/);
  assert.match(advisor, /const night = sceneNightReport\(ended\.scene, householdForScene/);
  assert.match(advisor, /if \(hasBootstrapped && !loadFailed && activeThreadIdRef\.current === CHIEF_ADVISOR_THREAD\)/);
  assert.match(advisor, /const sceneAsk = bedroomKept && !scene && activeThreadId === CHIEF_ADVISOR_THREAD \? readSceneIntent\(text\) : null;/);
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /runJsonTask\("sceneBeat"/);
  assert.match(gameplay, /runJsonTask\("sceneEnd"/);
  assert.match(gameplay, /advisorHouseholdBlock\(world\.household, \{ date, scene: true, focus: .*, screen: true \}\)/);
});

test("the scene starts from the Advisor's own opening reply, her bar comes through without the women's list, and a beat streams as it is written", async () => {
  const { partialField, sceneFromAdvisorReply, currentPartner, newScene, beatFromAnswer, runOfScene } = await import("./scene.js");
  assert.equal(partialField({ json: '{"text":"He strips \\"now\\nthen' }, "text"), 'He strips "now\nthen');
  assert.equal(partialField({ json: '{"text":"Half \\' }, "text"), "Half ");
  assert.equal(partialField({ json: '{"text":"A \\u00' }, "text"), "A ");
  assert.equal(partialField({ args: { summary: "So far" } }, "summary"), "So far");
  assert.equal(partialField({ json: '{"choi' }, "text"), "");
  const opened = sceneFromAdvisorReply("[She pulls him in.]\n[Clemency: 0 | Him: 0]\n\n1. Kiss her\n2. Undress her", { id: "r1", date: "2016-02-29" });
  assert.equal(opened.id, "advisor-r1");
  assert.deepEqual(opened.with, ["Clemency"]);
  assert.equal(runOfScene(opened).beats[0].text, "[She pulls him in.]");
  assert.deepEqual(runOfScene(opened).beats[0].choices, ["Kiss her", "Undress her"]);
  const household = { log: { rows: [{ name: "Joanne", lastNight: "2016-01-08" }, { name: "Clemency Ashworth", lastNight: "2016-02-20" }] } };
  assert.equal(currentPartner(household), "Clemency Ashworth");
  assert.deepEqual(sceneFromAdvisorReply("[x]\n[Her: 0 | Him: 0]", { household }).with, ["Clemency Ashworth"], "only \"Her\": his current partner");
  assert.equal(sceneFromAdvisorReply("[x]\n[Her: 1 | Him: 0]"), null, "a scene already counting is under way, not opening");
  assert.equal(sceneFromAdvisorReply("An ordinary reply."), null);
  assert.deepEqual(beatFromAnswer(newScene({ with: ["Clemency"] }), { text: "t", him: 20, her: 45, choices: [] }).women, [{ name: "Clemency", pct: 45 }]);
  const advisor = readFileSync(new URL("../Game/GameUI/advisor.jsx", import.meta.url), "utf8");
  assert.match(advisor, /sceneFromAdvisorReply\(last\.text, \{ household: householdForScene/);
  assert.match(advisor, /playSceneBeat\(\{ move, \.\.\.settings, onText:/);
});

test("the night is counted beat by beat and its report built from that; a message asking for sex starts the scene; the build-up goes with it", async () => {
  const m = await import("./scene.js");
  for (const [said, wanted] of [["SEX >", []], ["SEX > Clem", ["Clem"]], ["sex", []], ["lets have sex", []], ["sleep with Clem", ["Clem"]], ["take her to bed", []], ["have sex with Clem and Joanne at the cottage", ["Clem", "Joanne"]], ["Okay, sex.", []], ["sleep with her tonight", []], ["sleep with Clem again, please", ["Clem"]], ["lets fuck", []]]) {
    assert.deepEqual(m.readSceneIntent(said)?.with, wanted, said);
  }
  for (const said of ["fuck", "fuck.", "Fuck!", "no sex tonight", "sex is overrated", "sex education is boring", "take a seat", "she asked about sex", "we talked about sex for an hour last night after the pub closed and it was strange"]) assert.equal(m.readSceneIntent(said), null, said);
  assert.equal(m.readSceneIntent("have sex with Clem at the cottage").place, "the cottage");
  let scene = m.newScene({ with: ["Clemency Ashworth"], place: "St Hilda's", date: "2016-02-29" });
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "a", him: 20, her: 30, acts: ["Missionary"], came: [], liked: "", choices: [] }));
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "b", him: 60, her: 100, acts: ["Missionary", "Cowgirl"], came: ["her"], liked: "Cowgirl", choices: [] }));
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "c", him: 100, her: 40, acts: [], came: ["him"], liked: "", choices: [] }));
  const run = m.runOfScene(scene);
  assert.deepEqual(run.acts, [{ name: "Missionary", count: 1 }, { name: "Cowgirl", count: 1 }], "a position carried on is done once a night");
  assert.deepEqual(run.beats.at(-1).tally, [{ name: "Clemency Ashworth", count: 1 }, { name: "Him", count: 1 }]);
  assert.equal(m.runOfScene(m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "d", liked: "Spooning", choices: [] }))).liked, "Spooning");
  const household = { lovers: [{ name: "Clemency Ashworth", firstNight: "2016-01-13" }], log: { rows: [] } };
  assert.equal(m.sceneNightReport(scene, household, { chronicle: "They stayed in till noon." }), "[NIGHT REPORT] 2016-02-29 | St Hilda's\nClemency Ashworth: lover | single\nActs: Missionary 1, Cowgirl 1, orgasm 1\nChronicle: They stayed in till noon.");
  assert.match(m.sceneNightReport(scene, { lovers: [{ name: "Clemency Ashworth", cheatingOn: "Hugo", partnerRole: "her boyfriend" }] }), /Clemency Ashworth: lover \| cheating on Hugo, her boyfriend \| first night/);
  const { readReports } = await import("./household.js");
  const read = readReports(m.sceneNightReport(scene, household, { chronicle: "x" }), { date: "2016-02-29", people: ["Clemency Ashworth"] });
  assert.ok(JSON.stringify(read).includes("Clemency Ashworth"), "the household reads the counted report");
  const chat = [{ role: "user", text: "dinner at Turf" }, { role: "advisor", text: "[Dinner.]" }, { role: "advisor", text: "x", scene: { id: "s" } }, { role: "user", text: "walk her home" }, { role: "advisor", text: "[At her door.]" }];
  assert.equal(m.sceneBuildUp(chat, { him: "Zandar" }), "Zandar: dinner at Turf\n\n[Dinner.]\n\nZandar: walk her home\n\n[At her door.]");
  assert.equal(m.womanInStory("Joanne waves; then Clem pulls you close.", ["Clemency Ashworth", "Joanne Kettering"]), "Clemency Ashworth");
  assert.deepEqual(m.withHerLike({ profiles: [{ name: "Clemency Ashworth", likes: "missionary" }] }, "Clemency", "Cowgirl").profiles, [{ name: "Clemency Ashworth", likes: "missionary, Cowgirl" }]);
  const planner = readFileSync(new URL("../Game/GameUI/weekPlanner.jsx", import.meta.url), "utf8");
  assert.match(planner, /plan\.kind === "date" && plan\.with && day\.date === today/);
});

// A position held for eight beats was counted eight times in the night report (HazePURPLEx, 2026-12-15): a position or
// act carried on is done once a night; only a peak's own act counts each time.
test("the night's counts: a position carried on counts once, a peak's own act each time it comes", async () => {
  const { sceneCounts } = await import("./scene.js");
  const beat = (acts, came = []) => ({ text: "…", acts, came });
  const scene = { with: ["Mia"], beats: [
    beat(["Position one"]), beat(["Position one"]), beat(["Position one"]), beat(["Position one", "Finish"], ["Him"]),
    beat(["Position two"]), beat(["Position one"]), beat(["Position two", "Finish"], ["Him", "Mia"]), beat(["Finish"], ["Him"]),
  ] };
  const counted = Object.fromEntries(sceneCounts(scene).acts.map((act) => [act.name, act.count]));
  assert.deepEqual(counted, { "Position one": 1, Finish: 3, "Position two": 1 });
  assert.deepEqual(sceneCounts(scene).came, { Him: 3, Mia: 1 });
});

// "Can you update our logs to include this?" (HazePURPLEx, 2026-12-15, with "cum inside" and "orgasm" columns): her
// peaks go to her log's orgasm column, and the act he finished with to its own.
test("the scene's night report fills her log: each act's column, and her peaks as orgasm", async () => {
  const m = await import("./scene.js");
  const { fileReply, normalizeHousehold } = await import("./household.js");
  let scene = m.newScene({ with: ["Mia Hart"], place: "Hackney", date: "2016-03-26" });
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "a", acts: ["Cowgirl"], came: [], choices: [] }));
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "b", acts: ["Cowgirl"], came: ["her"], choices: [] }));
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "c", acts: ["Cowgirl", "Cum inside"], came: ["him", "her"], choices: [] }));
  const report = m.sceneNightReport(scene, {}, { date: "2016-03-26" });
  assert.match(report, /Acts: Cowgirl 1, Cum inside 1, orgasm 2/);
  const filed = normalizeHousehold(fileReply({ log: { columns: ["foreplay", "cowgirl", "cum inside", "orgasm"] } }, report, { date: "2016-03-26", reports: true }).household);
  const row = filed.log.rows.find((r) => r.name === "Mia Hart");
  assert.deepEqual([row.counts.cowgirl, row.counts["cum inside"], row.counts.orgasm], [1, 1, 2]);
});
