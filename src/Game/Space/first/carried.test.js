/*! Open Historia — tests: food and rounds as he carries them, and stones in a storm © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createStones } from "../made/finds/stones.js";
import { createCarried } from "./carried.js";

const THINGS = [{ id: "rifle", sort: "weapon", says: "Grey." }, { id: "sword", sort: "weapon", says: "Light." }], HIS = [{ id: "bar", name: "Nut bar", takes: "food", quantity: 2, fills: 0.5 }, { id: "r", name: "Rifle rounds", loads: "rifle", quantity: 30 }], make = (more = {}) => createCarried({ things: THINGS, possessions: HIS, endless: (id) => id === "sword", ...more });
test("rounds go out of what he carries, never more than there are, and can be found again", () => {
  let told = 0; const it = make({ changed: () => { told += 1; } }), spare = it.spare("rifle"); assert.equal(it.spare("sword"), null); assert.equal(spare.takes(25), 25); assert.equal(spare.left(), 5); assert.equal(spare.takes(25), 5); assert.equal(spare.takes(25), 0); assert.equal(spare.left(), 0);
  it.gets(HIS[1]); assert.equal(spare.left(), 30); it.gets(HIS[1]); assert.equal(spare.left(), 60); assert.equal(told, 4); assert.equal(HIS[1].quantity, 30); assert.equal(it.items()[0].says, "Grey. You carry 60 more rounds for it."); assert.equal(it.items()[1].says, "Light.");
});
test("food is eaten one at a time until there is none", () => { const it = make(), bar = it.items().find((one) => one.sort === "food"); assert.equal(bar.many, 2); assert.equal(bar.portions, 0.5); assert.ok(it.eats(bar) && it.eats(bar)); assert.equal(it.eats(bar), false); assert.ok(!it.items().some((one) => one.sort === "food")); });
test("stones hit only whoever stands in the open, and come with the wind", () => { const it = createStones({ wind: 90, dice: () => 0.5 }), him = { x: 0, z: 0 }, eye = [0, 1.7, 0]; for (let t = 0; t < 30; t += 1) assert.equal(it.step(1, { open: false, him, eye }), null); let hits = 0; for (let t = 0; t < 24; t += 0.1) { const hit = it.step(0.1, { open: true, him, eye }); if (hit) { hits += 1; assert.equal(hit.harm, 20); assert.ok(Math.abs(hit.from.x + 9) < 1e-6); } } assert.ok(hits >= 9 && hits <= 11, `${hits}`); });
