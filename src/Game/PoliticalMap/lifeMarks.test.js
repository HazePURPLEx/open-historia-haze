/*! Open Historia — his people and places on the flat Political map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/lifeMarks.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { placeOf } from "./geometry.js";
import { CITY, CLOSE, lifeAt, lifeBoxes, lifeClose, lifeUnder, lookOf } from "./lifeMarks.js";

// As `lifeOn` gives them, with the region written by hand: [id, its name's place, whose].
const LONDON = { id: "london", holder: "United Kingdom", at: placeOf(-0.1, 51.5) }, SOUTH = { id: "south-east", holder: "United Kingdom", at: placeOf(-0.8, 51.1) }, MILAN = { id: "lombardy", holder: "Italy", at: placeOf(9.6, 45.6) };
const at = (kind, look, name, lng, lat, region = LONDON, count = 1) => { const [x, y] = placeOf(lng, lat); return { kind, look, id: name, name, x, y, where: "", detail: "", count, region }; };
const THINGS = [at("home", "home", "Hackney room", -0.057, 51.545), at("home", "home", "Mayfair flat", -0.148, 51.51), at("home", "tower", "Marsh Tower", -0.08, 51.515), at("vehicle", "car", "Bentley", -0.147, 51.51), at("vehicle", "", "Van", -0.1, 51.45), at("business", "cafe", "Corner cafe", -0.12, 51.53), at("robot", "robots", "Working robots", -0.1, 51.5, LONDON, 3), at("home", "warehouse", "Reading unit", -0.97, 51.45, SOUTH), at("home", "home", "Milan flat", 9.19, 45.46, MILAN)];
const PEOPLE = [at("people", "", "Katya Voronova", -0.123, 51.53), at("friend", "", "Harriet Penrose", -0.22, 51.47)];
const over = (lng, lat, k, more = {}) => { const [x, y] = placeOf(lng, lat); return { x, y, k, width: 1366, height: 850, ratio: 1, named: [], ...more }; };
const LIFE = [...THINGS, ...PEOPLE], names = (marks) => marks.flatMap((one) => one.rows.map((row) => row.name)).sort();
const apart = (marks) => { const boxes = marks.map((one) => lifeBoxes([one])[0]); for (const [n, a] of boxes.entries()) for (const b of boxes.slice(n + 1)) assert.ok(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1], "not on each other"); };

test("from far off with no country open, nothing of his is written on the map", () => {
  assert.equal(lifeAt(over(0, 50, 0.05), { life: LIFE }).length, 0);
});
test("a country: one label a region, three kinds at most, most first, with how many; nobody he only knows", () => {
  const marks = lifeAt(over(-0.5, 51.3, 1), { life: LIFE, land: "United Kingdom" });
  assert.deepEqual(marks.map((one) => one.kinds), [[["robots", 3], ["home", 2], ["car", 2]], [["warehouse", 1]]]);
  assert.deepEqual(names(marks), THINGS.filter((one) => one.region !== MILAN).map((one) => one.name).sort(), "all of it is in the lists, and only what is in this country");
  apart(marks);
});
test("two regions with no room for a label each share one", () => {
  // (Twelve of them within a few pixels: some find room beside the others, and the rest go into the one next to them.)
  const crowd = Array.from({ length: 12 }, (_, n) => at("home", "home", `Home ${n}`, n / 40, 51.5, { ...LONDON, id: `region-${n}`, at: placeOf(n / 40, 51.5) })), marks = lifeAt(over(0, 51.3, 0.12), { life: crowd, land: "United Kingdom" });
  assert.ok(marks.length > 1 && marks.length < 12);
  assert.equal(names(marks).length, 12, "nothing is left out");
  apart(marks);
});
test("close by: each on its own spot, those too near to part one number; his robots have their own badge, and people only show in a city", () => {
  const far = lifeAt(over(-0.1, 51.5, CLOSE), { life: LIFE }), near = lifeAt(over(-0.1, 51.5, CITY), { life: LIFE }), right = lifeAt(over(-0.1, 51.5, 22), { life: LIFE });
  assert.ok(far.length < 6 && far.some((one) => one.rows.length > 1));
  assert.ok(!names(far).includes("Working robots") && !names(far).includes("Katya Voronova") && names(near).includes("Katya Voronova"));
  assert.ok(right.length > far.length && right.some((one) => one.name === "Hackney room"));
  assert.ok(right.some((one) => names([one]).join() === "Bentley,Mayfair flat"), "a car at a home of his stands with it");
  apart(near); apart(right);
  assert.equal(lifeClose(over(0, 50, CLOSE - 0.1)), false);
});
test("a mark stands clear of him and of a place's name, and what it covers is told with its name", () => {
  const [x, y] = placeOf(-0.1, 51.5), named = [{ x, y, half: 40, size: 14 }], marks = lifeAt(over(-0.1, 51.5, 8, { named }), { life: LIFE, him: { x, y } });
  for (const [left, top, right, bottom] of marks.map((one) => lifeBoxes([one])[0])) assert.ok(right <= 683 - 8 || left >= 683 + 8 || bottom <= 425 - 8 || top >= 425 + 8, "not on him");
  const written = marks.find((one) => one.name);
  assert.equal(lifeBoxes([written]).length, 2, "so that nothing is drawn over the name (BUGS.md B-462)");
});
test("something at sea, in no region, has a label where it is", () => {
  const boat = at("vehicle", "boat", "Ellie Jay", -4, 48.9, null), [mark] = lifeAt(over(-4, 49, 1), { life: [boat] });
  assert.deepEqual(mark.kinds, [["boat", 1]]);
});
test("a press finds the mark, a wide label too, and nothing where there is none", () => {
  const [mark] = lifeAt(over(9.6, 45.6, 1), { life: [...THINGS.slice(-1), at("business", "lab", "Milan lab", 9.2, 45.5, MILAN)] });
  assert.equal(lifeUnder([mark], [mark.x + mark.w / 2, mark.y]), mark);
  assert.equal(lifeUnder([mark], [mark.x + 60, mark.y]), null);
});
test("the icon: by its look, else its kind; a vehicle is counted with the cars", () => {
  assert.deepEqual([lookOf({ kind: "home", look: "island" }), lookOf({ kind: "home", look: "" }), lookOf({ kind: "vehicle" }), lookOf({ kind: "robot" }), lookOf({ kind: "none" })], ["island", "home", "car", "robots", "people"]);
});
test("a supplier he has met is on the map as soon as their country is open, and by themselves close by", () => {
  const life = [...PEOPLE, at("people", "supplier", "Samira Benyaz", 9.1, 45.5, MILAN)];
  assert.deepEqual(lifeAt(over(9.1, 45.5, 1), { life, land: "Italy" }).map((one) => one.kinds), [[["supplier", 1]]]);
  assert.deepEqual(lifeAt(over(9.1, 45.5, 3), { life, land: "Italy" }).map((one) => one.name), ["Samira Benyaz"]);
  assert.equal(lifeAt(over(9.1, 45.5, 0.05), { life }).length, 0);
});
