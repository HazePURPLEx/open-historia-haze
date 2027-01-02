/*! Open Historia — tests of the law of a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/made/law/law.test.js      with LAW_PLAYS=60 it plays the attack on a high person that many times and says how often it comes off
import assert from "node:assert/strict";
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import test from "node:test";
import { ARMS } from "../../../../runtime/carriedArms.js";
import { cityRules } from "../../../../runtime/space/age/crimes.js";
import { createMind } from "../crowd/mind.js";
import liss from "../crowd/peoples/liss.js";
import { createPlace } from "../crowd/place.js";
import { createDrones } from "./drones.js";
import { createShield } from "./shield.js";
import { createWatch } from "./watch.js";

const file = gunzipSync(fs.readFileSync(new URL("../../../../../public/space-age/made/crowd-liss.bin", import.meta.url))), head = JSON.parse(file.subarray(4, 4 + file.readUInt32LE(0))), looks = head.looks.map((one) => ({ ...one, moves: head.moves[one.moves] })), T = Math.PI, DT = 1 / 30;
// A wide street of 240 m with doors on both sides and pillars that one can stand behind.
const PILLARS = [-60, -36, -12, 12, 36, 60].flatMap((x) => [{ x, z: -5, r: 0.9 }, { x, z: 5, r: 0.9 }]);
const street = () => createPlace({ points: Array.from({ length: 13 }, (_, n) => [(n - 6) * 20, 0, 0, 0]), ways: Array.from({ length: 12 }, (_, n) => [n, n + 1, 16]), spots: [-100, -70, -45, 45, 70, 100].flatMap((x) => [{ x, z: 7.4, turn: T, does: "door" }, { x: x + 4, z: -7.4, turn: 0, does: "door" }]), solids: PILLARS });
const dice = (seed) => { let n = seed; return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; };
const city = ({ people = 40, at = [0, 0], highs = [], rules = cityRules({}), seed = 7 } = {}) => {
  const place = street(), mind = createMind({ place, people: liss, looks, most: Math.max(60, people + 30), hour: 16, seed }), him = { x: at[0], y: 0, z: at[1], turn: T / 2, v: 0, armed: false }, luck = dice(seed), told = [], drones = createDrones({ clear: (x, z) => ({ x, z }), ground: () => 0, health: rules.health.drone, dice: luck });
  const open = (ax, ay, az, bx, by, bz) => PILLARS.every(({ x, z, r }) => { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)); return Math.hypot(ax + dx * t - x, az + dz * t - z) > r || Math.max(ay, by) > 4; }), watch = createWatch({ mind, drones, rules, open, him, me: { health: 100, after: 5, each: 14 }, highs, dice: luck, tell: (what, more) => told.push([what, more]) }); mind.many(people, him);
  const run = (seconds, each = () => {}) => { for (let t = 0; t < seconds && !watch.over; t += DT) { each(DT, t); watch.step_(DT); mind.step(DT, him); } }; return { mind, him, watch, open, drones, told, run, said: (what) => told.filter(([one]) => one === what).map(([, more]) => more), someone: () => mind.list.filter((one) => !one.away && one.state !== "down" && !one.duty).sort((a, b) => Math.hypot(a.x - him.x, a.z - him.z) - Math.hypot(b.x - him.x, b.z - him.z))[0] };
};
const tide = (more = {}) => ({ id: "docks", name: "The Tidemother of the docks", x: 24, y: 0, z: 0, turn: 0, tall: 1.85, houses: [[45, 7.4], [-45, 7.4]], ...more });

test("a shield takes everything until it is used up, never more than so much of one hit, and mends itself after a rest", () => {
  const s = createShield({ holds: 400, hit: 150, rests: 3, mends: 100 }); assert.equal(s.hit(260), 0); assert.equal(s.left, 250); s.step(2); assert.equal(s.left, 250); s.step(1.5); assert.equal(s.left, 400); s.hit(150); s.hit(150); s.hit(150); assert.equal(s.left, 0); assert.equal(s.hit(32), 32);
});
test("a weapon in his hand: he is asked to put it away; put away in time nothing happened, else they come", () => {
  const a = city(); a.him.armed = true; a.run(6); assert.ok(a.watch.warned > 0 && a.watch.warned < 10); assert.equal(a.said("warn").length, 1); a.him.armed = false; a.run(20); assert.equal(a.watch.step, 0); assert.equal(a.watch.warned, null); assert.equal(a.watch.guards.size, 0);
  a.him.armed = true; a.run(14); assert.equal(a.watch.step, 1);
});
test("shots, somebody hurt, somebody killed, a guard killed: each step brings what the page says", () => {
  const c = city({ people: 60 }), { watch, mind } = c, most = () => { let on = 0; for (const [one, g] of watch.guards) if (g.on && one.state !== "down") on += 1; return on; }; watch.shot(); assert.equal(watch.step, 1); assert.ok(watch.shut("food")); assert.ok(!watch.shut("train")); c.run(4); assert.equal(most(), 2);
  assert.equal(watch.hit(c.someone(), 30, [1, 0, 0]), false); assert.equal(watch.step, 2); c.run(3.2); assert.equal(most(), 4); assert.equal(c.drones.many, 2); assert.ok(watch.hit(c.someone(), 300, [1, 0, 0])); assert.equal(watch.step, 3); assert.equal(watch.known.killed, 1);
  if (!watch.over) { const [guard] = [...watch.guards.keys()].filter((one) => !one.away); if (guard) { watch.hit(guard, 1000, [1, 0, 0]); assert.equal(watch.step, 4); assert.equal(watch.known.guards, 1); assert.ok(watch.shut("train") && watch.shut("beam") && !watch.shut("port")); } } assert.ok(mind.list.length);
});
test("whoever stays and does nothing is stunned and caught, and never dies", () => { const c = city(); c.watch.shot(); c.run(120); assert.equal(c.watch.over?.ended, "caught"); assert.ok(c.said("bolt").length > 5); assert.equal(c.watch.over.step, 1); });
test("caught, one of them stands right before him with a raised weapon before it is over, and those nobody saw die are counted", () => {
  for (const seed of [7, 11, 23]) { const c = city({ seed }); c.watch.shot(); c.run(1); const one = c.someone(); c.watch.hit(one, 200, [1, 0, 0]); c.run(120); assert.equal(c.watch.over.ended, "caught"); assert.equal(c.watch.over.killed, 1); assert.equal(c.said("over").length, 0); assert.ok(c.watch.taken); const { takes } = c.watch;
    for (let n = 0; n < 300 && c.watch.taken; n += 1) { c.watch.step_(DT); c.mind.step(DT, c.him); } assert.equal(c.said("over").length, 1); assert.ok(Math.hypot(takes.x - c.him.x, takes.z - c.him.z) < 2, String(Math.hypot(takes.x - c.him.x, takes.z - c.him.z))); c.mind.step(DT, c.him); assert.match(takes.name, /^aims/); for (let n = 0; n < 60; n += 1) { c.watch.step_(DT); c.mind.step(DT, c.him); } assert.equal(c.said("over").length, 1); c.watch.again(); assert.equal(c.watch.guards.size, 0); assert.equal(c.watch.taken, false); }
});
test("whoever gives himself up isn't shot at, and they come and take him", () => { const c = city(); c.watch.shot(); c.run(3); const had = c.said("hurt").length; c.watch.gives(true); c.run(120); assert.equal(c.watch.over?.ended, "gaveUp"); assert.equal(c.said("hurt").length, had); });
test("nobody saw it: nothing happens until the body is found", () => {
  const c = city({ people: 1, at: [100, 0] }); c.run(1); const one = c.mind.list[0]; Object.assign(one, { x: 98, z: 0, away: false }); c.watch.hit(one, 500, [1, 0, 0]); assert.equal(c.watch.step, 0); assert.equal(c.watch.known.killed, 0); c.run(50); assert.equal(c.watch.step, 0); c.run(14); assert.equal(c.watch.step, 3); assert.equal(c.watch.known.killed, 1);
});
test("out of their sight for long enough he is away; by a jump the guards are left behind", () => { const c = city({ people: 30 }); c.watch.shot(); c.run(5); c.him.x = 4000; c.him.z = 4000; c.watch.jumped(); c.run(60); assert.equal(c.watch.over, null); assert.equal(c.watch.guards.size, 0); c.run(40); assert.equal(c.watch.over?.ended, "away"); });
test("an attack on a high one: her own guards at once, everything on the way, and a beam that takes her away", () => {
  const c = city({ highs: [tide()] }); c.run(1); const [her] = c.watch.highs; assert.equal(her.escort.length, 4); assert.equal(c.watch.high(her, 32), "shield"); assert.equal(c.watch.step, 5); assert.equal(her.shield.left, 2968); assert.ok([...c.watch.guards.values()].filter((g) => g.on).length >= 4); c.watch.gives(true); c.run(31); if (!c.watch.over) assert.equal(her.state, "gone"); assert.equal(c.watch.known.attacked, "docks"); assert.deepEqual(c.watch.known.died, []);
});

// Somebody who knows what they are doing: first her guards, from behind a pillar when it hurts, then her. `sure`: how many of their shots hit, a third of them the head; `bold`: once her own guards lie there they shoot at nobody but her, and never hide; "plan": at nobody but her from the first shot, and behind a pillar when it hurts.
export const attack = ({ seed, kind = "rifle", sure = 0.6, bold = false }) => {
  const c = city({ highs: [tide()], at: [0, 0], seed, people: 40 }), arm = ARMS[kind], luck = dice(seed + 99), { him, watch } = c, [her] = watch.highs; let wait = 0, aims = 0, side = 3, to = null, hides = false; c.run(1.5); him.armed = true;
  c.run(90, (dt) => {
    if (her.state === "gone" || her.state === "down") { c.stop = true; } if (watch.health < 45 && bold !== true) hides = true; else if (watch.health > 85) hides = false; const after = Math.max(2, Math.min(her.x - 24, 40)), sight = c.open(him.x, 1.6, him.z, her.x, 1.2, her.z), goal = hides ? { x: -14, z: 5.6 } : { x: after, z: side }, dx = goal.x - him.x, dz = goal.z - him.z, l = Math.hypot(dx, dz); /* (A pillar in the way: they step aside until they see her.) */ if (!sight && l < 0.4) side = side > 0 ? side - 1.5 < -3 ? 3 : side - 1.5 : 3; him.v = l > 0.3 ? 4.6 : 0; if (l > 0.3) { him.x += (dx / l) * 4.6 * dt; him.z += (dz / l) * 4.6 * dt; } if (hides && l > 0.3) return;
    const sees = (one) => Math.hypot(one.x - him.x, one.z - him.z) < 60, threats = [...watch.guards].filter(([one, g]) => g.on && !one.away && one.state !== "down" && sees(one)).map(([one]) => ({ what: "man", one })).concat(c.drones.all.filter((one) => one.state === "flies" && sees(one)).map((one) => ({ what: "drone", one }))).sort((a, b) => Math.hypot(a.one.x - him.x, a.one.z - him.z) - Math.hypot(b.one.x - him.x, b.one.z - him.z));
    const own = her.escort.some((one) => threats.some((it) => it.one === one)), next = threats[0] && (!bold || (own && bold !== "plan")) && Math.hypot(threats[0].one.x - him.x, threats[0].one.z - him.z) < 34 && !hides ? threats[0] : { what: "high", one: her }; if (!to || to.one !== next.one) { to = next; aims = 0.35 + 0.25 * luck(); } if ((aims -= dt) > 0) return; wait -= dt; while (wait <= 0) { wait += arm.burns ? dt : arm.every; watch.shot(); if (luck() > sure) continue; const free = (one) => c.open(him.x, 1.6, him.z, one.x, (one.y || 0) + 1.2, one.z); if (!free(to.one)) continue; if (to.what === "high") { /* (Whoever stands in the way takes it.) */ const wx = her.x - him.x, wz = her.z - him.z, w = Math.hypot(wx, wz); const block = [...watch.guards.keys()].find((one) => { if (one.away || one.state === "down") return false; const t = ((one.x - him.x) * wx + (one.z - him.z) * wz) / (w * w); return t > 0 && t < 1 && Math.abs(((one.x - him.x) * wz - (one.z - him.z) * wx) / w) < 0.3; }); if (block && !arm.through) { watch.hit(block, (arm.burns ? arm.harm * dt : arm.harm * arm.many) * (luck() < 0.33 ? 3 : 1), [1, 0, 0]); continue; } } const harm = arm.burns ? arm.harm * dt : arm.harm * arm.many; if (to.what === "high") watch.high(her, harm); else if (to.what === "drone") watch.drone(to.one, harm); else watch.hit(to.one, harm * (luck() < 0.33 ? 3 : 1), [1, 0, 0]); if (to.one.state === "down" || to.one.state === "falls" || her.state === "down") break; }
  }); return { dead: her.state === "down", ended: watch.over?.ended || "", shield: her.shield.left, killed: watch.known.guards, step: watch.step };
};
test("she can be killed, but hardly ever", { skip: !process.env.LAW_PLAYS }, () => { const many = Number(process.env.LAW_PLAYS); for (const kind of ["rifle", "coil", "beam", "launcher"]) for (const bold of [false, true, "plan"]) for (const sure of [0.4, 0.65, 0.9]) { const all = Array.from({ length: many }, (_, n) => attack({ seed: 100 + n * 37, kind, sure, bold })); console.log(kind, bold === "plan" ? "only her, with cover" : bold ? "bold" : "careful", sure, "killed her", all.filter((one) => one.dead).length, "of", many, "| caught", all.filter((one) => one.ended === "caught").length, "| shield left", Math.round(all.reduce((s, one) => s + one.shield, 0) / many), "| guards", (all.reduce((s, one) => s + one.killed, 0) / many).toFixed(1)); } });
test("warned again and again, only one comes for it; whoever is left behind by a jump is one of the people again; a new pedestrian has no old wounds", () => {
  const a = city(); for (let n = 0; n < 8; n += 1) { a.him.armed = true; a.run(0.25); a.him.armed = false; a.run(0.35); } assert.ok(a.said("warn").length > 3); assert.equal(a.watch.guards.size, 1);
  const b = city({ people: 60 }); b.watch.shot(); b.run(4); const led = [...b.watch.guards.keys()]; assert.ok(led.length > 1 && led.every((one) => one.led)); b.watch.jumped(); assert.ok(led.every((one) => !one.led)); assert.equal(b.watch.guards.size, 0);
  const c = city(), one = c.someone(); assert.equal(c.watch.hit(one, 80, [1, 0, 0]), false); c.mind.comes({ x: 60, z: 0, turn: 0 }); assert.equal(one.hurt, undefined); assert.equal(c.watch.hit(one, 20, [1, 0, 0]), false);
});

test("whoever escaped from their prison is known by a guard who has his face before them close by, and by nobody else; it is no new crime", () => {
  const fled = { hisSpace: { on: "2040-01-01", age: { on: "2040-01-01", others: { liss: { prison: { out: "2040-01-05", left: 900, killed: 1 } } } } } }; assert.equal(cityRules({}, "liss").face, 0); assert.equal(cityRules(fled, "liss").face, 15); assert.equal(cityRules(fled).face, 0);
  const play = (rules, turned) => { const it = city({ people: 60, rules }), guard = it.mind.list.find((one) => it.mind.isGuard(one)); assert.ok(guard); it.run(6, () => { /* (He keeps 8 metres before that guard, looking at them or away.) */ it.him.x = guard.x + Math.sin(guard.turn) * 8; it.him.z = guard.z - Math.cos(guard.turn) * 8; it.him.turn = guard.turn + (turned ? 0 : T); }); return it; };
  assert.equal(play(cityRules({}), false).watch.step, 0); const known = play(cityRules(fled, "liss"), false); assert.equal(known.watch.step, 2); assert.ok(known.watch.face); known.watch.gives(true); known.run(120); assert.equal(known.watch.over?.ended, "gaveUp"); assert.equal(known.watch.over.step, 0);
});
