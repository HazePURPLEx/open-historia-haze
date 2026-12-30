import test from "node:test";
import assert from "node:assert/strict";
import { discretionOf, herMoments, holdBacksIn, nightStep, positionMark, pregnancyChance, readBars, readBeat, readTally, sceneEndedOn, sceneMessage, sceneRun, withoutCountLines } from "./scene.js";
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
  assert.equal(sceneMessage("Kiss her", { pace: "slow", protection: "used" }), "Kiss her (pace: gentle; protection: used)", "the old three words are still understood");
  assert.equal(sceneMessage("Kiss her", { pace: "rough" }), "Kiss her (pace: rough)");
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
  assert.match(bedroomBlock(bedroom, { for: "advisor", scene: true }), /Sex is never played in this chat: the game plays every sex scene on its own scene screen/);
  assert.doesNotMatch(bedroomBlock(bedroom, { for: "advisor", scene: true, screen: true }), /scene screen/);
  assert.match(bedroomBlock(bedroom, { for: "advisor", scene: true, screen: true }), /\[how scenes go\]/);
  // Out of a scene too: sex only on the scene screen (HazePURPLEx, 2026-12-15).
  assert.match(bedroomBlock(bedroom, { for: "advisor", scene: false }), /Sex is never played in this chat/);
  assert.doesNotMatch(bedroomBlock(bedroom, { for: "her", scene: false }), /scene screen/);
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
  assert.match(sceneTranscript(scene, { him: "Zandar" }), /Zandar: Focus on Clemency\n\[Next\.\]/);
  assert.equal(normalizeScene({ ...scene, ended: true }), null);
  assert.equal(normalizeScene({ with: [] }), null);
});

test("the scene screen's wiring: its own task, the end filed with its own Undo, never an empty chat saved over the real one", () => {
  const advisor = readFileSync(new URL("../Game/GameUI/advisor.jsx", import.meta.url), "utf8");
  assert.match(advisor, /flushSceneCompletion\(pendingSceneCompletion\)/);
  assert.match(advisor, /if \(hasBootstrapped && !loadFailed && activeThreadIdRef\.current === CHIEF_ADVISOR_THREAD\)/);
  assert.match(advisor, /const sceneAsk = requestMode === "chat" && bedroomKept && !scene && activeThreadId === CHIEF_ADVISOR_THREAD \? readSceneIntent\(text, everyoneKnown\) : null;/);
  // A power is used by the command's own form, and no word after it stops it (HazePURPLEx, 2026-12-29).
  assert.match(advisor, /&& \/\^POWER\\s\*>\/i\.test\(text\)\) \{/);
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /const night = sceneNightReport\(scene, latest\.household/);
  assert.match(gameplay, /prepareHouseholdFiling\(\[night, \.\.\.keptTonight\(scene\)[\s\S]{0,200}sceneId: scene\.id/);
  assert.match(gameplay, /withRecordChange\(beforeNight, next, \{ id: journalId, source: "Scene"/);
  assert.match(gameplay, /return \{ \.\.\.next, pendingSceneCompletion: completion \}/);
  assert.match(gameplay, /runJsonTask\("sceneBeat"/);
  assert.match(gameplay, /runJsonTask\("sceneEnd"/);
  assert.match(gameplay, /advisorHouseholdBlock\(\{ \.\.\.world\.household, bedroom: bedroomForBeat\(bedroom, momentOfBeat\(.*\)\) \}, \{ date, scene: true, focus: .*, screen: true, filing: taskKey === "sceneEnd", under: underAges\(world, date\) \}\)/);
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
  assert.match(advisor, /playSceneBeat\(\{ move, \.\.\.settings, signal: stop\.signal, onText:/);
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
  const planner = readFileSync(new URL("../Game/GameUI/plan/WeekPage.jsx", import.meta.url), "utf8");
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

// Fate London's beats showed its tracker line in the text and the screen's own bars above it (HazePURPLEx, 2026-12-15).
test("a scene beat's text never keeps a bar or tally line; prose with a percentage stays", async () => {
  const m = await import("./scene.js");
  let scene = m.newScene({ with: ["Mia Hart"], date: "2016-03-26" });
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "She laughs.\n\nHim [######----] 60% | Her [########--] 80%", him: 60, her: 80, choices: [] }));
  assert.equal(m.normalizeScene(scene).beats[0].text, "She laughs.");
  for (const line of ["[Her: 0 | Him: 0]", "Him: 40% | Mia Hart: 55%", "**Him [####------] 40% | Mia [######----] 60%**", "Him 30%"]) assert.equal(m.withoutBarLines(`Text.\n${line}`), "Text.", line);
  assert.equal(m.withoutBarLines("She was 90% sure she wanted it and 100% sure of him."), "She was 90% sure she wanted it and 100% sure of him.");
  // Kept beats are cleaned as they are read again, so a save from before shows one bar too.
  assert.equal(m.normalizeScene({ with: ["Mia Hart"], beats: [{ text: "Kept.\nHim [##] 20% | Her [####] 40%" }] }).beats[0].text, "Kept.");
  const prompts = JSON.parse((await import("node:fs")).readFileSync(new URL("../Game/AI/defaultPrompts.json", import.meta.url), "utf8"));
  assert.match(prompts.tasks.sceneBeat, /Never write a bar, tracker, percentage or tally line in the text, whatever the Bedroom says/);
});

// The night's mechanics (HazePURPLEx, 2026-12-15): his stage and how many times he can finish, partners counted, bands,
// finishes as their own, attraction, and sex only on the scene screen.
const FATE_LIKE = {
  settings: { tiers: "Virgin Phase 0 x3, Awakening 5 x4, Mastery 20 x6, Apex 60", tiersBy: "scenes", samePartner: 0.5 },
  bedroom: {
    rules: "Partner bands:\n- Virgin (usually under 20): nervous or curious; short and intense; she sets the pace.\n- Tight (20–30): some history.",
    body: "Stamina stages:\n- Virgin Phase (up to 5): very sensitive, his bar climbs fast; two or three times a night, with a break after each.",
    bands: "Virgin, Tight, Accommodating, Mature",
    practices: [{ name: "Cowgirl" }, { name: "Inside her", counts: "cum inside", finish: true }, { name: "On her tongue", counts: "cum swallow", finish: true }, { name: "Down her throat", counts: "cum swallow", finish: true }],
  },
  profiles: [{ name: "Mia Hart", band: "Virgin", attraction: 9 }],
};

test("stages: each says the most times a night; played scenes count a new partner 1 and the same one ½", async () => {
  const { stageOf, tiersOf, normalizeHousehold } = await import("./household.js");
  assert.deepEqual(tiersOf(FATE_LIKE.settings).map((t) => [t.name, t.from, t.most]), [["Virgin Phase", 0, 3], ["Awakening", 5, 4], ["Mastery", 20, 6], ["Apex", 60, null]]);
  const nights = (list) => normalizeHousehold({ ...FATE_LIKE, log: { columns: [], rows: [], nights: list } });
  // Four nights with one woman: 1 + ½ + ½ + ½.
  const same = nights(["2016-03-01", "2016-03-02", "2016-03-03", "2016-03-04"].map((date, at) => ({ name: "Susanna Reid", date, report: `r${at}` })));
  assert.deepEqual([stageOf(same).count, stageOf(same).tier, stageOf(same).most], [2.5, "Virgin Phase", 3]);
  // Five women once each: Awakening, four a night.
  const five = nights(["A", "B", "C", "D", "E"].map((name, at) => ({ name, date: `2016-03-0${at + 1}`, report: `r${at}` })));
  assert.deepEqual([stageOf(five).count, stageOf(five).tier, stageOf(five).most], [5, "Awakening", 4]);
  // A group night counts each woman; an arrangement's nights never.
  const group = nights([{ name: "A", with: ["B"], date: "2016-03-01", report: "g" }, { name: "B", with: ["A"], date: "2016-03-01", report: "g" }, { name: "C", date: "2016-03-02", arrangement: "weekly" }]);
  assert.equal(stageOf(group).count, 2);
  // Without samePartner, as before: each night once.
  assert.equal(stageOf(normalizeHousehold({ ...same, settings: { ...same.settings, samePartner: 1 } })).count, 4);
});

test("tonight: his stage and its rule, his finishes of the most, his break, her band and attraction, where he can finish; the night goes on past the most (24 Dec 2026)", async () => {
  const m = await import("./scene.js");
  let scene = m.newScene({ with: ["Mia Hart"], date: "2016-03-26" });
  const first = m.sceneTonight(scene, FATE_LIKE);
  assert.match(first, /His stamina stage: Virgin Phase \(0 played scenes so far\)\. The Bedroom's rules for it: Virgin Phase \(up to 5\): very sensitive, his bar climbs fast/);
  assert.doesNotMatch(first, /Tonight he has finished/);
  assert.match(first, /Mia Hart: band Virgin \(Virgin \(usually under 20\): nervous or curious; short and intense; she sets the pace\.\)\. It decides, in this beat too, how sure of herself she is, who leads, the pace she needs and what surprises her; how she shows it is her own, never how another woman in that band would; her first night with him; attraction 9\/10: he finds her stunning, and holding back is much harder\./);
  assert.match(first, /Where he can finish, by the Bedroom's names: Inside her, On her tongue, Down her throat\. He finishes only where his move says so/);
  assert.doesNotMatch(first, /just finished/);
  // He finishes: the next beat is his break, his bar back near the bottom whatever the model says.
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "a", him: 100, acts: ["Cowgirl", "Inside her"], came: ["him"], choices: [] }));
  assert.match(m.sceneTonight(scene, FATE_LIKE), /finished once\.[\s\S]*He has just finished: this beat is his break\./);
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "b", him: 70, choices: [] }));
  assert.equal(m.normalizeScene(scene).beats.at(-1).him, 20);
  assert.doesNotMatch(m.sceneTonight(scene, FATE_LIKE), /just finished/);
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "c", him: 100, acts: ["On her tongue"], came: ["him", "her"], choices: [] }));
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "d", him: 10, choices: [] }));
  assert.deepEqual(m.nightLimit(scene, FATE_LIKE), { most: 3, done: 2, over: false });
  scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "e", him: 100, acts: ["Down her throat"], came: ["him"], choices: [] }));
  assert.deepEqual(m.nightLimit(scene, FATE_LIKE), { most: 3, done: 3, over: false });
  assert.match(m.sceneTonight(scene, FATE_LIKE), /finished 3 times and has nothing left to give, though he can go on\./);
  // The report: the position once, each finish every time, in its column, the two swallowed ones together.
  const report = m.sceneNightReport(scene, FATE_LIKE, { date: "2016-03-26" });
  assert.match(report, /Acts: Cowgirl 1, cum inside 1, cum swallow 2, orgasm 1/);
  // Nothing ends it but him.
  const gameplay = (await import("node:fs")).readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.doesNotMatch(gameplay, /nightLimit\(/);
  assert.match(gameplay, /sceneTonight: \[[\s\S]{0,400}sceneTonight\(scene, world\.household\),\n\s*scenePowersText\(world\.character/);
  const prompts = JSON.parse((await import("node:fs")).readFileSync(new URL("../Game/AI/defaultPrompts.json", import.meta.url), "utf8"));
  assert.match(prompts.tasks.sceneBeat, /\[Tonight\]\n\$\{sceneTonight\}/);
});

test("bands: the Advisor gives them with attraction, never over his own; the first band moves up after her first night", async () => {
  const h = await import("./household.js");
  const base = h.normalizeHousehold({ ...FATE_LIKE, lovers: [{ name: "Susanna Reid" }], profiles: [{ name: "Mia Hart", band: "Virgin", attraction: 9 }, { name: "Kim", age: "16" }] });
  const told = h.advisorHouseholdBlock(base);
  assert.match(told, /band: one of Virgin, Tight, Accommodating, Mature, by her age and history/);
  assert.match(told, /attraction: how attractive he finds her by her looks, 1 to 10 \(1–3 plain, or not his type; 4–6 ordinary-looking, the most common; 7–8 clearly attractive, people notice her; 9 stunning; 10 the most beautiful woman he has met\)/);
  assert.match(told, /Still without them: Susanna Reid\./);
  assert.doesNotMatch(told, /Still without them:[^\n]*Kim/, "never anyone under 18");
  const given = h.fileReply(base, "[HOUSEHOLD] profile update | name: Susanna Reid | band: tight | attraction: 8", {}).household;
  assert.deepEqual(["band", "attraction"].map((k) => h.normalizeHousehold(given).profiles.find((p) => p.name === "Susanna Reid")[k]), ["Tight", 8]);
  // His own, set on her card, stays.
  const mine = h.normalizeHousehold({ ...base, profiles: [{ name: "Mia Hart", band: "Tight", bandBy: "you", attraction: 6, attractionBy: "you" }] });
  const after = h.fileReply(mine, "[HOUSEHOLD] profile update | name: Mia Hart | band: Mature | attraction: 10", {}).household;
  assert.deepEqual(["band", "attraction"].map((k) => h.normalizeHousehold(after).profiles[0][k]), ["Tight", 6]);
  // Her first night: Virgin to Tight.
  const night = h.fileReply(base, "[NIGHT REPORT] 2016-03-26 | Hackney\nMia Hart: lover | single | first night\nActs: Cowgirl 1", { date: "2016-03-26", reports: true }).household;
  assert.equal(h.normalizeHousehold(night).profiles.find((p) => p.name === "Mia Hart").band, "Tight");
});

test("sex only on the scene screen: the Advisor never plays it, and nothing he writes is held back on a guess", async () => {
  const m = await import("./scene.js");
  const { bedroomBlock } = await import("./bedroom.js");
  for (const scene of [true, false]) assert.match(bedroomBlock(FATE_LIKE.bedroom, { for: "advisor", scene }), /Sex is never played in this chat: the game plays every sex scene on its own scene screen\. When sex is about to begin[^\n]*\[Her: 0 \| Him: 0\][^\n]*Never write sex, its end or a night report in this chat\. Anything short of it \(flirting, a kiss, talk about sex\) goes on as normal\./);
  assert.equal(m.playedInChat("It goes on.\n[Her: 1 | Him: 0]"), true, "a reply that played it here after all");
  for (const text of ["WHY THE FUCK ARE WE MEETING SASKIA", "She takes the comic strip to bed.", "He closes the door.\n[Her: 0 | Him: 0]", "Scene summary.\n[Her: 1 | Him: 1]"]) assert.equal(m.playedInChat(text), false, text);
  const advisor = (await import("node:fs")).readFileSync(new URL("../Game/GameUI/advisor.jsx", import.meta.url), "utf8");
  assert.match(advisor, /<SceneOffer with=\{sexOffer\.with\}/);
});

// The night summary's labels in his words (HazePURPLEx, 2026-12-15): each practice belongs to one, and a night adds up
// under them; Fate's practices labelled, and the finish "Inside her (anal)".
test("a night adds up under the Bedroom's labels; Fate's practices each have theirs", async () => {
  const m = await import("./scene.js");
  const { summaryLabelsOf, normalizeBedroom } = await import("./bedroom.js");
  const fate = JSON.parse((await import("node:fs")).readFileSync(process.env.OH_TEST_SCENARIO_JSON || new URL("../../server/seed/bundled/rise-to-power/scenario.json", import.meta.url), "utf8")).data.world.household;
  assert.deepEqual(summaryLabelsOf(fate.bedroom), ["Oral (him)", "Sex", "Anal", "Cum inside (vaginal)", "Cum inside (anal)", "Swallowed cum"]);
  const practices = normalizeBedroom(fate.bedroom).practices;
  const labelOf = (name) => practices.find((p) => p.name === name)?.label || "";
  assert.deepEqual(["Cowgirl", "Doggy", "Blowjob", "69", "Anal", "Inside her", "Inside her (anal)", "On her tongue", "Down her throat", "Going down on her", "On her breasts"].map(labelOf),
    ["Sex", "Sex", "Oral (him)", "Oral (him)", "Anal", "Cum inside (vaginal)", "Cum inside (anal)", "Swallowed cum", "Swallowed cum", "", ""]);
  assert.equal(practices.find((p) => p.name === "Inside her (anal)").finish, true);
  let scene = m.newScene({ with: ["Mia Hart"] });
  for (const [acts, came] of [[["Blowjob"], []], [["Cowgirl"], []], [["Cowgirl"], ["her"]], [["Doggy", "Inside her"], ["him"]], [["Going down on her"], ["her"]], [["Down her throat"], ["him"]]]) scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "x", acts, came, choices: [] }));
  assert.deepEqual(m.nightByLabel(scene, fate), [
    { label: "Oral (him)", count: 1 }, { label: "Sex", count: 1 }, { label: "Anal", count: 0 },
    { label: "Cum inside (vaginal)", count: 1 }, { label: "Cum inside (anal)", count: 0 }, { label: "Swallowed cum", count: 1 },
  ]);
  assert.deepEqual(m.nightByLabel(scene, { bedroom: { practices: [{ name: "Cowgirl" }] } }), [], "no labels, no line");
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /nightByLabel\(scene, latest\.household\)/);
});

// A model's tool-call markup written into the beat is cut (DeepSeek, HazePURPLEx's screenshot, 2026-12-15).
test("a beat's text loses a model's tool-call markup", async () => {
  const { withoutBarLines } = await import("./scene.js");
  const text = 'The door clicks shut.\n\n<｜DSML｜calls>\n<｜DSML｜invoke name="him" string="false">0';
  assert.equal(withoutBarLines(text), "The door clicks shut.");
  assert.equal(withoutBarLines("<|tool_calls|> x"), "");
  assert.equal(withoutBarLines("She says < | no | > and laughs."), "She says < | no | > and laughs.", "ordinary text is kept");
});

// The log counts a night under the Bedroom's labels where it names them (HazePURPLEx, 2026-12-15: "I thought we said the
// log defaults were gonna be those"): its columns are the labels, every one, and her orgasms.
test("a night is filed on the log under the Bedroom's labels", async () => {
  const m = await import("./scene.js");
  const { fileReply, normalizeHousehold } = await import("./household.js");
  const household = { bedroom: { labels: "Oral (him), Sex, Cum inside (anal), Swallowed cum", practices: [
    { name: "Cowgirl", label: "Sex" }, { name: "Blowjob", label: "Oral (him)" }, { name: "Going down on her" },
    { name: "Down her throat", counts: "cum swallow", label: "Swallowed cum", finish: true }] } };
  let scene = m.newScene({ with: ["Donna"] });
  for (const [acts, came] of [[["Blowjob"], []], [["Cowgirl", "Going down on her"], ["her"]], [["Down her throat"], ["him"]]]) scene = m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "x", acts, came, choices: [] }));
  const report = m.sceneNightReport(scene, household, { date: "2016-01-01" });
  assert.match(report, /Acts: Oral \(him\) 1, Sex 1, Cum inside \(anal\) 0, Swallowed cum 1, Going down on her 1, orgasm 1, down her throat 1/);
  const filed = normalizeHousehold(fileReply(household, report, { date: "2016-01-01", reports: true }).household);
  assert.deepEqual(filed.log.columns, ["oral (him)", "sex", "cum inside (anal)", "swallowed cum", "going down on her", "orgasm", "down her throat"]);
});

// The review of the scene screen (HazePURPLEx, 2026-12-16): who it may be with, her own answer, and what starts one.
const GATE = { character: { born: "1997-03-19" }, person: { home: "London", stats: [{ key: "charm", label: "Charm", value: 20 }] }, politicalActors: { byPolity: { "United Kingdom": { leader: { name: "Clemency Ashworth" } } } },
  circle: { people: [{ name: "Clemency Ashworth", born: "1996-02-17" }, { name: "Nell Draycott" }, { name: "Lorraine Zandarian", title: "His mother", born: "1966-10-02" }, { name: "Too Young", born: "1999-01-01" }, { name: "Just Maybe", born: "1998" }, { name: "Gone Now", born: "1990-01-01", status: "dead" }] },
  household: { profiles: [{ name: "Said Young", notes: "seventeen years old" }, { name: "Said Grown", age: "24" }] } };
test("a scene is only ever with adults whose age is known, and nothing else is asked", async () => {
  const { sceneGate } = await import("./sceneGate.js");
  const at = { date: "2016-02-06" };
  const gate = (names, world = GATE) => sceneGate(world, names, at);
  assert.deepEqual(gate(["Clemency Ashworth"]), { ok: true, problem: "", needsAge: [] });
  assert.equal(gate(["Said Grown"]).ok, true);
  for (const [name, why] of [["Too Young", /under 18/], ["Said Young", /under 18/]]) {
    assert.equal(gate([name]).ok, false, name);
    assert.match(gate([name]).problem, why);
    assert.equal(gate(["Clemency Ashworth", name]).ok, false, `${name} with another`);
  }
  assert.equal(gate(["Lorraine Zandarian"]).problem, "Lorraine Zandarian is family.", "nor with his mother (docs/agents/fate-content.md)");
  assert.equal(gate(["Gone Now"]).ok, true, "his own rules decide the rest");
  assert.deepEqual(gate(["Nell Draycott"]).needsAge, ["Nell Draycott"], "an age on no record is asked for");
  assert.deepEqual(gate(["Just Maybe"]).needsAge, ["Just Maybe"], "a year that may still be seventeen settles nothing");
  assert.equal(gate(["Clemency Ashworth"], { ...GATE, character: { born: "1999-03-19" } }).ok, false, "nor for him");
  assert.equal(gate(["Clemency Ashworth"], { ...GATE, character: {} }).ok, false);
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /const gate = sceneGate\(bundle\.world, scene\.with[^\n]*\n {4}if \(!gate\.ok\) throw new Error\(gate\.problem\);/, "asked again before every beat");
});

test("a night is filed only where something happened; a beat can be taken back", async () => {
  const m = await import("./scene.js");
  const start = m.newScene({ with: ["Clemency Ashworth"], date: "2016-02-06", plan: "plan-1" });
  const beat = (scene, payload) => m.withSceneBeat(scene, m.beatFromAnswer(scene, { text: "t", him: 5, women: [], choices: [], acts: [], came: [], ...payload }));
  assert.equal(m.sceneNightReport(beat(start, {}), {}), "", "an opening and an end is no night");
  assert.match(m.sceneNightReport(beat(start, { acts: ["Missionary"] }), {}), /^\[NIGHT REPORT\]/);
  assert.equal(m.normalizeScene(start).plan, "plan-1");
  const two = beat(beat(start, { text: "first" }), {});
  assert.deepEqual(m.withoutLastBeat(two).beats.map((entry) => entry.text), ["first"], "the last beat taken back");
  assert.equal(m.normalizeScene({ ...two, pace: "slow", protection: "used" }).pace, "gentle");
});

test("what starts a scene: a plain ask, for someone he knows", async () => {
  const m = await import("./scene.js");
  const known = ["Clemency Ashworth", "Nell Draycott", "Rosalind Ashworth"];
  assert.deepEqual(m.readSceneIntent("sleep with Clem", known).with, ["Clemency Ashworth"]);
  assert.deepEqual(m.readSceneIntent("take her to bed", known).with, []);
  assert.deepEqual(m.readSceneIntent("SEX > Anyone New", known).with, ["Anyone New"]);
  for (const said of ["fuck this", "fuck it", "fuck off then", "sleep with the enemy", "take the report to bed", "fuck Ashworth"]) assert.equal(m.readSceneIntent(said, known), null, said);
  assert.equal(m.womanInStory("The rosary hangs by the personnel file.", known), "", "a name is a word of its own");
  assert.equal(m.womanInStory("Rosalind sits. Clem laughs.", known), "Clemency Ashworth");
});

test("a band he picks is his, changes what every beat is told, and is the Advisor's again when cleared", async () => {
  const { withBand, fileReply } = await import("./household.js");
  const m = await import("./scene.js");
  const start = { bedroom: { rules: "- Mature (over 40): unhurried.", bands: "Tight, Mature" }, profiles: [{ name: "Rosalind Ashworth", band: "Tight", likes: "jazz" }] };
  const picked = withBand(start, "Rosalind Ashworth", "mature");
  assert.deepEqual([picked.profiles[0].band, picked.profiles[0].bandBy, picked.profiles[0].likes], ["Mature", "you", "jazz"]);
  assert.match(m.sceneTonight(m.newScene({ with: ["Rosalind Ashworth"], date: "2016-02-06" }), picked), /band Mature \(Mature \(over 40\): unhurried\.\)/);
  assert.equal(fileReply(picked, "[HOUSEHOLD] profile update | name: Rosalind Ashworth | band: Tight", { date: "2016-02-06" }).household.profiles[0].band, "Mature");
  const cleared = withBand(picked, "Rosalind Ashworth", "").profiles[0];
  assert.deepEqual([cleared.band, cleared.bandBy], [undefined, undefined]);
  assert.equal(withBand(start, "Nell Draycott", "Tight").profiles.length, 2, "someone with no profile gets one");
});

test("a beat with a field too many is kept without it, not written again (HazePURPLEx, 2026-12-17)", async () => {
  const { validateGameplayPayload } = await import("../Game/AI/gameplaySchemas.js");
  const { salvageTaskAnswer } = await import("../Game/AI/answerImpactOps.js");
  const beat = { text: "She laughs.", him: 5, her: 5, women: [], own: 0, herMove: "", herMoveBy: "", choices: ["Talk"], acts: [], came: [], liked: "", went: "on", betTaken: false, kept: [], voices: [] };
  const check = (value) => validateGameplayPayload("sceneBeat", value);
  assert.equal(check({ ...beat, herMoveByImplement: "" }).error, "$.herMoveByImplement is not allowed.");
  const kept = salvageTaskAnswer("sceneBeat", { ...beat, herMoveByImplement: "" }, check);
  assert.equal(kept.valid, true);
  assert.deepEqual(kept.value, beat);
  const source = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  for (const task of ["sceneBeat", "sceneEnd"]) assert.match(source, new RegExp(`runJsonTask\\("${task}", \\{\\s*signal,\\s*salvage: true`));
});

test("a scene ended on this game date: a reply's empty tally offers the screen instead of opening it", () => {
  const ended = { id: "scene-a", role: "advisor", text: "A night.", time: "2016-01-19", scene: { id: "a", status: "ended" } };
  assert.equal(sceneEndedOn([ended, { role: "advisor", text: "[Isabella: 0 | Him: 0]", time: "2016-01-19" }], "2016-01-19"), true);
  assert.equal(sceneEndedOn([ended], "2016-01-20"), false);
  assert.equal(sceneEndedOn([{ ...ended, scene: { id: "a", status: "playing" } }], "2016-01-19"), false);
  assert.equal(sceneEndedOn([ended], ""), false);
});

test("with several women: one who stopped stays stopped, whatever the answer says, and only those who took part have the night", async () => {
  const { beatFromAnswer, newScene, sceneNightReport, tookPart, withSceneBeat } = await import("./scene.js");
  const names = ["Ava Hart", "Mia Cole"];
  let scene = newScene({ with: names, place: "home", date: "2016-02-06" });
  const answer = (one, two, more = {}) => ({ text: "x", him: 30, women: [{ name: names[0], bar: 30, part: one }, { name: names[1], bar: 20, part: two }], acts: ["Kissing"], came: [], ...more });
  const add = (payload) => { scene = withSceneBeat(scene, beatFromAnswer(scene, payload, { asked: "Go on" })); return scene.beats.at(-1); };
  assert.deepEqual(add(answer("with", "out")).women.map((woman) => woman.part), ["with", "out"]);
  const next = add(answer("inside", "inside", { women: [{ name: names[0], bar: 50, part: "inside" }, { name: names[1], bar: 90, part: "inside" }], came: [names[1], names[0]] }));
  assert.deepEqual(next.women[1], { name: names[1], pct: 20, part: "out" });
  assert.deepEqual(next.came, [names[0]]);
  assert.deepEqual(names.map((name) => tookPart(scene, name)), [true, false]);
  const report = sceneNightReport(scene, {}, { date: "2016-02-06" });
  assert.match(report, /Ava Hart/);
  assert.doesNotMatch(report, /Mia Cole/);
  // A scene from before the beats said each one's part counts them both, and a scene with one woman keeps no part.
  const old = { ...scene, beats: scene.beats.map((beat) => ({ ...beat, women: beat.women.map(({ part: _part, ...woman }) => woman) })) };
  assert.deepEqual(names.map((name) => tookPart(old, name)), [true, true]);
  const one = newScene({ with: ["Ava Hart"], place: "home", date: "2016-02-06" });
  assert.equal(beatFromAnswer(one, { text: "x", him: 3, her: 3, women: [{ name: "Ava Hart", bar: 3, part: "out" }] }, { asked: "x" }).women[0].part, undefined);
});
const { beatFromAnswer, hisFinishes, nightByLabel, normalizeScene, sceneCounts, withSceneBeat } = await import("./scene.js"), { barsAhead, withBarsPushed } = await import("./sceneBars.js");
test("where he finishes is counted when he presses it, whatever the answer calls it (HazePURPLEx, 2026-12-24)", () => {
  const household = { bedroom: { labels: "Sex, Cum inside (vaginal)", practices: [{ name: "Missionary", label: "Sex" }, { name: "Inside her", finish: true, label: "Cum inside (vaginal)" }] } };
  const scene = normalizeScene({ id: "s", with: ["Sarah"], beats: [{ asked: "Missionary", text: "x", him: 71, women: [{ name: "Sarah", pct: 60 }], acts: ["Missionary"], depth: 50 }] });
  const asked = "Finish: Inside her (pace: slow; protection: none)", say = (more, turn = null) => withSceneBeat(scene, withBarsPushed(beatFromAnswer(scene, { text: "y", him: 90, women: [{ name: "Sarah", bar: 70 }], depth: 50, ...more }, { asked, turn }), barsAhead(scene, household, {}, { asked }), { scene, household, character: {}, asked }));
  for (const more of [{ came: ["Him"], acts: ["Inside her"] }, { came: ["Zed"], acts: ["came inside her"] }, {}, { came: ["you"] }]) {
    const night = say(more); assert.equal(hisFinishes(night), 1); assert.equal(night.beats.at(-1).him, 100); assert.deepEqual(sceneCounts(night).came, { Him: 1 });
    assert.deepEqual(nightByLabel(night, household), [{ label: "Sex", count: 1 }, { label: "Cum inside (vaginal)", count: 1 }]);
  }
  const no = beatFromAnswer(scene, { text: "y", came: ["Him"], acts: ["Inside her"] }, { asked, turn: { sexual: false, response: "stops" } }); assert.deepEqual([no.came, no.acts], [[], []]);   // (she stopped: nothing is counted)
  const two = normalizeScene({ ...scene, with: ["Sarah", "Maya"] }); assert.deepEqual(beatFromAnswer(two, { text: "y", came: ["her", "Maya"] }, { asked: "Missionary" }).came, ["Maya"]);
});
test("the chat shows a reply without a count line that counts nothing, by the line's exact form, and nothing else goes", () => {
  assert.equal(withoutCountLines("She stays.\n\n[Ruth Kane: 0 | Him: 0]"), "She stays.");
  assert.equal(withoutCountLines("One.\n\n[Ava: 0 | Mia: 0 | Him: 0]\n\n1. Go on"), "One.\n\n1. Go on");
  assert.equal(withoutCountLines("One.\n\n[Ava: 10 | Mia: 0 | Him: 0]\n\n1. Go on"), "One.\n\n[Ava: 10 | Mia: 0 | Him: 0]\n\n1. Go on", "one that counts something stays: he sees it there");
  for (const text of ["Him: 3, said the note.", "He read [Him: 3] aloud.", "[Him: 3 was the score]", "[Ava: 2 | Mia: 1]", "Two.\n\n\n\nThree."]) assert.equal(withoutCountLines(text), text);
});
