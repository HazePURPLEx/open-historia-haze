// Run: node --test js/move/own.test.js
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { createMover, blankAnimation } from "./move.js"; import { NotAMove, readMoves } from "./glb.js"; import { AWAY, BONES, WAVE, makeGlb } from "./glbForTests.js"; import { clipAt, secondsOf, soundOwn } from "./own.js"; import { mendAct, mendAnimation } from "./pose.js"; import { SIZE } from "./rig.js"; import { moveAlone, round, soundScene } from "../page/scene.js";
const sk = JSON.parse(fs.readFileSync(new URL("../../../../public/scene-maker/assets/skeleton.json", import.meta.url))), two = () => createMover({ ground: () => 0, places: () => [] }).attach("him", sk.him).attach("her", sk.her), far = (a, b) => Math.hypot(...[0, 1, 2].map((c) => a[c] - b[c]));
const plain = (buffer, says) => assert.throws(() => readMoves(buffer), (e) => e instanceof NotAMove && says.test(e.message));
// Somebody doing it, over and over: { m, clip, B, h }.
const doing = (move, who = "her") => { const m = two(); m.pose(null); m.together({ gap: 1.2 }); const { clip, cut } = m.fit(move, who), pose = m.own(m.current(), who, { name: move.name, clip }), c = m.compile({ ...blankAnimation(), poses: [pose], loop: clip.round }); c.prepare(); return { m, clip, cut, pose, c, B: m.pair.b[who === "him" ? 0 : 1] }; };

test("a file that has no move we can use says so in words, and nothing else happens", () => {
  plain(new ArrayBuffer(0), /nothing in that file/); plain(new TextEncoder().encode("Kaydara FBX Binary, and a good deal more").buffer, /isn't a GLB/); plain(makeGlb(), /only a body/); plain(makeGlb({ moves: [WAVE], names: (n) => `bone_${n}_x` }), /skeleton/); plain(makeGlb({ moves: [WAVE] }).slice(0, 4000), /damaged/);
  plain(makeGlb({ moves: [WAVE], bones: BONES.filter(([n]) => !/^RightHand/.test(n)) }), /skeleton/); const bent = makeGlb({ moves: [WAVE] }), v = new Uint8Array(bent); for (let i = 30; i < 400; i += 1) v[i] = 65; plain(bent, /couldn't be read/);
});
test("every move of a file is found, with its name and how long it is; names may be written as Mixamo, Meshy or neither does", () => {
  for (const names of [(n) => `mixamorig:${n}`, (n) => `mixamorig1:${n}`, (n) => `mixamorig${n}`, (n) => n]) assert.deepEqual(readMoves(makeGlb({ moves: [WAVE, AWAY], names })).map((m) => [m.name, Math.round(m.seconds * 10) / 10]), [["Wave hello", 4], ["Goes away", 3]]);
  assert.equal(readMoves(makeGlb({ moves: [{ ...WAVE, name: "Armature|A_person_waves|baselayer" }] }))[0].name, "baselayer"); assert.equal(readMoves(makeGlb({ moves: [{ ...WAVE, name: "" }] }))[0].name, "Move 1");
});
test("lying down and in centimetres inside the file, it is the same move", () => {
  const [a] = readMoves(makeGlb({ moves: [WAVE] })), [b] = readMoves(makeGlb({ moves: [WAVE], armature: { q: [Math.SQRT1_2, 0, 0, Math.SQRT1_2], s: .01 } })), m = two(), x = new Float64Array(SIZE), y = new Float64Array(SIZE), p = m.fit(a, "her").clip, q = m.fit(b, "her").clip; assert.equal(p.n, q.n); for (const t of [0, 1.5, 2.6]) { clipAt(p, t, x); clipAt(q, t, y); x.forEach((v, i) => assert.ok(Math.abs(v - y[i]) < .002, `${i}: ${v} ${y[i]}`)); }
});
test("she does what the file does: the hand goes up and waves, the other hangs, and it goes round without a jump", () => {
  const [move] = readMoves(makeGlb({ moves: [WAVE] })), { c, B, clip } = doing(move), high = []; assert.equal(clip.round, true); assert.ok(Math.abs(c.length - secondsOf(clip)) < 1e-6);
  let was = null, most = 0; for (let t = 0; t < c.length * 2; t += 1 / 60) { c.set(t); high.push([t, B.wrist[1][1] - B.sh[1][1], B.wrist[0][1] - B.sh[0][1]]); const now = [...B.wrist[0], ...B.wrist[1], ...B.lips]; if (was) most = Math.max(most, ...now.map((v, i) => Math.abs(v - was[i]))); was = now; }
  const at = (t) => high.reduce((a, h) => (Math.abs(h[0] - t) < Math.abs(a[0] - t) ? h : a)); assert.ok(at(2)[1] > .1, `up: ${at(2)}`); assert.ok(at(2)[2] < -.35, `the other: ${at(2)}`); assert.ok(at(3.45)[1] < -.2, `down again: ${at(3.45)}`); assert.ok(most < .075, `no leap: ${most}`);
});
test("feet that stand don't slide, whoever does it, and are on the floor", () => {
  const [move] = readMoves(makeGlb({ moves: [WAVE] })), foot = (t) => move.at(t).P.footL; assert.ok(far(foot(1), foot(3)) > .01, "in the file they do");
  for (const who of ["him", "her"]) { const { c, B } = doing(move, who); for (const k of [0, 1]) { c.set(0); const first = [...B.ball[k]]; for (let t = 0; t < c.length; t += .05) { c.set(t); assert.ok(far(B.ball[k], first) < .003, `${who} ${k} ${t}: ${far(B.ball[k], first)}`); assert.ok(Math.abs(B.ankle[k][1] - B.l[k].high) < .012, `${who} ${k} ${t}: ${B.ankle[k][1]}`); } } }
});
test("one that ends somewhere else goes there once, and stays", () => {
  const [move] = readMoves(makeGlb({ moves: [AWAY] })), { c, B, clip } = doing(move); assert.equal(clip.round, false); c.set(0); const from = [...B.H]; c.set(c.length); const to = [...B.H]; assert.ok(Math.hypot(to[0] - from[0], to[2] - from[2]) > 1.5); c.set(c.length + 2); assert.ok(far(B.H, to) < .05);
});
test("whoever does it lets go of the other and stands clear; the other stays as they were", () => {
  const [move] = readMoves(makeGlb({ moves: [WAVE] })), m = two(); m.pose(null); m.link("hold", "him", { part: "handR", side: "L" }); m.together({ gap: .3 }); const was = m.current(), { clip } = m.fit(move, "her"), p = m.own(was, "her", { name: "Wave", clip }, [[was.both.x + was.him.hips.x, was.both.z + was.him.hips.z]]); assert.equal(p.links.length, 0); assert.ok(Math.hypot(p.him.hips.x - p.her.hips.x, p.him.hips.z - p.her.hips.z) > .7); assert.deepEqual(p.him, was.him); assert.equal(p.act.who, "her");
});
test("it is kept in the scene, whole, and played by the game as it was made; a broken one is only a pose", () => {
  const [move] = readMoves(makeGlb({ moves: [WAVE] })), { pose, clip } = doing(move), scene = soundScene(JSON.parse(JSON.stringify(round({ place: "living", people: {}, moves: [{ name: "Wave", poses: [pose] }] })))), played = mendAnimation(moveAlone(scene, 0)); assert.deepEqual(played.poses[0].act, pose.act); assert.deepEqual(soundOwn(pose.act).clip, clip); assert.ok(JSON.stringify(pose).length < 30000, "small enough to keep many");
  for (const bad of [{}, { ...clip, n: clip.n + 1 }, { ...clip, data: clip.data.replace(/^.{4}/, "<b>!") }, { ...clip, rate: 1e9 }, null]) assert.equal(mendAct({ key: "own", who: "her", name: "x", clip: bad }), null); assert.equal(mendAnimation({ poses: [{ act: { key: "own" } }] }).poses[0].act, null);
});
test("one longer than half a minute is kept as far as that", () => { const [move] = readMoves(makeGlb({ moves: [{ ...WAVE, seconds: 34, at: (t) => WAVE.at(t % 4) }] })), { clip, cut } = two().fit(move, "her"); assert.equal(cut, true); assert.ok(secondsOf(clip) <= 30); assert.ok(soundOwn({ clip })); });
