/*! Open Historia — the land of ordinary worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { homeWorlds } from "../../../runtime/space/age/homes.js";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { STARS, worldsRound } from "../../../runtime/space/age/stars.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { placeAt } from "../../../runtime/space/places.js";
import { lookOf } from "../walk/groundLook.js";
import { createOutdoors } from "../walk/outdoors.js";
import { THINGS } from "../walk/scatter.js";
import { createStrewn } from "../walk/strewn.js";
import { soilOf } from "../ground/soils.js";
import { cityOf } from "../walk/plan.js";
import { worldLook } from "../world/worldLook.js";
import { typeOf } from "../world/worldTypes.js";
import { madeMaps } from "../zoom/madeMaps.js";
import { createHeights } from "./height.js";
import { ordinaryOf, withLand } from "./ordinary.js";
import { ownGround, ownLines, stillOf } from "./ownGround.js";
import { faceAt, makePiece, nameOf, SIDE } from "./tiles.js";
import { townOn } from "./town.js";

const done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; }, RAD = Math.PI / 180;
const NEAR = STARS.flatMap(({ key }) => worldsRound(key)).map(({ key }) => key).filter((key) => placeAt(key)), ORDINARY = NEAR.filter((key) => ordinaryOf(key));
const barsOf = (place) => Object.fromEntries(["air", "warmth", "water", "life"].map((name, n) => [name, placeAt(place).bars[n] / 100])), radiusOf = (place) => 6371e3 * Math.cbrt(placeAt(place).heavy || 0.3);
// One world of each kind of ground there is near the Sun, and a green one.
const LISS = "p:r165-3:3", EACH = [LISS, ...new Map([...ORDINARY, "p:r200-5:3"].map((place) => [`${placeAt(place).kind} ${Object.keys(ordinaryOf(place).forms || {}).filter((name) => typeof ordinaryOf(place).forms[name] === "object" && name !== "marks").join()}`, place])).values()];
const ground = (place, land) => { const it = placeAt(place), bars = barsOf(place), radius = radiusOf(place), maps = done(madeMaps({ key: it.key, kind: it.kind }, 256, 128)), look = withLand(worldLook(place, bars), place), airless = bars.air < 0.05 && bars.life < 0.05; const a = land.lng * RAD, b = land.lat * RAD, up = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], east = [Math.cos(a), 0, -Math.sin(a)], south = [Math.sin(a) * Math.sin(b), -Math.cos(b), Math.cos(a) * Math.sin(b)];
  return { maps, look, radius, airless, up, bars, at: (heights, x, z, fine = 1, hued = false) => { const to = up.map((v, n) => v + (east[n] * x + south[n] * z) / radius), far = Math.hypot(...to), { high, water, patch, hue } = heights.at(...to.map((v) => v / far), fine, hued); return { high, water, patch: [...patch], hue: [...hue] }; } }; };

test("only a world without a look of its own has it: none with a theme, no home but that of the Liss, no giant and none of the Sun's", () => {
  assert.ok(ordinaryOf(LISS).forms.bays); for (const place of [...homeWorlds().filter((key) => key !== LISS), "mars", "moon", "earth", "", ...NEAR.filter((key) => themeOf(key) || placeAt(key).kind === "giant")]) assert.equal(ordinaryOf(place), null, place);
  assert.ok(ORDINARY.length > 100); const look = worldLook("mars", { air: 0.1, warmth: 0.4, water: 0.1, life: 0 }); assert.equal(withLand(look, "mars"), look);
});
test("each has land and things of its own, the same each time, and no two are alike", () => {
  const said = ORDINARY.map((place) => { const its = ordinaryOf(place); for (const { name } of its.things) assert.ok(THINGS[name], name); return JSON.stringify([its.tables, its.canyons, its.dunes, its.forms, its.things]); }); assert.equal(new Set(said).size, said.length);
  for (const place of ORDINARY) { const { kind } = placeAt(place), its = ordinaryOf(place); if (["ice", "sea", "green", "lava"].includes(kind) || typeOf(placeAt(place)).name === "salt flats") assert.ok(!its.tables, `${place}: table mountains are for deserts`); assert.equal(Boolean(its.forms?.hot), Boolean(its.forms) && kind === "lava"); }
});
test("he can come down at every landing place: dry, level enough and clear of what stands or gapes round it", () => {
  assert.ok(EACH.length > 9, String(EACH.length)); for (const place of EACH) for (const land of landsOn(place).slice(0, 4)) {
    const { at, ...rest } = ground(place, land), heights = createHeights(rest), was = createHeights({ ...rest, look: worldLook(place, rest.bars) }), here = at(heights, 0, 0), then = at(was, 0, 0); assert.ok(here.water < here.high, `${place} ${land.name} is under water`);
    for (const [x, z] of [[14, 0], [-14, 0], [0, 14], [0, -14]]) { const one = at(heights, x, z); assert.ok(Number.isFinite(one.high) && one.water < one.high + 0.3, `${place} ${land.name}: water`); assert.ok(Math.abs(one.high - here.high) < Math.max(6, Math.abs(at(was, x, z).high - then.high) + 1.5), `${place} ${land.name}: ${(one.high - here.high).toFixed(1)} m`); }
  }
});
test("on a world of seas the sea is in sight from where he first comes down, and lava runs near by on one of lava", () => {
  for (const place of ORDINARY) { const { kind } = placeAt(place), its = ordinaryOf(place); if (!its.forms || !(kind === "sea" || its.forms.hot)) continue; const [land] = landsOn(place), { at, ...rest } = ground(place, land), heights = createHeights(rest); let near = 1e9;
    for (let far = 40; far < 1700 && near > 1e8; far += 20) for (let n = 0; n < 36; n += 1) { const one = at(heights, far * Math.cos(n * 10 * RAD), far * Math.sin(n * 10 * RAD), 4); if (kind === "sea" ? one.water > one.high + 1 : one.patch[0] > 0.6) near = Math.min(near, far); } assert.ok(near < 1700, `${place} ${land.name}`); }
});
test("where one comes down at the home of the Liss most of the land is green, with sand between, and it is green only where its look says so", () => {
  const green = [0.95, [0.05, 0.17, 0.045], [0.16, 0.27, 0.07]]; let near = 0, all = 0, bare = 0;
  for (const land of landsOn(LISS)) { const { at, ...rest } = ground(LISS, land), heights = createHeights({ ...rest, look: { ...rest.look, green } }), plain = createHeights(rest); for (let x = -300; x <= 300; x += 100) for (let z = -300; z <= 300; z += 100) { const one = at(heights, x, z, 4, true), was = at(plain, x, z, 4, true), lush = ({ hue }) => hue[1] > Math.max(hue[0], hue[2]); if (one.water > one.high) continue; all += 1; near += lush(one); bare += lush(was); } }
  assert.ok(near > all * 0.5, `${near} of ${all}`); assert.ok(near > bare * 2, `${bare} without it`);
});
test("a town of his stands dry on all of them", () => {
  for (const place of EACH) { const [land] = landsOn(place), { at, up, bars, ...rest } = ground(place, land), plain = createHeights(rest), plots = [{ at: 5, what: "camp" }], town = done(townOn({ city: cityOf({ plots, bars }), place, lng: land.lng, lat: land.lat, radius: rest.radius, high: plain.level(...up), many: 60 })), heights = createHeights({ ...rest, towns: [town] });
    for (const [x, z] of [[0, 0], [60, 0], [0, 60], [-60, -60]]) { const one = at(heights, x, z); assert.ok(one.water < one.high, `${place}: ${x}, ${z}`); } }
});
test("no water hangs over the land: beside every shore the ground comes up through it", () => {
  for (const place of EACH) for (const land of landsOn(place).slice(0, 3)) { const { at, ...rest } = ground(place, land), heights = createHeights(rest); for (let x = -4000; x <= 4000; x += 160) { let last = null; for (let z = -4000; z <= 4000; z += 40) { const one = at(heights, x, z, 8), wet = one.water > one.high; if (last && wet && !(last.water > last.high)) assert.ok(one.water < last.high + 14, `${place} ${land.name} at ${x}, ${z}: water ${(one.water - last.high).toFixed(0)} m over the shore`); last = one; } } }
});

test("deep under a lake the ground has the water's colour, and by the shore and on land its own", () => {
  const place = EACH.find((one) => ordinaryOf(one).forms?.bays), [land] = landsOn(place), { at: _, ...rest } = ground(place, land), heights = createHeights({ ...rest, seaTint: [0.5, 1, 0.7] }), [face, a, b] = faceAt(...rest.up, rest.radius, [], true), row = SIDE + 1; let deep = 0, dry = 0;
  for (const cut of [6, 8, 10]) for (let k = 0; k < 6; k += 1) { const many = 2 ** cut, on = (v) => Math.max(0, Math.min(many - 1, Math.floor(((v / rest.radius / (Math.PI / 4) + 1) / 2) * many) + k - 3)), name = nameOf(face, cut, on(a), on(b)), one = makePiece(heights, name), plain = makePiece({ ...heights, under: null }, name);
    for (let j = 1; j < SIDE; j += 1) for (let i = 1; i < SIDE; i += 1) { const n = j * row + i, over = [n, n + 1, n - 1, n + row, n - row].map((q) => one.dry[q]), hue = [0, 1, 2].map((c) => one.hue[n * 3 + c]), was = [0, 1, 2].map((c) => plain.hue[n * 3 + c]); if (over.every((v) => v < -9.01)) { deep += 1; hue.forEach((v, c) => assert.ok(Math.abs(v - heights.under[c]) < 1e-6)); } else if (over.some((v) => v > -4)) { dry += 1; assert.deepEqual(hue, was); } } }
  assert.ok(deep > 100 && dry > 100, `${deep} deep, ${dry} by the shore or dry`);
});

test("from high up a world of ice has the craters it shows from space, as light and shade only, and close by it has none", () => {
  const place = EACH.find((one) => ordinaryOf(one).ice && ordinaryOf(one).forms.smooth), [land] = landsOn(place), { at: _, ...rest } = ground(place, land), heights = createHeights(rest), plain = createHeights({ ...rest, look: { ...rest.look, forms: { ...rest.look.forms, ice: false } } }); let seen = 0;
  for (const cut of [5, 6, 7]) for (const [i, j] of [[3, 5], [9, 11], [14, 20]]) { const name = nameOf(0, cut, i, j), [one, was] = [heights, plain].map((its) => makePiece(its, name)); assert.deepEqual(one.position, was.position); if (one.normal.some((v, n) => Math.abs(v - was.normal[n]) > 0.02)) seen += 1; }
  assert.ok(seen > 5, `${seen} of 9`); for (let n = 0; n < 200; n += 1) { const a = n * 0.1, b = Math.sin(n) * 1.4, up = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; assert.equal(heights.at(...up, 25, true).dent, 0); }
});

test("where nothing lives the ground's grass, snow and woods are written in as numbers, and where something lives they are not", () => {
  const look = (place) => lookOf(soilOf(place), barsOf(place), -9999, () => 100), dead = "p:tau-ceti:2", still = stillOf(ordinaryOf(dead), look(dead));
  for (const name of ["life=0.;", "snow=9999.;", "vec4 beds=", "vec4 worn=", "vec4 woodsAt="]) assert.ok(still.includes(name), `${name} in ${still}`);
  assert.equal(stillOf(ordinaryOf("p:r200-5:3"), look("p:r200-5:3")), ""); assert.equal(stillOf(null, look(dead)), "");
  assert.ok(ownLines({ ...ownGround(null, 0, ordinaryOf(dead)), still }).some(([, line]) => line === still)); assert.ok(!ownLines(ownGround(null, 0, ordinaryOf(dead))).some(([from]) => from.includes("life")));
});

test("nobody is stopped by the trunks of the trees, and everybody by the big rocks", () => { for (const [name, row] of Object.entries(THINGS)) assert.equal(row.solid > 0, !row.lives, name); });

test("stones, grass and trees can be made on every kind of ordinary world once the player has greened it", () => {
  const before = globalThis.document, pen = new Proxy({}, { get: (_, name) => (/Gradient$/.test(name) ? () => ({ addColorStop() {} }) : /ImageData$/.test(name) ? (...of) => { const [w, h] = of.slice(-2); return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4 || 4) }; } : () => {}), set: () => true }), bars = { air: 0.96, warmth: 0.88, water: 0.78, life: 0.6 };
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) };
  try { for (const place of EACH) { const made = createOutdoors({ all: {}, stuff: null, look: lookOf(soilOf(place), bars, 0, () => 9999), height: () => 0, bars, theme: ordinaryOf(place).stony }); assert.ok(made.meshes.length > 20, `${place}: grass and trees too`); made.dispose(); } }
  finally { if (before === undefined) delete globalThis.document; else globalThis.document = before; }
});

test("where something grows on an ordinary world the green shows over its own ground", () => {
  for (const place of EACH) { const own = ownGround(null, 0, ordinaryOf(place)); if (!own) continue; const line = (one) => ownLines(one).find(([from]) => from === "diffuseColor.rgb=c;")[1]; assert.equal(line(own), `${own.last}diffuseColor.rgb=c;`); const grown = line({ ...own, grown: true }); assert.ok(grown.includes(own.last) && grown.indexOf("c=mix(c,alive_,grow_)") > grown.indexOf(own.last), place); }
});

test("the rocks don't lie in the same spots wherever he comes down", () => {
  const seeds = ORDINARY.flatMap((place) => landsOn(place).map((land) => ordinaryOf(place).strews(land))); assert.ok(seeds.every((one) => Number.isInteger(one) && one > 0)); assert.ok(new Set(seeds).size > seeds.length * 0.98);
  const near = (seed) => { const { fields } = createStrewn({ height: () => 0, bars: { air: 0.1, warmth: 0.5, water: 0, life: 0 }, seed }); fields.middle.work(0, 0, Infinity, () => 0); return new Set(fields.middle.round(0, 0, 200).map(({ x, z }) => `${x.toFixed(1)} ${z.toFixed(1)}`)); };
  const [a, b] = [near(seeds[0]), near(seeds[9])]; assert.ok(a.size > 10 && b.size > 10); assert.ok([...a].filter((one) => b.has(one)).length < a.size * 0.5);
});
test("where a finer piece of ground takes the place of a coarser one nothing jumps, neither the shape of the land nor the light on it", () => {
  for (const place of EACH) {
    const { maps, look, radius, airless, up, bars } = ground(place, landsOn(place)[0]), heights = createHeights({ maps, look, radius, airless, bars }), spot = faceAt(...up, radius, [0, 0, 0], true), row = SIDE + 1, far = (piece, n) => Math.hypot(...[0, 1, 2].map((a) => piece.position[n * 3 + a] + piece.middle[a]));
    for (const cut of [10, 13]) {
      const many = 2 ** cut, [i, j] = [spot[1], spot[2]].map((v) => Math.floor(((v / radius / (Math.PI / 4) + 1) / 2) * many)), coarse = makePiece(heights, nameOf(spot[0], cut, i, j)), fine = makePiece(heights, nameOf(spot[0], cut + 1, i * 2 + 1, j * 2));
      for (let y = 0; y <= SIDE; y += 1) for (let x = 0; x <= SIDE; x += 1) {
        const o = y * row + x, was = [0, 1, 2].map((a) => fine.was[o * 4 + a] / 32767); assert.ok(was.every(Number.isFinite) && Math.hypot(...was) > 0.3 && Math.hypot(...was) < 1.001); if (x % 2 || y % 2) continue;
        const n = (y / 2) * row + x / 2 + SIDE / 2; assert.ok(Math.abs(far(fine, o) - fine.low[o * 2] - far(coarse, n)) < 0.01, `${place} ${cut} ${x} ${y}`); assert.ok(was.every((v, a) => Math.abs(v - coarse.normal[n * 3 + a]) < 1e-3), `${place} ${cut} ${x} ${y}: ${was}`);
      }
    }
  }
});
