// Run: node --test js/page/others.test.js
import { usualOf } from "../../../runtime/rules/numbers.js";
import test from "node:test"; import assert from "node:assert/strict"; import { blankPose } from "../move/pose.js"; import { givenBack, recast, addOne, asKept, bringBack, bringFront, everybody, fitMove, idsOf, inRoom, joinedBy, moveOf, poseKept, poseOf, putWith, reframe, someoneInFront, standIns, takeOut, notKept } from "./others.js"; import { soundScene } from "./scene.js";
const scene = () => soundScene({ name: "A", place: "living", people: {}, moves: [{ name: "One", poses: [blankPose(), blankPose()] }] }), near = (a, b, e = 1e-6) => assert.ok(Math.hypot(...a.map((v, i) => v - b[i])) < e, `${a} ${b}`);
test("up to six, each where there is room, and nobody else is changed", () => {
  const s = scene(), was = JSON.stringify(s.people); let n = 2; while (addOne(s, n % 2 ? "him" : "her", { name: `N${n}` }, blankPose())) n += 1; assert.equal(n, usualOf("m-cast")); assert.equal(everybody(s).length, usualOf("m-cast")); assert.equal(JSON.stringify(s.people), was);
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
test("somebody who only stood for another comes back where there is room, not on top of them", () => {
  const s = scene(), id = addOne(s, "him", { name: "N" }, blankPose()); takeOut(s, "1", "him"); assert.ok(putWith(s, "1", "her", [id, "him"])); for (const p of s.moves[0].poses) p.links = [{ key: "hold", who: "her", part: "handR" }];
  assert.ok(bringBack(s, "him")); assert.equal(s.people.him.away, undefined); assert.equal(s.people.him.as, undefined); for (const p of s.moves[0].poses) { const him = inRoom(p, "him"); assert.deepEqual(p.links, []); for (const [i, w] of [["1", "her"], [id, "him"]]) assert.ok(Math.hypot(...inRoom(poseOf(s, p, i), w).map((v, k) => v - him[k])) > .5); assert.ok(Math.abs(p.him.footL.x - p.him.hips.x) < .5); }
});
test("somebody taken out and brought back stands where they stood", () => { const s = scene(), was = JSON.stringify(s.moves[0].poses.map((p) => p.him)); takeOut(s, "1", "him"); assert.ok(bringBack(s, "him")); assert.equal(JSON.stringify(s.moves[0].poses.map((p) => p.him)), was); assert.equal(bringBack(s, "him"), false); });
test("nobody twice moves nobody away, and nobody holds somebody who has left", () => {
  const s = scene(), id = addOne(s, "her", {}, blankPose()); putWith(s, id, "her", ["1", "him"]); const q = poseOf(s, s.moves[0].poses[0], id); q.links = [{ key: "hold", who: "her", part: "handR" }]; takeOut(s, "1", "him"); assert.deepEqual(q.links, []); bringBack(s, "him"); putWith(s, id, "her", ["1", "him"]); putWith(s, id, "her", null); const x = q.him.hips.x; assert.equal(putWith(s, id, "her", null), false); assert.equal(q.him.hips.x, x);
});
test("a move from another scene knows exactly the people of this one, and is for two who are both there", () => {
  const s = scene(), a = addOne(s, "her", { name: "A" }, blankPose()), b = addOne(s, "him", { name: "B" }, blankPose()), made = { name: "Hug", poses: [{ ...blankPose(), more: { 7: blankPose() } }, blankPose()] }; made.poses[0].him.hips.x = -.3; bringFront(s, b); const m = fitMove(s, made, s.moves[0].poses[0]);
  for (const p of m.poses) assert.deepEqual(Object.keys(p.more).sort(), ["1", a]); assert.equal(m.poses[0].more["1"].him.hips.x, -.3); assert.deepEqual(m.poses[0].him, s.moves[0].poses[0].him); s.moves.push(m); const back = soundScene(JSON.parse(JSON.stringify(asKept(s)))); assert.equal(everybody(back).length, 4); assert.equal(made.poses[0].more[7] !== undefined, true);
});
test("with both of the first pair out, somebody who is there is in front; and nobody comes back as a seventh", () => {
  const s = scene(), id = addOne(s, "her", {}, blankPose()); takeOut(s, "1", "him"); takeOut(s, "1", "her"); someoneInFront(s); assert.equal(s.on, id); assert.ok(!s.people.her.away); const back = someoneInFront(soundScene(JSON.parse(JSON.stringify(asKept(s))))); assert.equal(back.on, id); assert.equal(everybody(back).length, 1);
  bringFront(s, "1"); while (addOne(s, "him", {}, blankPose())); assert.equal(everybody(s).length, usualOf("m-cast")); assert.equal(bringBack(s, "him"), false); assert.equal(everybody(s).length, usualOf("m-cast"));
});
test("more women than a move was made for: they take its places in turn, and whoever is left stands near by", () => {
  const s = scene(); addOne(s, "her", { name: "Kept" }, blankPose()); joinedBy(s, [{ look: { hair: "bob" } }, { look: { hair: "bun" } }], blankPose()); const all = everybody(s).filter((o) => o.w === "her"); assert.equal(all.length, 3); assert.equal(all[1].p.look.hair, "bob"); assert.equal(all[2].p.look.hair, "bun");
  for (const p of s.moves[0].poses) assert.deepEqual(Object.keys(p.more).sort(), ["2", "3"]); const one = scene(); joinedBy(one, null, blankPose()); assert.equal(everybody(one).length, 2); joinedBy(one, Array(9).fill({}), blankPose()); assert.equal(everybody(one).length, usualOf("m-cast"));
});
test("a move plays with whoever is there: the women it was made with who aren't, aren't", () => {
  const s = scene(); addOne(s, "her", { name: "Kept" }, blankPose()); joinedBy(s, [], blankPose()); assert.equal(everybody(s).filter((o) => o.w === "her").length, 1); for (const p of s.moves[0].poses) assert.equal(Object.keys(p.more || {}).length, 0);
  const alone = scene(); addOne(alone, "her", { name: "Kept" }, blankPose()); joinedBy(alone, null, blankPose()); assert.equal(everybody(alone).length, 3);
});
test("whoever is in the game's scene takes the places, and one kept keeps its own people unless they are changed", () => {
  const here = { him: { name: "Rowan", npc: "Rowan", shape: {}, look: { hair: "short" } }, her: [{ name: "Priya", npc: "Priya", shape: {}, look: { hair: "bob", wear: { top: "tee" } } }, { name: "Ana", npc: "Ana", shape: {}, look: { hair: "bun" } }] };
  const s = scene(); Object.assign(s.people.her, { name: "Sophie", npc: "Sophie", id: "p1", look: { hair: "wavy" } }); const poses = JSON.stringify(s.moves), lent = recast(s, here, blankPose(), undefined, { more: false });
  assert.equal(s.people.her.name, "Priya"); assert.equal(s.people.her.id, undefined); assert.equal(s.people.him.name, "Rowan"); assert.equal(JSON.stringify(s.moves), poses); assert.equal(everybody(s).length, 2);
  assert.equal(givenBack(s, lent).people.her.name, "Sophie"); assert.equal(s.people.her.name, "Priya"); s.people.her.look.hair = "curls"; assert.equal(givenBack(s, lent).people.her.look.hair, "curls");
  const all = scene(); recast(all, here, blankPose()); assert.deepEqual(everybody(all).filter((o) => o.w === "her").map((o) => o.p.name), ["Priya", "Ana"]);
  const bed = scene(); bed.covers = { up: .5 }; bed.people.her.look = { wear: { top: "none" } }; recast(bed, here, blankPose(), undefined, { more: false }); assert.equal(bed.people.her.look.wear.top, "none"); assert.equal(bed.people.her.clothes.top, "tee"); assert.equal(here.her[0].look.wear.top, "tee");
});
test("Save keeps somebody of the game who was never kept, though nothing was changed; whoever is kept already is left alone", () => {
  const kept = { a: { what: { face: "x" } }, b: { what: {} } }, get = (id) => kept[id]; assert.equal(notKept({ npc: "Ann" }, get), true); assert.equal(notKept({ npc: "Ann", id: "gone" }, get), true); assert.equal(notKept({ npc: "Ann", id: "b" }, get), true); assert.equal(notKept({ npc: "Ann", id: "a" }, get), false); assert.equal(notKept({ name: "Only made here" }, get), false);
});
test("whoever joins two who sit takes the nearest free seat, turned to them; without one, or where the two stand, they stand", () => {
  const seats = [{ kind: "seat", at: [-1.9, .42, -1.2], yaw: 60 }, { kind: "seat", at: [0, .42, -1.5], yaw: 0 }], sitting = () => { const s = scene(); for (const m of s.moves) for (const p of m.poses) { p.him.hips.up = .05; p.her.hips.up = .05; p.him.hips.z = p.her.hips.z = -1.5; } return s; }, guest = [{ name: "N", shape: {}, look: {} }];
  const of = (s, list) => { const t = joinedBy(s, guest, blankPose(), () => true, list), id = idsOf(t).find((i) => i !== "1"); return poseOf(t, t.moves[0].poses[0], id); };
  const on = of(sitting(), seats); near(inRoom(on, "her"), [-1.9, -1.2], .05); assert.ok(on.her.hips.up < .3); assert.ok(on.her.hips.yaw > 60 && on.her.hips.yaw < 100); assert.ok(of(sitting(), []).her.hips.up > .3); assert.ok(of(scene(), seats).her.hips.up > .3);
});
