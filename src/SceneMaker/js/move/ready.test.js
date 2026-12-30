// Run: node --test src/SceneMaker/js/move/ready.test.js
import test from "node:test";
import assert from "node:assert/strict"; import fs from "node:fs"; import { createMover } from "./move.js";
import { READY_DO } from "./ready.js";
import { blankPose } from "./pose.js";
import { PIECES } from "../stage/places.js";

// A seat in the middle of the floor, facing us: only where it can be sat on is higher than nothing.
const seat = (piece) => { const ground = (x, z) => Math.max(0, ...PIECES[piece].top.map(([x0, x1, z0, z1, y]) => (x > x0 && x < x1 && z > z0 && z < z1 ? y : 0))); return ground; };
const arm = (ground, z, turned, rest) => { const pose = blankPose(); Object.assign(pose.both, { x: 0, z: 0, yaw: 0 }); Object.assign(pose.him.hips, { x: -.42, z, yaw: turned, up: 0 }); Object.assign(pose.her.hips, { x: .42, z, yaw: 0, up: 0 }); const c = { pose, who: "him", ground, rest }; READY_DO.armback(c); return c.then; };

test("an arm goes along the back of the sofa, towards the other one, however far back he sits on it", () => {
  for (const z of [.10, .05, 0, -.05]) for (const turned of [0, 24, 48, -20]) {
    const { part, to } = arm(seat("sofa"), z, turned);
    assert.equal(part, "handL");
    assert.ok(to[0] > 0 && to[2] < z - .3, `hips at ${z}, turned ${turned}: ${to}`);
  }
});

test("it lies on top of the back of what he sits on; where there is none, the hand is on the seat", () => {
  const rest = () => ({ yaw: 0, high: PIECES.bench.back[0], behind: .05 - PIECES.bench.back[1] });
  assert.deepEqual(arm(seat("bench"), .05, 24, rest).to.map((v) => +v.toFixed(2)), [.08, 1.09, -.22]);
  const bare = seat("block");
  const { to } = arm(bare, .05, 24, () => ({}));
  assert.ok(Math.abs(to[1] - .46) < .001 && to[2] < 0 && bare(to[0], to[2]) > 0, String(to));
});
test("in Talk a foot meant for the floor is on it, clear of the seat, and a folded leg stays on the seat", () => {
  const seat = (x, z) => (Math.abs(x) < 1 && z > -2 && z < -1.16 ? .43 : 0), sk_ = JSON.parse(fs.readFileSync(new URL("../../../../public/scene-maker/assets/skeleton.json", import.meta.url))), spot = { id: "sofa-middle", label: "", kind: "seat", at: [0, .43, -1.52], yaw: 0 };
  const m = createMover({ ground: seat, places: () => [{ id: "living", label: "", spots: [spot] }] }).attach("him", sk_.him).attach("her", sk_.her); for (const p of m.start("talk").poses) { m.pose(p); const B = m.pair.b[1]; ["footL", "footR"].forEach((k, i) => { const a = B.ankle[i], up = Math.abs(p.her[k].knee) > 45; assert.ok(up ? a[1] > .43 : a[1] < .2 && seat(a[0], a[2]) === 0, `${k} ${[...a]}`); }); }
});
test("long legs or short, whoever sits on a chair stays on it, and gets up before it, or beside it where a table is", () => {
  const sk_ = JSON.parse(fs.readFileSync(new URL("../../../../public/scene-maker/assets/skeleton.json", import.meta.url))), high = seat("chair"), at = (m, w) => { const q = m.current(), h = q[w].hips; return [q.both.x + h.x, q.both.z + h.z]; };
  for (const table of [false, true]) for (const w of ["him", "her"]) for (const key of ["sit", "sitback", "sitlegs"]) { const ground = (x, z) => high(x, z); if (table) ground.free = (x, z) => z < .3; const m = createMover({ ground, places: () => [] }).attach("him", sk_.him).attach("her", sk_.her), p = blankPose(); Object.assign(p.both, { x: 0, z: 0 }); p[w === "him" ? "her" : "him"].hips.x += 3; Object.assign(p[w].hips, { x: 0, z: 0, yaw: 0 }); m.pose(p); m.ready(key, w); assert.ok(high(...at(m, w)) > .4, `${w} ${key} ${at(m, w)}`); m.ready("stand", w); const [x, z] = at(m, w); assert.ok(high(x, z) === 0 && (table ? Math.abs(x) > .3 && z < .3 : z > .3), `${w} ${key} up at ${x}, ${z}`); }
});
// Whoever leans back or turns to the other one sits further back than the knees reach: the shin went 15 to 30 cm deep down through the front of the cushion.
test("no shin goes through the seat, in Talk nor however somebody is put on a sofa", () => {
  const ground = (x, z) => (Math.abs(x) < 1 && z > -2 && z < -1.16 ? .43 : 0), sk_ = JSON.parse(fs.readFileSync(new URL("../../../../public/scene-maker/assets/skeleton.json", import.meta.url))), spot = { id: "sofa-middle", label: "", kind: "seat", at: [0, .43, -1.52], yaw: 0 };
  const m = createMover({ ground, places: () => [{ id: "living", label: "", spots: [spot] }] }).attach("him", sk_.him).attach("her", sk_.her);
  const deep = (b) => { const B = m.pair.b[b]; let most = 0; for (const k of [0, 1]) for (let u = 0; u <= 1.001; u += .05) { const [x, y, z] = [0, 1, 2].map((i) => B.knee[k][i] + (B.ankle[k][i] - B.knee[k][i]) * u); most = Math.max(most, ground(x, z) - y); } return most; };
  for (const p of m.start("talk").poses) { m.pose(p); for (const b of [0, 1]) assert.ok(deep(b) < .03, `Talk, ${b ? "her" : "him"}: ${deep(b)}`); }
  for (const key of ["sit", "sitback", "sitturned", "sitlegs", "sitknee"]) for (const [b, who] of ["him", "her"].entries()) { m.pose(null); m.place("both", spot); m.together({ gap: .84 }); m.ready(key, who); m.pose(m.current()); assert.ok(deep(b) < .03, `${key}, ${who}: ${deep(b)}`); }
});

test("whoever sits down with a table before them has both hands on it; without one, on their knees", () => {
  const chair = seat("chair"), T = PIECES.cafetable.board, table = (far) => (x, z) => (Math.hypot(x, z - far) < T.round ? T.high : 0), body = { l: [{ a: .44 }, { a: .44 }] }; assert.ok(T.high > .6 && T.high < .8);
  const put = (board) => { const pose = blankPose(); Object.assign(pose.both, { x: 0, z: 0, yaw: 0 }); Object.assign(pose.him.hips, { x: 0, z: 0, yaw: 0, up: 0 }); const c = { pose, who: "him", ground: chair, body, board }; READY_DO.sit(c); return { to: c.then, knees: pose.links.filter((l) => l.key === "ownknee" && l.who === "him").length }; };
  const at = put(table(.72)); assert.equal(at.knees, 0); assert.deepEqual(at.to.map((o) => o.part), ["handL", "handR"]);
  for (const { part, to: [x, y, z] } of at.to) assert.ok(Math.hypot(x, z - .72) < T.round && y >= T.high && y < T.high + .06, `${part} at ${[x, y, z]}`);
  assert.ok(at.to[0].to[0] > 0 && at.to[1].to[0] < 0, "each hand on its own side");
  // (nor where the table is too far off to reach)
  for (const board of [undefined, table(1.6)]) { const none = put(board); assert.equal(none.to, undefined); assert.equal(none.knees, 2); }
});

// How near two who lie come to each other, along the whole of them.
const nearest = (pose) => { const line = (q) => Array.from({ length: 18 }, (_, i) => { const y = q.hips.yaw * Math.PI / 180, f = -.8 + i * .1; return [q.hips.x + Math.sin(y) * f, q.hips.z + Math.cos(y) * f]; }), a = line(pose.him), b = line(pose.her); return Math.min(...a.flatMap(([x, z]) => b.map(([u, v]) => Math.hypot(x - u, z - v)))); };
const lie = (pose, who, how, ground = () => 0) => READY_DO[how]({ pose, who, ground, body: { l: [{ len: .9 }] } });
const two = (him, her) => { const pose = blankPose(); Object.assign(pose.both, { x: 0, z: 0, yaw: 0 }); Object.assign(pose.him.hips, { x: -.38, z: 0, yaw: 90, up: 1 }, him); Object.assign(pose.her.hips, { x: .38, z: 0, yaw: -90, up: 1 }, her); return pose; };

test("whoever lies down where the other one lies already lies alongside them, not with the legs through theirs", () => {
  for (const [first, then] of [["her", "him"], ["him", "her"]]) for (const a of ["lieback", "lieside"]) for (const b of ["lieback", "lieside"]) {
    const pose = two(); lie(pose, first, a); const was = JSON.stringify(pose[first]); lie(pose, then, b); assert.ok(nearest(pose) > .6, `${first} ${a}, ${then} ${b}: ${nearest(pose)}`); assert.equal(pose.him.hips.yaw, pose.her.hips.yaw); assert.equal(JSON.stringify(pose[first]), was, "the one who lay there is left as they were");
    // On the side, they are turned to each other.
    if (a === "lieside" && b === "lieside") assert.ok(pose.him.hips.roll * pose.her.hips.roll < 0);
  }
});
test("whoever has room where they are lies down right there, and so does somebody close along the other one", () => {
  for (const [him, her] of [[{ x: -1.2 }, { x: 1.2 }], [{ x: -.3, yaw: 0 }, { x: .3, yaw: 0 }], [{ x: -.1, yaw: 10 }, { x: .1, yaw: 0 }]]) { const pose = two(him, her), at = [pose.him.hips.x, pose.him.hips.z, pose.him.hips.yaw]; lie(pose, "her", "lieback"); lie(pose, "him", "lieside"); assert.deepEqual([pose.him.hips.x, pose.him.hips.z, pose.him.hips.yaw], at); }
});
test("on a bed they go to the side that has room, and nobody is put off it", () => {
  const ground = seat("bed"), top = PIECES.bed.top.reduce((a, b) => ((b[1] - b[0]) * (b[3] - b[2]) > (a[1] - a[0]) * (a[3] - a[2]) ? b : a)), z = (top[2] + top[3]) / 2; for (const x of [top[0] + .4, top[1] - .4]) { const pose = two({ x, z: z + .3, yaw: 180 }, { x, z, yaw: 0 }); lie(pose, "her", "lieback", ground); lie(pose, "him", "lieside", ground); assert.ok(nearest(pose) > .6); assert.equal(ground(pose.him.hips.x, pose.him.hips.z), ground(pose.her.hips.x, pose.her.hips.z)); }
});
test("whoever is put on a side of the bed lies there, whatever the other one does", () => {
  const pose = two(); lie(pose, "her", "lieback"); READY_DO.lieback({ pose, who: "him", ground: () => 0, spot: { kind: "lie" }, body: { l: [{ len: .9 }] } }); assert.deepEqual([pose.him.hips.x, pose.him.hips.z, pose.him.hips.yaw], [-.38, 0, 90]);
});
