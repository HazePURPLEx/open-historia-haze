import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeCharacter } from "../../../runtime/character.js";
import { withItemInside, withItemState } from "../../../runtime/belongings.js";
import { ARMS, armsWithHim, loadedIn, roundsFor, ROUNDS, withLoaded, withReloaded } from "../../../runtime/carriedArms.js";
import { createHunter, hitHunter, HUNTER, hurtHunter, stepHunter } from "./foes.js";
import { createShooter, waysOf } from "./shooter.js";

const KIT = () => normalizeCharacter({ possessions: [
  { id: "holster", name: "Shoulder holster", category: "Gear", slot: "holster", wearing: true, holds: true }, { id: "p", name: "Grandad's old thing", category: "Weapons", arm: "pistol" }, { id: "r", name: "Rifle", category: "Weapons", arm: "rifle", loaded: 4 },
  { id: "toy", name: "Rifle of chocolate", category: "Other", carried: true }, { id: "b9", name: "9 mm rounds", category: "Weapons", fits: "9mm", quantity: 2, left: 3, carried: true }, { id: "b5", name: "Rifle rounds", category: "Weapons", fits: "5.56" },
] });
const run = (gun, seconds, held, dt = 1 / 60) => { const out = []; for (let t = 0; t < seconds - 1e-9; t += dt) out.push(...gun.step(dt, held)); return out; };
const count = (out, type) => out.filter((one) => one.type === type).length;

test("a weapon is known by what is said on it, never by its name, and only what is with him counts", () => {
  let c = KIT(); assert.deepEqual(armsWithHim(c), []); c = normalizeCharacter(withItemState(withItemInside(c, "p", "holster"), "r", "carried", { place: "right-hand" }));
  assert.deepEqual(armsWithHim(c).map((one) => one.id), ["r", "p"]); assert.equal(loadedIn(armsWithHim(c)[0]), 4); assert.equal(loadedIn(armsWithHim(c)[1]), 17); assert.equal(roundsFor(c, "pistol"), 53); assert.equal(roundsFor(c, "rifle"), 0, "they are at home");
});
test("loading takes from the boxes with him; an empty box is gone, and a save keeps all of it", () => {
  let c = normalizeCharacter(withLoaded(withItemState(KIT(), "p", "carried"), "p", 2)); let made = withReloaded(c, "p"); assert.equal(made.got, 15); c = normalizeCharacter(JSON.parse(JSON.stringify(normalizeCharacter(made.character)))); assert.equal(loadedIn(c.possessions.find((one) => one.id === "p")), 17); assert.equal(roundsFor(c, "pistol"), 38);
  for (let n = 0; n < 6; n += 1) c = withReloaded(withLoaded(c, "p", 0), "p").character; assert.equal(roundsFor(c, "pistol"), 0); assert.equal(c.possessions.some((one) => one.id === "b9"), false); assert.equal(withReloaded(c, "p").got, withReloaded(c, "p").got);
});
test("every weapon that loads has its rounds", () => { for (const one of Object.values(ARMS)) assert.ok(one.burns || ROUNDS[one.fits], one.id); });
test("one press is one shot from a pistol; a rifle keeps firing at the rate it says, however slowly pictures come", () => {
  const p = createShooter({ kind: "pistol" }); run(p, 0.5, {}); assert.equal(count(run(p, 1, { fire: true }), "shot"), 1); run(p, 0.1, {}); assert.equal(count(run(p, 0.2, { fire: true }), "shot"), 1); assert.equal(p.loaded, 15);
  for (const dt of [1 / 144, 1 / 60, 1 / 25]) { const r = createShooter({ kind: "rifle" }); run(r, 0.5, {}); const shots = count(run(r, 1.6, { fire: true }, dt), "shot"); assert.ok(Math.abs(shots - 20) <= 1, `${shots} at ${Math.round(1 / dt)} a second`); }
});
test("empty, it loads by itself; shells go in one by one and he can shoot in between", () => {
  let spare = 40; const more = { spare: () => spare, take: (n) => { const got = Math.min(n, spare); spare -= got; return got; } }, r = createShooter({ kind: "rifle", loaded: 1, ...more }); run(r, 0.5, {}); const out = run(r, 3.2, { fire: true }).map((one) => one.type); assert.deepEqual(out.slice(0, 4), ["shot", "loading", "in", "loaded"].slice(0, 4)); assert.ok(r.loaded > 0);
  spare = 40; const s = createShooter({ kind: "shotgun", loaded: 0, ...more }); run(s, 0.45, {}); s.step(1 / 60, { load: true }); run(s, 1.3, {}); assert.equal(s.loaded, 2); assert.equal(s.loading, true); assert.equal(count(run(s, 0.6, { fire: true }), "shot"), 0); run(s, 0.2, {}); assert.equal(count(run(s, 0.4, { fire: true }), "shot"), 1); assert.equal(s.loaded, 1);
  const none = createShooter({ kind: "rifle", loaded: 0 }); run(none, 0.5, {}); assert.deepEqual(run(none, 0.5, { fire: true }).map((one) => one.type), ["dry"]);
});
test("the coil rifle charges first; the beam drains while it burns and fills by itself", () => {
  const c = createShooter({ kind: "coil" }); run(c, 0.5, {}); const out = run(c, 0.35, { fire: true }).map((one) => one.type); assert.deepEqual(out, ["charge", "shot"]);
  const b = createShooter({ kind: "beam" }); run(b, 0.5, {}); const burnt = run(b, 1, { fire: true }).filter((one) => one.type === "burn").reduce((sum, one) => sum + one.harm, 0); assert.ok(Math.abs(burnt - ARMS.beam.harm) < 6); assert.ok(b.loaded < 80); run(b, 4, {}); assert.equal(b.loaded, 100);
});
test("aimed shots go where he looks, and none goes further off than the weapon says", () => { const way = [0.6, 0.0, -0.8]; for (const one of Object.values(ARMS)) for (const aim of [0, 1]) for (const to of waysOf(one, aim, way)) assert.ok((Math.acos(Math.min(1, to[0] * way[0] + to[1] * way[1] + to[2] * way[2])) * 180) / Math.PI <= one.wide[aim] + 0.01); });
test("a hunter finds him, bites, can be hit in the head and dies once", () => {
  const h = createHunter({ x: 0, z: -40, turn: 0, luck: 0.4 }), me = { x: 0, z: 0 }; let bitten = 0, t = 0; while (t < 14 && !bitten) { bitten += stepHunter(h, 1 / 60, { me, ground: () => 0 }); t += 1 / 60; } assert.equal(bitten, HUNTER.bite); assert.ok(t > 4 && t < 12, `${t}`);
  const s = createHunter({ x: 0, z: -10, turn: Math.PI }), head = hitHunter(s, [0, 0.66, 0], [0, 0, -1]); assert.equal(head.part, "head"); assert.ok(head.far > 8.8 && head.far < 9.4, `${head.far}`); assert.equal(hitHunter(s, [0, 1.6, 0], [0, 0, -1]), null);
  assert.equal(hurtHunter(s, 40), false); assert.equal(hurtHunter(s, 80), true); assert.equal(hurtHunter(s, 80), false);
});
