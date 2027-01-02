import test from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { paintHeavens } from "../walk/heavensOn.js";
import { hangs } from "../land/skies.js";
import { siteOn } from "../land/way.js";
import { twinAt, twinOf } from "./twins.js";

const BASE = { lng: 61.3, lat: 31.2 }, over = (twin, { lng, lat }, turn = null) => { const { up, turn: site } = siteOn({ lng, lat, r: 1, km: 1, low: 1 }), away = site.clone().invert(), { at, r } = twinAt(twin, BASE); return hangs({ at: new Vector3(...at), r, turn }, { r: 1 }, up, (way, out = false) => way.applyQuaternion(out ? site : away)); };

test("each of two worlds that go round each other has the other one, and no other world has any", () => {
  const [one, two] = ["p:r119-2:3", "p:r119-2:5"]; assert.equal(twinOf(one).key, two); assert.equal(twinOf(two).key, one); for (const place of ["mars", "moon", "p:r119-2:1", "p:barnards-star:5", ""]) assert.equal(twinOf(place), null, place);
  assert.ok(twinAt(twinOf(one), BASE).r < 1 && twinAt(twinOf(two), BASE).r > 1);
});

test("the whole of the other one stands over the level horizon of his first place there, large and as near as on the map", () => {
  for (const place of ["p:r119-2:3", "p:r119-2:5"]) { const twin = twinOf(place), { at, r } = twinAt(twin, BASE), { dir, wide } = over(twin, BASE), high = Math.asin(dir[1]); assert.ok(Math.abs(Math.hypot(...at) - 2.5 * Math.max(1, r)) < 1e-9); assert.ok(high - wide > 0.05 && high - wide < 0.09, `${high - wide}`); assert.ok(wide > 0.3 && wide < 0.7); assert.ok(dir[0] > 0.8, "in the east"); }
  // (However far north or south that place is.)
  for (const lat of [-85, -40, 0, 70, 85]) { const { up, turn } = siteOn({ lng: 20, lat, r: 1, km: 1, low: 1 }), away = turn.clone().invert(), { at, r } = twinAt(twinOf("p:r119-2:5"), { lng: 20, lat }), { dir, wide } = hangs({ at: new Vector3(...at), r }, { r: 1 }, up, (way, out = false) => way.applyQuaternion(out ? turn : away)); assert.ok(Math.asin(dir[1]) - wide > 0.05, `${lat}`); }
});

test("it stands still over a place, and from another place it is seen where it is: higher the nearer he is to it", () => {
  const twin = twinOf("p:r119-2:3"), high = (lng) => Math.asin(over(twin, { lng, lat: BASE.lat }).dir[1]); assert.deepEqual(over(twin, BASE), over(twin, BASE)); assert.ok(high(100) > high(61.3) + 0.5); assert.ok(high(-100) < -0.5);
  assert.ok(over(twin, { lng: 130, lat: 20 }).wide > over(twin, BASE).wide);
});

test("he sees the same side of it as from space: the point of its map that faces him is in the middle of it", () => {
  const twin = twinOf("p:r119-2:3"), { up, turn } = siteOn({ ...BASE, r: 1, km: 1, low: 1 }), { dir, pole, spin } = over(twin, BASE), at = new Vector3(...twinAt(twin, BASE).at), faces = up.clone().sub(at).normalize(), lng = Math.atan2(faces.x, faces.z) / (2 * Math.PI) + 0.5;
  // (As heavensOn.js BODY counts round it.)
  const p = new Vector3(...pole), n = new Vector3(...dir).negate(), ex = p.clone().cross(new Vector3(0.31, 0.2, 0.93)).normalize(), ez = p.clone().cross(ex), seen = Math.atan2(n.dot(ez), n.dot(ex)) / (2 * Math.PI) + spin; assert.ok(Math.abs(((seen - lng + 1.5) % 1) - 0.5) < 1e-6, `${seen} ${lng}`); assert.ok(Math.abs(n.applyQuaternion(turn).y - faces.y) < 1e-6);
});

test("the second sun of a pair goes down with the first", () => {
  const sun = (off) => ({ look: "white", tint: [1, 1, 1], wide: 0.01, off, power: 1 }), sky = paintHeavens({ suns: [sun([0, 0]), sun([0.4, 0.05])], bodies: [], band: { pole: [0, 1, 0], middle: [1, 0, 0], much: 1, heart: 1 }, gas: { dir: [0, 1, 0], wide: 0.3, a: [1, 1, 1], b: [1, 1, 1], much: 0, seed: 0 }, air: null });
  assert.ok(sky.place(new Vector3(0.8, 0.6, 0)).y > 0.5); assert.ok(sky.place(new Vector3(0.8, -0.6, 0)).y < -0.4); sky.dispose();
});
