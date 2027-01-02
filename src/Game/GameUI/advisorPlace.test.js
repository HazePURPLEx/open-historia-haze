import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { advisorPlace, firstPlace, pulled, putAdvisor, soundPlace, turnAdvisor, withinScreen } from "./advisorPlace.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8"), SCREEN = { width: 1920, height: 1080 };
const inside = (at, { width, height }) => at.x >= 0 && at.y >= 0 && at.x + at.w <= width && at.y + at.h <= height;

test("what was kept is read whole or not at all", () => {
  assert.deepEqual(soundPlace({ off: true, x: 10, y: 20, w: 400, h: 500 }), { off: true, x: 10, y: 20, w: 400, h: 500 });
  for (const bad of [null, undefined, {}, "x", { off: true }, { off: true, x: 1, y: 1, w: 0, h: 9 }, { off: true, x: NaN, y: 1, w: 4, h: 9 }, { x: 1, y: 1, w: 4, h: 4 }]) assert.deepEqual(soundPlace(bad), { off: false });
});

test("all of it is on the screen, whatever the window became", () => {
  for (const at of [{ x: -900, y: -50, w: 400, h: 600 }, { x: 5000, y: 5000, w: 400, h: 600 }, { x: 0, y: 0, w: 9000, h: 9000 }, { x: 50, y: 50, w: 1, h: 1 }]) {
    for (const screen of [SCREEN, { width: 1024, height: 600 }, { width: 720, height: 300 }]) assert.ok(inside(withinScreen(at, screen), screen), JSON.stringify([at, screen]));
  }
  assert.deepEqual(withinScreen({ x: 300, y: 200, w: 500, h: 600 }, SCREEN), { x: 300, y: 200, w: 500, h: 600 });
});

test("an edge moves and the one across from it stays", () => {
  const from = { x: 600, y: 200, w: 500, h: 600 };
  assert.deepEqual(pulled(from, "w", -100, 40, SCREEN), { x: 500, y: 200, w: 600, h: 600 });
  assert.deepEqual(pulled(from, "se", 50, 60, SCREEN), { x: 600, y: 200, w: 550, h: 660 });
  const small = pulled(from, "nw", 900, 900, SCREEN); assert.equal(small.x + small.w, 1100); assert.equal(small.y + small.h, 800);
  const large = pulled(from, "nw", -9000, -9000, SCREEN); assert.equal(large.x + large.w, 1100); assert.ok(inside(large, SCREEN));
});

test("it first stands clear of the clock and the writing box", () => {
  const at = firstPlace(SCREEN, 400, 0.875);
  assert.ok(at.y > 60 && at.y + at.h < 930 && at.x + at.w < 1900);
});

test("off the side and back, and kept", () => {
  const kept = new Map(); globalThis.localStorage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) };
  assert.equal(advisorPlace().off, false);
  turnAdvisor(400); assert.equal(advisorPlace().off, true); assert.equal(JSON.parse(kept.get("oh-advisor-place")).off, true);
  putAdvisor({ off: true, x: 1, y: 2, w: 300, h: 400 }); assert.deepEqual(advisorPlace(), { off: true, x: 1, y: 2, w: 300, h: 400 });
  turnAdvisor(400); assert.deepEqual(advisorPlace(), { off: false });
  delete globalThis.localStorage;
});

test("as a window it takes no room from the rest, and both chats have the same parts", () => {
  const main = read("./main.jsx"), advisor = read("./advisor.jsx"), galaxy = read("../Space/GalaxyAdvisor.jsx");
  assert.match(main, /const rightDrawerOpen = \(isAdvisorOpen && !advisorOff\) \|\| isCountryOpen \|\| isWarRoomOpen;/);
  for (const source of [advisor, galaxy]) for (const part of [/<LongWords text=/, /<Newest shown=/, /<AdvisorTurn \/>/, /readScroll\(/]) assert.match(source, part);
});
