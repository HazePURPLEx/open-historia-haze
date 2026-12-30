// Run: node --test src/SceneMaker/js/stage/shot.test.js
import test from "node:test"; import assert from "node:assert/strict"; import { shotOf } from "./shot.js";
const RAD = Math.PI / 180, SHAPE = 2, LENS = 30;
const stands = (x, z, yaw) => ({ head: [x, 1.6, z], faces: [Math.sin(yaw * RAD), Math.cos(yaw * RAD)], root: [x, .95, z], hands: [[x - .3, .9, z], [x + .3, .9, z]], knees: [[x, .5, z]], feet: [[x, 0, z]] });
const sits = (x, z, yaw) => ({ ...stands(x, z, yaw), head: [x, 1.15, z], root: [x, .5, z], knees: [[x, .5, z + .45]], feet: [[x, 0, z + .5]], hands: [[x, .6, z + .3], [x, .6, z + .3]] });
// Where a place is in the picture: -1 to 1 each way.
const seenAt = ({ on, far, yaw, pitch }, q) => { const y = yaw * RAD, p = pitch * RAD, f = [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)], r = [Math.cos(y), 0, -Math.sin(y)], u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], v = q.map((n, i) => n - on[i] - f[i] * far), dot = (a) => a.reduce((s, n, i) => s + n * v[i], 0), t = Math.tan(LENS * RAD / 2), deep = -dot(f); return [dot(r) / deep / t / SHAPE, dot(u) / deep / t]; };
const shot = (people, more = {}) => shotOf({ people, shape: SHAPE, lens: LENS, ...more }), within = (s, q) => { const [x, y] = seenAt(s, q); assert.ok(Math.abs(x) < 1 && Math.abs(y) < 1, `${q} is at ${x.toFixed(2)}, ${y.toFixed(2)}`); };
test("nobody's head or hands are cut off, however many there are, standing or sitting", () => {
  for (const people of [[stands(-.4, 0, 55), stands(.4, 0, -55)], [sits(-.4, -1.5, 40), sits(.4, -1.5, -40)], [stands(0, 0, 0)], [sits(-.4, -1.5, 40), sits(.4, -1.5, -40), stands(-1.6, -.6, 90), stands(1.7, -.8, -90)]]) { const s = shot(people); for (const p of people) { within(s, p.head); p.hands.forEach((h) => within(s, h)); } }
});
test("two who sit are seen from nearer than two far apart, and whoever sits has their knees in it", () => {
  const close = shot([sits(-.4, 0, 40), sits(.4, 0, -40)]), wide = shot([stands(-2, 0, 90), stands(2, 0, -90)]); assert.ok(close.far < wide.far); within(close, sits(-.4, 0, 40).knees[0]);
});
test("nobody stands in front of a face where another side shows it", () => {
  const people = [sits(-.4, -1.5, 20), sits(.4, -1.5, -20), stands(-.4, .6, 180)], s = shot(people), e = [s.on[0] + Math.sin(s.yaw * RAD) * s.far, s.on[2] + Math.cos(s.yaw * RAD) * s.far];
  for (const p of people.slice(0, 2)) { const to = [e[0] - p.head[0], e[1] - p.head[2]], l = Math.hypot(...to), o = people[2].head; assert.ok(Math.abs((o[0] - p.head[0]) * to[1] / l - (o[2] - p.head[2]) * to[0] / l) > .2); }
});
test("a face turned to one side is looked at from there; a little movement does not send the camera elsewhere", () => {
  assert.ok(shot([stands(0, 0, 60)]).yaw > 0); assert.ok(shot([stands(0, 0, -60)]).yaw < 0); const was = shot([stands(-.4, 0, 60), stands(.4, 0, -40)]).yaw; assert.equal(shot([stands(-.4, 0, 57), stands(.4, 0, -43)], { was }).yaw, was); assert.equal(shotOf({ people: [] }), null);
});
