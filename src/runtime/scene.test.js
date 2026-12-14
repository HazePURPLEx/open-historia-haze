import test from "node:test";
import assert from "node:assert/strict";
import { herMoments, holdBacksIn, nightStep, positionMark, pregnancyChance, discretionOf, readBeat, readBars, readTally, sceneMessage, sceneRun } from "./scene.js";
import { SCENE_SCREEN_RULE, bedroomBlock, normalizeBedroom } from "./bedroom.js";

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

test("the Advisor is told how the scene screen reads a beat, and of his own bar", () => {
  const bedroom = normalizeBedroom({ rules: "[his rules]", scenes: "[how scenes go]", bar: { name: "Heat", moves: "[what moves it]" } });
  assert.deepEqual(bedroom.bar, { name: "Heat", moves: "[what moves it]" });
  const told = bedroomBlock(bedroom, { for: "advisor", scene: true });
  assert.match(told, /first beat of a sex scene, and only that one, ends on the tally line with nothing counted/);
  assert.match(told, /end every beat on its tracker line, then his choices as a numbered list/);
  assert.match(told, /"Heat N%".*\[what moves it\]/);
  assert.doesNotMatch(bedroomBlock(bedroom, { for: "advisor", scene: false }), /scene screen/);
  assert.doesNotMatch(SCENE_SCREEN_RULE({}), /N%/);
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
  assert.match(SCENE_SCREEN_RULE({}), /Her move \(Ava\):/);
});
