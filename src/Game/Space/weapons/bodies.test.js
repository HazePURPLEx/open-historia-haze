// The bodies superweapons wear (bodies.js): every file is there and whole, as long as it says, and has the parts that move.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { BODIES } from "./bodies.js";
import { readBody } from "./look/body.js";

const lies = (name) => new URL(`../../../../public/space-age/weapons/${name}`, import.meta.url), read = (key) => { const file = fs.readFileSync(lies(`${key}.bin`)); return readBody(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)); };

test("every body is there with its pictures, whole, and one long", () => {
  for (const key of [...Object.values(BODIES).map(({ file }) => file), "tower"]) {
    const { parts } = read(key); let low = 9, high = -9;
    for (const { places, corners, uv } of Object.values(parts)) { const count = places.length / 3; assert.equal(corners.length % 3, 0); assert.ok(corners.every((n) => n < count), key); assert.ok(uv.every((v) => v >= 0 && v <= 1), key); const by = key === "tower" ? 2 : 0; for (let n = by; n < places.length; n += 3) { low = Math.min(low, places[n]); high = Math.max(high, places[n]); } }
    assert.ok(Math.abs(high - low - 1) < 0.01, `${key} ${high - low}`); for (const what of ["colour", "make", "face"]) assert.ok(fs.existsSync(lies(`${key}-${what}.webp`)), `${key} ${what}`);
  }
});

test("a body is a weapon there is, its frame stands square, and what opens is a part of its model", () => {
  for (const [kind, { file, along, up, opens = {} }] of Object.entries(BODIES)) {
    assert.ok(SHIP_METRES[kind] > 1000, kind); assert.ok(Math.abs(Math.hypot(...along) - 1) < 0.001 && Math.abs(Math.hypot(...up) - 1) < 0.001 && Math.abs(along.reduce((sum, v, n) => sum + v * up[n], 0)) < 0.001, kind);
    const { parts } = read(file); for (const name of Object.keys(opens)) assert.ok(parts[name], `${kind} ${name}`); assert.ok(parts.hull);
  }
});
