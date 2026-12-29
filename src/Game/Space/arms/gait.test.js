import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { v3 } from "../../../SceneMaker/js/move/math.js";
import { Body, N, SIZE } from "../../../SceneMaker/js/move/rig.js";
import { createSolid } from "../walk/solid.js";
import { buildOf, goes } from "./gait.js";

const SKELETON = JSON.parse(fs.readFileSync(new URL("../../../../public/scene-maker/assets/skeleton.json", import.meta.url), "utf8")), DEGREES = 180 / Math.PI, ROUND = 64;
const way = (a, b) => a.map((v, k) => v - b[k]), forward = (v) => Math.atan2(v[2], -v[1]) * DEGREES, between = (a, b) => Math.acos(Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / Math.hypot(...a) / Math.hypot(...b))) * DEGREES;
// One round of both feet: what the left leg and arm do in it.
const roundOf = (who, speed) => {
  const body = new Body(who).attach(SKELETON[who]), build = buildOf(body), x = new Float64Array(SIZE), to = v3(), at = (name) => [...body.P[N[`${name}.L`]]];
  return Array.from({ length: ROUND }, (_, n) => {
    goes(x, { speed, step: n / ROUND, seconds: 0, luck: 0.5 }, build); body.x.set(x); body.trunk(); for (let k = 0; k < 2; k += 1) { body.handGoal(to, k); body.arm(k, to); body.leg(k); }
    const thigh = way(at("lowerleg01"), at("upperleg01")), shin = way(at("foot"), at("lowerleg01")), upper = way(at("lowerarm01"), at("upperarm01")), lower = way(at("wrist"), at("lowerarm01"));
    return { thigh: forward(thigh), knee: between(thigh, shin), arm: forward(upper), elbow: between(upper, lower), hand: at("wrist")[2] - at("upperarm01")[2], tipped: body.lifted[0] * DEGREES };
  });
};
for (const who of ["her", "him"]) {
  test(`${who}: walking, the leg stood on is all but straight and goes behind them, and the hands swing in front and behind`, () => {
    const round = roundOf(who, 1.2), stood = round.slice(0, Math.round(ROUND * 0.44));
    assert.ok(Math.max(...stood.map((one) => one.knee)) < 24, "a knee stays bent"); assert.ok(Math.min(...round.map((one) => one.thigh)) < -4, "no leg goes behind"); assert.ok(Math.max(...round.map((one) => one.knee)) > 42, "a foot is dragged");
    assert.ok(Math.max(...round.map((one) => one.hand)) > 0.08 && Math.min(...round.map((one) => one.hand)) < -0.08, "the hands don't swing"); assert.ok(Math.max(...round.map((one) => one.elbow)) < 40, "the elbows stick out");
  });
  test(`${who}: nothing jerks from one moment to the next, walking or running`, () => {
    for (const speed of [0.45, 1.2, 2.6, 4.7]) { const round = roundOf(who, speed); for (const part of ["arm", "elbow", "thigh"]) round.forEach((one, n) => { const step = Math.abs(one[part] - round[(n + 1) % ROUND][part]); assert.ok(step < 14, `${part} jumps by ${step.toFixed(1)} at ${speed} m/s, ${n} of ${ROUND}`); }); }
  });
}
test("somebody on a low slab stands on it and not in it, and what is higher or as good as flat counts for nothing", () => {
  const plate = (x, y) => ({ position: Float32Array.from([x, y, 0, x + 4, y, 0, x + 4, y, 4, x, y, 4]), stuff: new Float32Array(16), index: [0, 1, 2, 0, 2, 3] }), solid = createSolid(); for (const [x, y] of [[0, 0.16], [10, 0.004], [20, 0.6]]) solid.add(plate(x, y));
  assert.equal(solid.step(2, 2), 0.16); for (const x of [-1, 5, 12, 22]) assert.equal(solid.step(x, 2), 0);
});
for (const who of ["her", "him"]) test(`${who}: running, they push off with a leg all but straight behind them, fold the heel up under the seat and land with the foot not far ahead`, () => {
  const round = roundOf(who, 4.7), off = round.slice(Math.round(ROUND * 0.2), Math.round(ROUND * 0.36)); assert.ok(off.some((one) => one.knee < 30 && one.thigh < -15), "no straight push off"); assert.ok(Math.max(...round.map((one) => one.knee)) > 95, "the heel stays low"); assert.ok(Math.max(...round.map((one) => one.thigh)) < 60, "the knee goes too high");
  const lands = round[0]; assert.ok(lands.knee > 10 && lands.knee < 32 && lands.thigh < 35, `lands with ${JSON.stringify(lands)}`);
});
for (const who of ["her", "him"]) test(`${who}: walking, a foot comes down on its heel with the toes up, not on the toes`, () => { for (const speed of [0.8, 1.25, 1.6]) { const [lands] = roundOf(who, speed); assert.ok(lands.tipped < -10 && lands.knee < 24, `at ${speed}: ${JSON.stringify(lands)}`); } });
for (const who of ["her", "him"]) test(`${who}: walking, the foot behind leaves the ground tipped up, never past upright`, () => { for (const speed of [0.8, 1.25, 1.6]) { const most = Math.max(...roundOf(who, speed).map((one) => one.tipped)); assert.ok(most > 35 && most < 70, `${most} at ${speed}`); } });
