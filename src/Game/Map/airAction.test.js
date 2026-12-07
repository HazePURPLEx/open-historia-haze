/*! Open Historia — the air war over a battlefield, shown: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { DOGFIGHTS_MOST, airActionOf } from "./airAction.js";

const frame = { lng0: 20, lat0: 50, cell: 0.05, cols: 40, rows: 40, km: 5 };
const troop = (x, y = 20) => ({ x, y, strength: 80 });
const target = (air) => ({
  record: { name: "Front", sides: [["Aland"], ["Borduria"]], frame, brief: { air } },
  view: { troops: [[troop(8), troop(10, 14), troop(12, 26)], [troop(24), troop(26, 14), troop(28, 26)]] },
});
const over = (air, seconds) => airActionOf([target(air)], { mine: "Aland", seconds }).features;
const across = (air, kind) => Array.from({ length: 200 }, (_, step) => over(air, step * 0.1).filter((feature) => feature.properties.kind === kind)).flat();

test("where both sides fly, pairs of aircraft dogfight, the chaser firing at the one ahead", () => {
  const air = { holds: 0, superiority: 0.8, wings: [4, 3], missions: ["support", "support"] };
  const planes = over(air, 1).filter((feature) => feature.properties.kind === "plane");
  assert.equal(planes.length, 2 * Math.min(DOGFIGHTS_MOST, 3));
  assert.ok(across(air, "tracer").length > 0, "they fire");
  assert.ok(across(air, "spark").length > 0, "and hit");
  // Aland holds the sky by far: its aircraft do most of the chasing, and most of the firing.
  const fire = across(air, "tracer");
  assert.ok(fire.filter((line) => line.properties.tone === "own").length > fire.filter((line) => line.properties.tone === "enemy").length);
});

test("nobody dogfights where only one side flies, but it bombs the other's troops, more often sent to strike", () => {
  const support = { holds: 0, superiority: 1, wings: [3, 0], missions: ["support", "support"] };
  assert.equal(over(support, 1).filter((feature) => feature.properties.kind === "plane").length, 0);
  const bombs = across(support, "burst");
  assert.ok(bombs.length > 0 && bombs.every((bomb) => bomb.properties.tone === "own" && bomb.properties.p >= 0 && bomb.properties.p <= 1));
  // On Borduria's troops, east of the line.
  assert.ok(bombs.every((bomb) => bomb.geometry.coordinates[0] > 20 + 20 * 0.05));
  const strike = across({ ...support, missions: ["strike", "support"] }, "burst");
  assert.ok(strike.length > bombs.length, `${strike.length} against ${bombs.length}`);
});

test("grounded wings do nothing, and nothing is shown while the map stands still", () => {
  assert.equal(across({ holds: -1, superiority: 0, wings: [3, 3], missions: ["grounded", "grounded"] }, "burst").length, 0);
  assert.equal(airActionOf([target({ holds: 0, superiority: 1, wings: [3, 3], missions: ["strike", "strike"] })], { mine: "Aland", seconds: 3, still: true }).features.length, 0);
});
