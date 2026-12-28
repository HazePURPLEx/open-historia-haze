/*! Open Historia — tests for the hollow asteroid the pirates live in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import * as THREE from "three";
import { createBattle, stepBattle } from "./battle.js";
import { lairBall, readRock } from "./lair.js";
import { withBattle } from "./where.js";

const at = (r, more = []) => withBattle({ balls: [{ r, low: 9 }, ...more], begin: { at: [0, r + 100, 0], ahead: [1, 0, 0] } }), middle = (one) => new THREE.Vector3(...(one.at || [0, 0, 0])), WORLDS = [400, 700, 1000, 1300];

test("the pirates' rock stands clear of every world, also of the second of two", () => {
  for (const r of WORLDS) for (const more of [[], [{ at: [r * 2.45, -r * 0.1, 0], r: r * 0.86, low: 9 }], [{ at: [r * 2.85, -r * 0.1, 0], r: r / 0.86, low: 9 }]]) {
    const place = at(r, more), rock = lairBall(place); for (const one of place.balls) assert.ok(rock.at.distanceTo(middle(one)) >= one.r + rock.r + 110, `${r}`);
    const off = rock.at.distanceTo(new THREE.Vector3(...place.battle.at)); assert.ok(off > 900 && off < 2600, `${off}`);
  }
});
test("nobody flies through the rock, and a battle beside it still comes to an end", () => {
  const place = at(900), rock = lairBall(place), state = createBattle({ seed: 3, frame: place.battle, balls: [...place.balls.map((one) => ({ ...one, at: middle(one) })), rock], sides: [{ party: "you", ships: { cruiser: 3, fighter: 9 } }, { party: "other:band", ships: { warship: 1, raider: 6 } }] });
  for (let n = 0; n < 9000 && !state.over; n += 1) { stepBattle(state, null, 0.05); for (const one of state.ships) if (!one.out) assert.ok(one.at.distanceTo(rock.at) > rock.r * 0.97, `${one.kind} at ${n}`); }
  assert.ok(state.over);
});
test("its shape is whole, and its lamps stand on its ground", () => {
  const file = fs.readFileSync(new URL("../../../../../public/space-age/pirates/rock.bin", import.meta.url)), rock = readRock(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
  assert.equal(rock.at.length, rock.spots * 3); assert.equal(rock.uv.length, rock.spots * 2); assert.equal(rock.index.length, rock.corners); assert.ok(rock.index.every((one) => one < rock.spots));
  for (const [x, y, z] of rock.lamps) { const high = Math.hypot(x, y, z); assert.ok(high > 0.7 && high < 1, `${high}`); }
});
