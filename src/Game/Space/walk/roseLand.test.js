/*! Open Historia — tests of the brine and its towers round a city on the world of salt lakes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { BufferAttribute, BufferGeometry } from "three";
import { ROSE } from "../../../runtime/space/age/roseWorld.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { soilOf } from "../ground/soils.js";
import { createRoseLand } from "./roseLand.js";

const SEA = -20, line = Array.from({ length: 281 }, (_, n) => (n - 140) * 16), side = line.length, high = (x, z) => 30 + 18 * Math.sin(x / 190) * Math.cos(z / 230), bars = { air: 0.42, warmth: 0.6, water: 0.92, life: 0 }, beside = (x, z) => Math.max(0, Math.hypot(x, z) - 400);
const landOf = () => {
  const p = new Float32Array(side * side * 3), index = []; for (let j = 0; j < side; j += 1) for (let i = 0; i < side; i += 1) { p.set([line[i], high(line[i], line[j]), line[j]], (j * side + i) * 3); if (i < side - 1 && j < side - 1) { const a = j * side + i, b = a + 1, c = a + side; index.push(a, c, b, b, c, c + 1); } }
  const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(p, 3)); shape.setIndex(index); return { shape, at: high, beside };
};
const it = createRoseLand({ land: landOf(), sea: SEA, all: {}, soil: soilOf(ROSE), bars, theme: themeOf(ROSE, bars), highOf: (v) => v });

test("where the houses stand the land is as it was, and further off it lies in and out of the brine", () => {
  for (const [x, z] of [[0, 0], [160, -240], [-320, 64]]) assert.ok(Math.abs(it.at(x, z) - high(x, z)) < 0.01);
  let wet = 0, many = 0; for (let x = -2100; x < 2100; x += 53) for (let z = -2100; z < 2100; z += 53) if (beside(x, z) > 300) { const over = it.at(x, z) - SEA; many += 1; if (over < -0.05) wet += 1; assert.ok(over > -4.5 && over < 3, `${x} ${z}: ${over}`); } assert.ok(wet / many > 0.35 && wet / many < 0.95, `${wet / many}`);
});
test("no tower stands among the houses, some do within sight, and each is in his way", () => {
  const posts = it.posts(); assert.ok(posts.every(({ x, z }) => beside(x, z) > 200), "none in town"); assert.ok(posts.some(({ x, z }) => Math.hypot(x, z) < 1500)); assert.ok(posts.every(({ r }) => r > 0));
});
test("its brine lies level, and only where it is wet", () => {
  const sheet = it.group.children[1].geometry, P = sheet.attributes.position, over = sheet.attributes.over, all = sheet.index.array ?? sheet.index; assert.ok(all.length > 0); for (let n = 0; n < all.length; n += 3) { assert.equal(P.getY(all[n]), SEA); assert.ok(Math.max(...[0, 1, 2].map((k) => over.getX(all[n + k]))) > -0.31); }
});
