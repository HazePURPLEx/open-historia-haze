// Run: node --test js/small/start.test.js
import test from "node:test"; import assert from "node:assert/strict"; import { tell } from "./alive.js"; import { SMALL } from "./index.js"; import { STARTERS, stays } from "./start.js"; import { ownSmall, smallKey } from "./own.js"; import { mendCovers, mendView, edgeOf, upOf } from "../stage/bed-covers.js"; import { copy, moveAlone, soundScene } from "../page/scene.js"; import { blankPose } from "../move/pose.js";
test("every small scene is there to begin from, with its place, covers and view", () => {
  assert.ok(STARTERS.length >= 10); assert.equal(new Set(STARTERS.map((s) => s.key)).size, STARTERS.length); const poses = [blankPose(), blankPose()];
  for (const s of STARTERS) { if (s.covers) assert.ok(s.covers.up >= 0 && s.covers.up <= 1);
    const scene = soundScene({ name: "", place: s.place, people: {}, moves: [{ name: s.label, loop: true, poses }], covers: s.covers, small: s.small, view: s.view }); assert.deepEqual(scene.view, s.view || undefined); assert.equal(scene.small, s.small); assert.deepEqual(scene.covers, s.covers || undefined); assert.deepEqual(moveAlone(scene, 0).covers, s.covers || undefined); assert.deepEqual(soundScene(copy(scene)), scene); }
});
test("what moves is read where it stays; what never stays or never goes, at the two moments most unlike each other", () => {
  const seen = (f) => Array.from({ length: 220 }, (_, i) => ({ t: (i + 1) / 10, at: [f((i + 1) / 10), 0, 0] })), three = stays(seen((t) => (t < 6 ? 0 : t < 8 ? (t - 6) * .05 : t < 14 ? .1 : t < 16 ? .1 - (t - 14) * .1 : -.1))); assert.deepEqual(three.map((s) => Math.round(s.at[0] * 10) / 10 + 0), [0, .1, -.1]); for (const s of three) assert.ok(s.t >= s.from && s.t <= s.to && s.to - s.from > 4);
  assert.equal(stays(seen(() => 0)).length, 2); const two = stays(seen((t) => t * .05)); assert.equal(two.length, 2); assert.ok(two[1].t - two[0].t > 15); assert.deepEqual(stays([]), []);
});
test("covers: sound whatever they are given, and there and back", () => { for (const x of [null, undefined, 5, "x", [], true]) assert.equal(mendCovers(x), null); assert.deepEqual(mendCovers({}), { up: .55 }); for (const x of [null, 5, [], [[0, 0], 1, 1, 1], [[0, 0, NaN], 1, 1, 1], [[0, 0, 0], 1, "a", 1]]) assert.equal(mendView(x), null); assert.deepEqual(mendCovers({ up: 9 }), { up: 1 }); assert.deepEqual(mendCovers({ up: NaN }), { up: .55 }); for (const u of [0, .3, 1]) assert.ok(Math.abs(upOf(edgeOf(u)) - u) < 1e-3); });
test("his own in place of the ready one: the newest that is kept, or nothing", () => {
  const s = (small, at, more) => ({ id: `s${at}`, at, name: "A", what: { small, moves: [{ poses: [{}] }], ...more } }), kept = [s("chest", 5), s("chest", 9), s("facing", 20), s("chest", 30, { moves: [] }), null, {}, { what: null }]; assert.equal(ownSmall(kept, "chest").id, "s9"); assert.equal(ownSmall(kept, "nape"), null); assert.equal(ownSmall({ a: kept[0] }, "chest").id, "s5"); for (const x of [null, undefined, 5, "x"]) assert.equal(ownSmall(x, "chest"), null); assert.equal(ownSmall(kept, undefined), null); assert.equal(ownSmall([{ what: { moves: [1] } }], ""), null); assert.equal(smallKey("../x"), "");
});
test("every small scene that is told who it is shown with can let go of them again", () => {
  for (const s of SMALL) { if (!s.start) continue; assert.equal(typeof s.forget, "function", s.key); s.forget({}); s.forget(null); }
  const hands = {}, told = tell({ long: 1, score: [[0, "rest"]], states: { rest: {} }, done: () => { hands.gone = true; } }); told.forget({}); assert.equal(hands.gone, undefined);
});
