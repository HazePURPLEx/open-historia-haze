/*! Open Historia — the borders cut as he looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { STARS, worldsRound } from "../../../runtime/space/age/stars.js";
import { roughMaps } from "../world/worldMaps.js";
import { cutLands } from "./cutLands.js";
import { madeMaps } from "./madeMaps.js";

const all = (work) => { for (let steps = 1; ; steps += 1) { const next = work.next(); if (next.done) return { value: next.value, steps }; } };
const whole = (place, heights) => {
  const { value: edges, steps } = all(cutLands(place, heights)), lands = landsOn(place), key = ([lng, lat]) => `${lng},${lat}`, went = new Map(); assert.ok(steps > 5, "a little at a time");
  assert.deepEqual([...edges.keys()], lands.map(({ id }) => id));
  for (const [id, edge] of edges) { assert.ok(edge.length > 3, id); edge.forEach((at, n) => { const step = `${key(at)}>${key(edge[(n + 1) % edge.length])}`; assert.ok(!went.has(step), `${place} ${id}`); went.set(step, id); }); }
  for (const [step, id] of went) { const other = went.get(step.split(">").reverse().join(">")); assert.ok(other && other !== id, `${place} ${id}: ${step}`); }
};
test("every region of a world has its border, and shares it with the one beside it", () => {
  for (const place of ["venus", "mercury", "ceres", "jupiter", "saturn", "uranus", "neptune", "pluto"]) whole(place, roughMaps(place).heights);
  for (const it of STARS.slice(0, 6).flatMap(({ key }) => worldsRound(key)).filter(({ kind }) => kind !== "giant").slice(0, 6)) whole(it.key, all(madeMaps(it)).value.heights);
  whole("p:tau-ceti:3", all(madeMaps(worldsRound("tau-ceti")[2])).value.heights);
});
test("the same each time", () => { const { heights } = roughMaps("venus"); assert.deepEqual(all(cutLands("venus", heights)).value, all(cutLands("venus", heights)).value); });
