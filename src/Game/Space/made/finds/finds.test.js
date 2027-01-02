/*! Open Historia — tests of the finds of an empty planet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { Vector3 } from "three";
import { upOf } from "../../../../runtime/space/age/fixedPlaces.js";
import { weatherOn } from "../../../../runtime/space/age/weather.js";
import { siteOn } from "../../land/way.js";
import { createLand } from "../land.js";
import { madeOf } from "../ofPlace.js";
import { wildIn } from "../spread.js";
import { aimed, AIMS, DOES, MARKS, SAYS, TOLD } from "./desert.js";
import { bareFor, layOut } from "./layOut.js";
import { createOuting, RISES, SUIT, USUAL } from "./outing.js";
import { createOutside, skyOver } from "./outside.js";
import { SHAPES } from "./shapes.js";
import { createSuit } from "./suit.js";

const say = madeOf("p:trappist-1:1"), land = createLand(say), places = layOut(land, say.start), far = { x: 1e5, z: 1e5, sheltered: true, driving: false }, at = (one, more = {}) => ({ x: one.x, z: one.z, sheltered: false, driving: false, ...more });
const CALM = { strength: 0, here: 0, due: 5, blown: false, strain: 0 }, BLOWS = { ...CALM, strength: 1, here: 1, due: 0 }, until = (o, what, sky, him = far, most = 400) => { for (let t = 0; t < most; t += 0.1) { const said = o.step(0.1, him, sky); if (said.includes(what)) return t; } assert.fail(`never ${what}`); };

test("the same land gives the same places, on level ground, and far enough from each other", () => {
  assert.deepEqual(layOut(land, say.start), places); for (const one of [places.hall, ...places.pillars, places.star, places.bones, places.recorder]) { const h = land.height(one.x, one.z); assert.equal(one.y, h); for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) assert.ok(Math.abs(land.height(one.x + a, one.z + b) - h) < 1.3); }
  const d = Math.hypot(places.hall.x - say.start.x, places.hall.z - say.start.z); assert.ok(d >= 500 && d <= 910); for (const one of places.pillars) { const r = Math.hypot(one.x - places.hall.x, one.z - places.hall.z); assert.ok(r > 38 && r < 66); }
});
test("nothing large grows where the finds stand", () => {
  const bare = bareFor(places), bared = createLand({ ...say, bare }), rows = say.grows.filter((one) => one.net === "tall"); for (const [x, z, r] of bare) { const i = Math.floor(x / 128), j = Math.floor(z / 128); for (const list of Object.values(wildIn(bared, rows, i, j, 128))) for (let n = 0; n < list.length; n += 10) assert.ok(Math.hypot(list[n] - x, list[n + 2] - z) >= r - 0.01); }
});
test("a pillar sleeps while it is calm, and wakes in the storm", () => { const o = createOuting(places), him = at(places.pillars[0]); o.step(0.1, him, CALM); assert.equal(o.offers(him).can, false); assert.deepEqual(o.use(him), ["asleep"]); o.step(0.1, him, BLOWS); assert.equal(o.offers(him).can, true); assert.deepEqual(o.use(him), ["lit"]); assert.equal(o.offers(him), null); });
test("two in one storm and one in the next open nothing", () => { const o = createOuting(places); o.step(0.1, far, BLOWS); o.use(at(places.pillars[0])); o.use(at(places.pillars[1])); assert.deepEqual(o.step(0.1, far, CALM), ["dark"]); assert.deepEqual(o.it.lit, [false, false, false]); o.step(0.1, far, BLOWS); o.use(at(places.pillars[2])); assert.equal(o.it.open, false); });
test("all three in one storm open the hall, and the clock goes home with him", () => {
  const o = createOuting(places); o.step(0.1, far, BLOWS); o.use(at(places.pillars[0])); o.use(at(places.pillars[1])); assert.deepEqual(o.use(at(places.pillars[2])), ["lit", "opens"]); assert.equal(o.offers(at(places.hall)), null); assert.ok(Math.abs(until(o, "risen", CALM) - RISES) < 0.3); assert.deepEqual(o.use(at(places.hall)), ["clock"]); assert.equal(o.it.home, false); assert.ok(o.step(0.1, { ...far, driving: true }, CALM).includes("home")); assert.equal(o.aim(), "done");
});
// A storm made for the test: hours until it is there, and how long it blows, over ground as flat as a table.
const outsideOf = (due, long, { breaks = [], sheltered = false, driving = false, rules = USUAL } = {}) => {
  let hour = 0; const wall = () => ({ id: "one", own: 0.5, off: (due - hour) * 60 * 40, aside: 0, half: 3000, deep: long * 60 * 40, fast: 40, strong: 1, wx: 0, wz: 1, x: 0, z: 0 }), sky = { at: () => ({ walls: [wall()], strength: hour > due && hour < due + long ? 1 : 0 }) }, me = { x: 0, y: 0, z: 0, air: false }, heard = [];
  const number = (value) => ({ value }), all = Object.fromEntries(["eye", "toSun", "grain", "seconds", "sunlit", "rim", "thick", "top", "warm"].map((key) => [key, number(new Vector3())])), made = { scene: { add() {} }, all, light: { intensity: 1 }, land: { height: () => 0 }, ground: () => 0, solid: () => ({ clear: (x, z) => ({ x, z }) }) };
  const outside = createOutside({ made, sky, me: () => me, his: { aboard: () => driving, breaks: () => breaks }, hue: "#a06030", rules, sounds: { say() {}, step() {}, hush() {} } }); if (sheltered) outside.keeps(() => true);
  return { outside, me, heard, run(hours, until_ = "") { for (let t = 0; t < hours * 60; t += 0.1) { hour += 0.1 / 60; const said = outside.step(0.1); heard.push(...said); if (until_ && said.includes(until_)) return t; } return null; } };
};
test("a storm is seen coming, blows, and is over, each told once", () => { const o = outsideOf(1, 0.5); o.run(2); assert.deepEqual(o.heard.filter((one) => one !== "swept"), ["comes", "blows", "over"]); });
test("the suit gives out in the open only, and the wind pushes him there", () => {
  const o = outsideOf(0, 2), t = o.run(2, "swept"); assert.ok(Math.abs(t - SUIT.lasts) < 1, `${t}`); assert.ok(o.me.z > 5); const safe = outsideOf(0, 2, { sheltered: true }); safe.run(2); assert.ok(!safe.heard.includes("swept")); assert.equal(safe.me.z, 0);
  const behind = outsideOf(0, 2, { breaks: [{ x: 0, z: -2, r: 4 }] }); behind.run(2); assert.ok(!behind.heard.includes("swept")); const before = outsideOf(0, 2, { breaks: [{ x: 0, z: 2, r: 4 }], rules: { ...USUAL, push: false } }); before.run(2); assert.ok(before.heard.includes("swept")); // (Only on the side away from the wind.)
  const rides = outsideOf(0, 2, { driving: true }); rides.run(2); assert.equal(rides.me.z, 0); const still = outsideOf(0, 2, { rules: { ...USUAL, push: false, suit: { lasts: 0, mends: 9 } } }); still.run(2); assert.equal(still.me.z, 0); assert.ok(!still.heard.includes("swept"));
});
test("the storms round him lie where the planet has them, whichever way he is counted from", () => {
  const radius = 7e6, weather = weatherOn("p:trappist-1:1", { dice: "one", radius }); let hour = 4e5, lng = 0; for (; lng < 360; lng += 1) if (weather.near(upOf(lng, weather.belt.lat), hour, 12000).length) break; const ball = { r: 1, km: radius / 1000, low: 0.01 };
  const one = siteOn({ ...ball, lng, lat: weather.belt.lat }), other = siteOn({ ...ball, lng: lng + 0.02, lat: weather.belt.lat + 0.01 }), over = (site) => skyOver({ weather, hour: () => hour, site: () => site }), [wall] = over(one).at(0, 0).walls, back = other.turn.clone().invert(), p = new Vector3(0, one.radius, 0).applyQuaternion(one.turn).applyQuaternion(back), same = over(other).at(p.x, p.z).walls.find(({ id }) => id === wall.id);
  const on = (site, { x, z }) => new Vector3(x, site.radius, z).applyQuaternion(site.turn).normalize(); assert.ok(on(one, wall).angleTo(on(other, same)) * radius < 40); assert.ok(Math.abs(Math.hypot(wall.wx, wall.wz) - 1) < 1e-9); hour += 0.05; const later = over(one).at(0, 0).walls.find(({ id }) => id === wall.id); assert.ok((later.x - wall.x) * wall.wx + (later.z - wall.z) * wall.wz > wall.fast); // (It goes the way it says.)
});
test("running from pillar to pillar can be done in one storm, with a rest behind each", () => { const [a, b, c] = places.pillars, leg = (p, q) => Math.hypot(p.x - q.x, p.z - q.z) / 5; for (const one of [leg(a, b), leg(b, c), leg(c, a)]) assert.ok(one < SUIT.lasts * 0.75, `${one}`); assert.ok(leg(a, b) + leg(b, c) + 2 * SUIT.mends < 90); });
test("the scanner is blind in a storm, and there are words for everything", () => {
  const o = createOuting(places), words = (sky) => { o.step(0.1, far, sky); for (const { kind } of o.marks()) assert.ok(MARKS[kind], kind); const aim = aimed(AIMS[o.aim()], sky.due); assert.ok(aim && !aim.includes("{"), o.aim()); }; words(CALM); assert.equal(o.marks().length, 3); o.use(at(places.recorder)); assert.equal(o.marks().filter(({ kind }) => kind === "pillar").length, 3); for (const sky of [CALM, { ...CALM, due: null }, { ...CALM, due: 0.5 }, { ...BLOWS, strain: 0.7 }, BLOWS]) words(sky); assert.deepEqual(o.marks(), []); words({ ...CALM, blown: true }); assert.ok(o.marks().some(({ id }) => id === "bones"));
  for (const key of ["recorder", "star", "bones", "clock"]) { assert.ok(DOES[key]); assert.equal(SAYS[key].length, 2); } for (const key of ["comes", "blows", "lit", "dark", "over", "past", "opens", "swept"]) assert.ok(TOLD[key]);
});
test("every shape can be made, as plain as it gets", () => { for (const [name, [make, distances]] of Object.entries(SHAPES)) distances.forEach((_, n) => { const g = make([1, 0.5, 0.22][n]); assert.ok(g.index.count > 0, name); for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v), name); }); });
test("blows and weather wear the same suit, and it is whole again once it has given out", () => { const suit = createSuit({ mends: 9 }); assert.equal(suit.struck(60), false); assert.ok(Math.abs(suit.it.strain - 0.6) < 1e-9); suit.step(4.5); assert.ok(Math.abs(suit.it.strain - 0.1) < 1e-9); assert.equal(suit.step(9, 45), false); assert.equal(suit.struck(80), true); assert.equal(suit.it.strain, 0); });
