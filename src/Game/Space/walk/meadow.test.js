/*! Open Historia — he always comes down where the meadow is thick © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { driftAt, movedBy, patchAt } from "./meadow.js";

const mean = (of, far, s) => { let sum = 0, many = 0; for (let x = -far; x <= far; x += 2) for (let z = -far; z <= far; z += 2) if (x * x + z * z <= far * far) { sum += of(x, z, s); many += 1; } return sum / many; };
test("at every landing place of the Velune's world grass stands thick round him, and flowers with it", () => {
  const seeds = landsOn("p:r356-9:4").map(({ lng, lat }) => 1 + (Math.round(lng * 1000 + lat * 77777) & 0xffff)); assert.ok(seeds.length > 20); assert.equal(movedBy(0), 0); assert.equal(movedBy(seeds[0]), movedBy(seeds[0])); assert.ok(new Set(seeds.map(movedBy)).size > seeds.length * 0.8);
  for (const seed of seeds) { const s = movedBy(seed); assert.ok(mean(patchAt, 20, s) > 0.6, `${seed}`); assert.ok(mean(patchAt, 90, s) > 0.43, `${seed}`); assert.ok(mean(driftAt, 90, s) > 0.33, `${seed}`); }
});
