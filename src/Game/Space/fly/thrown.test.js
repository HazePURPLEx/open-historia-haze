import assert from "node:assert/strict";
import test from "node:test";
import { thrownBy } from "./thrown.js";

const flat = (w, h, colour) => ({ w, h, data: Uint8ClampedArray.from({ length: w * h * 4 }, (_, n) => colour[n % 4]) });
const maps = { base: flat(8, 4, [180, 110, 60, 255]), heights: flat(8, 4, [62, 128, 0, 255]) };
const look = (bars, sea) => ({ bars: { air: 1, warmth: 0.5, water: 0, life: 0, ...bars }, sea, grows: null, veil: 0, veilColour: [0, 0, 0] });
const bright = ([r, g, b]) => 0.21 * r + 0.72 * g + 0.07 * b;

test("sand throws a warm light, the sea a blue one, green land one that is nearly neutral, all as strong", () => {
  const sand = thrownBy({ maps, look: look({}, -9900), strength: 0.2 }), sea = thrownBy({ maps, look: look({ water: 1 }, 9900), strength: 0.2 }), green = thrownBy({ maps, look: look({ life: 1, water: 0.6 }, -9900), strength: 0.2 });
  assert.ok(sand[0] > sand[1] && sand[1] > sand[2]);
  assert.ok(sea[2] > sea[1] && sea[1] > sea[0]);
  assert.ok(Math.max(...green) / Math.min(...green) < 2, green.join());
  for (const one of [sand, sea, green]) assert.ok(Math.abs(bright(one) - 0.2) < 0.001);
});
