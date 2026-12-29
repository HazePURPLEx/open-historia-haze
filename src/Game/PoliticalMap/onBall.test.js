import test from "node:test";
import assert from "node:assert/strict";
import { boxSeen, edgeOf, putOn, scaleOf, sizeOf, sizeOfEdge, spotOn, viewAt } from "./onBall.js";
import { placeOf, WORLD_KM } from "./geometry.js";
import { turnsOf } from "./round.js";

const viewOver = (lng, lat, size, more = {}) => { const [x, y] = placeOf(lng, lat); return { x, y, k: scaleOf(size, y), width: 1600, height: 900, ratio: 1, ball: true, ...more }; };
const close = (a, b, by, said) => a.forEach((value, at) => assert.ok(Math.abs(value - b[at]) < by, `${said}: ${a} and ${b}`));

test("a place on the ball is found again where it is put", () => {
  for (const [lng, lat, size] of [[10, 50, 700], [-100, 40, 3000], [179, -30, 1200], [0, 78, 900], [25, 0, 12000]]) {
    const view = viewOver(lng, lat, size);
    for (const [px, py] of [[800, 450], [700, 300], [1000, 600]]) close(putOn(view, ...spotOn(view, px, py)), [px, py], 0.01, `${lng}, ${lat}`);
    close(putOn(view, view.x, view.y), [800, 450], 1e-6, "the middle");
  }
});
test("close round the middle it is the flat map, as near", () => {
  const view = viewOver(10, 50, 6000), flat = { ...view, ball: false };
  close(putOn(view, view.x + 40, view.y - 30), putOn(flat, view.x + 40, view.y - 30), 0.3, "beside the middle");
});
test("what is round the back is off the screen, and what is off the ball is nowhere", () => {
  const view = viewOver(0, 20, 600), [px] = putOn(view, ...placeOf(180, -20));
  assert.ok(px < -1000);
  assert.ok(spotOn(view, 5, 5)[1] > 1e8);
});
test("the flat view round a place puts that place where the ball has it", () => {
  const view = viewOver(10, 45, 900);
  for (const place of [placeOf(30, 55), placeOf(-20, 20)]) { const near = viewAt(view, ...place); assert.equal(near.ball, false); close(putOn(near, ...place), putOn(view, ...place), 1e-6, "the place"); assert.ok(near.k > 0); }
  assert.ok(putOn(viewAt(view, ...placeOf(-170, -45)), ...placeOf(-170, -45))[0] < -1000);
  const flat = { ...view, ball: false };
  assert.equal(viewAt(flat, 1, 2), flat);
});
test("its size stays while it is turned, and its edge is as far out as asked", () => {
  const [, y] = placeOf(0, 65), size = 800;
  assert.ok(Math.abs(sizeOf({ y, k: scaleOf(size, y) }) - size) < 1e-9);
  assert.ok(Math.abs(edgeOf(sizeOfEdge(400, 900), 900) - 400) < 1e-9);
});
test("the box of what is seen holds what is on the screen, and goes all round at a pole", () => {
  const view = viewOver(10, 50, 2500), box = boxSeen(view);
  for (const [px, py] of [[1, 1], [1599, 899], [800, 1], [1, 450]]) { const [x, y] = spotOn(view, px, py); assert.ok(x >= box[0] - 1 && x <= box[2] + 1 && y >= box[1] - 1 && y <= box[3] + 1); }
  const north = boxSeen(viewOver(0, 75, 700));
  assert.ok(north[2] - north[0] > WORLD_KM - 1);
});
test("a ball has one turn of the world on it", () => { assert.equal(turnsOf(viewOver(170, 10, 500)).length, 1); });
