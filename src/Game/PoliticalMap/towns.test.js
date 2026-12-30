/*! Open Historia — the towns' names on the one map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/towns.test.js
// (docs/integration/one-map/plan.md, point 7; BUGS.md B-466.) On the list the game ships.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { latOf, lngOf, placeOf } from "./geometry.js";
import { readTowns, TOWNS_FROM, townsAt, townsNamed } from "./towns.js";

const list = readTowns(JSON.parse(readFileSync(new URL("../../../public/maps/towns.json", import.meta.url), "utf8")));
const look = (lng, lat, k, more) => { const [x, y] = placeOf(lng, lat); return townsAt({ x, y, k, width: 1600, height: 900 }, list, more); };
const names = (written) => written.map(({ name }) => name), cross = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const near = (name, lng, lat) => list.names.some((one, at) => one === name && Math.hypot((lngOf(list.x[at]) - lng) * Math.cos((lat * Math.PI) / 180), latOf(list.y[at]) - lat) * 111 < 15);

test("York, Bristol and Dublin are in it, where they are", () => {
  for (const [name, lng, lat] of [["York", -1.08, 53.96], ["Bristol", -2.59, 51.45], ["Dublin", -6.26, 53.35], ["Harrogate", -1.54, 53.99], ["Whitby", -0.61, 54.48], ["Croydon", -0.1, 51.37], ["Los Angeles", -118.24, 34.05], ["Cardiff", -3.18, 51.48]]) assert.ok(near(name, lng, lat), name);
});

test("the names are the English ones", () => {
  for (const [name, lng, lat] of [["Copenhagen", 12.57, 55.68], ["Warsaw", 21.01, 52.23], ["Prague", 14.42, 50.09], ["Vienna", 16.37, 48.21], ["Seville", -5.98, 37.39], ["Cologne", 6.95, 50.94], ["Munich", 11.58, 48.14], ["Kolkata", 88.36, 22.57], ["Osaka", 135.5, 34.69], ["Basra", 47.78, 30.5]]) assert.ok(near(name, lng, lat), name);
  for (const own of ["København", "Warszawa", "Praha", "Wien", "Sevilla", "Köln", "München", "Áth Cliath"]) assert.ok(!near(own, 12.57, 55.68) && !near(own, 21.01, 52.23) && !near(own, 14.42, 50.09) && !near(own, 16.37, 48.21) && !near(own, -5.98, 37.39) && !near(own, 6.95, 50.94) && !near(own, 11.58, 48.14) && !near(own, -6.26, 53.35), own);
  assert.ok(!list.names.some((name) => /[āīūēōḩţ‘’]/.test(name)));
});

test("none from as far off as a whole country; more the nearer he is", () => {
  assert.deepEqual(look(-2.5, 53.4, TOWNS_FROM - 0.1), []);
  const far = names(look(-1.3, 53.9, 2)), close = names(look(-1.3, 53.9, 5)), closer = names(look(-1.1, 54, 12));
  assert.ok(far.includes("Leeds") && !far.includes("Harrogate"), far.join());
  for (const one of ["Leeds", "York", "Bradford", "Harrogate", "Scarborough", "Kingston upon Hull"]) assert.ok(close.includes(one), one);
  assert.ok(closer.includes("York") && closer.includes("Ripon"), closer.join());
});

test("none is over another, or over what stands there already", () => {
  for (const [lng, lat] of [[-0.1, 51.5], [-1.3, 53.9], [-3.7, 40.3], [7.2, 51.4], [139.7, 35.7], [114, 22.6]]) for (const k of [1.5, 2.5, 4, 8, 16, 40]) {
    const taken = [[700, 400, 900, 440], [0, 0, 400, 60]], written = look(lng, lat, k, { taken });
    written.forEach((one, at) => { for (const other of written.slice(at + 1)) assert.ok(!cross(one.box, other.box), `${one.name} and ${other.name}`); for (const box of taken) assert.ok(!cross(one.box, box), one.name); });
  }
});

test("a drag doesn't make names come and go", () => {
  const [x, y] = placeOf(-1.3, 53.9), at = (dx) => new Map(townsAt({ x: x + dx, y, k: 5, width: 1600, height: 900 }, list).map((one) => [one.name, one.x + dx * 5])), here = at(0), there = at(12);
  for (const [name, px] of here) if (px > 260 && px < 1400) assert.ok(there.has(name) && Math.abs(there.get(name) - px) < 0.01, name);
});

test("a region of the same name beside it says it already, and not when it stands far off", () => {
  const [london] = look(-0.1, 51.5, 5).filter(({ name }) => name === "London");
  assert.ok(london);
  assert.ok(!names(look(-0.1, 51.5, 5, { said: new Map([["London", [london.x + 40, london.y + 20]]]) })).includes("London"));
  assert.ok(names(look(-0.1, 51.5, 5, { said: new Map([["London", [london.x + 400, london.y]]]) })).includes("London"));
});

test("only where they are wanted, and none before the list is here", () => {
  assert.ok(look(-1.3, 53.9, 5, { on: (x) => lngOf(x) > -1.2 }).every(({ x }) => x > 800));
  assert.deepEqual(townsAt({ x: 0, y: 0, k: 5, width: 1600, height: 900 }, null), []);
});

test("the towns of a name, the more important first; none for a name the map does not write", () => {
  const [moscow] = townsNamed(list, "moscow"), washington = townsNamed(list, "Washington");
  assert.ok(Math.hypot(moscow[0] - 37.62, moscow[1] - 55.75) < 0.1, moscow.join());
  assert.ok(washington.length > 5 && Math.hypot(washington[0][0] + 77.03, washington[0][1] - 38.9) < 0.1, washington[0].join());
  assert.equal(townsNamed(list, "Birmingham").length, 3);
  assert.deepEqual([townsNamed(list, "Nowhereville"), townsNamed(list, ""), townsNamed(null, "Moscow")], [[], [], []]);
});
