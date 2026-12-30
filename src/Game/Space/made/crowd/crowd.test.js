import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { createMind } from "./mind.js";
import { clipsFor } from "./moves.js";
import { placeOfCity } from "./ofCity.js";
import liss from "./peoples/liss.js";
import { createPlace } from "./place.js";

const file = fs.readFileSync(new URL("../../../../../public/space-age/made/crowd-liss.bin", import.meta.url)), head = JSON.parse(file.subarray(4, 4 + file.readUInt32LE(0))), looks = head.looks.map((one) => ({ ...one, moves: head.moves[one.moves] })), T = Math.PI;
const crossing = () => createPlace({ points: [[0, 0, 0, 4], [60, 0, 0], [-60, 0, 0], [0, 0, 60], [0, 0, -60]], ways: [[0, 1, 8], [0, 2, 8], [0, 3, 6], [0, 4, 6]], spots: [{ x: 30, z: -4.5, turn: T, does: "seat" }, { x: -30, z: 4.4, turn: T, does: "view" }, { x: 20, z: 3.4, turn: T, does: "talk", ring: 1 }, { x: 20, z: 4.4, turn: 0, does: "talk", ring: 1 }, { x: 58, z: 0, turn: T / 2, does: "door" }, { x: 2, z: -40, turn: T / 2, does: "tram" }], solids: [{ x: 30, z: -5.2, w: 1, d: 0.5, turn: 0 }, { x: 12, z: 0, r: 0.8 }], trams: [{ round: 20, from: 10, to: 20, doors: [{ x: 3.4, z: -40, turn: T / 2 }] }] });
const lives = (place, many, seconds) => { const mind = createMind({ place, people: liss, looks, most: many, hour: 16 }), seen = new Set(), him = { x: 0, y: 0, z: 30 }; mind.many(many); for (let n = 0; n < seconds * 30; n += 1) { him.z = 30 - ((n / 30) % 60); mind.step(1 / 30, him); for (const one of mind.list) { seen.add(`${one.state}:${one.spot?.does || ""}`); if (one.away || n % 10) continue; assert.ok(Number.isFinite(one.x + one.z + one.rowA + one.turn)); assert.ok(place.paved(one.x, one.z, -0.35) || (one.spot && place.onLeg(one.spot, one.x, one.z)), `${one.state} off the ways at ${one.x}, ${one.z}`); if (one.state === "go") assert.ok(place.free(one.x, one.z, 0.1), `in something solid at ${one.x}, ${one.z}`); } } return { mind, seen }; };

test("nobody leaves the ways or walks through what is solid, and each spot is used", () => { const place = crossing(); assert.deepEqual(place.wrong, []); const { seen } = lives(place, 40, 120); for (const state of ["does:seat", "does:view", "does:talk", "does:tram", "leg:door", "leg:aboard"]) assert.ok(seen.has(state), state); });
test("a spot is for one, whoever is there only once is there once, and all of them can go again", () => { const place = crossing(), { mind } = lives(place, 60, 20), held = mind.list.filter((one) => one.spot && place.spots.includes(one.spot)); assert.equal(new Set(held.map((one) => one.spot)).size, held.length); for (const [name, most] of Object.entries(liss.once)) assert.ok(mind.list.filter((one) => looks[one.which].name === name).length <= most); mind.many(0); assert.equal(mind.list.length, 0); assert.ok(place.spots.every((one) => !one.who)); });
test("a huge city's floors, ways, places and trams become a place", () => {
  const city = { floors: [{ name: "square", at: [0, 0], r: 24 }], ways: [{ walk: true, wide: 9, along: [[0, 0, -20], [4, 0, -60], [10, 0, -120]] }], places: [{ what: "seat", at: [8, 8], turn: 0 }, { what: "talk", at: [-8, 0], turn: 0 }, { what: "talk", at: [-8, -1], turn: T }, { what: "behind", at: [10, -6], turn: 0 }], trams: [{ along: [[27, 0, 90], [27, 0, 0], [27, 0, -90]], every: 90, speed: 6, halts: 0.5 }] }, besides = (x, z) => Math.min(Math.hypot(x, z) - 24.8, z < -20 && z > -121 ? Math.abs(x - 5) - 9 : 1e9), clear = (x, z, r) => { const d = Math.hypot(x, z); return d < 2 + r && d > 0 ? { x: (x / d) * (2 + r), z: (z / d) * (2 + r) } : d ? { x, z } : { x: 2 + r, z }; };
  const place = placeOfCity({ city, besides, clear }); assert.deepEqual(place.wrong, []); assert.ok(place.edges.length > 40); assert.ok(place.by.stall && place.by.aboard); assert.equal(new Set(place.by.talk.map((one) => one.ring)).size, 1); assert.ok(place.free(0, 6) && !place.free(1, 1)); lives(place, 60, 40);
});

// A long street with a club that opens in the evening and a seller shut in behind a stall.
const long = () => createPlace({ points: Array.from({ length: 61 }, (_, n) => [0, 0, -n * 25, 0]), ways: Array.from({ length: 60 }, (_, n) => [n, n + 1, 10]), spots: [...Array.from({ length: 12 }, (_, n) => ({ x: 3 + (n % 3) * 0.5, y: 0, z: -40 - n, turn: 0, does: "dance", hours: [18, 5] })), { x: 9.2, y: 0, z: -60, turn: -Math.PI / 2, does: "stall" }], solids: [{ x: 7.6, z: -60, w: 0.8, d: 3, turn: 0 }] });
const clips = Object.fromEntries(Object.entries(clipsFor("her")).map(([name, { row, many, ...clip }], n) => [name, { ...clip, many, from: n * 80 }])), LOOKS = [0, 1, 2].map((n) => ({ name: `liss-${n}`, kind: "liss", tall: 1, moves: { clips } }));
test("people keep to the part of a long street where he is, and are round him at once when he comes out elsewhere", () => {
  const mind = createMind({ place: long(), people: liss, looks: LOOKS, most: 200, hour: 12 }), him = { x: 0, y: 0, z: -100, turn: 0 }, close = () => mind.list.filter((one) => !one.away && Math.abs(one.z - him.z) < 260).length;
  mind.many(200, him); assert.ok(close() > 150); mind.comes(Object.assign(him, { z: -1200 })); assert.ok(close() > 150, String(close()));
  for (let n = 0; n < 600; n += 1) { him.z += 0.6; mind.step(1 / 10, him); } assert.ok(close() > 130, String(close()));
});
test("a place is used only while it is open, and who is shut in behind a stall stays there", () => {
  const at = (hour) => { const mind = createMind({ place: long(), people: liss, looks: LOOKS, most: 120, hour }), him = { x: 0, y: 0, z: -60, turn: 0 }; mind.many(120, him); for (let n = 0; n < 900; n += 1) mind.step(1 / 10, him); return mind; };
  assert.equal(at(12).list.filter((one) => one.spot?.does === "dance").length, 0); const evening = at(21); assert.ok(evening.list.filter((one) => one.spot?.does === "dance" && one.state === "does").length > 3); assert.equal(evening.list.filter((one) => one.spot?.post && one.x === 9.2).length, 1);
});
