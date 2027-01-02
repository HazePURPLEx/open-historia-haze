/*! Open Historia — tests for the ships shaped in the Fate Engine © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { KINDS } from "../../../../runtime/space/battleKinds.js";
import { METRES } from "../../../../runtime/space/shipSizes.js";
import { shipKind } from "../battle/kinds.js";
import { isShip, SHIPS, shipNow } from "./index.js";

test("every ship is as long as it says, lighter the farther it is, and has nothing that is no number", () => {
  for (const [key, { long, half, arms }] of Object.entries(SHIPS)) {
    const { nets } = shipNow(key), [near, middle, far] = nets.map((net) => net.index.count); assert.ok(near > middle && middle > far, key); for (const net of nets) for (const name of ["position", "normal", "stuff", "laid"]) assert.ok(net.attributes[name].array.every(Number.isFinite), `${key} ${name}`);
    for (const arm of Object.values(arms || {})) assert.ok(isShip(arm), arm); if (!half) continue; nets[0].computeBoundingBox(); const { min, max } = nets[0].boundingBox; assert.ok(Math.abs(max.z - min.z - long) < long * 0.04, `${key}: ${max.z - min.z}`); assert.ok(half[2] * 2 <= long * 1.02, key);
  }
});
test("as a kind of ship of a battle it keeps the strength of the kind and takes its own size", () => {
  const great = shipKind("warship", "hurn/great"); assert.equal(great.hull, KINDS.warship.hull); assert.equal(great.long, 420 / METRES); assert.ok(great.guns.every((g) => g.at.length)); assert.equal(shipKind("raider", "hurn/police").guns[0].at.length, 2);
});
