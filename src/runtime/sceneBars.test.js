/*! Open Historia © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { barsAhead, barsText, depthCap, withBarsHeld, withBarsPushed } from "./sceneBars.js";

const HER = "Isabella";
const powers = (creamer, grip) => ({ powers: [
  { name: "The Creamer", does: "x", settings: "Off, Low, Full", setting: creamer },
  { name: "The Grip", does: "x", settings: "Off, Low, Slow waves, Flutter, Hold", setting: grip },
] });
const home = (profile = {}, tiers = "Virgin Phase 0 x3, Awakening 5 x4") => ({
  bedroom: { body: "8 inches", inches: 8 },
  settings: { tiers, tiersBy: "scenes" },
  profiles: [{ name: HER, band: "Tight", attraction: 6, ease: 50, ...profile }],
});
const sceneOf = (...beats) => ({ id: "s", with: [HER], started: "2016-01-01", beats: [{ asked: "Begin the scene", text: "x", him: 5, women: [{ name: HER, pct: 10 }] }, ...beats] });
const answer = (asked, depth, him = 0, her = 0, came = []) => ({ asked, text: "t", him, women: [{ name: HER, pct: her }], came, depth });
const play = (scene, household, character, asked, depth) => {
  const ahead = barsAhead(scene, household, character, { asked });
  return withBarsPushed(answer(asked, depth), ahead, { scene, household, character, asked });
};

test("the game pushes both bars up every beat, and the AI may go higher but never lower", () => {
  const scene = sceneOf();
  const pushed = play(scene, home(), powers("Off", "Off"), "Kiss her", 0);
  assert.ok(pushed.him > 5 && pushed.women[0].pct > 10);
  const higher = withBarsPushed(answer("Kiss her", 0, 90, 80), barsAhead(scene, home(), powers("Off", "Off"), { asked: "Kiss her" }), { scene, household: home(), character: powers("Off", "Off"), asked: "Kiss her" });
  assert.deepEqual([higher.him, higher.women[0].pct], [90, 80]);
});

test("deeper, Intense, Fuck harder, the Creamer and the Grip each make her climb faster", () => {
  const base = sceneOf(answer("x", 40, 30, 30));
  const her = (asked, depth, character = powers("Off", "Off")) => play(base, home(), character, asked, depth).women[0].pct;
  assert.ok(her("Go on", 80) > her("Go on", 20));
  assert.ok(her("Go on (pace: intense)", 40) > her("Go on", 40));
  assert.ok(her("Fuck harder (pace: intense)", 40) > her("Go on (pace: intense)", 40));
  assert.ok(her("Go on", 40, powers("Full", "Slow waves")) > her("Go on", 40));
});

test("band, attraction and his first stamina stage set how fast he comes; after he has finished she climbs faster", () => {
  const base = sceneOf(answer("x", 50, 30, 30));
  const him = (profile, tiers) => play(base, home(profile, tiers), powers("Off", "Off"), "Go on", 50).him;
  assert.ok(him({ band: "Virgin" }) > him({ band: "Accommodating" }));
  assert.ok(him({ attraction: 10 }) > him({ attraction: 2 }));
  assert.ok(him({}) > him({}, "Virgin Phase 0 x3, Awakening 0 x4"));
  const after = sceneOf(answer("x", 50, 100, 30, ["Him"]), answer("x", 50, 10, 30));
  assert.ok(play(after, home(), powers("Off", "Off"), "Go on", 50).women[0].pct > play(base, home(), powers("Off", "Off"), "Go on", 50).women[0].pct);
});

test("a bar set to reach 100 is told beforehand, and the beat is held to it with its owner in came", () => {
  const scene = sceneOf(answer("x", 80, 10, 95));
  const ahead = barsAhead(scene, home(), powers("Full", "Flutter"), { asked: "Fuck harder (pace: intense)" });
  assert.equal(ahead.women[0].peak, true);
  assert.match(barsText(ahead), /Isabella reaches 100 and comes in this beat/);
  const pushed = withBarsPushed(answer("Fuck harder (pace: intense)", 80), ahead, { scene, household: home(), character: powers("Full", "Flutter"), asked: "Fuck harder (pace: intense)" });
  assert.equal(pushed.women[0].pct, 100);
  assert.ok(pushed.came.includes(HER));
});

test("no bar is pushed past 99 unless its owner was told or came, Hold back and his break leave his bar alone", () => {
  const scene = sceneOf(answer("x", 30, 70, 20));
  const ahead = barsAhead(scene, home(), powers("Off", "Off"), { asked: "Go on" });
  assert.equal(ahead.him.peak, false);
  assert.ok(withBarsPushed(answer("Go on", 100), ahead, { scene, household: home(), character: powers("Off", "Off"), asked: "Go on" }).him <= 99);
  const held = barsAhead(scene, home(), powers("Off", "Off"), { asked: "Hold back" });
  assert.equal(held.him.rest, true);
  assert.doesNotMatch(barsText(held), /his \d+/);
  assert.equal(withBarsPushed(answer("Hold back", 30, 40), held, { scene, household: home(), character: powers("Off", "Off"), asked: "Hold back" }).him, 40);
});

test("how deep he is goes no deeper than she can take tonight", () => {
  assert.equal(depthCap(home({ ease: 0 }), HER) < 100, true);
  assert.equal(depthCap({ profiles: [] }, HER), 100);
  const scene = sceneOf();
  assert.equal(play(scene, home({ ease: 0 }), powers("Off", "Off"), "All of it", 100).depth, depthCap(home({ ease: 0 }), HER));
});

test("with several women each bar goes by what the beat was for her, and one who has stopped stays where she was (HazePURPLEx, 2026-12-22)", () => {
  const names = ["Isabella", "Mia"];
  const household = { ...home(), profiles: names.map((name) => ({ name, band: "Tight", attraction: 6, ease: 50 })) };
  const off = powers("Off", "Off");
  const women = (one, two, at = [30, 30]) => [{ name: names[0], pct: at[0], ...(one ? { part: one } : {}) }, { name: names[1], pct: at[1], ...(two ? { part: two } : {}) }];
  const scene = (...beats) => ({ id: "s", with: names, started: "2016-01-01", beats: [{ asked: "x", text: "x", him: 30, depth: 60, women: women() }, ...beats] });
  const after = (one, two, from = scene(), at = [0, 0]) => {
    const ahead = barsAhead(from, household, off, { asked: "Go on" });
    const pushed = withBarsPushed({ asked: "Go on", text: "t", him: 0, women: women(one, two, at), came: [], depth: 60 }, ahead, { scene: from, household, character: off, asked: "Go on" });
    return pushed.women.map((woman) => woman.pct);
  };
  const [inside, watching] = after("inside", "watching");
  const [, beside] = after("inside", "other");
  const [, withHim] = after("inside", "with");
  assert.ok(inside > withHim && withHim > beside && beside > watching && watching >= 30, `${inside} ${withHim} ${beside} ${watching}`);
  assert.deepEqual(after("watching", "inside"), [watching, inside]);
  // The AI may still take one higher than the game does, and an answer that says nothing of a part moves them both.
  assert.equal(after("watching", "inside", scene(), [55, 0])[0], 55);
  const [a, b] = after("", "");
  assert.ok(a > 30 && a === b);
  // One who has stopped: her bar stays, she is not told of, and she never comes.
  const stopped = scene({ asked: "x", text: "x", him: 30, depth: 60, women: women("inside", "out", [96, 97]) });
  const ahead = barsAhead(stopped, household, off, { asked: "Go on" });
  assert.deepEqual(ahead.women.map((woman) => woman.name), ["Isabella"]);
  assert.doesNotMatch(barsText(ahead), /Mia/);
  assert.equal(after("inside", "out", stopped, [0, 97])[1], 97);
  // Told she reaches 100 if he is with her: only where he was.
  const near = scene({ asked: "x", text: "x", him: 30, depth: 60, women: women("inside", "inside", [97, 97]) });
  const both = barsAhead(near, household, off, { asked: "Go on" });
  const pushed = withBarsPushed({ asked: "Go on", text: "t", him: 0, women: women("inside", "watching", [0, 0]), came: [], depth: 60 }, both, { scene: near, household, character: off, asked: "Go on" });
  assert.deepEqual([pushed.women[0].pct, pushed.came.includes("Isabella"), pushed.women[1].pct < 100, pushed.came.includes("Mia")], [100, true, true, false]);
});

test("a beat they only talk, rest or stop in leaves every bar where it was", () => {
  const scene = sceneOf(answer("x", 40, 60, 70));
  const held = withBarsHeld(answer("Let's just talk", 0, 0, 0), scene);
  assert.deepEqual([held.him, held.women[0].pct], [60, 70]);
  // One who came in the beat before starts again from near the bottom, as in any other.
  const after = withBarsHeld(answer("Stop", 0, 90, 90), sceneOf(answer("x", 40, 100, 100, ["Him", HER])));
  assert.ok(after.him <= 20 && after.women[0].pct <= 15);
  assert.equal(withBarsHeld(answer("x", 0, 5, 6), { id: "s", with: [HER], started: "2016-01-01", beats: [] }).him, 5);
});
