import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { homeParts } from "../../world/homesGl.js";
import { KITS } from "../kit.js";
import { createLand } from "../land.js";
import { apart, PLACES, pointOf } from "./liss.js";
import { built, fetchPlace, placesFrom } from "./list.js";
import { PLACES_HEAD } from "./space.js";

test("the places of the Liss' world lie all over it, and nowhere in one heap", () => {
  assert.equal(PLACES.length, 12); assert.equal(new Set(PLACES.map((one) => one.key)).size, 12);
  // Every half of the planet, whichever way one cuts it through its middle, has at least two of them.
  const at = PLACES.map(pointOf); for (let n = 0; n < 400; n += 1) { const y = 1 - (2 * (n + 0.5)) / 400, r = Math.sqrt(1 - y * y), a = n * 2.399963, way = [r * Math.cos(a), y, r * Math.sin(a)]; assert.ok(at.filter((p) => p[0] * way[0] + p[1] * way[1] + p[2] * way[2] > 0).length >= 2, way.map((v) => v.toFixed(2)).join(" ")); }
  // From the capital: one near by, one on the other side of the world, and the rest at every distance between.
  const far = PLACES.slice(1).map((one) => apart(PLACES[0], one)).sort((a, b) => a - b); assert.ok(far[0] < 35, far[0]); assert.ok(far.at(-1) > 150, far.at(-1)); for (let n = 1; n < far.length; n += 1) assert.ok(far[n] - far[n - 1] < 50);
  for (const one of PLACES) for (const other of PLACES) if (one !== other) assert.ok((apart(one, other) * Math.PI) / 180 > (one.wide + other.wide) * 1.7, `${one.name} lies in the waters of ${other.name}`);
});
test("each of them is drawn from space, where it lies", () => {
  for (const [n, one] of PLACES.entries()) { assert.ok(!PLACES_HEAD.includes("undefined"), one.key); assert.ok(PLACES_HEAD.includes(`if(i==${n}){`), one.key); for (const v of pointOf(one)) assert.ok(PLACES_HEAD.includes(String(Number(v.toFixed(5)))), one.key); }
  const open = homeParts(15, true), before = homeParts(15, false); assert.ok(open.head.includes(PLACES_HEAD)); assert.ok(open.ground.includes("places_(wp")); assert.equal(open.end, "");
  // (Until they can be visited their home is drawn as it was, its ring of docks with it.)
  assert.ok(!before.head.includes(PLACES_HEAD)); assert.ok(before.end.includes("The ring of docks"));
});
test("one chooses from all the others, and only what is built can be picked", () => {
  const rows = placesFrom("capital"); assert.equal(rows.length, 11); assert.ok(rows.every((one, n) => !n || one.km >= rows[n - 1].km)); assert.ok(built("capital")); assert.equal(placesFrom("seyara")[0].key, "capital");
  // (Every place that is built has its description.)
  for (const { key } of PLACES) if (key !== "capital" && built(key)) assert.ok(fs.existsSync(new URL(`../worlds/liss-${key}.js`, import.meta.url)), key);
});
test("everything there is to see at a place lies somewhere, and inside of it", async () => {
  for (const { key } of PLACES) { if (key === "capital" || !built(key)) continue; const { default: city } = await fetchPlace(key), [x0, x1, z0, z1] = city.box; for (const { id, at: [x, z] } of city.doings) assert.ok(x > x0 && x < x1 && z > z0 && z < z1, `${key}, ${id}: ${x}, ${z}`); }
});

test("a house that stands open has its room, its outside and a floor to walk in on", async () => {
  let many = 0; for (const { key } of PLACES) {
    if (key === "capital" || !built(key)) continue; const { default: { say } } = await fetchPlace(key); if (!say.insides) continue; const land = createLand(say), kit = KITS[say.kit]();
    for (const [name, x, z, turn, y] of say.insides.homes) {
      many += 1; for (const file of [`${name}.bin`, `${name}-light.webp`, `${name}-round.webp`]) assert.ok(fs.existsSync(new URL(`../../../../../public/${say.insides.folder}${file}`, import.meta.url)), file); assert.ok(kit[`home-${name}`], name);
      const out = say.finds.find(({ shape }) => shape === `home-${name}`); assert.deepEqual([...out.at, Math.round(out.turn * 1e6)], [x, z, Math.round((turn * 180e6) / Math.PI)]); for (const [a, b] of [[0, 0], [2.2, 2.0], [-2.2, 2.0], [0, -3.4]]) assert.equal(land.tread(x + Math.cos(turn) * a - Math.sin(turn) * b, z + Math.sin(turn) * a + Math.cos(turn) * b, y), y);
    }
  } assert.equal(many, 2);
});
