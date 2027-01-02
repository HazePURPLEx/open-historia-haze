/*! Open Historia — tests of the kinds of empty worlds in the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { homeWorlds } from "../../../../runtime/space/age/homes.js";
import { STARS, worldsRound } from "../../../../runtime/space/age/stars.js";
import { placeAt } from "../../../../runtime/space/places.js";
import { groundOfWorld } from "../../open/real.js";
import { heightTo } from "../../world/worldMaps.js";
import { KINDS } from "../kinds/index.js";
import { shapesOn } from "./heights.js";
import { seenFrom } from "./fromSpace.js";
import { KINDS_IN, kindIn, SUNS_IN } from "./kindsIn.js";
import { madeOn } from "./which.js";

const barsOf = (place) => Object.fromEntries(["air", "warmth", "water", "life"].map((name, n) => [name, (placeAt(place).bars?.[n] ?? 0) / 100]));
// (One world round a near star for each kind there is one of, those with a sea from further off, and all of the Sun's.)
const NEAR = STARS.flatMap(({ key }) => worldsRound(key)).map(({ key }) => key).filter(kindIn), FAR = ["p:r100-2:3", "p:r100-5:3", "p:r101-5:4", "p:r105-1:4", "p:r106-1:3", "p:r106-4:3"], ONES = [...new Map(NEAR.map((place) => [madeOn(place, barsOf(place), true).name, place])).values(), ...FAR, ...SUNS_IN];
// (Level land in the middle heights of a map.)
const level = (sea) => { const picture = (at) => { const data = new Uint8Array(32 * 16 * 4); for (let n = 0; n < 32 * 16; n += 1) data.set([...at, 0, 255].slice(0, 4), n * 4); return { w: 32, h: 16, data }; }; return { heights: picture(heightTo(sea > -8000 ? sea + 900 : 900)), rivers: picture([0, 0]), base: picture([90, 90]) }; };

test("without the switch no world is drawn from its kind", () => { for (const place of ONES) assert.equal(madeOn(place, barsOf(place)), null, place); });
test("every kind is one there is a description for", () => { for (const name of [...KINDS_IN, ...SUNS_IN]) assert.ok(KINDS[name], name); });
test("no world that is somebody's home is one of them, nor one that is like no other", () => { for (const place of homeWorlds()) assert.equal(kindIn(place), false, place); for (const place of ["p:teegardens-star:1", "p:barnards-star:4", "p:delta-pavonis:3", "p:wolf-359:5", "earth", "moon", "orbit", ""]) assert.equal(kindIn(place), false, place); });
test("no shape of land that a page shows is left out in the game", () => { for (const place of ONES) { const say = madeOn(place, barsOf(place), true); assert.ok(say, place); assert.equal(shapesOn(say).length, say.land.length, `${place}: ${say.land.map(({ shape }) => shape)}`); } });
test("on each of them a colony stands on level ground, above any sea, and what lies round it is a number", () => {
  for (const place of ONES) {
    const made = madeOn(place, barsOf(place), true), bars = barsOf(place), sea = bars.water >= 0.12 && place.startsWith("p:") ? -1900 : -9900, radius = 3000000, town = { empty: false, here: (x, y, z) => (z > 0 ? { x: x * radius, z: -y * radius } : null), beside: (x, z) => Math.hypot(x, z) - 200, at: () => 0, high: 900, sea: 0 }, heights = groundOfWorld({ maps: level(sea), look: { bars, sea }, radius, made, towns: [town] }), highs = [];
    const dyes = new Uint8Array(4), skin = new Uint8Array(4); for (let n = 0; n < 40; n += 1) { const a = n * 2.4, r = n * 5.6, x = (Math.cos(a) * r) / radius, y = (Math.sin(a) * r) / radius, l = Math.hypot(x, y, 1), it = heights.at(x / l, y / l, 1 / l, 1.3); assert.ok(Number.isFinite(it.high), place); if (r < 225) { highs.push(it.high); assert.ok(it.high >= it.water && it.high > sea, place); } heights.paint(x / l, y / l, 1 / l, 1.3, it.high, 1, dyes, skin, 0); assert.ok(skin.reduce((sum, v) => sum + v, 0) > 245, place); }
    assert.ok(Math.max(...highs) - Math.min(...highs) < 25, `${place}: ${Math.max(...highs) - Math.min(...highs)} m`);
  }
});
test("none of their globes is black", () => { for (const place of ONES) { const bars = barsOf(place), sea = bars.water >= 0.12 && place.startsWith("p:") ? -1900 : -9900, { grows } = seenFrom(madeOn(place, bars, true), level(sea), sea); assert.ok(Math.max(...[1, 3, 5].map((n) => parseInt(grows.dry.slice(n, n + 2), 16))) > 30, `${place}: ${grows.dry}`); } });
