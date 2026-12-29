import test from "node:test";
import assert from "node:assert/strict";
import { ODD_SUNS } from "../zoom/oddSuns.js";
import { heavensOf } from "./heavens.js";
import { paintHeavens } from "./heavensOn.js";
import { createOddSky } from "./oddSky.js";

const BARS = { air: 0.3, warmth: 0.6, water: 0.2, life: 0 }, over = (place) => paintHeavens(heavensOf(place, BARS), { fine: 64 });
test("over the ground of two stars that touch, those two are drawn, and no round sun is", () => {
  const painted = over("p:r165-3:2"), ground = painted.code(), space = painted.code(0, false);
  assert.ok(painted.odd); assert.match(ground, /texture2D\(skOdd/); assert.match(ground, /if\(n==0\)\{disc=0\./);
  // (Round his ship fly/star.js draws them: there the sky has only their glow.)
  assert.doesNotMatch(space, /skOdd/); assert.match(space, /if\(n==0\)\{disc=0\./); for (const code of [ground, space]) assert.ok(!code.includes("${")); painted.dispose();
});
test("a plain sun stays as it was", () => { const painted = over("mars"), code = painted.code(); assert.equal(painted.odd, null); assert.doesNotMatch(code, /skOdd|disc=0\./); assert.ok(!code.includes("${")); painted.dispose(); });
test("each kind of star that isn't round has its brightness in the sky", async () => {
  for (const look of Object.keys(ODD_SUNS)) { const sky = createOddSky({ look, wide: 0.05 }); let drawn = 0; const { PerspectiveCamera, Vector3 } = await import("three"), renderer = { getDrawingBufferSize: (v) => v.set(1280, 720), getRenderTarget: () => null, setRenderTarget() {}, setClearColor() {}, render() { drawn += 1; } }, camera = new PerspectiveCamera(60, 16 / 9);
    sky.before(renderer, camera, new Vector3(0, 0, -1), 1); assert.ok(sky.own.skOddAt.value.z > 1, look); assert.equal(drawn, 1); sky.before(renderer, camera, new Vector3(0, 0, -1), 1); assert.equal(drawn, 1, "the same moment isn't drawn twice"); sky.before(renderer, camera, new Vector3(0, 0, 1), 2); assert.equal(drawn, 1); assert.equal(sky.own.skOddAt.value.w, 0, "behind him there is nothing"); sky.dispose(); }
});
