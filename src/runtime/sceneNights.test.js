/*! Open Historia — nights remembered, and powers in scenes: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/sceneNights.test.js

import test from "node:test";
import assert from "node:assert/strict";

import { normalizeCharacter, powersNow, sceneCharacterBlock, scenePowersText, skipCharacterBlock, withCharacterRecord, withPowerSetting, withPowersUsed } from "./character.js";
import { bedroomBlock, bedroomForBeat } from "./bedroom.js";
import { fileReply } from "./household.js";
import { readyPowersFor } from "./readyPowers.js";
import { momentOfBeat, newScene, sceneTonight, withSceneBeat } from "./scene.js";
import { easeAfter, easeOf } from "./sceneEase.js";
import { herSide, textsForNextDay, withNextDayTexts, withSceneLeft } from "./sceneHer.js";
import { feelOfNight, focusOfBeat, linesSaid, nightToKeep, usedAlready, withNightKept, wordsReused } from "./sceneNights.js";

const HER = "Clemency Ashworth";
const sceneWith = (beats = [], extra = {}) => beats.reduce((scene, beat) => withSceneBeat(scene, beat), { ...newScene({ with: [HER], date: "2016-02-06", place: "his flat" }), ...extra });

test("no night feels like any of her last three, and no beat looks at the same thing as the one before it", () => {
  let nights = [];
  const felt = [];
  for (let i = 0; i < 12; i += 1) {
    const scene = { ...sceneWith([{ text: "x" }]), id: `scene-${i}` };
    const feel = feelOfNight(scene, nights).id;
    assert.ok(!felt.slice(-3).includes(feel), `${feel} again after ${felt.slice(-3)}`);
    assert.equal(feelOfNight(scene, nights).id, feel, "the same for every beat of the night");
    felt.push(feel);
    nights = withNightKept(nights, nightToKeep(scene, { summary: "s", nights }));
  }
  let scene = sceneWith();
  let last = "";
  for (let i = 0; i < 20; i += 1) { const focus = focusOfBeat(scene); assert.notEqual(focus, last); last = focus; scene = withSceneBeat(scene, { text: "x" }); }
});

test("what was said and what is said too often is kept from being used again, on this night and the next", () => {
  const texts = ["She laughs against his neck. “You are unbelievably smug tonight.”", "He waits. She laughs against his neck and says \"Come here, you.\""];
  assert.deepEqual(linesSaid(texts), ["You are unbelievably smug tonight.", "Come here, you."]);
  assert.deepEqual(wordsReused(texts), ["laughs against his neck"].concat(wordsReused(texts).slice(1)));
  const scene = sceneWith(texts.map((text) => ({ text, choices: ["Wait for her"] })));
  assert.match(usedAlready(scene, []), /"You are unbelievably smug tonight\."[\s\S]*laughs against his neck[\s\S]*Choices he was just offered[^\n]*Wait for her/);
  const nights = withNightKept([], nightToKeep(scene, { summary: "They talked till two." }));
  assert.match(usedAlready(sceneWith(), nights), /unbelievably smug/);
  assert.equal(usedAlready({ ...sceneWith(), with: ["Saskia Lowther-Hale"] }, nights), "", "another woman's night is hers");
});

test("she comes from her card, her texts and their nights, and a blank page asks for one particular person", () => {
  const world = {
    circle: { people: [{ id: "p", name: HER, group: "people", role: "Junior writer", feels: "caught between him and her mother", standing: "warm", met: "at Fennick's", deeds: [{ date: "2016-01-19", text: "interviewed him for an hour" }], notes: "Goes by Clem." }] },
    household: { profiles: [{ name: HER, age: "19" }] },
    sceneNights: withNightKept([], { id: "n", with: [HER], date: "2016-02-01", place: "her flat", summary: "They burnt the toast." }),
  };
  const said = herSide(world, HER, { date: "2016-02-06", him: "Zandar" });
  for (const part of [/caught between him and her mother/, /at Fennick's/, /interviewed him for an hour/, /They burnt the toast/, /make her one particular person/]) assert.match(said, part);
  assert.doesNotMatch(herSide({ ...world, household: { profiles: [{ name: HER, personality: "dry" }] } }, HER), /one particular person out of/);
});

test("a scene leaves how she feels, what he learned and who she is, never over what is there, and her text comes the next day, once", () => {
  const scene = sceneWith([{ text: "x", asked: "Wait (pace: slow)", acts: ["Missionary"] }]);
  const told = [{ name: "Clemency", feels: "giddy, and annoyed about it", learned: "being read to", personality: "quick and nosy", experience: "some", size: "lot", nextText: "you left your scarf" }];
  const world = { circle: { people: [{ id: "p", name: HER, group: "people" }] }, household: { profiles: [{ name: HER, likes: "gossip", personality: "dry", size: "likes" }] }, phone: {}, sceneNights: [] };
  const left = withSceneLeft(world, scene, told, { happened: true });
  const profile = left.household.profiles[0];
  assert.equal(left.circle.people[0].feels, "giddy, and annoyed about it");
  assert.deepEqual([profile.likes, profile.personality, profile.experience, profile.size], ["gossip; being read to", "dry", "some", "likes"]);
  assert.ok(profile.ease > 30);
  assert.equal(withSceneLeft(world, scene, told, {}).household.profiles[0].ease, undefined, "a night where nothing happened moves nothing");
  const kept = { ...left, sceneNights: withNightKept([], nightToKeep(scene, { next: textsForNextDay(scene, told) })) };
  assert.equal(withNextDayTexts(kept, { date: "2016-02-06" }), kept, "not the same day");
  const next = withNextDayTexts(kept, { date: "2016-02-07" });
  assert.equal(next.phone.threads[0].messages.at(-1).text, "you left your scarf");
  assert.equal(withNextDayTexts(next, { date: "2016-02-08" }), next, "once");
  const late = withNextDayTexts(kept, { date: "2016-03-07" });
  assert.equal(late.phone, kept.phone, "a month on it is not sent");
});

test("getting used to him: by her experience, a gentle night brings her on and a rushed first one does not", () => {
  assert.ok(easeOf({ experience: "none" }) < easeOf({ experience: "some" }) && easeOf({ experience: "some" }) < easeOf({ experience: "plenty" }));
  const beats = (asked) => ({ beats: Array.from({ length: 4 }, () => ({ asked })) });
  assert.ok(easeAfter({ experience: "none" }, beats("On (pace: slow)")) > easeAfter({ experience: "none" }, beats("On")));
  assert.ok(easeAfter({ experience: "none", size: "lot", ease: 12 }, beats("Fuck rough (pace: intense)")) < 12);
  const household = { bedroom: { body: "As he is." }, profiles: [{ name: HER, experience: "none" }] };
  assert.match(sceneTonight(sceneWith(), household), /how used to him she is, 5 of 100: he is a lot for her/);
  assert.doesNotMatch(sceneTonight(sceneWith(), { profiles: household.profiles }), /his size/);
});

test("the Advisor fills her experience once and never changes it after", () => {
  const first = fileReply({ profiles: [{ name: HER, age: "19" }] }, `[HOUSEHOLD] profile update | name: ${HER} | experience: Some | size: huge`, {}).household.profiles[0];
  assert.deepEqual([first.experience, first.size], ["some", undefined]);
  assert.equal(fileReply({ profiles: [first] }, `[HOUSEHOLD] profile update | name: ${HER} | experience: plenty`, {}).household.profiles[0].experience, "some");
});

test("a power's setting is told, off leaves it out, a change shows, and only those on are recorded as used", () => {
  let c = withCharacterRecord({}, "powers", { name: "The Creamer", does: "it does this", secret: true, settings: "Off, Low, Full", setting: "Full" });
  c = withCharacterRecord(c, "powers", { name: "Open Ears", does: "she hears them", limits: "only he can grant it", secret: true, settings: "Off, On" });
  c = withCharacterRecord(c, "powers", { name: "Teleportation", does: "moves him", limits: "never in public", secret: true });
  assert.deepEqual(powersNow(c), ["The Creamer: Full", "Open Ears: Off"]);
  const before = powersNow(c);
  const low = withPowerSetting(c, c.powers[0].id, "low");
  const told = scenePowersText(low, { before });
  assert.match(told, /The Creamer: it does this; set to Low/);
  assert.match(told, /Switched off by him: Open Ears\. Leave it out entirely/);
  assert.match(told, /Just changed[^\n]*The Creamer, from Full to Low/);
  const others = sceneCharacterBlock(c);
  assert.match(others, /Teleportation: moves him; limits: never in public/);
  assert.doesNotMatch(others, /Open Ears|Creamer/);
  const used = withPowersUsed(c, before, { date: "2016-02-06", note: "with Clemency" });
  assert.deepEqual(used.powers.map((power) => power.uses.length), [1, 0, 0]);
  assert.equal(normalizeCharacter(used).powers[0].lastUsed, "2016-02-06");
});

test("a power no sum of a scene reads is left out of one, by its exact name; one marked for scenes, or his own, is not", () => {
  const c = normalizeCharacter({ powers: [
    { name: "Shield", does: "it stops blows", settings: "Off, Skin", setting: "Skin" }, { name: "Lightning", does: "it strikes", settings: "Off, On", setting: "Off" }, { name: "Rewind", does: "back a moment", settings: "Off, On", setting: "On", scene: true },
    { name: "Shield Wall", does: "his own", settings: "Off, On", setting: "On" }, { name: "Magnetism", does: "heads turn", settings: "Off, Full", setting: "Full" },
  ] });
  assert.deepEqual(powersNow(c), ["Rewind: On", "Shield Wall: On", "Magnetism: Full"]);
  assert.doesNotMatch(scenePowersText(c), /stops blows|Lightning/);
  assert.equal(c.powers[0].setting, "Skin", "set as he left it");
});

test("the ready powers: a switch for one he has, the rest to add, none twice, and none for a scene without a Bedroom", () => {
  const mine = normalizeCharacter({ powers: [{ name: "The Creamer", does: "his own words" }] }).powers;
  const ready = readyPowersFor(mine, { bedroom: true });
  assert.deepEqual(ready.map(({ power, add }) => [power.name, add]), [["The Creamer", false], ["The Grip", true], ["Three Lives", true], ["Echo", true], ["Magnetism", true]]);
  assert.equal(ready[0].record.does, "his own words");
  const all = ready.reduce((sheet, { record }) => withCharacterRecord(sheet, "powers", record), normalizeCharacter({ powers: mine }));
  assert.deepEqual(readyPowersFor(all.powers, { bedroom: true }), []);
  assert.deepEqual(readyPowersFor([], {}).map(({ power }) => power.name), ["Magnetism"]);
});

test("his looks reach a time skip with what they do", () => {
  const told = skipCharacterBlock({ body: "Six foot one.", looks: 10, possessions: [{ name: "Watch" }] }, { player: "Zandar" });
  assert.match(told, /Body: Six foot one\./);
  assert.match(told, /10 out of 10 \(One of a kind\)/);
  assert.match(told, /each person chooses how to respond/);
});

test("a marked paragraph goes out only at its moment, and only tonight's band line with it; the marks are never shown", () => {
  const bedroom = { bands: "Tight, Mature", rules: "- Tight (20-30): a.\n- Mature (over 40): b.\n\nAlways.\n\n[CLOSE] Near the end.\n\n[GROUP] Several.", scenes: "[EARLY] First look.", body: "x" };
  const household = { bedroom, profiles: [{ name: HER, band: "Tight" }] };
  const at = (scene) => bedroomForBeat(bedroom, momentOfBeat(scene, household));
  const early = at(sceneWith([{ text: "x", him: 10, women: [{ name: HER, pct: 10 }] }]));
  assert.equal(early.rules, "- Tight (20-30): a.\n\nAlways.");
  assert.equal(early.scenes, "First look.");
  const late = at(sceneWith([..."abcde"].map((text) => ({ text, him: 80, women: [{ name: HER, pct: 90 }] }))));
  assert.match(late.rules, /Near the end/);
  assert.equal(late.scenes, "");
  assert.doesNotMatch(bedroomBlock(bedroom), /\[(CLOSE|GROUP|EARLY)\]/);
  assert.match(bedroomBlock(bedroom), /Several/);
});
