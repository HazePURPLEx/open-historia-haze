import assert from "node:assert/strict";
import test from "node:test";
import { BODY, createBody } from "./body.js";

const run = (body, seconds, how = {}) => { for (let t = 0; t < seconds - 1e-9; t += 1 / 30) body.step(1 / 30, how); };
test("a hit takes the shield first and his health only what is left of it, and both come back after a while without one", () => {
  const b = createBody(); assert.equal(b.struck(60), false); assert.deepEqual([b.it.shield, b.it.health], [40, 100]); b.struck(60); assert.deepEqual([b.it.shield, b.it.health], [0, 80]);
  run(b, 4.5); assert.equal(b.it.health, 80); run(b, 20); assert.deepEqual([b.it.shield, b.it.health], [100, 100]); assert.equal(b.struck(199), false); assert.equal(b.struck(1), true); b.wakes(); assert.equal(b.it.health, 100);
});
test("running uses stamina up, then he walks until a quarter of it is back; a jump takes some and is never refused", () => {
  const b = createBody(); run(b, 12, { runs: true }); assert.equal(b.it.winded, false); run(b, 1, { runs: true }); assert.equal(b.it.winded, true); run(b, 1.5); assert.equal(b.it.winded, true); run(b, 1.5); assert.equal(b.it.winded, false);
  const j = createBody(); j.step(0.1, { air: true, jumps: true }); j.step(0.1, { air: true, jumps: true }); assert.equal(j.it.stamina, BODY.stamina.whole - BODY.stamina.jump);
});
test("hunger makes him slower and weaker and never hurts him, and eating puts it right", () => {
  const b = createBody({ food: 26 }); assert.equal(b.pace, 1); run(b, 60); assert.ok(b.hungry && b.pace === 0.85 && b.it.stamina === 50); run(b, 600); assert.equal(b.it.food, 0); assert.equal(b.pace, 0.7); assert.equal(b.it.health, 100);
  b.struck(150); run(b, 8); const slow = b.it.health - 50; assert.ok(slow > 15 && slow < 25, `${slow}`); assert.equal(b.eats(), true); assert.equal(b.pace, 1); b.eats(2); assert.equal(b.eats(), false);
});
test("rounds come out of what he carries, and once they are gone it only clicks", async () => {
  const { createShooter } = await import("../arms/shooter.js"); for (const [kind, carried] of [["pistol", 20], ["shotgun", 3], ["launcher", 2], ["long", 7]]) {
    let left = carried; const g = createShooter({ kind, spare: { left: () => left, takes: (n) => { const got = Math.min(n, left); left -= got; return got; } } }), seen = []; for (let t = 0, n = 0; t < 120; t += 1 / 60, n += 1) seen.push(...g.step(1 / 60, { fire: n % 40 < 3 }).map((one) => one.type));
    assert.equal(seen.filter((one) => one === "shot").length, g.arm.holds + carried, kind); assert.equal(left, 0); assert.equal(g.loaded, 0); assert.equal(seen.at(-1), "dry"); left = 5; for (let t = 0; t < 6; t += 1 / 60) g.step(1 / 60, {}); assert.ok(g.loaded > 0, `${kind} loads again`);
  }
});
test("where a magazine is used up, the next goes in by itself and he can shoot again", async () => {
  const { createShooter } = await import("../arms/shooter.js"), g = createShooter({ kind: "pistol", empties: true }), seen = []; for (let t = 0, n = 0; t < 30; t += 1 / 60, n += 1) seen.push(...g.step(1 / 60, { fire: n % 20 < 3 }).map((one) => one.type));
  const first = seen.indexOf("loading"); assert.equal(seen.slice(0, first).filter((one) => one === "shot").length, g.arm.holds); assert.ok(seen.slice(first).includes("loaded") && seen.slice(first).includes("shot"));
  const auto = createShooter({ kind: "rifle", empties: true }); let many = 0, loads = 0; for (let t = 0; t < 12; t += 1 / 30) for (const one of auto.step(1 / 30, { fire: true })) { many += one.type === "shot"; loads += one.type === "loading"; } assert.ok(loads >= 2 && many > auto.arm.holds * 2, `${loads} ${many}`);
});
