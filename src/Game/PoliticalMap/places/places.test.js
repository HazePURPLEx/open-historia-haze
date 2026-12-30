import assert from "node:assert/strict";
import test from "node:test";
import { placeOf, scaleOfZoom, WORLD_KM } from "../geometry.js";
import { TILE_KM } from "../plots/findPlots.js";
import { farSaid, inTown } from "./inTown.js";
import { laidOut, markersAt, markerUnder } from "./placeMarks.js";
import { placesIn, placesOn } from "./placesIn.js";

const point = (name, is, finer, u, v, rank = 1) => ({ kind: 1, name, class: is, subclass: finer, rank, lines: [[u, v]] });

test("a tile's places: those with a name and a kind of their own, each on the one tile it is in", () => {
  const got = placesIn([point("Barclays", "bank", "bank", 0.2, 0.2), point("", "bar", "bar", 0.3, 0.3), point("Dr Bell", "doctors", "doctors", 0.3, 0.3), point("Over the edge", "bar", "bar", 1.01, 0.5), { ...point("ペプ", "bar", "bar", 0.4, 0.4), "name:en": "Pepe" }]);
  assert.deepEqual(got.map(({ name, kind }) => [name, kind]), [["Barclays", "bank"], ["Pepe", "bar"]]);
});
test("on the map each is where its tile is, and one with two doors is there once", () => {
  const places = placesIn([point("Tesco", "grocery", "supermarket", 0.5, 0.5), point("Tesco", "grocery", "supermarket", 0.503, 0.5), point("Tesco", "grocery", "supermarket", 0.9, 0.5)]), on = placesOn([{ x: 8190, y: 5446, places }]);
  assert.equal(on.length, 2);
  assert.ok(Math.abs(on[0].x - (8190.5 * TILE_KM - WORLD_KM / 2)) < 1e-9);
  assert.notEqual(on[0].id, on[1].id);
});
test("only the places of the town he is in, the nearest first", () => {
  const cities = [{ name: "London", lng: -0.1276, lat: 51.5072 }, { name: "Watford", lng: -0.396, lat: 51.656 }], him = { lng: -0.0553, lat: 51.545 };
  const one = (name, lng, lat) => { const [x, y] = placeOf(lng, lat); return { name, x, y }; };
  const { town, list } = inTown([one("Far pub", -0.12, 51.51), one("Watford bank", -0.39, 51.655), one("Near pub", -0.056, 51.5455)], cities, him);
  assert.equal(town, "London"); assert.deepEqual(list.map(({ name }) => name), ["Near pub", "Far pub"]);
  assert.ok(Math.abs(list[1].far - 5.95) < 0.2); assert.ok(Math.abs(list[1].lat - 51.51) < 1e-6);
  assert.deepEqual(inTown([one("Near pub", 0, 0)], cities, null), { town: "", list: [] });
  assert.equal(farSaid(0.083), "80 m"); assert.equal(farSaid(0.001), "10 m"); assert.equal(farSaid(1.24), "1.2 km");
});
test("no picture lies on another nor on him, the rest are dots, and the open one and the one he is at always have theirs", () => {
  const k = scaleOfZoom(16), list = Array.from({ length: 300 }, (_, n) => ({ id: `p${n}`, name: `Place ${n}`, kind: ["food", "bank", "shop"][n % 3], rank: n, x: ((n * 37) % 100) * 0.01, y: ((n * 61) % 97) * 0.008 }));
  const marks = laidOut(list, k, { keep: [[0.5, 0.4]], open: "p297", here: "p294" }), icons = marks.filter(({ icon }) => icon);
  assert.equal(marks.length, 300); assert.ok(icons.length > 20 && icons.length < 300);
  for (const id of ["p297", "p294"]) assert.ok(icons.some(({ one }) => one.id === id));
  const free = icons.filter(({ one }) => !["p297", "p294"].includes(one.id));
  for (const a of free) { assert.ok(Math.abs(a.one.x - 0.5) * k >= 17 || Math.abs(a.one.y - 0.4) * k >= 17); for (const b of free) if (a !== b) assert.ok(Math.abs(a.one.x - b.one.x) * k >= 33.9 || Math.abs(a.one.y - b.one.y) * k >= 33.9); }
  assert.ok(laidOut(list, scaleOfZoom(15), {}).every(({ icon }) => icon), "from further off the crowd is left out");
});
test("a marker of his is pressed on its pin, on whatever turn of the world he looks at", () => {
  const view = { x: WORLD_KM + 10, y: 0, k: 1, width: 800, height: 600 }, marks = markersAt(view, [{ id: "a", name: "Here", colour: "gold", x: 10, y: 0 }]);
  assert.deepEqual([marks[0].x, marks[0].y, marks[0].name], [400, 300, "Here"]);
  assert.equal(markerUnder(marks, [400, 280]).id, "a"); assert.equal(markerUnder(marks, [400, 320]), null);
});
