/*! Open Historia — tests of the finds of an empty planet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createLand } from "../land.js";
import { madeOf } from "../ofPlace.js";
import { wildIn } from "../spread.js";
import { AIMS, DOES, MARKS, SAYS, TOLD } from "./desert.js";
import { bareFor, layOut } from "./layOut.js";
import { createOuting, RISES, STORM, SUIT } from "./outing.js";
import { SHAPES } from "./shapes.js";
import { createSuit } from "./suit.js";

const say = madeOf("p:trappist-1:1"), land = createLand(say), places = layOut(land, say.start), far = { x: 1e5, z: 1e5, sheltered: true, driving: false }, at = (one, more = {}) => ({ x: one.x, z: one.z, sheltered: false, driving: false, ...more });
const until = (o, what, him = far, most = 400) => { for (let t = 0; t < most; t += 0.1) { const said = o.step(0.1, him); if (said.includes(what)) return t; } assert.fail(`never ${what}`); };

test("the same land gives the same places, on level ground, and far enough from each other", () => {
  assert.deepEqual(layOut(land, say.start), places); for (const one of [places.hall, ...places.pillars, places.star, places.bones, places.recorder]) { const h = land.height(one.x, one.z); assert.equal(one.y, h); for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) assert.ok(Math.abs(land.height(one.x + a, one.z + b) - h) < 1.3); }
  const d = Math.hypot(places.hall.x - say.start.x, places.hall.z - say.start.z); assert.ok(d >= 500 && d <= 910); for (const one of places.pillars) { const r = Math.hypot(one.x - places.hall.x, one.z - places.hall.z); assert.ok(r > 38 && r < 66); }
});
test("nothing large grows where the finds stand", () => {
  const bare = bareFor(places), bared = createLand({ ...say, bare }), rows = say.grows.filter((one) => one.net === "tall"); for (const [x, z, r] of bare) { const i = Math.floor(x / 128), j = Math.floor(z / 128); for (const list of Object.values(wildIn(bared, rows, i, j, 128))) for (let n = 0; n < list.length; n += 10) assert.ok(Math.hypot(list[n] - x, list[n + 2] - z) >= r - 0.01); }
});
test("a storm is seen coming, blows, goes, and comes again", () => { const o = createOuting(places); assert.ok(Math.abs(until(o, "comes") - STORM.first) < 0.3); assert.ok(Math.abs(until(o, "blows") - STORM.comes) < 0.3); assert.ok(Math.abs(until(o, "fades") - STORM.blows) < 0.3); until(o, "over"); assert.equal(o.it.strength, 0); assert.ok(Math.abs(until(o, "comes") - STORM.calm) < 0.3); });
test("a pillar sleeps while it is calm, and wakes in the storm", () => { const o = createOuting(places), him = at(places.pillars[0]); assert.equal(o.offers(him).can, false); assert.deepEqual(o.use(him), ["asleep"]); until(o, "blows"); assert.equal(o.offers(him).can, true); assert.deepEqual(o.use(him), ["lit"]); assert.equal(o.offers(him), null); });
test("two in one storm and one in the next open nothing", () => { const o = createOuting(places); until(o, "blows"); o.use(at(places.pillars[0])); o.use(at(places.pillars[1])); until(o, "dark"); assert.deepEqual(o.it.lit, [false, false, false]); until(o, "blows"); o.use(at(places.pillars[2])); assert.equal(o.it.open, false); });
test("all three in one storm open the hall, and the clock goes home with him", () => {
  const o = createOuting(places); until(o, "blows"); o.use(at(places.pillars[0])); o.use(at(places.pillars[1])); assert.deepEqual(o.use(at(places.pillars[2])), ["lit", "opens"]); assert.equal(o.offers(at(places.hall)), null); assert.ok(Math.abs(until(o, "risen") - RISES) < 0.3); assert.deepEqual(o.use(at(places.hall)), ["clock"]); assert.ok(until(o, "comes") <= STORM.again + 0.3); assert.equal(o.it.home, false); assert.ok(o.step(0.1, { ...far, driving: true }).includes("home")); assert.equal(o.aim(), "done");
});
test("the suit gives out in the open only, and he loses nothing he has found", () => {
  const o = createOuting(places); o.use(at(places.star)); until(o, "blows", { ...far, sheltered: false }); const t = until(o, "swept", { ...far, sheltered: false }); assert.ok(Math.abs(t + 2.5 - SUIT.lasts) < 1, `${t}`); assert.ok(o.has("star")); assert.equal(o.it.storm, "calm");
  const safe = createOuting(places); for (let t2 = 0; t2 < 500; t2 += 0.1) assert.ok(!safe.step(0.1, far).includes("swept"));
});
test("running from pillar to pillar can be done in one storm, with a rest behind each", () => { const [a, b, c] = places.pillars, leg = (p, q) => Math.hypot(p.x - q.x, p.z - q.z) / 5; for (const one of [leg(a, b), leg(b, c), leg(c, a)]) assert.ok(one < SUIT.lasts * 0.75, `${one}`); assert.ok(leg(a, b) + leg(b, c) + 2 * SUIT.mends < STORM.blows); });
test("the scanner is blind in a storm, and there are words for everything", () => {
  const o = createOuting(places), words = () => { for (const { kind } of o.marks()) assert.ok(MARKS[kind], kind); assert.ok(AIMS[o.aim()], o.aim()); }; assert.equal(o.marks().length, 3); words(); o.use(at(places.recorder)); assert.equal(o.marks().filter(({ kind }) => kind === "pillar").length, 3); words(); until(o, "blows"); words(); assert.deepEqual(o.marks(), []); until(o, "over"); assert.ok(o.marks().some(({ id }) => id === "bones")); words();
  for (const key of ["recorder", "star", "bones", "clock"]) { assert.ok(DOES[key]); assert.equal(SAYS[key].length, 2); } for (const key of ["comes", "blows", "lit", "dark", "over", "opens", "swept"]) assert.ok(TOLD[key]);
});
test("every shape can be made, as plain as it gets", () => { for (const [name, [make, distances]] of Object.entries(SHAPES)) distances.forEach((_, n) => { const g = make([1, 0.5, 0.22][n]); assert.ok(g.index.count > 0, name); for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v), name); }); });
test("blows and weather wear the same suit, and it is whole again once it has given out", () => { const suit = createSuit({ mends: 9 }); assert.equal(suit.struck(60), false); assert.ok(Math.abs(suit.it.strain - 0.6) < 1e-9); suit.step(4.5); assert.ok(Math.abs(suit.it.strain - 0.1) < 1e-9); assert.equal(suit.step(9, 45), false); assert.equal(suit.struck(80), true); assert.equal(suit.it.strain, 0); });
