import assert from "node:assert/strict";
import test from "node:test";
import { besidePlot, cellOf, isPlot, middleOf, plotAt, plotNear, PLOTS_MOST, plotsWithin } from "./plots.js";

const ALL = Array.from({ length: PLOTS_MOST }, (_, at) => at);

test("the sizes of a camp, a town, a city and a world", () => assert.deepEqual([0, 1, 2, 3, 4].map(plotsWithin), [1, 7, 19, 37, 61]));

test("a number is one place, and the rings go outwards, so a colony that grows keeps the plots it had", () => {
  assert.equal(new Set(ALL.map((at) => `${cellOf(at).q},${cellOf(at).k}`)).size, PLOTS_MOST);
  for (const at of ALL) { assert.ok(at < plotsWithin(cellOf(at).ring) && (at === 0 || at >= plotsWithin(cellOf(at).ring - 1)), `${at}`); assert.equal(plotAt(cellOf(at).q, cellOf(at).k), at); }
});

test("neighbours touch, and each is the other's", () => {
  assert.equal(besidePlot(0).length, 6);
  for (const at of ALL) for (const other of besidePlot(at)) { assert.ok(besidePlot(other).includes(at)); const a = middleOf(at), b = middleOf(other); assert.ok(Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - Math.sqrt(3)) < 1e-9); }
});

test("a point on a plot finds it, right up to its edge, and one outside finds none", () => {
  for (const at of ALL) for (let turn = 0; turn < 12; turn += 1) { const mid = middleOf(at, 0.8), a = (turn * Math.PI) / 6; assert.equal(plotNear(mid.x + 0.68 * Math.cos(a), mid.y + 0.68 * Math.sin(a), 0.8), at); }
  assert.equal(plotNear(40, 2, 0.8), -1);
});

test("what isn't a number of a plot is none", () => { for (const at of [-1, 61, 1.5, "3", null, undefined, NaN]) { assert.equal(isPlot(at), false); assert.equal(cellOf(at), null); assert.deepEqual(besidePlot(at), []); } });
