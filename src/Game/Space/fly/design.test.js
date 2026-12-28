/*! Open Historia — ships of his own design, tried © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { ENGINES, GUNS, HULLS, LIGHTS, PAINTS } from "../../../runtime/space/age/design.js";
import { designShip, paintsOf, rowOf } from "./design.js";
import { SHIPS } from "./flight.js";

const BASE = { hull: "kestrel", gun: "bolt", engine: "drive", main: "grey", second: "white", light: "blue" };

test("every hull goes with every gun and every engine, and each has somewhere to shoot from", () => {
  for (const hull of Object.keys(HULLS)) for (const gun of Object.keys(GUNS)) for (const engine of Object.keys(ENGINES)) {
    const ship = designShip({ ...BASE, hull, gun, engine }, { shades: false }), many = gun === "bolt" || gun === "missile" ? 2 : 1;
    assert.equal(ship.muzzles.length, many, `${hull} ${gun}`); assert.equal(ship.long, SHIPS[hull].long);
    for (const one of ship.muzzles) assert.ok([one.x, one.y, one.z].every(Number.isFinite) && one.z < 0, `${hull} ${gun}: it shoots forwards`);
    ship.dispose();
  }
});
test("the hull, the gun and the engine change the numbers, and no engine makes anything worse", () => {
  for (const hull of Object.keys(HULLS)) for (const gun of Object.keys(GUNS)) for (const engine of Object.keys(ENGINES)) {
    const row = rowOf({ hull, gun, engine }), base = SHIPS[hull];
    assert.ok(row.speed >= base.speed && row.boost >= base.boost && row.turn >= base.turn && row.starts >= 1); assert.equal(row.shot, SHIPS[GUNS[gun].from].shot);
  }
});
test("colours change the look alone", () => {
  for (const main of Object.keys(PAINTS)) assert.deepEqual(paintsOf({ main, second: "white" }).grey.paint, PAINTS[main].paint);
  for (const light of Object.keys(LIGHTS)) assert.deepEqual(rowOf({ ...BASE, light, main: "red" }), rowOf(BASE));
});
