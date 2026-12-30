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

// A square with four streets, and doors along them.
const square = () => { const ways = [[0, 1, 9], [0, 2, 9], [0, 3, 9], [0, 4, 9]], points = [[0, 0, 0, 12], [90, 0, 0], [-90, 0, 0], [0, 0, 90], [0, 0, -90]], spots = []; for (const d of [30, 55, 80]) for (const s of [-1, 1]) spots.push({ x: s * d, z: 5.2, turn: 0, does: "door" }, { x: 5.2, z: s * d, turn: -T / 2, does: "door" }); for (const x of [-4, -2, 2, 4]) spots.push({ x, z: 6, turn: 0, does: "seat" }); return createPlace({ points, ways, spots }); };
const busy = (many = 160) => { const place = square(), mind = createMind({ place, people: liss, looks, most: many, hour: 13 }), him = { x: 0, y: 0, z: 0, turn: 0 }; mind.many(many, him); const goes = (seconds, each = () => {}) => { for (let n = 0; n < seconds * 30; n += 1) { mind.step(1 / 30, him); each(); for (const one of mind.list) if (!one.away) assert.ok(Number.isFinite(one.x + one.z + one.y + one.rowA + one.turn), one.state); } }; goes(10); return { place, mind, him, goes }; };
const from = (mind, him, r) => mind.list.filter((one) => !one.away && one.state !== "down" && Math.hypot(one.x - him.x, one.z - him.z) < r);

test("whoever sees a weapon goes back from it and watches, and goes on once it is put away", () => {
  const { mind, him, goes } = busy(), stand = () => from(mind, him, 5).filter((one) => !one.spot?.sits).length, before = stand(); assert.ok(before > 2, String(before)); goes(9, () => mind.scare(him, { how: "gun" })); assert.ok(stand() < before / 2, `${before} to ${stand()}`); const back = mind.list.filter((one) => one.state === "backs"); assert.ok(back.length > 5); for (const one of back) if (!one.away && Math.hypot(one.x, one.z) < 12) assert.ok(Math.cos(Math.atan2(-one.x, one.z) - one.turn) > 0.8); assert.ok(!mind.list.some((one) => one.state === "down" || one.hurry)); goes(14); assert.equal(mind.list.filter((one) => one.state === "backs" || one.fear).length, 0);
});
test("after a shot they run indoors, some crouch down, and later they come out again", () => {
  const { mind, him, goes } = busy(), before = from(mind, him, 60).length; mind.scare(him, { how: "shot", r: 100, seconds: 30 }); let most = 0, low = 0; goes(14, () => { for (const one of mind.list) { if (one.hurry) most = Math.max(most, one.v); if (one.state === "cowers") low += 1; } }); const after = from(mind, him, 60).length; assert.ok(after < before * 0.45, `${before} to ${after}`); assert.ok(most > 4 && low > 0, `${most} ${low}`); goes(120); assert.ok(from(mind, him, 90).length > before * 0.4, String(from(mind, him, 90).length)); assert.equal(mind.list.filter((one) => one.fear).length, 0);
});
test("a shot meets the nearest, who falls the way it goes, lies still and is gone after a while", () => {
  const { mind, him, goes } = busy(), one = from(mind, him, 40).find((it) => it.state === "go"), way = [0, 0, -1]; const high = looks[one.which].top; const meets = (up) => mind.met([one.x, one.y + up, one.z + 3], way, 9).find((it) => it.one === one); assert.equal(meets(high - 0.1).part, "head"); assert.equal(meets(1.2).part, "body"); assert.equal(meets(0.4).part, "legs"); assert.equal(meets(high + 0.3), undefined); assert.ok(Math.abs(meets(1.2).far - 2.75) < 0.05);
  one.turn = 0; assert.ok(mind.down(one, { x: 0, z: -1 })); assert.ok(!mind.down(one)); assert.equal(one.name, "fallsFront"); goes(2); assert.equal(one.name, "liesFront"); const { x, z } = one; goes(30); assert.deepEqual([one.x, one.z, one.state], [x, z, "down"]); assert.equal(meets(1.2), undefined); goes(55); assert.notEqual(one.state, "down");
});
test("guards come out of doors with a rifle, go where they are led, and are themselves again when let go", () => {
  const { mind, him, goes } = busy(), got = mind.guards(6, him); assert.equal(got.length, 6); assert.equal(new Set(got).size, 6); for (const one of got) { assert.equal(looks[one.which].name, liss.guard); mind.lead(one, (it, dt, hands) => { if (hands.to(it, dt, 0, 0, { pace: 3.6, move: "rifleRuns" }) < 9) { hands.faces(it, dt, 0, 0); hands.holds(it, dt, "aims"); } }); }
  goes(1); assert.ok(got.every((one) => one.away || Math.hypot(one.x, one.z) > 25)); mind.scare(him, { how: "shot" }); goes(40); for (const one of got) { assert.ok(Math.hypot(one.x, one.z) < 9.5, `${one.state} ${one.x} ${one.z}`); assert.equal(one.name, "aims"); assert.ok(Math.cos(Math.atan2(-one.x, one.z) - one.turn) > 0.9); } for (const one of got) mind.free(one); goes(10); assert.ok(got.every((one) => !one.led && !one.duty && one.state !== "led")); mind.guards(2, him); mind.comes(him); goes(2); assert.ok(mind.list.every((one) => !one.duty));
});
test("two pictures in the same moment do nobody any harm, and people step round him in good time", () => {
  const { mind, him, goes } = busy(200); mind.step(0, him); Object.assign(him, { x: 30, z: 0 }); goes(6); let most = 9, close = 0, all = 0; goes(60, () => { for (const one of mind.list) if (!one.away && one.state === "go") { const d = Math.hypot(one.x - him.x, one.z - him.z); if (d < 3) { all += 1; if (d < 1) close += 1; most = Math.min(most, d); } } });
  assert.ok(all > 300 && close < all * 0.02 && most > 0.7, `${close} of ${all}, ${most}`);
});
test("nobody walks through what is planted", () => {
  const city = { marks: Array.from({ length: 9 }, (_, n) => ({ shape: `green${n % 2}`, at: [0, -26 + n * 6.2] })), ways: [{ walk: true, wide: 6, along: [[-8, 0, 60], [-8, 0, -60]] }, { walk: true, wide: 6, along: [[8, 0, 60], [8, 0, -60]] }, { walk: true, wide: 6, along: [[-8, 0, -45], [8, 0, -45]] }], places: [] }, place = placeOfCity({ city, besides: (x, z) => Math.max(Math.abs(x) - 13, Math.abs(z) - 62), clear: (x, z) => ({ x, z }) });
  const mind = createMind({ place, people: liss, looks, most: 60, hour: 13 }); mind.many(60); let in_ = 0; for (let n = 0; n < 3000; n += 1) { mind.step(1 / 30, { x: 0, y: 0, z: -45 }); for (const one of mind.list) if (!one.away && Math.abs(one.x) < 2.9 && one.z > -28.8 && one.z < 26) in_ += 1; } assert.equal(in_, 0); assert.ok(place.edges.length > 8);
});
