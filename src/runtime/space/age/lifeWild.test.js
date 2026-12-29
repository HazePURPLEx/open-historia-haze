/*! Open Historia — what is met on foot on the living worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { exoticKey } from "./exotic.js";
import { homeWorlds } from "./homes.js";
import { livingOn } from "./lifeFound.js";
import { firsOn, SWAMP, WILD, wildOn } from "./lifeWild.js";
import { starsIn } from "./farStars.js";
import { regionOfStar, STARS, starOf, starWorld, worldsRound } from "./stars.js";

const near = STARS.flatMap(({ key }) => worldsRound(key)), far = [1, 2, 8, 14, 16, 30, 60, 90, 150, 200].flatMap((region) => starsIn(region).slice(0, 60)).flatMap(({ key }) => worldsRound(key)), all = [...near, ...far], keys = (rows) => rows.map(({ key }) => key);
const GREEN = { air: 0.96, warmth: 0.88, water: 0.78, life: 0.64 }, wild = new URL("../../../../public/space-age/wild/", import.meta.url);

test("they live only where something lives in the open, and on nobody's home world", () => {
  let some = 0; for (const ball of all) { const { plants, beasts } = wildOn(ball.key), life = livingOn(ball.key); if (!plants.length) { assert.equal(beasts.length, 0); continue; } some += 1; assert.ok(life.level && !life.dark && !exoticKey(ball), ball.key); assert.ok(["green", "sea", "rock"].includes(ball.kind)); assert.ok(plants.every(({ on }) => on.includes(ball.kind))); assert.equal(new Set(keys(plants)).size, plants.length); }
  assert.ok(some > 20); for (const place of [...homeWorlds(), "mars", "moon", "earth", ""]) assert.deepEqual(wildOn(place), { plants: [], beasts: [] });
});
test("each world has its own mix, the same each time", () => {
  const mixes = near.filter(({ kind, key }) => kind !== "rock" && wildOn(key).plants.length).map(({ key }) => keys(wildOn(key).plants).join()); assert.ok(new Set(mixes).size >= mixes.length - 1); assert.equal(wildOn("p:tau-ceti:3"), wildOn("p:tau-ceti:3"));
  for (const { key, kind } of all) if (wildOn(key).plants.length) assert.equal(keys(wildOn(key).plants).includes("maw"), kind === "green");
});
test("the swamp planet has its own animals and nobody else has them; beetles live in jungles, away from the war", () => {
  const { plants, beasts } = wildOn(SWAMP), its = new Set(keys(beasts)); assert.ok(beasts.length > 3 && plants.length > 3 && !its.has("beetle")); assert.deepEqual(keys(wildOn("p:tau-ceti:3").beasts), ["beetle"]);
  for (const { key } of all) if (key !== SWAMP) { const { beasts: there } = wildOn(key); assert.ok(there.every((one) => one.key === "beetle")); if (there.length) { assert.equal(starWorld(key).kind, "green"); assert.ok(![2, 8, 14, 16].includes(regionOfStar(starOf(key)))); } }
});
test("a world with a theme has its own few colours, in order round the circle", () => {
  const { dye, light } = wildOn(SWAMP), hex = /^#[0-9a-f]{6}$/; assert.match(light, hex); assert.match(dye.pale, hex); assert.ok(dye.turns.every(([hue, to], n) => hex.test(to) && hue >= 0 && hue < 360 && (!n || hue > dye.turns[n - 1][0])));
});
test("firs: on what he has made green and on cold seas with life, and nowhere else", () => {
  assert.ok(firsOn("mars", GREEN) > 0.5); assert.ok(firsOn("mars", { ...GREEN, warmth: 0.5 }) > firsOn("mars", GREEN)); assert.equal(firsOn("mars", { air: 0.1, warmth: 0.3, water: 0.1, life: 0 }), 0);
  assert.equal(firsOn("p:tau-ceti:3", GREEN), 0); assert.equal(firsOn(SWAMP, GREEN), 0); assert.ok(firsOn("p:70-ophiuchi:3", { air: 0.42, warmth: 0.6, water: 0.92, life: 0 }) > 0);
});
test("all of them stand in the book of life first, each with a name, a line and its files", () => {
  const { wild: many, kinds } = livingOn(SWAMP), { plants, beasts } = wildOn(SWAMP); assert.equal(many, plants.length + beasts.length); assert.ok(kinds.slice(0, many).every((one) => one.wild)); assert.ok(kinds.slice(many).every((one) => !one.wild));
  assert.equal(new Set(WILD.map(({ id }) => id)).size, WILD.length); assert.equal(new Set(WILD.map(({ name }) => name)).size, WILD.length);
  for (const one of WILD) { assert.ok(one.name && one.says.endsWith(".")); for (const file of [`${one.key}.bin`, `${one.key}.webp`, `${one.key}-slopes.webp`, `card-${one.key}.webp`]) assert.ok(fs.existsSync(new URL(file, wild)), file); }
  for (let n = 1; n <= 24; n += 1) assert.ok(fs.existsSync(new URL(`fir${String(n).padStart(2, "0")}.bin`, wild))); assert.ok(fs.existsSync(new URL("firs-flat.webp", wild)));
});
