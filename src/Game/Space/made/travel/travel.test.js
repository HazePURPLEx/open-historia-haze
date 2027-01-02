/*! Open Historia — the way down from space: that he comes where he is meant to, and never through anything © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { Quaternion, Vector3 } from "three";
import { createDive, overBall } from "./dive.js";
import { createWayIn, GLIDES, SETS, WHOLE } from "./glide.js";
import { CLOSED, CLOSES, GLOWS } from "./phases.js";

const out = (lng, lat) => new Vector3(Math.sin((lng * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180), Math.sin((lat * Math.PI) / 180), Math.cos((lng * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180));
test("he flies down to the place from anywhere over the world, and never into it", () => {
  const to = out(-111, 36), r = 1000; for (const [lng, lat, high] of [[-111, 36, 400], [-111, 38, 60], [69, -36, 700], [-20, 80, 300], [150, -60, 1500], [-111, -88, 200]]) {
    const at = out(lng, lat).multiplyScalar(r + high), way = createDive({ at, turn: new Quaternion(), r, to }); assert.ok(way.where(0).distanceTo(at) < 1e-6, "it begins where he is");
    assert.ok(way.where(way.whole).normalize().angleTo(to) < 0.01, `${lng}, ${lat}: over the place`); assert.ok(way.lead >= 2.5 && way.lead < 7);
    let last = way.now(0), most = 0; for (let t = 0; t <= way.whole; t += 1 / 60) { const now = way.now(t); assert.ok(now.at.length() > r * 1.005, `${lng}, ${lat} at ${t.toFixed(2)}: over the ground`); most = Math.max(most, now.turn.angleTo(last.turn) * 60); assert.ok(Number.isFinite(now.quick)); last = now; } assert.ok(most < 6, `${lng}, ${lat}: he turns ${most.toFixed(2)} a second`);
  }
});
test("over a ball, also to the other side of it", () => { const a = out(10, 20), b = a.clone().negate(); for (const k of [0, 0.3, 0.5, 1]) assert.ok(Math.abs(overBall(a, b, k).length() - 1) < 1e-6); assert.ok(overBall(a, out(50, 10), 1).distanceTo(out(50, 10)) < 1e-6); });
test("he glides down on to the pad without a jump, and stands there as he is meant to", () => {
  for (const turn of [0, 1.2, -2.5]) {
    const way = createWayIn({ x: -96, y: 1.5, z: 66, turn }); let last = way.now(0, 2); assert.ok(last.at.y > 1000 && last.quick > 100 && last.legs === 0);
    for (let t = 1 / 60; t <= WHOLE; t += 1 / 60) { const now = way.now(t, 2); assert.ok(now.at.distanceTo(last.at) < 9, `${t}`); assert.ok(now.at.y >= 3.4999, `${t}: ${now.at.y}`); assert.ok(now.at.y <= last.at.y + 1e-6, "never up again"); for (const key of ["heading", "pitch", "bank"]) assert.ok(Math.abs(now[key] - last[key]) < 0.03, `${key} at ${t.toFixed(2)}: ${last[key]} to ${now[key]}`); last = now; }
    assert.ok(last.at.distanceTo(new Vector3(-96, 3.5, 66)) < 1e-6); assert.equal(last.heading, turn); assert.equal(last.legs, 1); assert.ok(Math.abs(last.pitch) < 1e-6 && Math.abs(last.bank) < 1e-6);
  }
  assert.ok(GLIDES + SETS < WHOLE);
});
test("the glow comes before the clouds, and they close after both", () => { assert.ok(GLOWS < CLOSES && CLOSES < CLOSED); });
