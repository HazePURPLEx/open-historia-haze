/*! Open Historia — tests of made worlds in the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { Color, Quaternion, ShaderLib, Vector3 } from "three";
import { placeAt } from "../../../../runtime/space/places.js";
import { heightTo } from "../../world/worldMaps.js";
import { groundOfWorld } from "../../open/real.js";
import { cutsOf, longOf, makePiece, SIDE } from "../../open/tiles.js";
import { heavensOf } from "../../walk/heavens.js";
import { paintHeavens } from "../../walk/heavensOn.js";
import { airsOf } from "./airs.js";
import { byLowSun, onGlobe } from "./arrive.js";
import { chartsOf } from "./charts.js";
import { madeOver } from "./heights.js";
import { createThings, lit } from "./things.js";
import { thingLook, thingShade } from "../look.js";
import { isThings, shared, squareName, squareOf } from "./squares.js";
import { JOINED, madeOn } from "./which.js";
import { citiesAt, cityUnder, lightAt, townOn } from "./cities.js";

const R = 1737000, cuts = cutsOf(R), way = (n) => { const y = 1 - (2 * (n + 0.5)) / 4000, a = n * 2.399963, c = Math.sqrt(1 - y * y); return [Math.sin(a) * c, y, Math.cos(a) * c]; };
// (A level ball in place of the world's own land.)
const level = () => { const it = { high: 0, water: -1e9, hue: [0.1, 0.1, 0.1], patch: [1, 0], dent: 0 }; return { radius: R, sea: -1e9, at: () => { it.high = 100; return it; } }; };

test("nothing of it is asked for unless the game was built for it", () => { const bare = { air: 0, life: 0 }; assert.equal(madeOn("moon", bare), null); assert.ok(madeOn("moon", bare, true)); assert.equal(madeOn("mars", bare), null); assert.ok(madeOn("moon", bare, true).name === "The Moon"); assert.equal(madeOn("moon", { air: 0.4, life: 0 }, true), null); });
test("every place of a globe lies in a chart, the nearest one first, and comes back to where it was", () => {
  const charts = chartsOf(R), back = [0, 0, 0]; let two = 0;
  for (let n = 0; n < 4000; n += 1) { const p = way(n), at = charts.at(...p); assert.ok(at.many >= 1 && at.many <= 4); assert.ok(Math.abs(at.much.slice(0, at.many).reduce((a, b) => a + b) - 1) < 1e-9); if (at.many > 1) two += 1; for (let k = 0; k < at.many; k += 1) { assert.ok(at.much[k] <= at.much[0] + 1e-9); charts.back(at.id[k], at.x[k], at.z[k], back); assert.ok(Math.hypot(...back.map((v, m) => v - p[m])) * R < 1e-3); } }
  assert.ok(two < 600, `${two} of 4000 lie between charts`);
});
test("the ground never jumps, not where two charts meet either", () => {
  const heights = madeOver(level(), JOINED.moon, { cuts }); let most = 0;
  for (let n = 0; n < 40; n += 1) { const [x, y, z] = way(n * 97 + 5); for (let k = 0; k < 4000; k += 1) { const a = (k * 50) / R, l = Math.hypot(x + a, y, z), p = [(x + a) / l, y / l, z / l]; if (heights.charts.at(...p).many < 2) continue; const near = [0, 0.05].map((by) => heights.at(p[0], p[1] + by / R, p[2], 1.3).high); most = Math.max(most, Math.abs(near[0] - near[1])); } }
  assert.ok(most < 0.2, `${most} m within 5 cm`);
});
test("a piece brings its colours and what it is laid with, and its edge is its neighbour's", () => {
  const heights = madeOver(level(), JOINED.moon, { cuts }), a = makePiece(heights, `0/${cuts}/9000/9000`), b = makePiece(heights, `0/${cuts}/9001/9000`), row = SIDE + 1; assert.ok(a.dyes.some((v) => v > 0 && v < 255)); for (let n = 0; n < row * row; n += 1) { const sum = a.skin.slice(n * 4, n * 4 + 4).reduce((x, y) => x + y); assert.ok(sum > 245 && sum < 262, `${sum}`); }
  for (let j = 0; j < row; j += 1) { const p = j * row + SIDE, q = j * row, off = [0, 1, 2].map((k) => a.position[p * 3 + k] + a.middle[k] - b.position[q * 3 + k] - b.middle[k]); assert.ok(Math.hypot(...off) < 1e-3); for (let k = 0; k < 4; k += 1) assert.equal(a.dyes[p * 4 + k], b.dyes[q * 4 + k]); }
});
test("nothing of it lies on what is paved", () => {
  const town = { empty: false, here: (x, y, z) => (z > 0 ? { x: x * R, z: -y * R } : null), beside: (x, z) => Math.hypot(x, z) - 200 }, heights = madeOver(level(), JOINED.moon, { cuts, towns: [town] }); let some = 0;
  for (let n = 0; n < 400; n += 1) { const a = n * 2.4, r = n * 1.2, x = (Math.cos(a) * r) / R, y = (Math.sin(a) * r) / R, l = Math.hypot(x, y, 1), h = heights.at(x / l, y / l, 1 / l, 1.3).high; if (r < 228) assert.equal(h, 100); else if (Math.abs(h - 100) > 0.05) some += 1; } assert.ok(some > 20);
});
test("what lies there stands on the very ground that is drawn", () => {
  const heights = madeOver(level(), JOINED.moon, { cuts }), at = heights.charts.at(...way(700)), id = at.id[0], size = 64, { middle, rows } = heights.things("mid", id, Math.floor(at.x[0] / size), Math.floor(at.z[0] / size), size); let many = 0; assert.ok(longOf(cuts, R) / SIDE < 2);
  for (const list of Object.values(rows)) for (let n = 0; n < list.length; n += 10) { const p = [0, 1, 2].map((k) => middle[k] + list[n + k]), l = Math.hypot(...p), ground = heights.at(p[0] / l, p[1] / l, p[2] / l, longOf(cuts, R) / SIDE).high; assert.ok(Math.abs(l - R - ground + 0.3 * list[n + 4]) < 0.6, `${l - R - ground}`); many += 1; } assert.ok(many > 0);
});
test("ground and things share one crew, and each gets its own back", () => {
  const asked = [], done = []; const { ground, things } = shared({ ask: (names) => { asked.push(names); }, take: () => done.shift(), waiting: 0, dispose() {} }), name = squareName("mid", 7, -3, 12, 64); assert.ok(isThings(name)); assert.deepEqual(squareOf(name), ["mid", 7, -3, 12, 64]);
  ground.ask(["0/1/0/0", "0/1/0/1", "0/1/1/0"]); things.ask([name]); assert.deepEqual(asked.at(-1), ["0/1/0/0", "0/1/0/1", name, "0/1/1/0"]); done.push({ name }, { name: "0/1/0/0" }); assert.equal(ground.take().name, "0/1/0/0"); assert.equal(things.take().name, name); assert.equal(things.take(), undefined);
});

// --- Planets of other stars, whose land is all their description's
const DESERT = "p:trappist-1:1", SEA = "p:trappist-1:3", barsOf = (place) => Object.fromEntries(["air", "warmth", "water", "life"].map((name, n) => [name, placeAt(place).bars[n] / 100]));
// (A world of land, 900 m over its sea, on one half and of sea as deep on the other.)
const halves = (radius, sea) => { const w = 64, h = 32, picture = (at) => { const data = new Uint8Array(w * h * 4); for (let n = 0; n < w * h; n += 1) data.set([...at(n % w), 0, 255].slice(0, 4), n * 4); return { w, h, data }; }; return { radius, maps: { heights: picture((x) => heightTo(sea + (x < w / 2 ? -900 : 900))), rivers: picture(() => [0, 0]), base: picture(() => [90, 90]) }, look: { bars: { air: 0.42, warmth: 0.6, water: 0.92, life: 0 }, sea } }; };
test("a planet of another star is drawn from the description of its kind only while nobody has changed it", () => {
  for (const place of [DESERT, SEA]) { const bars = barsOf(place); assert.equal(madeOn(place, bars), null); assert.ok(madeOn(place, bars, true).whole); assert.equal(madeOn(place, { ...bars, life: 0.3 }, true), null); }
});
test("its stones lie on the ground wherever on it he is, however far that chart lies out", () => {
  const radius = 9500000, cut = cutsOf(radius), heights = madeOver({ ...level(), radius }, madeOn(DESERT, barsOf(DESERT), true), { cuts: cut }), size = 64, places = new Set(); let many = 0;
  for (const n of [3990, 2300]) { const at = heights.charts.at(...way(n)); for (let k = 0; k < 6; k += 1) { const { middle, rows } = heights.things("mid", at.id[0], Math.floor(at.x[0] / size) + k * 3, Math.floor(at.z[0] / size), size); for (const list of Object.values(rows)) for (let o = 0; o < list.length; o += 10) { const p = [0, 1, 2].map((m) => middle[m] + list[o + m]), l = Math.hypot(...p), ground = heights.at(p[0] / l, p[1] / l, p[2] / l, longOf(cut, radius) / SIDE).high; assert.ok(Math.abs(l - radius - ground + 0.3 * list[o + 4]) < 0.6, `${l - radius - ground}`); places.add([0, 1, 2].map((m) => list[o + m].toFixed(2)).join()); many += 1; } } }
  assert.ok(many > 40 && places.size > many * 0.8, `${places.size} of ${many} lie somewhere of their own`);
});
test("a world with a sea has shores wherever its map has land, and open sea where it has none", () => {
  const radius = 4600000, sea = -1900, heights = groundOfWorld({ ...halves(radius, sea), made: madeOn(SEA, barsOf(SEA), true) }); let wet = 0, dry = 0, far = 0;
  for (let n = 0; n < 600; n += 1) { const a = 0.3 + (n * 1500) / radius, h = heights.at(Math.sin(a), 0.1, Math.cos(a), 1.3); if (h.high < sea) wet += 1; else dry += 1; assert.ok(h.high < sea + 400); assert.equal(h.water, sea); const out = heights.at(-Math.sin(a), 0.1, Math.cos(a), 1.3); if (out.high > sea) far += 1; assert.equal(out.water, sea, "there is water over the deepest floor too"); }
  assert.ok(wet > 40 && dry > 200, `${wet} wet, ${dry} dry`); assert.equal(far, 0);
});
test("a planet's air has its description's colours, haze and light, whether thin or thick, and the Moon keeps the game's", () => {
  const air = (x) => ({ dustLow: { value: new Color(1, 0, 0) }, dustHigh: { value: new Color(1, 0, 0) }, halo: { value: new Color(1, 1, 1) }, sunTint: { value: new Color(1, 0, 0) }, hung: { value: 0 }, airy: { value: { x, y: 1, z: 0.0002, w: 0 } } }), thin = air(0), ours = air(1), its = airsOf(madeOn(DESERT, barsOf(DESERT), true));
  its.on(thin); airsOf(madeOn(SEA, barsOf(SEA), true)).on(ours); assert.equal(thin.hung.value, 1); assert.ok(thin.dustLow.value.g > 0.05 && thin.sunTint.value.g > 0.5); assert.equal(ours.hung.value, 0); assert.equal(ours.dustLow.value.g, 0); assert.equal(airsOf(JOINED.moon), null); assert.equal(airsOf(null), null);
  // (A low sun lights as much as a high one, and one below the edge of the world nothing.)
  const deg = Math.PI / 180; assert.ok(its.strong(9 * deg) > its.strong(45 * deg)); assert.equal(its.strong(-2 * deg), 0);
});
test("the suns in the sky are where made/join/airs.js looks for them", () => { const painted = paintHeavens(heavensOf(DESERT, barsOf(DESERT))), its = airsOf(madeOn(DESERT, barsOf(DESERT), true)); assert.notEqual(its.code(painted.code()), painted.code()); painted.dispose(); });
test("where nobody lives he is led to ground with a low sun, at every hour, and the sun stays where it is", () => {
  for (const id of [DESERT, SEA]) {
    let found = 0; const heights = groundOfWorld({ ...halves(id === SEA ? 4600000 : 7000000, -1900), made: madeOn(id, barsOf(id), true) }), mark = { key: id, name: "x", lng: 20, lat: 12, land: "y" }, station = { key: "s", dock: true, lng: 0, lat: 0 }, made = madeOn(id, barsOf(id), true), high = made.sky.light.from[0];
    for (let n = 0; n < 12; n += 1) {
      const sun = onGlobe({ lng: n * 30, lat: 20 - n * 3 }), place = { place: id, world: { made }, marks: [mark, station], sun, from: "", stands: null, begin: { at: onGlobe(mark).map((v) => v * 700), ahead: [1, 0, 0] } }, to = byLowSun(place, () => heights), [now] = to.marks, up = onGlobe(now), stands = (Math.asin(up.reduce((sum, v, k) => sum + v * sun[k], 0)) * 180) / Math.PI;
      // (With nothing but sea all round where it stands low, he comes to the place on the map.)
      if (to === place) continue; found += 1; assert.ok(Math.abs(stands - high) < 7.5, `${id} ${n}: ${stands}`); assert.equal(to.sun, sun); assert.equal(to.marks[1], station); assert.equal(now.key, id); assert.ok(heights.at(...up, 20).high > heights.sea); assert.ok(Math.abs(Math.hypot(...to.begin.at) - 700) < 1e-6);
      for (const kept of [{ stands: {} }, { from: "s" }, { giant: {} }, { marks: [{ ...mark, key: "colony-1" }] }]) { const one = { ...place, ...kept }; assert.equal(byLowSun(one, () => heights), one); }
    }
    assert.ok(found > 9, `${found} of 12`);
  }
});

test("a city lies under its own people's station at their home, and nowhere else; it has all that CityWalk takes", async () => {
  const at = { id: "race-celestial-ring", owner: "other:liss", place: "p:r165-3:3" }, city = cityUnder(at, true);
  assert.equal(city.name, "The city of the Liss"); assert.equal(cityUnder(at, false), null); assert.equal(cityUnder({ ...at, place: "earth" }, true), null); assert.equal(cityUnder({ ...at, owner: "you" }, true), null); assert.equal(cityUnder(null, true), null);
  const got = await city.load(); const { fetchPlace, placesFrom } = await import("../planet/list.js"), { default: capital } = await fetchPlace(got.city); assert.ok(capital.say && capital.doings.length && capital.rooms.length); /* (Every island he can sail to from there can be fetched; the towns have their people, the wild ones none.) */ for (const one of placesFrom(got.city)) { assert.ok((await fetchPlace(one.key)).default.say, one.key); assert.equal(typeof got.town(one.key, {}).crowd, one.kind === "town" ? "function" : "undefined", one.key); } assert.equal(typeof got.crowd, "function"); assert.equal(typeof await got.dressed(), "function"); assert.ok(capital.say.night && capital.say.dusk);
});

test("over a home whose city lies under its station he is asked to go in by that, and nobody flies down; over every other world he does", () => {
  const station = { id: "race-celestial-ring", name: "Celestial Ring", owner: "other:liss", place: "p:r165-3:3", since: "2015-01-01", parts: [] }, world = { hisSpace: { age: { stations: [station] } } }, at = (place, date = "2016-01-01", on = true) => citiesAt(world, place, date, on);
  assert.deepEqual(at("p:r165-3:3"), [{ key: "race-celestial-ring", name: "The city of the Liss", under: "By their station, Celestial Ring", dock: true, down: { place: "capital", lng: -111, lat: 36 } }]); assert.deepEqual(at("p:r165-3:3", "2016-01-01", false), []);
  for (const place of ["earth", "moon", "p:trappist-1:1", ""]) assert.deepEqual(at(place), []);
});
test("whoever knows the Liss may land in their town on the ice, and it has its people and all three hours", async () => {
  const ICE = "p:r165-3:4", DAY = "2016-01-01", { withKnown } = await import("../../../../runtime/space/age/others.js"), world = withKnown({ hisSpace: { on: DAY } }, "liss", "met", DAY), town = townOn(world, ICE, DAY, true);
  assert.equal(town.name, "Ismere"); assert.equal(townOn(world, ICE, DAY, false), null); assert.equal(townOn({ hisSpace: { on: DAY } }, ICE, DAY, true), null); assert.equal(townOn(world, "p:r165-3:2", DAY, true), null);
  assert.deepEqual(citiesAt(world, ICE, DAY, true), [{ key: "ismere", name: "Ismere", under: "A town of the Liss, under glass on the ice", town: true, only: true }]); assert.deepEqual(citiesAt(world, ICE, DAY, false), []);
  const { one, city, crowd, dressed } = await town.load(); assert.equal(city, "ismere"); assert.ok(one.say.night && one.say.dusk && one.gravity > 0); assert.equal(typeof crowd({}), "function"); assert.equal(typeof await dressed(), "function"); assert.match(one.doings.find(({ kind }) => kind === "port").does, /your ship/);
});
test("the card of that world says who lives there; without the switch, or for whoever doesn't know them, it says what it always did", async () => {
  const ICE = "p:r165-3:4", DAY = "2016-01-01", { withKnown } = await import("../../../../runtime/space/age/others.js"), { withColonyOn } = await import("../../../../runtime/devTools.js"), { nearSaid } = await import("../../near/nearSaid.js"), world = withKnown({ hisSpace: { on: DAY } }, "liss", "met", DAY);
  const { card } = townOn(world, ICE, DAY, true); assert.match(card.near, /The Liss live here/); assert.ok(card.says && card.is && card.lands === "Ismere"); assert.equal(nearSaid(world, "", { place: ICE, star: "r165-3", level: 1 }, DAY).says, "Nobody lives here");
  // (With people of his own there, from before their space was closed to others, he flies down to them as he always did.)
  const { world: far, problem } = withColonyOn(world, "p:trappist-1:1", DAY), his = JSON.parse(JSON.stringify(far).replaceAll("p:trappist-1:1", ICE)); assert.equal(problem, undefined); assert.equal(citiesAt(his, ICE, DAY, true)[0].only, false);
});
test("what lies about on the ground of the game finds its rows beside it, and is told all that it asks for", () => {
  const from = (lib) => ({ uniforms: {}, vertexShader: ShaderLib[lib].vertexShader, fragmentShader: ShaderLib[lib].fragmentShader }), reach = { value: { x: 0, y: 60 } };
  for (const [material, lib] of [[lit(thingLook({ film: { value: 0 } }, null, reach), null), "lambert"], [thingShade({}), "depth"]]) {
    const s = from(lib); material.onBeforeCompile(s); assert.match(s.vertexShader, /attribute vec4 dyeAt;/); assert.doesNotMatch(s.vertexShader, /rows_|gl_DrawID/); assert.ok(s.uniforms.reachOf.value); for (const one of Object.values(s.uniforms)) assert.ok(one);
    assert.match(material.customProgramCacheKey(), /beside/);
  }
});
test("dusk, day and night follow each other, and the low sun of the morning is a dusk as well", () => { assert.deepEqual([3, 6.3, 12, 17.5, 19, 21.5].map(lightAt), ["night", "dusk", "day", "day", "dusk", "night"]); });

test("whoever has no clothes of a made city's own looks as their people do, also where that is only known after a while", async () => {
  const { looksBy } = await import("./peopleIn.js"), plain = (kind) => `as every ${kind}`;
  assert.equal(await looksBy(async (row) => (row.kind === "liss" ? "in armour" : null), "/", plain)({ kind: "liss" }), "in armour");
  assert.equal(await looksBy(async (row) => (row.kind === "liss" ? "in armour" : null), "/", plain)({ kind: "found" }), "as every found"); assert.equal(await looksBy(null, "/", plain)({ kind: "found" }), "as every found");
});
test("however many of a shape lie round him, all of them are drawn", () => {
  const heights = madeOver(level(), JOINED.moon, { cuts }), asked = [], crew = { ask: (names) => asked.push(...names.splice(0, 40)), take: () => { const name = asked.shift(); if (!name) return null; const [, kind, id, i, j, size] = name.split("/"); return { name, things: heights.things(kind, Number(id), Number(i), Number(j), Number(size)) }; } }, turn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(...way(700)));
  const things = createThings({ all: { toSun: { value: new Vector3(0, 1, 0) }, seconds: { value: 0 } }, heights, radius: R, crew }), gone = new Map(); for (const { geometry } of things.meshes) geometry.addEventListener("dispose", () => gone.set(geometry, geometry.attributes.dyeAt.data.count)); const before = things.meshes.map(({ geometry }) => geometry.attributes.dyeAt.data);
  things.from({ site: { turn, high: 0 }, keepOff: () => 1e9 }); for (let n = 0; n < 6; n += 1) things.near(0, 0); things.before({ shadowMap: {} }, null, { position: new Vector3(0, 2, 0) });
  let many = 0; things.meshes.forEach(({ geometry, count }, n) => { const { data } = geometry.attributes.dyeAt; assert.ok(count <= data.count); if (data === before[n]) return; many += 1; /* (three has to let go of the shape before it gets a larger buffer, or it goes on drawing as many as the first one held.) */ assert.ok(gone.has(geometry)); }); assert.ok(many > 0, "nothing lay there often enough"); things.dispose();
});
