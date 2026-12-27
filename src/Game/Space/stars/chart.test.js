import assert from "node:assert/strict";
import test from "node:test";
import { STARS, worldsRound } from "../../../runtime/space/age/stars.js";
import { apart, namesPlaced, onScreen, spotOf, wholeScale, worldsAt } from "./chart.js";

const CAM = { x: 0, y: 0, z: 0, turn: 0, tilt: 0.45, scale: 20 }, MID = { x: 700, y: 400 };

test("the near ones are to scale, the far ones in their true direction, and it isn't the sky in a mirror", () => {
  const far = (key) => { const { x, y, z } = spotOf(key); return Math.hypot(x, y, z); };
  for (const { key, ly } of STARS) assert.ok(ly <= 20 ? Math.abs(far(key) - ly) < 1e-9 : far(key) > 20 && far(key) < ly, key);
  assert.ok(Math.abs(far("51-pegasi") - (20 + 30.64 * 0.4)) < 1e-9);
  // From the north, a star later in the sky's day stands further round against the clock: Procyon, then Vega, on a screen whose y goes down.
  const flat = (key) => { const { x, y } = onScreen({ ...spotOf(key), z: 0 }, { ...CAM, tilt: Math.PI / 2 }, MID); return [x - MID.x, y - MID.y]; }, [ax, ay] = flat("sirius"), [bx, by] = flat("procyon");
  assert.ok(ax * by - ay * bx < 0, "Procyon comes after Sirius, against the clock");
});
test("all of them are in sight from every side", () => {
  for (let turn = 0; turn < 6.28; turn += 0.2) { const cam = { ...CAM, turn, scale: wholeScale(1300, 700, { turn, tilt: CAM.tilt }) }; for (const { key, name } of STARS) { const { x, y } = onScreen(spotOf(key), cam, { x: 0, y: 0 }); assert.ok(Math.abs(x) <= 651 && Math.abs(y) <= 351, `${name} at ${turn.toFixed(1)}: ${x.toFixed()}, ${y.toFixed()}`); } }
});
test("two at one spot are drawn side by side, and the rest stay where they are", () => {
  const [a, b, c] = apart([{ x: 10, y: 10 }, { x: 11, y: 10 }, { x: 80, y: 10 }], 15);
  assert.deepEqual([a, b, c], [{ x: 10, y: 10 }, { x: 25, y: 10 }, { x: 80, y: 10 }]);
});
test("no two names cover each other, nor another star", () => {
  const spots = apart(STARS.map(({ key }) => onScreen(spotOf(key), CAM, MID)), 16), labels = spots.map(({ x, y }, n) => ({ x, y, r: 7, wide: STARS[n].name.length * 7, high: 15 })), put = namesPlaced(labels), boxes = put.map((one, n) => one && [one.left, one.top, one.left + labels[n].wide, one.top + 15]).filter(Boolean);
  assert.ok(boxes.length > 34, `${boxes.length} of 40 have room`);
  for (const [n, a] of boxes.entries()) for (const b of boxes.slice(n + 1)) assert.ok(a[0] >= b[2] || b[0] >= a[2] || a[1] >= b[3] || b[1] >= a[3]);
});
test("worlds go round as their years have it", () => {
  const worlds = worldsRound("trappist-1"), now = worldsAt(worlds, 1000, 300, 0.5), later = worldsAt(worlds, 1000 + worlds[0].year, 300, 0.5);
  assert.ok(Math.abs(now[0].x - later[0].x) < 1e-6 && Math.abs(now[3].x - later[3].x) > 1);
  assert.ok(now.every((one, n) => !n || one.ring > now[n - 1].ring) && now.at(-1).ring === 300);
});
