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
// His thigh and shin come in from the front (z), between and against her own two, who stands.
const danced = () => { const bars = legs(false), c = BARS * 8; bars.set([0, 1, -.03, 0, 0, .5, -.02, 0, 0, .05, -.02, 0], c); for (const x of [0, 1]) { bars.set([.1 - x * .2, .95, 0, .085, .1 - x * .2, .5, 0, .06, .1 - x * .2, .5, 0, .065, .1 - x * .2, .08, 0, .045], c + 12 + x * 16); bars.set([.03 + x * .22, .95, .32, -.085, .03 + x * .22, .52, .08 + x * .2, -.065, .03 + x * .22, .52, .08 + x * .2, -.065, .03 + x * .22, .08, .3, -.045], x * 16); } bars.set([0, .5, .15, .8], (BARS * 2 + 11) * 4); return bars; };
test("cloth that his leg pushes along doesn't fray: a corner that is stopped by her own leg and the one beside it stay together", () => {
  const bars = danced(); let far = 0, moved = 0; for (const kind of ["skirt", "coat"]) for (let y = .3; y < .9; y += .02) for (let z = .02; z < .2; z += .03) { let was = null; for (let x = -.25; x < .35; x += .004) { const o = pressed(bars, kind, [x, y, z], [0, 0, 1], [0, 0, 0]); moved = Math.max(moved, Math.hypot(o[0] - x, o[1] - y, o[2] - z)); if (was) far = Math.max(far, Math.hypot(o[0] - was[0], o[1] - was[1], o[2] - was[2])); was = o; } }
  assert.ok(moved > .05, `his leg does push it: ${moved}`); assert.ok(far < .035, `${far}`);
});
test("the outside of a coat's edge stays outside of its facing when both are pushed along", () => {
  const bars = danced(); let n = 0; for (let y = .4; y < .8; y += .05) { const p = [.03, y, .1], out = pressed(bars, "coat", p, [0, 0, 1], [0, 0, 0]), back = pressed(bars, "coat", [p[0], p[1], p[2] - .002], [0, 0, -1], [0, 0, 0]); if (Math.hypot(out[0] - p[0], out[2] - p[2]) < .03) continue; n += 1; assert.ok(Math.hypot(out[0] - back[0], out[1] - back[1], out[2] - back[2]) > .004, `${y}: ${out} ${back}`); } assert.ok(n > 3, `${n}`);
});
