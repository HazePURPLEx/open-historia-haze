/*! Open Historia — his people and places on the flat Political map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/lifeMarks.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { placeOf } from "./geometry.js";
import { lifeAt, lifeBoxes, lifeUnder } from "./lifeMarks.js";

const at = (kind, name, lng, lat) => { const [x, y] = placeOf(lng, lat); return { kind, name, x, y, where: "", detail: "" }; };
const LIFE = [at("home", "Rented room", -0.057, 51.545), at("people", "Katya Voronova", -0.123, 51.53), at("people", "Valeria Thorne", -0.126, 51.494), at("friend", "Harriet Penrose", -0.22, 51.47), at("people", "Livia Marchetti", 9.19, 45.46)];
const over = (lng, lat, k, more = {}) => { const [x, y] = placeOf(lng, lat); return { x, y, k, width: 1366, height: 850, ratio: 1, named: [], ...more }; };
const holderAt = (x) => (x > 500 ? "Italy" : "United Kingdom");

test("one who is alone has an icon and a name; those too close to part are one mark with how many", () => {
  const marks = lifeAt(over(0, 50, 0.5), { life: LIFE });
  assert.deepEqual(marks.map((one) => one.rows.length).sort(), [1, 4]);
  assert.equal(marks.find((one) => one.rows.length === 1).name, "Livia Marchetti");
  assert.equal(marks.flatMap((one) => one.rows).length, LIFE.length, "nobody is left out");
});
test("in a country he has open, only who is there; from far off with none open, nobody", () => {
  assert.deepEqual(lifeAt(over(0, 50, 0.5), { life: LIFE, land: "Italy", holderAt }).flatMap((one) => one.rows.map((row) => row.name)), ["Livia Marchetti"]);
  assert.equal(lifeAt(over(0, 50, 0.05), { life: LIFE }).length, 0);
});
test("a mark stands clear of him, of a place's name and of the others", () => {
  const [x, y] = placeOf(-0.1, 51.5), named = [{ x, y, half: 40, size: 14 }], view = over(-0.1, 51.5, 0.9, { named }), [mark, ...more] = lifeAt(view, { life: LIFE.slice(0, 4), him: { x, y } });
  assert.equal(more.length, 0);
  const [[left, top, right, bottom]] = lifeBoxes([mark]);
  assert.ok(right <= 683 - 8 || left >= 683 + 8 || bottom <= 425 - 8 || top >= 425 + 8, "not on him");
  const near = lifeAt(over(-0.1, 51.5, 3), { life: LIFE.slice(0, 4), him: null });
  for (const [n, one] of near.entries()) for (const other of near.slice(n + 1)) assert.ok(Math.hypot(one.x - other.x, one.y - other.y) >= 2 * one.r, "not on each other");
});
test("a press finds the mark, and nothing where there is none", () => {
  const [mark] = lifeAt(over(9.19, 45.46, 0.5), { life: LIFE.slice(4) });
  assert.equal(lifeUnder([mark], [mark.x + 4, mark.y]), mark);
  assert.equal(lifeUnder([mark], [mark.x + 40, mark.y]), null);
});
