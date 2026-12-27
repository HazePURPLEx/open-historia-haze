import test from "node:test"; import assert from "node:assert/strict"; import { BARS, pressed } from "./press.js";
// Two thighs that go forward from the hips at 60 cm, 8 cm thick, as they lie when somebody sits; or down, as when they stand.
const legs = (sits) => { const bars = new Float32Array(4000); for (const [k, x] of [[0, .09], [1, -.09]]) { const i = BARS * 8 + 12 + k * 16; bars.set([x, .6, 0, .08, ...(sits ? [x, .6, .42] : [x, .18, 0]), .06], i); } return bars; }, put = (bars, kind, p) => pressed(bars, kind, p, [0, -1, 0], [0, 0, 0]);
test("cloth under the thighs of somebody who sits lies on the seat, not in it", () => {
  for (const kind of ["cloth", "skirt", "coat"]) { const o = put(legs(true), kind, [0, .50, .21]); assert.ok(o[1] > .555 && o[1] < .575, `${kind}: ${o}`); }
});
test("what hangs far down in front of the seat hangs on, and so does everything on somebody who stands", () => {
  assert.ok(Math.abs(put(legs(true), "cloth", [0, .35, .21])[1] - .35) < 1e-3); assert.ok(Math.abs(put(legs(true), "cloth", [0, .50, .60])[1] - .50) < 1e-3); assert.ok(Math.abs(put(legs(false), "cloth", [0, .40, .30])[1] - .40) < 1e-3);
});
test("with one thigh over the other, legs crossed or on one's side, cloth lies on the lower one's level and not up in it", () => {
  const bars = legs(true), i = BARS * 8 + 12; bars[i + 1] = bars[i + 5] = .76;
  for (const kind of ["cloth", "skirt", "coat"]) { assert.ok(Math.abs(put(bars, kind, [-.09, .56, .21])[1] - .56) < .01, kind); const o = put(bars, kind, [-.09, .50, .21]); assert.ok(o[1] > .555 && o[1] < .575, `${kind}: ${o}`); }
});
