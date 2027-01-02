import assert from "node:assert/strict";
import test from "node:test";
import { upOf } from "./fixedPlaces.js";
import { hourOf, weatherOn } from "./weather.js";

const DESERT = "p:trappist-1:1", radius = 7.1e6, on = (dice, more) => weatherOn(DESERT, { dice, radius, ...more }), start = hourOf("2400-03-01", 9);
// A place in the thick of a stormy region.
const wild = (sky, t) => { for (let k = 0; k < 4000; k += 1) { const up = upOf(k * 37.3, sky.belt.lat + ((k % 9) - 4)); if (sky.coverAt(up, t) > 0.6) return up; } throw new Error("none"); };
test("a planet without a row has no weather", () => assert.equal(weatherOn("p:nowhere:1", { radius }), null));
test("the same hour has the same storms, whenever and in whatever order it is asked for, and another game has others", () => {
  const sky = on("one"), up = wild(sky, start), now = [sky.near(up, start), sky.strengthAt(up, start), sky.coverAt(up, start)], again = on("one"); again.near(up, start + 9e5); again.strengthAt(up, start - 400);
  assert.deepEqual([again.near(up, start), again.strengthAt(up, start), again.coverAt(up, start)], now); assert.notDeepEqual(sky.regions(start), on("two").regions(start));
});
test("most of them keep to one belt, and there are quiet weeks and wild ones", () => {
  const sky = on("one"), far = sky.belt.lat > 0 ? sky.belt.lat - 50 : sky.belt.lat + 50; let belt = 0, else_ = 0; const many = []; for (let k = 0; k < 400; k += 1) { const t = start + k * 31; if (sky.coverAt(upOf(k * 97, sky.belt.lat), t) > 0.3) belt += 1; if (sky.coverAt(upOf(k * 97, far), t) > 0.3) else_ += 1; many.push(sky.regions(t).length); }
  assert.ok(belt > 40 && belt < 240, `${belt}`); assert.ok(else_ < belt / 8, `${else_}`); assert.ok(Math.min(...many) * 4 < Math.max(...many));
});
test("storms come, go by and come again, at no steady beat", () => {
  const sky = on("one"), calm = [], blows = []; for (let n = 0; n < 12; n += 1) { const t = start + n * 700, up = wild(sky, t); let was = null, since = t; for (let h = t; h < t + 30; h += 0.1) { const now = sky.strengthAt(up, h) > 0.5; if (was !== null && now !== was) { (was ? blows : calm).push(h - since); since = h; } was = now; } }
  const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length; assert.ok(calm.length > 15 && mean(calm) > 2 && mean(calm) < 12, `${calm.length} ${mean(calm)}`); assert.ok(mean(blows) > 0.8 && mean(blows) < 4, `${mean(blows)}`); assert.ok(Math.max(...calm) > 3 * Math.min(...calm));
});
test("a wall seen far off comes at its own speed and blows once it is there; round its end it doesn't", () => {
  const sky = on("one"), t = start, up = wild(sky, t), wall = sky.near(up, t, 40000).find((one) => one.off > 2000 && Math.abs(one.aside) < one.half * 0.5); assert.ok(wall);
  const later = sky.near(up, t + 0.1, 40000).find((one) => one.id === wall.id); assert.ok(Math.abs(wall.off - later.off - wall.fast * 6) < wall.fast * 6 * 0.25 + 30, `${wall.off - later.off} ${wall.fast * 6}`);
  const hours = wall.off / wall.fast / 60, due = sky.due(up, t); assert.ok(due !== null && due <= hours + 0.5); assert.ok(sky.strengthAt(up, t + hours + 0.25) > 0.3);
});
test("a game where no storms come has none, and asking stays quick after a thousand years", () => {
  const none = on("one", { often: Infinity }), up = wild(none, start); assert.equal(none.near(up, start).length, 0); assert.equal(none.due(up, start), null);
  const sky = on("one"), from = performance.now(); for (let n = 0; n < 50; n += 1) sky.near(up, start + 24 * 365 * 20 * n); assert.ok(performance.now() - from < 1500);
});
