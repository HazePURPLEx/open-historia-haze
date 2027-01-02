import assert from "node:assert/strict";
import test from "node:test";
import { geysersOn } from "../../../../runtime/space/age/geysers.js";
import { createLand } from "../land.js";
import { madeOf } from "../ofPlace.js";
import { AIMS, aimed, DOES, MARKS, SAYS } from "./ice.js";
import { bareIce, HOLE, layHole, layIce } from "./iceLay.js";
import { createIceOuting, iceAt } from "./iceOuting.js";
import { overHole } from "./onIce.js";

const PLACE = "p:ross-154:4", say = madeOf(PLACE), { hole, dug } = layHole(createLand(say), say.start), deep = createLand({ ...say, land: [...say.land, dug] }), places = layIce(deep, say.start, hole);
test("the hole is dug where the land is level, and what lies in it lies on its floor", () => {
  assert.deepEqual(layHole(createLand(say), say.start).hole, hole); for (const one of [places.hall, places.mouths[0], places.bones]) { assert.ok(Math.hypot(one.x - hole.x, one.z - hole.z) < HOLE.wide * 0.8); assert.ok(Math.abs(deep.height(one.x, one.z) - (hole.y - HOLE.deep)) < 0.8); }
  for (const one of places.mouths.slice(1)) assert.ok(Math.hypot(one.x - hole.x, one.z - hole.z) > HOLE.wide + 40); for (let a = 0; a < 6.28; a += 0.3) assert.ok(Math.abs(deep.height(hole.x + Math.cos(a) * (HOLE.wide + 3), hole.z + Math.sin(a) * (HOLE.wide + 3)) - hole.y) < 0.2); assert.ok(bareIce(places).every((one) => one.every(Number.isFinite)));
});
test("whole ice bears whoever is on it, never whoever is under it, and broken ice nobody", () => {
  const low = hole.y - HOLE.deep, top = hole.y - HOLE.ice, { x, z } = hole; assert.equal(overHole(places, low, x, z, hole.y, true), top); assert.equal(overHole(places, low, x, z, low + 3, true), low); assert.equal(overHole(places, low, x, z, hole.y, false), low); assert.equal(overHole(places, 3, x + 60, z, 3, true), 3);
});
test("the geyser under the ice breaks it, and it grows over again after a while", () => {
  const geysers = geysersOn(PLACE, { dice: "a" }), t = 4e5 + geysers.at(0, 4e5).until; assert.ok(iceAt(geysers, t + 0.01).open); let heals = 0; for (let h = 0; h < 5 && !heals; h += 0.01) if (!iceAt(geysers, t + 0.01 + h).open) heals = h; assert.ok(heals > 1 && heals < 1.6, String(heals)); assert.ok(iceAt(geysers, t + heals + 0.08).whole >= 0.99);
});
test("from the camp down to the lamp and home with it, each step with words of its own", () => {
  const outing = createIceOuting(places), sky = { open: true, blows: false, until: 1.5 }, at = (one, more = {}) => ({ x: one.x, y: one.y, z: one.z, driving: false, down: false, ...more }); assert.equal(outing.aim(), "look"); assert.deepEqual(outing.use(at(places.recorder)), ["recorder"]); outing.step(at(places.recorder), sky); assert.equal(outing.aim(), "open"); outing.step(at(places.recorder), { ...sky, open: false }); assert.equal(outing.aim(), "wait");
  const below = at(places.hall, { down: true }); outing.step(below, sky); assert.equal(outing.aim(), "down"); assert.equal(outing.offers({ ...below, y: hole.y }), null); assert.deepEqual(outing.use(below), ["lamp"]); outing.step(below, sky); assert.equal(outing.aim(), "out"); outing.step(at(hole), sky); assert.equal(outing.aim(), "home"); assert.deepEqual(outing.step(at(hole, { driving: true }), sky), ["home"]); assert.equal(outing.aim(), "done");
  for (const id of outing.it.found) assert.equal(SAYS[id].length, 2); for (const one of ["recorder", "bones", "lamp"]) assert.ok(DOES[one] && MARKS[one]); for (const one of outing.marks()) assert.ok(MARKS[one.kind]); assert.equal(aimed(AIMS.wait, 1.505).includes("1:30"), true);
});
