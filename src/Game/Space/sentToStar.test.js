import test from "node:test";
import assert from "node:assert/strict";
import { sentToStar } from "./sentToStar.js";
import { worldsRound } from "../../runtime/space/age/stars.js";

const DAY = "2080-01-01", far = worldsRound("tau-ceti")[0].key;
const world = (at, order) => ({ hisSpace: { on: DAY, age: { on: DAY, fleets: [{ id: "fleet-1", name: "First", ships: { cruiser: 1 }, at, ...(order ? { order } : {}) }] } } });
test("the hyperdrive is for a fleet newly sent to another star, and for one sent home from there", () => {
  assert.equal(sentToStar(world("earth"), world("earth", { do: "go", to: far }), DAY), true);
  assert.equal(sentToStar(world(far), world(far, { do: "go", to: "earth" }), DAY), true);
  assert.equal(sentToStar(world("earth"), world("earth", { do: "go", to: "mars" }), DAY), false);
  assert.equal(sentToStar(world("earth", { do: "go", to: far }), world("earth", { do: "go", to: far }), DAY), false);
  assert.equal(sentToStar(world("earth"), world("earth"), DAY), false);
  // There in the same moment, with nothing left of the order; and only from one world of a star to another.
  assert.equal(sentToStar(world(far), world("earth"), DAY), true);
  assert.equal(sentToStar(world("earth"), world("mars"), DAY), false);
});
