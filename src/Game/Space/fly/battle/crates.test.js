/*! Open Historia — test: a container comes aboard, however few pictures a second there are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { createDrift } from "./crates.js";

test("a container he flies past comes aboard at 60 and at 12 pictures a second, slow and at full speed", () => {
  for (const pictures of [60, 30, 12]) for (const quick of [0, 40, 130]) {
    const got = [], drift = createDrift({ take: (thing) => { got.push(thing.key); return null; } }), you = { at: new THREE.Vector3(), way: new THREE.Vector3(0, 0, -quick) }, dt = 1 / pictures;
    drift.drop([{ kind: "goods", key: "scrap", many: 3 }], { at: new THREE.Vector3(4, 0, -quick - 6) });
    for (let n = 0; n < pictures * 6 && !got.length; n += 1) { you.at.addScaledVector(you.way, dt); drift.step(dt, you); }
    assert.deepEqual(got, ["scrap"], `${pictures} pictures a second, ${quick} quick`); assert.equal(drift.rows.length, 0);
  }
});
