import test from "node:test";
import assert from "node:assert/strict";
import { toldTo } from "./standing.js";

const MOON = { place: "moon", spot: "shackleton" }, EARTH = { place: "orbit", spot: undefined }, base = { plots: [{ at: 0 }], bars: { water: 0 } }, seas = { plots: [], bars: { water: 0.7 } };
const ground = () => { const told = []; return { ...MOON, told, own: { show: (it) => told.push(it) } }; };

test("a ground he has left is never drawn as the world he is over now, and is put right when he comes back", () => {
  const one = ground(); let was = toldTo(one, MOON, () => base, null, true); assert.deepEqual(one.told, [base]);
  was = toldTo(one, EARTH, () => seas, was); assert.deepEqual(one.told, [base], "nothing of the Earth's"); assert.equal(one.late, true); assert.equal(was, base);
  const grown = { ...base, plots: [{ at: 0 }, { at: 1 }] }; was = toldTo(one, MOON, () => grown, was); assert.deepEqual(one.told.at(-1), grown); assert.equal(one.late, false);
});

test("another place of the same world is another ground, and one that hasn't changed isn't drawn again", () => {
  const one = ground(), was = toldTo(one, MOON, () => base, null, true); toldTo(one, MOON, () => ({ ...base }), was); assert.equal(one.told.length, 1);
  toldTo(one, { place: "moon", spot: "tycho" }, () => seas, was); assert.equal(one.told.length, 1); assert.equal(toldTo(null, MOON, () => seas, was), was);
});
