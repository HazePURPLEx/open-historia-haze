import assert from "node:assert/strict";
import test from "node:test";
import { CITIES } from "../../runtime/turf/areas.js";
import { cellsOf, namesOf } from "./turfOver.js";

// (Figtree's bold letters are a little over half as wide as they are high.)
const pen = () => { const g = { font: "", measureText: (text) => ({ width: text.length * 0.55 * Number(/(\d+)px/.exec(g.font)[1]) }) }; return g; };
const boxes = (names) => names.map(({ x, y, wide, lines, size }) => [x - wide / 2, y - (lines.length * size) / 2, x + wide / 2, y + (lines.length * size) / 2]);
const touching = (rows) => rows.some((a, n) => rows.slice(n + 1).some((b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]));

test("every part of a city has its name at the closeness its map opens at, none over another (B-554)", () => {
  for (const city of CITIES) {
    const cells = cellsOf(city), xs = cells.map((cell) => cell.x), k = 690 / (Math.max(...xs) - Math.min(...xs));
    const names = namesOf(pen(), city, k);
    assert.deepEqual(names.map(({ id }) => id).sort(), cells.map(({ id }) => id).sort(), city.id);
    assert.equal(touching(boxes(names)), false);
  }
});

test("a name doesn't lie under his own mark", () => {
  const city = CITIES[0], cells = cellsOf(city), xs = cells.map((cell) => cell.x), k = 690 / (Math.max(...xs) - Math.min(...xs));
  const at = cells.find((cell) => cell.id === "hackney"), names = namesOf(pen(), city, k, { x: at.mid, y: at.y });
  const his = names.find(({ id }) => id === "hackney");
  assert.ok(his); assert.equal(touching([...boxes([his]), [at.mid * k - 6, at.y * k - 6, at.mid * k + 6, at.y * k + 6]]), false);
});
