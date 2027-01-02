/*! Open Historia — his people on the map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/alive/standing.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { placeOf, WORLD_KM } from "../geometry.js";
import { along, arcOf, seaWay, sunOf, darkAt } from "./moving.js";
import { faceUnder, standing } from "./standing.js";

const at = (id, kind, lng, lat) => { const [x, y] = placeOf(lng, lat); return { id, name: id, kind, x, y }; };
const people = [at("mum", "close", -1.55, 53.8), at("me", "you", -0.1, 51.5), at("rival", "enemy", -0.12, 51.51), at("far", "friend", 139.7, 35.7)];
const view = (k, lng = 0, lat = 50) => { const [x, y] = placeOf(lng, lat); return { x, y, k, width: 1400, height: 800 }; };

test("a town is one face from far off, his own on top, and they part as he goes nearer", () => {
  const far = standing(view(0.04), people), near = standing(view(1, 0, 52.5), people.slice(0, 2));
  assert.equal(far.length, 2);
  assert.deepEqual(far[0].rows.map(({ id }) => id), ["me", "rival", "mum"]);
  assert.equal(near.length, 2);
});
test("nobody is lost in a group, and a press finds the face", () => {
  const marks = standing(view(0.04), people);
  assert.equal(marks.flatMap(({ rows }) => rows).length, people.length);
  assert.equal(faceUnder(marks, [marks[1].x + 4, marks[1].y]), marks[1]);
  assert.equal(faceUnder(marks, [5, 5]), null);
});
test("they stand on the turn of the world he looks at", () => {
  const [x, y] = placeOf(175, 36), [mark] = standing({ x: x - WORLD_KM, y, k: 0.1, width: 1400, height: 800 }, [people[3]]);
  assert.ok(mark.x > 0 && mark.x < 1400);
});
test("a way begins and ends where it should, and goes the short way over the Pacific", () => {
  const way = arcOf([139.7, 35.7], [-118.2, 34]), [x0] = along(way, 0), [x1] = along(way, 1);
  assert.ok(Math.abs(x0 - placeOf(139.7, 0)[0]) < 1);
  assert.ok(Math.abs(x1 - (placeOf(-118.2, 0)[0] + WORLD_KM)) < 1);
  assert.ok(along(seaWay([[0, 0], [10, 0], [20, 5]]), 0.5).every(Number.isFinite));
});
test("it is dark at midnight and light at noon, and the far north has no night in June", () => {
  const noon = sunOf("2016-03-20", 12);
  assert.equal(darkAt(noon, 0, 0), 0);
  assert.equal(darkAt(noon, 180, 0), 1);
  assert.equal(darkAt(sunOf("2016-06-21", 0), 0, 80), 0);
});
test("a face with something of his at its foot stands higher, so that both are seen", () => {
  const [plain] = standing(view(1), [people[1]]), [over] = standing(view(1), [people[1]], { things: [{ x: people[1].x, y: people[1].y }] }), [away] = standing(view(1), [people[1]], { things: [{ x: people[1].x + 200, y: people[1].y }] });
  assert.ok(over.y < plain.y); assert.equal(over.x, plain.x); assert.equal(away.y, plain.y);
});
