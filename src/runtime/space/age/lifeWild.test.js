/*! Open Historia — what is met on foot on the living worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { exoticKey } from "./exotic.js";
import { GLADE } from "./gladeWorld.js";
import { homeWorlds } from "./homes.js";
import { livingOn } from "./lifeFound.js";
import { firsOn, SWAMP, WILD, wildOn } from "./lifeWild.js";
import { starsIn } from "./farStars.js";
import { MACHINE } from "./machineWorld.js";
import { MOLTEN } from "./moltenWorld.js";
import { RED_SEA } from "./redSea.js";
import { REEF } from "./reefWorld.js";
import { STARS, worldsRound } from "./stars.js";

const near = STARS.flatMap(({ key }) => worldsRound(key)), far = [1, 2, 8, 14, 16, 30, 60, 90, 150, 200].flatMap((region) => starsIn(region).slice(0, 60)).flatMap(({ key }) => worldsRound(key)), all = [...near, ...far], keys = (rows) => rows.map(({ key }) => key);
// (These have no file of their own: they are made in Game/Space/life/wild/reef.js and glade.js.)
const GROWN = ["rtable", "rfan", "rhorn", "rpipes", "rdome", "lglobe", "lcrook", "lmoss"];
const GREEN = { air: 0.96, warmth: 0.88, water: 0.78, life: 0.64 }, wild = new URL("../../../../public/space-age/wild/", import.meta.url);

test("they live only on worlds with a theme, where something lives in the open, and on nobody's home world", () => {
  let some = 0; for (const ball of all) { const { plants, beasts } = wildOn(ball.key), life = livingOn(ball.key); if (!plants.length && !beasts.length) continue; some += 1; assert.ok(life.level && (!life.dark || wildOn(ball.key).dark) && (!exoticKey(ball) || ball.key === GLADE), ball.key); assert.ok(plants.every(({ on }) => on.includes(ball.kind))); assert.equal(new Set(keys(plants)).size, plants.length); }
  assert.equal(some, 6); for (const place of [...homeWorlds(), MACHINE, "mars", "moon", "earth", ""]) assert.deepEqual(wildOn(place), { plants: [], beasts: [] });
});
test("the swamp planet has its own animals, the same each time", () => {
  const { plants, beasts } = wildOn(SWAMP); assert.ok(beasts.length > 3 && plants.length > 3 && !keys(beasts).includes("beetle")); assert.equal(wildOn(SWAMP), wildOn(SWAMP));
});
test("the molten world has a herd, its hunter and nothing that grows, and the book of life knows it", () => {
  const { plants, beasts } = wildOn(MOLTEN), { level, wild: many, kinds } = livingOn(MOLTEN); assert.deepEqual([keys(plants), keys(beasts), level, many, keys(kinds)], [[], ["lava", "wyvern"], 2, 2, ["wyvern", "lava"]]);
});
test("the red desert has a herd and the dragon that hunts it, in the colours of their own files", () => {
  const { plants, beasts, dye, owns } = wildOn(RED_SEA), { wild: many } = livingOn(RED_SEA); assert.deepEqual([keys(plants), keys(beasts), dye, owns, many], [[], ["reaper", "dragon"], undefined, true, 2]);
});
test("the coral land and the land of living light each have plants of their own, and no other world has them", () => {
  assert.deepEqual(keys(wildOn(REEF).plants).sort(), ["ember", "inferno", "rdome", "rfan", "rhorn", "rpipes", "rtable"]); assert.deepEqual(keys(wildOn(GLADE).plants).sort(), ["lcrook", "lglobe", "lily", "lmoss", "quantum"]);
  for (const ball of all) if (![REEF, GLADE].includes(ball.key)) assert.ok(!keys(wildOn(ball.key).plants).some((key) => GROWN.includes(key)), ball.key);
});
test("a world with a theme has its own few colours, in order round the circle", () => {
  const { dye, light } = wildOn(SWAMP), hex = /^#[0-9a-f]{6}$/; assert.match(light, hex); assert.match(dye.pale, hex); assert.ok(dye.turns.every(([hue, to], n) => hex.test(to) && hue >= 0 && hue < 360 && (!n || hue > dye.turns[n - 1][0])));
});
test("firs: on what he has made green, and nowhere else", () => {
  assert.ok(firsOn("mars", GREEN) > 0.5); assert.ok(firsOn("mars", { ...GREEN, warmth: 0.5 }) > firsOn("mars", GREEN)); assert.equal(firsOn("mars", { air: 0.1, warmth: 0.3, water: 0.1, life: 0 }), 0);
  assert.equal(firsOn("p:tau-ceti:3", GREEN), 0); assert.equal(firsOn(SWAMP, GREEN), 0); assert.equal(firsOn("p:70-ophiuchi:3", { air: 0.42, warmth: 0.6, water: 0.92, life: 0 }), 0);
});
test("all of them stand in the book of life first, each with a name, a line and its files", () => {
  const { wild: many, kinds } = livingOn(SWAMP), { plants, beasts } = wildOn(SWAMP); assert.equal(many, plants.length + beasts.length); assert.ok(kinds.slice(0, many).every((one) => one.wild)); assert.ok(kinds.slice(many).every((one) => !one.wild));
  assert.equal(new Set(WILD.map(({ id }) => id)).size, WILD.length); assert.equal(new Set(WILD.map(({ name }) => name)).size, WILD.length);
  for (const one of WILD) { assert.ok(one.name && one.says.endsWith(".")); for (const file of [...(GROWN.includes(one.key) ? [] : [`${one.key}.bin`, `${one.key}.webp`, `${one.key}-slopes.webp`]), `card-${one.key}.webp`]) assert.ok(fs.existsSync(new URL(file, wild)), file); }
  for (let n = 1; n <= 24; n += 1) assert.ok(fs.existsSync(new URL(`fir${String(n).padStart(2, "0")}.bin`, wild))); assert.ok(fs.existsSync(new URL("firs-flat.webp", wild)));
});
