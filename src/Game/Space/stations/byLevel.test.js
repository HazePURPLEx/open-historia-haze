/*! Open Historia — tests for the plates of a station, worked out a little at a time © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { byLevel } from "./slabs.js";
import { platesAhead, platesOf } from "./look.js";
import { wheelParts } from "./wheel.js";

const said = (rows) => rows.map(({ level, turns, shapes, lamps }) => [level, turns, shapes.map(([name, shape]) => [name, shape.attributes.position.count]), lamps.length]);

test("each piece is worked out once, whoever asks for the rest", () => {
  const asked = [], parts = byLevel((pieces) => { asked.push(...pieces); return pieces.map((level) => ({ level })); }, 3);
  assert.equal(parts.some(), true); assert.deepEqual(asked, [0]);
  assert.deepEqual(parts(), [{ level: 0 }, { level: 1 }, { level: 2 }]); assert.equal(parts(), parts());
  assert.equal(parts.some(), false); assert.deepEqual(asked, [0, 1, 2]);
});

test("the wheel is the same in pieces as in one go, and there before it is hung up", async () => {
  await platesAhead([{ dock: true, size: "wheel" }, { dock: true, size: "outpost" }, { lng: 0, lat: 0 }]);
  assert.equal(platesOf("wheel").some(), false); assert.deepEqual(said(platesOf("wheel")()), said(wheelParts()));
});
