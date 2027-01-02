import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import { createLump, partsOf, strokeOf, whereCut } from "./cleave.js";

// Somebody who stands two metres before him and looks at him.
const AT = { root: [0, 0.98, 0], spine04: [0, 1.08, 0], spine02: [0, 1.28, 0], neck02: [0, 1.5, 0], head: [0, 1.6, 0], "upperarm01.L": [0.17, 1.42, 0], "lowerarm01.L": [0.26, 1.15, 0], "wrist.L": [0.30, 0.90, 0], "upperarm01.R": [-0.17, 1.42, 0], "lowerarm01.R": [-0.26, 1.15, 0], "wrist.R": [-0.30, 0.90, 0], "upperleg01.L": [0.09, 0.92, 0], "lowerleg01.L": [0.10, 0.5, 0], "foot.L": [0.1, 0.08, 0], "upperleg01.R": [-0.09, 0.92, 0], "lowerleg01.R": [-0.10, 0.5, 0], "foot.R": [-0.1, 0.08, 0] };
const joint = (name) => AT[name], eye = [0, 1.66, 2], to = (x, y, z = 0) => { const v = [x - eye[0], y - eye[1], z - eye[2]], l = Math.hypot(...v); return v.map((n) => n / l); }, cut = (x, y) => whereCut({ joint, eye, way: to(x, y) });

test("a blade cuts somebody where he looks: the neck, the body, an arm or the legs", () => {
  assert.equal(cut(0, 1.62).what, "head"); assert.equal(cut(0, 1.25).what, "body"); assert.equal(cut(0, 0.6).what, "legs"); const left = cut(0.27, 1.12), right = cut(-0.27, 1.12); assert.equal(left.what, "arm"); assert.equal(left.side, 0); assert.equal(right.side, 1);
  // The cut goes through what is cut, across it, and never quite level.
  for (const one of [cut(0, 1.62), cut(0, 1.25), cut(0, 0.6), left]) { assert.ok(one.n[1] > 0.7 && Math.abs(Math.hypot(...one.n) - 1) < 1e-9); for (const mid of one.mid) assert.ok(Math.abs(mid.reduce((sum, v, k) => sum + v * one.n[k], 0) - one.d) < 0.05); }
  const { n, d } = cut(0, 1.62), over = (p) => p.reduce((sum, v, k) => sum + v * n[k], 0) - d; assert.ok(over([0, 1.75, 0]) > 0 && over(AT.spine02) < 0); assert.ok(cut(0, 5).what === "head" && cut(0, -1).what === "legs");
  const [along, up] = strokeOf(to(0, 1.3)); assert.ok(along[0] > 0 && along[1] > 0, "from high on his right to low on his left"); assert.ok(Math.abs(along.reduce((sum, v, k) => sum + v * up[k], 0)) < 1e-9);
});

test("every bone goes with exactly one part, or the cut decides", () => {
  const names = ["root", "spine03", "neck01", "head", "clavicle.L", "upperarm02.L", "finger3-1.L", "wrist.R", "upperleg02.L", "toe.R", "lowerleg01.R"];
  for (const what of ["head", "body", "arm", "legs"]) { const parts = partsOf({ what, side: 0 }); assert.equal(parts.length, what === "legs" ? 3 : 2); for (const name of names) { const said = parts.map((one) => one.stays(name)), cuts = said.filter((v) => v === 0).length; if (cuts) assert.ok(cuts === 2 && said.every((v) => v <= 0 || what === "legs"), `${what} ${name}: ${said}`); else assert.equal(said.filter((v) => v === 1).length, 1, `${what} ${name}: ${said}`); } }
});

test("what is cut off falls, comes to lie on the ground and stays there, and goes into no wall", () => {
  const points = [[0, 0.35, 0, 0.09], [0.2, 0.15, 0, 0.06], [-0.2, 0.15, 0, 0.06], [0, 0, 0, 0.12], [0, -0.25, 0, 0.11]], ground = () => 0; for (const [go, spin] of [[[1, 0.5, -0.5], [1, 0, 2]], [[0, 0, 0], [0.4, 0, 0.1]], [[3, 2, 0], [0, 6, 9]]]) {
    const me = createLump({ at: [0, 1.3, 0], points, go, spin }), free = (x) => x < 0.8; let t = 0; for (; t < 9 && !me.asleep; t += 1 / 60) { me.step(1 / 60, ground, free); assert.ok(Number.isFinite(me.at.y) && me.at.x < 0.8001 && me.go.length() < 12); const low = Math.min(...points.map((p) => new Vector3(...p.slice(0, 3)).applyQuaternion(me.turn).add(me.at).y - p[3])); assert.ok(low > -0.12, `${low}`); }
    assert.ok(me.asleep, "it lies still"); assert.ok(t < 6, `${t}`); const lows = points.map((p) => new Vector3(...p.slice(0, 3)).applyQuaternion(me.turn).add(me.at).y - p[3]); assert.ok(Math.min(...lows) > -0.03 && me.at.y < 0.3, `${lows} ${me.at.y}`);
  }
});

test("a shot takes one leg, not both, and nothing where it went into the body", () => {
  const shot = (x, y) => whereCut({ joint, eye, way: to(x, y), one: true }), left = shot(0.1, 0.45), right = shot(-0.1, 0.45); assert.equal(left.what, "leg"); assert.equal(left.side, 0); assert.equal(right.side, 1); assert.equal(left.mid.length, 1); assert.equal(shot(0, 1.25).what, "body"); assert.equal(shot(0, 1.62).what, "head");
  const parts = partsOf({ what: "leg", side: 1 }); assert.equal(parts.length, 2); assert.deepEqual(parts.map((one) => one.stays("foot.R")), [0, 0]); assert.deepEqual(parts.map((one) => one.stays("foot.L")), [1, -1]); assert.deepEqual(parts.map((one) => one.stays("head")), [1, -1]);
});
