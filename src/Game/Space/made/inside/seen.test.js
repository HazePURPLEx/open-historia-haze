/*! Open Historia — tests for rooms that are drawn plainer from afar and only where they are seen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { PerspectiveCamera } from "three";
import { plainerRoom } from "./plainRoom.js";
import { howFar, looksWith } from "./seen.js";

// Two sheets of 1 m side by side, cut into 1 cm squares, that share no point.
const GRAIN = 2048, N = 100, sheets = () => { const wide = N + 1, body = new ArrayBuffer(wide * wide * 2 * 32), at = new Int16Array(body), way = new Int8Array(body), faces = []; for (let s = 0; s < 2; s += 1) for (let j = 0; j <= N; j += 1) for (let i = 0; i <= N; i += 1) { const n = (s * wide + j) * wide + i; at[n * 16] = (s + i / N) * GRAIN; at[n * 16 + 2] = (j / N) * GRAIN; way[n * 32 + 9] = 127; if (i < N && j < N) faces.push(n, n + wide, n + 1, n + 1, n + wide, n + wide + 1); } return { body, faces: new Uint32Array(faces) }; };
test("each plainer order is a good deal shorter, keeps to one sheet, and covers the same ground", () => {
  const { body, faces } = sheets(), at = new Int16Array(body), { rows: { index }, steps, lo, hi } = plainerRoom(body, faces, GRAIN), half = at.length / 32; assert.deepEqual([lo, hi], [[0, 0, 0], [2, 0, 1]]); assert.deepEqual(steps.map(([, , cube]) => cube), [0, 0.02, 0.04, 0.08, 0.16]); assert.deepEqual(index.slice(0, faces.length), faces);
  let last = Infinity; for (const [from, many] of steps) { assert.ok(many % 3 === 0 && many < last * 0.88 && from + many <= index.length); last = many; let ground = 0; for (let t = from; t < from + many; t += 3) { const [a, b, c] = index.slice(t, t + 3); assert.equal(a < half, b < half); assert.equal(b < half, c < half); ground += Math.abs((at[b * 16] - at[a * 16]) * (at[c * 16 + 2] - at[a * 16 + 2]) - (at[c * 16] - at[a * 16]) * (at[b * 16 + 2] - at[a * 16 + 2])) / 2 / GRAIN ** 2; } assert.ok(ground > 1.6 && ground < 2.01, `${ground}`); }
});
test("a room is seen from before its front and from within, not from behind it, from beside it or with one's back to it", () => {
  const camera = new PerspectiveCamera(65, 16 / 9, 0.1, 1000), box = { lo: [-9, 0, -8], hi: [9, 6, 9], front: true }, from = (x, z, tx, tz, more = {}) => { camera.position.set(x, 1.7, z); camera.lookAt(tx, 1.7, tz); camera.updateMatrixWorld(); looksWith(camera); return howFar(0, 0, 0, { ...box, ...more }); };
  assert.ok(Math.abs(from(0, -40, 0, 0) - 32) < 0.01); assert.equal(from(0, 2, 0, 20), 0); assert.equal(from(0, -40, 0, -80), -1); assert.equal(from(0, 40, 0, 0), -1); assert.equal(from(30, 0, 0, 0), -1); assert.ok(from(0, 40, 0, 0, { front: false }) > 30, "a house that stands free is seen from all sides");
  // (Turned by a quarter its front looks to the other side.)
  camera.position.set(40, 1.7, 0); camera.lookAt(0, 1.7, 0); camera.updateMatrixWorld(); looksWith(camera); assert.ok(howFar(0, 0, Math.PI / 2, box) > 30 && howFar(0, 0, -Math.PI / 2, box) === -1);
  // (A house on a terrace, 60 m up: one sees it looking up there, not looking along the ground, and a house on the ground isn't seen from up there.)
  camera.position.set(0, 1.7, -40); camera.lookAt(0, 100, 0); camera.updateMatrixWorld(); looksWith(camera); const high = howFar(0, 0, 0, box, 60); assert.ok(high > 60 && high < 75, `${high}`); assert.equal(howFar(0, 0, 0, box), -1); camera.lookAt(0, 1.7, 0); camera.updateMatrixWorld(); looksWith(camera); assert.equal(howFar(0, 0, 0, box, 60), -1);
});
