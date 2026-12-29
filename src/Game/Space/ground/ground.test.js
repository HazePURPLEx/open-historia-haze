import assert from "node:assert/strict";
import test from "node:test";
import { DISTRICT_KEYS, DISTRICTS, districtOf } from "../../../runtime/space/age/districts.js";
import { cornersOf, middleOf, plotNear, plotsWithin, PLOTS_MOST } from "../../../runtime/space/age/plots.js";
import { asFound } from "../../../runtime/space/age/green.js";
import { STARS, worldsRound } from "../../../runtime/space/age/stars.js";
import { paintOf } from "../world/worldPaint.js";
import { PLACE_KEYS } from "../../../runtime/space/places.js";
import { basesOf } from "./bases.js";
import { districtGeometry, KINDS, parkTrees } from "./buildings.js";
import { flatPicture, flatTrees } from "./flat.js";
import { DOMED, DUG } from "./kinds.js";
import { SHORES, shoreAt } from "./novaLand.js";
import { domeOf, heightOn, landAt, landNet, MIDDLE, PAD, ringsOf, seaOf, SIZE, tallOf, treeNow, treeSpots } from "./land.js";
import { iceAt, iceLeft, NEARS } from "./near.js";
import { BufferAttribute, BufferGeometry } from "three";
import { between, laidOut } from "./laidOut.js";
import { groundNumbers, NOISE, REACH, spotRows, WIDE } from "./numbers.js";
import { landOf, soilOf } from "./soils.js";
import { NEAR } from "../../../runtime/space/age/spots.js";

const whole = (many, seed) => { const work = landNet(many, seed); for (;;) { const now = work.next(); if (now.done) return now.value; } };
const NET = whole(160), TREES = treeSpots(NET), DEAD = { air: 0.01, warmth: 0.3, water: 0.05, life: 0 }, GREEN = { air: 0.76, warmth: 0.88, water: 0.76, life: 0.62 }, EARTH = { air: 1, warmth: 1, water: 0.95, life: 1 };

test("every plot of a colony as large as it gets lies on dry, level ground, whichever piece of land it is", () => {
  const sea = seaOf(EARTH); assert.ok(sea > seaOf(GREEN) && seaOf(DEAD) < -5);
  for (const seed of [0, 1, 2, 3, 77]) for (let at = 0; at < PLOTS_MOST; at += 1) { const mid = middleOf(at, SIZE), high = landAt(mid.x + MIDDLE.x, mid.y + MIDDLE.y, seed); if (Math.hypot(mid.x, mid.y) < 4.2) assert.ok(high > 0.03 && high < PAD + 0.04, `seed ${seed}, plot ${at}: ${high}`); }
});

test("the land is the same each time, and another colony's is another", () => {
  assert.equal(landAt(3.3, -5.1, 4), landAt(3.3, -5.1, 4)); assert.ok(Math.abs(landAt(3.3, -8, 4) - landAt(3.3, -8, 5)) > 1e-3);
  assert.ok(Math.abs(heightOn(NET, 1.234, 2.345) - landAt(1.234, 2.345)) < 0.05);
});

test("life brings trees one at a time, none before there is any and none in the sea", () => {
  const many = (bars) => TREES.filter((one) => treeNow(one, bars.life, seaOf(bars)) > 0), few = many(GREEN), lots = many(EARTH);
  assert.equal(many(DEAD).length, 0); assert.ok(few.length > 1000 && lots.length > 2 * few.length); assert.ok(lots.every((one) => one.ground > seaOf(EARTH)));
  let last = 0; for (let life = 0; life <= 1; life += 0.05) { const now = many({ ...EARTH, life }).length; assert.ok(now >= last); last = now; }
});

test("trees stand in woods with open ground between them", () => {
  const sea = seaOf(EARTH), dry = TREES.filter((one) => one.ground > sea + 0.05 && one.ground < 1.2), cells = new Map(); for (const one of dry) { const key = `${Math.floor(one.x / 0.6)}/${Math.floor(one.y / 0.6)}`, cell = cells.get(key) || [0, 0]; cell[0] += treeNow(one, 1, sea) > 0 ? 1 : 0; cell[1] += 1; cells.set(key, cell); }
  const shares = [...cells.values()].filter(([, all]) => all >= 10).map(([with_, all]) => with_ / all), part = (is) => shares.filter(is).length / shares.length; assert.ok(shares.length > 200);
  assert.ok(part((share) => share > 0.8) > 0.12, `closed woods: ${part((share) => share > 0.8)}`); assert.ok(part((share) => share < 0.12) > 0.25, `open ground: ${part((share) => share < 0.12)}`);
});

test("the domes come down when the air can be breathed, and then the city goes up", () => { assert.equal(domeOf(GREEN), 1); assert.equal(domeOf(EARTH), 0); assert.ok(tallOf(EARTH) > 2 * tallOf(GREEN)); });

test("there is a model for each of the twelve districts, standing on its own plot, and the same one each time", () => {
  assert.deepEqual([...KINDS].sort(), [...DISTRICT_KEYS, "site", "camp"].sort()); assert.equal(DISTRICTS.length, 12); for (const one of DISTRICTS) for (const key of one.better) assert.ok(districtOf(key)); for (const key of [...DOMED, ...DUG]) assert.ok(districtOf(key));
  for (const what of KINDS) for (const at of [0, 5, 40]) for (const towers of [false, true]) {
    const g = districtGeometry(what, at, { tall: 1, towers }), p = g.attributes.position, n = g.attributes.normal; assert.ok(p.count > 40, what); assert.equal(g.attributes.color.count, p.count);
    for (let i = 0; i < p.count; i += 1) { assert.ok([p.getX(i), p.getY(i), p.getZ(i)].every(Number.isFinite)); assert.ok(Math.hypot(p.getX(i), p.getZ(i)) <= SIZE * 1.02, `${what} reaches over its edge: ${Math.hypot(p.getX(i), p.getZ(i)) / SIZE}`); assert.ok(Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1) < 0.2, what); }
    assert.ok(Math.max(...g.index.array) < p.count); assert.deepEqual(districtGeometry(what, at, { tall: 1, towers }).attributes.position.array, p.array);
  }
  assert.ok(parkTrees(3).length > 15);
});

test("the plan from above is the same place: sea where the 3D has sea, no trees on the plots", () => {
  const w = 96, h = 73, dry = flatPicture(NET, DEAD, "mars", w, h), wet = flatPicture(NET, EARTH, "mars", w, h), corner = ((h - 4) * w + w - 6) * 4; assert.equal(dry.data.length, w * h * 4);
  assert.ok(wet.data[corner + 2] > wet.data[corner] * 1.5 && dry.data[corner] > dry.data[corner + 2]);
  const taken = (x, y) => plotNear(x, y, SIZE) === 0, trees = flatTrees(TREES, EARTH, taken); assert.ok(trees.length > 500 && trees.every((one) => !taken(one.x - MIDDLE.x, one.y - MIDDLE.y))); assert.equal(flatTrees(TREES, DEAD, taken).length, 0);
});

test("the Errant Moon has the ground of a moon", () => assert.equal(soilOf("m:sun"), soilOf("moon")));
test("every place he can settle has a ground of its own", () => { for (const place of PLACE_KEYS) if (place !== "orbit") { const soil = soilOf(place); assert.ok(["dust", "sand", "rust", "cliff", "leaf", "deep"].every((key) => /^#[0-9a-f]{6}$/.test(soil[key])), place); } assert.equal(soilOf("nowhere"), soilOf("mars")); });
test("the three shores of Nova Prime: each its own land, its mark on dry ground with nothing in the way, and no crater anywhere", () => {
  const sea = seaOf({ water: 0.96 });
  for (const [key, { mark: [x, y] }] of Object.entries(SHORES)) { assert.ok(shoreAt(key, x, y) > sea + 0.1, key); assert.equal(shoreAt(key, x, y), shoreAt(key, x, y)); let wet = 0, all = 0; for (let a = -9; a <= 9; a += 0.5) for (let b = -7; b <= 7; b += 0.5) { all += 1; if (shoreAt(key, a, b) < sea) wet += 1; } assert.ok(wet / all > 0.05 && wet / all < 0.7, `${key}: ${wet / all}`); }
  assert.notEqual(landAt(-7.2, -3.6, 4, true), landAt(-7.2, -3.6, 4)); for (let at = 0; at < 19; at += 1) { const mid = middleOf(at, SIZE); assert.ok(Math.abs(landAt(mid.x + MIDDLE.x, mid.y + MIDDLE.y, 4, true) - 0.12) < 0.12); }
});
test("what lies beside a colony: each its own land, the plots level and dry whichever it is, and nothing beside one that is told of none", () => {
  assert.deepEqual([...NEARS].sort(), [...NEAR].sort()); const sea = seaOf(EARTH), mean = (rows) => rows.reduce((sum, one) => sum + one, 0) / rows.length;
  const behind = (near, seed) => Array.from({ length: 200 }, (_, n) => landAt((n % 20) - 10, -4.8 - Math.floor(n / 20) * 0.9, seed, false, near)), front = (near, seed) => Array.from({ length: 60 }, (_, n) => landAt(5 + (n % 6), Math.floor(n / 6) * 0.9 - 2, seed, false, near));
  for (const seed of [1, 40, 777, 9000]) {
    for (const near of NEARS) for (let at = 0; at < PLOTS_MOST; at += 1) { const mid = middleOf(at, SIZE), high = landAt(mid.x + MIDDLE.x, mid.y + MIDDLE.y, seed, false, near); assert.ok(Number.isFinite(high)); if (Math.hypot(mid.x, mid.y) < 4.2) assert.ok(high > sea + 0.3 && high > 0.03 && high < PAD + 0.04, `${near}, seed ${seed}, plot ${at}: ${high}`); }
    assert.ok(Math.min(...behind("canyon", seed)) < -2.5 && Math.min(...behind("crater", seed)) < -1.2 && Math.max(...behind("mountain", seed)) > 4 && Math.max(...behind("plain", seed)) < 1.8, `seed ${seed}`); assert.ok(mean(front("shore", seed)) < mean(front("", seed)));
    assert.equal(iceAt("ice", 0, 12, seed), 1); assert.equal(iceAt("ice", 0, 3, seed), 0); assert.equal(iceAt("canyon", 0, 12, seed), 0); assert.equal(landOf("mars")(3, -8, seed), landAt(3, -8, seed));
  }
  assert.ok(iceLeft(-40) === 1 && iceLeft(16) === 0); assert.notDeepEqual(behind("canyon", 5), behind("canyon", 6));
});

const three = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)), lean = ([r, g, b]) => { const all = r + g + b || 1; return [r / all, g / all, b / all]; }, apart = (a, b) => Math.max(...lean(a).map((v, n) => Math.abs(v - lean(b)[n])));
test("he comes down on the world he saw: the ground of every made-up world has the colours its globe is painted with", () => {
  let seen = 0; const kinds = new Set();
  for (const one of STARS.flatMap((star) => worldsRound(star.key))) {
    if (one.kind === "giant" || !one.star) continue; seen += 1; kinds.add(one.kind); const soil = soilOf(one.key), [low, mid, high] = paintOf(one).map(three);
    assert.ok(apart(three(soil.dust), mid) < 0.02 && apart(three(soil.sand), high) < 0.02, one.name); const bright = (rgb) => rgb.reduce((sum, v) => sum + v, 0); assert.ok(bright(three(soil.dust)) <= bright(mid) && bright(three(soil.dust)) > bright(mid) * 0.6, one.name); assert.ok(low);
    assert.equal(soilOf(one.key), soil);
  }
  assert.ok(seen > 40 && kinds.size >= 4, `${seen} ${[...kinds]}`);
});
test("without air there is no sea, however much ice there is, and with air it comes", () => {
  for (const place of PLACE_KEYS) { const [air, warmth, water, life] = asFound(place).map((v) => v / 100); if (soilOf(place).airless) assert.ok(seaOf({ air, warmth, water, life }) < -4, place); }
  assert.ok(seaOf({ air: 0.6, water: 0.6 }) > -3); assert.ok(seaOf({ air: 0.02, water: 0.9 }) < -4);
});
test("the bases of countries stand each on plots of their own, and keep off his", () => {
  const flags = Array.from({ length: 6 }, (_, n) => ({ colour: `#00000${n}`, src: "" })), alone = basesOf(flags), all = [...alone.plots.map(({ at }) => at), ...alone.flags.map(({ at }) => at)];
  assert.equal(alone.flags.length, 5); assert.ok(all.every((at) => at >= 0 && at < PLOTS_MOST)); assert.equal(new Set(all).size, all.length); assert.equal(alone.flags[0].colour, "#000000"); assert.equal(alone.plots[0].at, 0);
  const his = Array.from({ length: 19 }, (_, at) => at), beside = basesOf(flags, his); assert.ok(beside.flags.length >= 1 || !beside.plots.length); assert.ok([...beside.plots, ...beside.flags].every(({ at }) => !his.includes(at))); assert.equal(basesOf(flags, [0]).flags.length, 4); assert.deepEqual(basesOf([]), { plots: [], flags: [] });
});
test("a city makes room for itself: with 37 or 61 plots every one of them lies level and dry right out to its corners, whatever is beside it", () => {
  assert.deepEqual([[], [{ at: 0 }], [{ at: 18 }], [{ at: 19 }], [{ at: 36 }], [{ at: 37 }], [{ at: 60 }]].map((plots) => ringsOf(plots)), [2, 2, 2, 3, 3, 4, 4]); assert.equal(ringsOf([{ at: 3 }], [4, 40]), 4);
  const sea = seaOf(EARTH); for (const rings of [3, 4]) for (const seed of [0, 40, 777]) for (const near of ["", ...NEARS]) for (let at = 0; at < plotsWithin(rings); at += 1) { const mid = middleOf(at, SIZE); for (const corner of [{ x: 0, y: 0 }, ...cornersOf(SIZE * 0.9)]) { const high = landAt(mid.x + MIDDLE.x + corner.x, mid.y + MIDDLE.y + corner.y, seed, false, near, rings); assert.ok(high > sea + 0.25 && high > 0 && high < PAD + 0.06, `${near}, seed ${seed}, ${rings} rings, plot ${at}: ${high}`); } }
});
test("all of a ground worked out ahead of its picture is the same land: heights, slopes, depths and trees", async () => {
  const what = { many: 96, place: "mars", seed: 40, near: "ice", rings: 3, noise: true }, it = await between(groundNumbers(what)), side = 97, at = 20 * side + 33, x = it.line[33], y = it.line[20];
  assert.ok(Math.abs(it.height[at] - landOf("mars", "", "ice", 3)(x, y, 40)) < 1e-6); assert.deepEqual([...it.pos.slice(at * 3, at * 3 + 3)], [x, it.height[at], y]);
  const own = new BufferGeometry(); own.setAttribute("position", new BufferAttribute(it.pos, 3)); own.setIndex(new BufferAttribute(it.index, 1)); own.computeVertexNormals(); const as = own.attributes.normal.array; assert.ok(it.normal.every((v, n) => Math.abs(v - as[n]) < 1e-4));
  const place = (n) => ((n + 0.5) / WIDE - 0.5) * 2 * REACH; for (const [i, j] of [[5, 9], [200, 180], [383, 60]]) assert.ok(Math.abs(it.deep[j * WIDE + i] - heightOn(it, place(i), place(j))) < 1e-5);
  const trees = treeSpots(it, 40).sort((a, b) => a.luck - b.luck); assert.deepEqual(spotRows(it.spots), trees); assert.ok(it.frost.some((v) => v === 1) && it.frost[at + side * 40] === 0); assert.equal(it.noise.length, NOISE * NOISE * 2);
  assert.equal((await laidOut({ ...what, noise: false })).noise, undefined); assert.equal(await laidOut(what, () => false), null);
});
