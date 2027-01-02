/*! Open Historia — tests of who keeps a prison © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/made/prison/keep.test.js
import assert from "node:assert/strict";
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import test from "node:test";
import { prisonRules } from "../../../../runtime/space/age/prison.js";
import { createMind } from "../crowd/mind.js";
import liss from "../crowd/peoples/liss.js";
import { createPlace, outOf } from "../crowd/place.js";
import city, { PLACE } from "../doings/liss/prison.js";
import { prisonShapes } from "../kitPrison.js";
import { createRounds } from "./keep.js";

const file = gunzipSync(fs.readFileSync(new URL("../../../../../public/space-age/made/crowd-liss-guard.bin", import.meta.url))), head = JSON.parse(file.subarray(4, 4 + file.readUInt32LE(0))), looks = head.looks.map((one) => ({ ...one, moves: head.moves[one.moves] })), DT = 1 / 30, guards = { ...liss, pairs: 0, once: undefined, who: () => 1 };
// What is solid there, each at its place.
const shapes = prisonShapes(), SOLID = city.say.city.marks.filter(({ y }) => !y).flatMap(({ shape, at: [x, z], turn }) => { const c = Math.cos(turn), s = Math.sin(turn); return (shapes[shape][3] || []).map((it) => { const one = Array.isArray(it) ? { x: it[0], z: it[1], r: it[2] } : it; return { ...one, x: x + one.x * c - one.z * s, z: z + one.x * s + one.z * c, turn: (one.turn || 0) + turn }; }); });
const LOW = SOLID.filter(({ high }) => high === undefined), open = (ax, _ay, az, bx, _by, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 0.25); for (let k = 1; k < n; k += 1) if (LOW.some((one) => outOf(one, ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n) < 0)) return false; return true; };
const dice = (seed) => { let n = seed; return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; };
const prison = ({ rules = prisonRules({}), seed = 5, times = 1 } = {}) => {
  const place = createPlace({ ...PLACE, solids: SOLID.map((one) => (one.r ? { x: one.x, z: one.z, r: one.r } : one)) }), mind = createMind({ place, people: guards, looks, most: 60, hour: 12, seed }), him = { x: city.start.x, y: 0, z: city.start.z, turn: 0, v: 0 }, told = []; mind.many(60, him);
  const rounds = createRounds({ mind, keep: city.keep, rules: { ...rules, times }, open, him, dice: dice(seed), tell: (what) => told.push(what) }), run = (seconds, each = () => {}) => { for (let t = 0; t < seconds; t += DT) { if (each(t) === false) return; rounds.step(DT); mind.step(DT, him); } };
  /** He goes to a point, straight. */ const goes = (x, z, pace) => { const from = { x: him.x, z: him.z }, l = Math.hypot(x - from.x, z - from.z); let done = 0; him.v = pace; run(l / pace + 0.01, () => { done = Math.min(l, done + pace * DT); him.x = from.x + ((x - from.x) * done) / l; him.z = from.z + ((z - from.z) * done) / l; return !rounds.alarm; }); him.v = 0; };
  return { rounds, mind, him, told, run, goes, place, on: () => rounds.all.filter((g) => g.minds && !g.one.away && g.is !== "out") };
};
const spot = (id, n = 0) => { const one = city.doings.find((it) => it.id === id); return one.spots ? one.spots[n] : one.at; };

test("where guards walk nothing stands in the way, and he can stand wherever there is something to do", () => {
  const { place } = prison(); for (const e of place.edges) for (let s = 0; s <= e.long; s += 0.5) assert.ok(place.free(e.ax + e.dx * s, e.az + e.dz * s, 0.3), `way at ${(e.ax + e.dx * s).toFixed(1)}, ${(e.az + e.dz * s).toFixed(1)}`);
  for (const { way } of [...city.keep.rounds, ...city.keep.walk]) for (const [x, z] of way) assert.ok(place.free(x, z, 0.3) && place.paved(x, z), `round at ${x.toFixed(1)}, ${z.toFixed(1)}`); for (const { from, to, out } of city.keep.rounds) for (const [x, z] of [from, to, ...(out || [])]) assert.ok(place.free(x, z, 0.27) && place.paved(x, z), `door at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  for (const one of city.doings) for (const [x, z] of one.spots || [one.at]) assert.ok(place.free(x, z, 0.32), `${one.id} at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  assert.equal(city.keep.shut(...spot("hatch", 0)), false); for (const [x, z] of [spot("hatch", 1), spot("store"), spot("lift"), [0, -26]]) assert.ok(city.keep.shut(x, z)); assert.ok(!city.keep.shut(...spot("cell")) && !city.keep.shut(...spot("gate")));
});
test("three stand on the way to the lift; on the bell they go off, for a while nobody is there, and others come", () => {
  const { rounds, run, told, on, mind } = prison(), rules = prisonRules({}); run(5); assert.equal(on().length, 3); assert.equal(mind.list.filter((one) => !one.away).length, 7); run(rules.every - 4); assert.deepEqual(told, ["goes"]); let gone = 0, at = 0, seen = 0; run(70, (t) => { if (rounds.phase === "goes") at = t; if (rounds.phase === "away") { gone += DT; assert.equal(on().length, 0); } seen = Math.max(seen, rounds.all.filter((g) => g.is === "out").length); return told.length < 2; });
  assert.ok(at > 5 && at < 45, `they need ${at} s to go`); assert.ok(Math.abs(gone - rules.away) < 0.5, `${gone}`); assert.equal(seen, 2); assert.deepEqual(told, ["goes", "comes"]); run(60); assert.equal(on().length, 3); assert.ok(!rounds.alarm);
});
test("nobody minds him on the walk; behind the hatch they see him, come, and have him", () => {
  const { rounds, him, run, told } = prison(); let looked = false; run(100, (t) => { const [x, z] = [Math.sin(-1.2 - t * 0.02) * 37, -Math.cos(-1.2 - t * 0.02) * 37]; Object.assign(him, { x, z, v: 0.7 }); looked ||= rounds.seen; }); assert.ok(looked); assert.ok(!told.includes("alarm"));
  him.v = 0; Object.assign(him, { x: 0, z: -30 }); run(40, () => !rounds.over); assert.ok(told.includes("alarm")); run(3); assert.equal(told.filter((what) => what === "over").length, 1); assert.ok(rounds.takes); Object.assign(him, { x: city.start.x, z: city.start.z }); rounds.again(2); assert.ok(!rounds.alarm && !rounds.over); run(2); assert.equal(rounds.all.filter((g) => g.minds && !g.one.away).length, 6);
});
test("at the change of the guards he gets to the store and up, whatever the dice say", () => {
  const steps = [[-38, 42.6], [-31.5, 43.6], [-26, 40.6], [-19, 39.6], [-13, 44.4], [-7.5, 43.4], [0, 41]].map(([a, r]) => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r]); for (const seed of [1, 2, 3, 4, 5, 6]) for (const times of [1, 2]) {
    const { rounds, him, run, goes } = prison({ seed, times }), [x, z] = spot("hatch", 0); Object.assign(him, { x, z }); run(200, () => rounds.phase !== "away"); assert.equal(rounds.phase, "away"); const [a, b] = spot("hatch", 1); Object.assign(him, { x: a, z: b }); for (const [px, pz] of [...steps, [0, -14], spot("store"), spot("lift")]) goes(px, pz, 6); assert.ok(!rounds.alarm, `seed ${seed}, ${times}`); assert.equal(rounds.phase, "away");
  }
});
test("no two of a watch look alike, and each of them can do what is asked of them", () => {
  const { rounds, run, mind, on, him } = prison(); const sound = () => { for (const { one } of rounds.all) if (!one.away) assert.ok(Number.isFinite(one.phase) && Number.isFinite(one.x) && one.clip, `${mind.named(one)}: ${one.name}`); };
  run(5); assert.equal(new Set(on().map(({ one }) => mind.named(one))).size, 3); assert.ok(on().every(({ one }) => mind.named(one) !== liss.guard && !one.plain)); assert.ok(rounds.all.some(({ one }) => mind.named(one) === liss.guard)); run(200, sound); Object.assign(him, { x: 0, z: -30 }); run(20, sound); assert.ok(rounds.alarm);
});
