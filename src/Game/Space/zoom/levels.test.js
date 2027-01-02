/*! Open Historia — tests of the zoom's sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { EDGE, regionAt, SUN } from "../../../runtime/space/age/galaxyShape.js";
import { inGalaxy, landing, ln, nearHome, outwards, wholeWorld } from "./levels.js";

const WHOLE = ln(150000);

test("scrolling out from anywhere in the galaxy stays there, and only comes to its middle as all of it is seen", () => {
  for (const at of [{ x: -47840, y: -15 }, { x: 3154, y: 4497 }, { x: 0, y: SUN.y }, { x: 20000, y: 38000 }]) {
    for (const was of [1, 80, 900, 12000]) {
      for (const next of [was * 1.4, was * 2]) assert.deepEqual(outwards(at, ln(was), ln(next), WHOLE), at);
      let far = Math.hypot(at.x, at.y + 2500); for (let l = ln(was); l <= WHOLE; l += 0.1) { const to = outwards(at, ln(was), l, WHOLE), left = Math.hypot(to.x, to.y + 2500); assert.ok(left <= far + 1e-6); far = left; }
      const end = outwards(at, ln(was), WHOLE, WHOLE); assert.ok(Math.abs(end.x) < 1e-6 && Math.abs(end.y + 2500) < 1e-6);
      // (The picture is a little behind the wheel: nearer than he began, he is still where he was.)
      assert.deepEqual(outwards(at, ln(was), ln(was) - 1, WHOLE), at);
    }
  }
  const done = outwards({ x: 0, y: -2500 }, WHOLE, WHOLE, WHOLE); assert.deepEqual(done, { x: 0, y: -2500 });
});

test("the view never leaves the galaxy: a spot past the edge is the last of the galaxy on the way there", () => {
  assert.deepEqual(inGalaxy(1200, -300), { x: 1200, y: -300 }); assert.deepEqual(inGalaxy(0, 0), { x: 0, y: 0 });
  for (let round = 0; round < 360; round += 7) for (const out of [54000, 90000, 218000, 5e6]) {
    const x = out * Math.cos(round * Math.PI / 180), y = out * Math.sin(round * Math.PI / 180), to = inGalaxy(x, y), far = Math.hypot(to.x, to.y);
    assert.ok(regionAt(to.x, to.y), `${round} ${out}`); assert.ok(far > EDGE * 0.92 && far < EDGE * 1.08); assert.ok(Math.abs(to.x * y - to.y * x) < 1e-3 * out * out);
  }
});

test("to a world others live on he comes nearer than to all of it, and never so near that its ground begins", () => {
  for (const r of [0.0003, 0.0012]) { assert.ok(nearHome(r) < wholeWorld(r) / 2); assert.ok(nearHome(r) > landing(r) * 1.5, "where the haze and the ground come in (zoomView.js, `close`)"); }
});
