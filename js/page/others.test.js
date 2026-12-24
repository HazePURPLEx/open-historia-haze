// Run: node --test js/page/others.test.js
import test from "node:test"; import assert from "node:assert/strict"; import { blankPose } from "../move/pose.js"; import { MOST, addOne, asKept, bringFront, everybody, idsOf, inRoom, moveOf, poseKept, poseOf, putWith, reframe, standIns, takeOut } from "./others.js"; import { soundScene } from "./scene.js";
const scene = () => soundScene({ name: "A", place: "living", people: {}, moves: [{ name: "One", poses: [blankPose(), blankPose()] }] }), near = (a, b, e = 1e-6) => assert.ok(Math.hypot(...a.map((v, i) => v - b[i])) < e, `${a} ${b}`);
test("up to six, each where there is room, and nobody else is changed", () => {
  const s = scene(), was = JSON.stringify(s.people); let n = 2; while (addOne(s, n % 2 ? "him" : "her", { name: `N${n}` }, blankPose())) n += 1; assert.equal(n, MOST); assert.equal(everybody(s).length, MOST); assert.equal(JSON.stringify(s.people), was);
  const at = everybody(s).map(({ id, w }) => inRoom(poseOf(s, s.moves[0].poses[1], id), w)); for (let i = 0; i < at.length; i += 1) for (let j = 0; j < i; j += 1) assert.ok(Math.hypot(at[i][0] - at[j][0], at[i][1] - at[j][1]) > .3);
});
test("bringing a pair to the front and back again leaves everything as it was", () => {
  const s = scene(), id = addOne(s, "her", { name: "N" }, blankPose()), was = JSON.stringify(s); bringFront(s, id); assert.equal(s.people.her.name, "N"); assert.equal(s.on, id); assert.deepEqual(idsOf(s), ["1", id]); assert.deepEqual(JSON.parse(JSON.stringify(asKept(s))), JSON.parse(was)); assert.deepEqual(JSON.parse(JSON.stringify(poseKept(s, s.moves[0].poses[0]))), JSON.parse(was).moves[0].poses[0]); bringFront(s, "1"); assert.deepEqual(JSON.parse(JSON.stringify(s)), JSON.parse(was));
  assert.equal(moveOf(s, 0, id).people.her.name, "N"); assert.equal(moveOf(s, 0, id).poses.length, 2);
});
test("said from another place in the room, they stand where they stood", () => { const p = blankPose(), to = { x: 1.2, z: -.4, yaw: 130 }, q = reframe(p.him, p.both, to); near(inRoom({ both: to, him: q }, "him"), inRoom(p, "him")); });
test("somebody alone is put with one of another pair, who stays where he is and is followed", () => {
  const s = scene(), id = addOne(s, "her", {}, blankPose()), p = s.moves[0].poses[0], at = inRoom(p, "him"), mine = inRoom(poseOf(s, p, id), "her"); assert.ok(putWith(s, id, "her", ["1", "him"])); near(inRoom(poseOf(s, p, id), "him"), at); near(inRoom(poseOf(s, p, id), "her"), mine); p.him.hips.x += .3; standIns(s); near(inRoom(poseOf(s, p, id), "him"), inRoom(p, "him")); assert.ok(s.more[id].people.him.away);
  takeOut(s, "1", "him"); standIns(s); assert.equal(s.more[id].people.him.as, undefined); assert.equal(everybody(s).length, 2);
});
test("taken out, they are gone from every pose; the last one stays; and a file brings them all back", () => {
  const s = scene(), id = addOne(s, "him", { name: "N" }, blankPose()), back = soundScene(JSON.parse(JSON.stringify(s))); assert.equal(back.more[id].people.him.name, "N"); assert.equal(back.more[id].people.her.away, true); assert.ok(back.moves[0].poses[0].more[id].him); bringFront(s, id); takeOut(s, id, "him"); assert.equal(s.on, "1"); assert.deepEqual(s.more, {}); for (const p of s.moves[0].poses) assert.equal(p.more[id], undefined); takeOut(s, "1", "him"); assert.equal(takeOut(s, "1", "her"), false);
  assert.ok(soundScene({ ...JSON.parse(JSON.stringify(back)), more: { x: 1, 2: { people: null }, 3: null } }));
});
