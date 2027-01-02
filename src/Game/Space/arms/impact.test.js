/*! Open Historia — tests: what a shot leaves behind, and how people take a hit © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { BackSide, Bone, BoxGeometry, BufferAttribute, DoubleSide, FrontSide, Group, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, MeshLambertMaterial, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, SphereGeometry, TorusKnotGeometry, Vector3 } from "three";
import { AF, ARM, CL, HY, SIZE } from "../../../SceneMaker/js/move/rig.js";
import { createDebris, MOST as CHIPS } from "./debris.js";
import { createSprings, FEEL } from "./feel.js";
import { along } from "./folk.js";
import { bloodFor, bloodOf, createGore, goreNow } from "./gore.js";
import { createImpact } from "./impact.js";
import { createMarks, MARK, MOST } from "./marks.js";
import { meetsSkin, nearestSkin, skinOf } from "../races/stricken.js";
import { createSolid } from "../walk/solid.js";
import { createStruck, downOf, DOWNS, lets, reeling, shoved, springs, takesHit } from "./struck.js";
import { createSurface, remembers, wallsOf } from "./surface.js";

const close = (a, b, by = 1e-4) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`), wallAt = (z, material = new MeshLambertMaterial()) => { const mesh = new Mesh(new PlaneGeometry(20, 20, 40, 40), material); mesh.position.z = z; mesh.updateMatrixWorld(); return mesh; };
/** One shape of a made world, put down where `spots` say: [x, y, z, turn, wide, tall]. `kind`: made/net.js OF. */
const madeOf = (spots, kind) => { const box = new BoxGeometry(1, 1, 1), g = new InstancedBufferGeometry(), list = new Float32Array(spots.length * 10); spots.forEach((one, n) => list.set([...one, 1, 1, 1, 0.5], n * 10)); g.setIndex(box.index); g.setAttribute("position", box.attributes.position); const many = box.attributes.position.count; g.setAttribute("stuff", new BufferAttribute(new Float32Array(many * 4).map((_, n) => (n % 4 ? 0 : kind)), 4)); g.setAttribute("dye", new BufferAttribute(new Uint8Array(many * 3).fill(255), 3, true)); const rows = new InstancedInterleavedBuffer(list, 10); g.setAttribute("dyeAt", new InterleavedBufferAttribute(rows, 4, 0)); g.instanceCount = spots.length; return new Mesh(g, new MeshLambertMaterial()); };
const silent = new Proxy({}, { get: () => () => {} }), light = { value: { x: 1, y: 1, z: 1 } }, camera = new PerspectiveCamera();

test("a shot is followed to the triangle it meets", () => {
  const scene = new Scene(); scene.add(wallAt(-5)); const { ray } = createSurface({ scene }), hit = ray([0.3, 0.2, 0], [0, 0, -1], 50); close(hit.far, 5); assert.equal(hit.of, "stone"); close(hit.n[2], 1); assert.equal(ray([0.3, 0.2, 0], [0, 0, 1], 50), null); assert.equal(ray([0.3, 0.2, 0], [0, 0, -1], 4), null);
});
test("shapes of a made world count where they stand, turned and stretched", () => {
  const scene = new Scene(); scene.add(madeOf([[0, 0, -10, Math.PI / 2, 2, 6], [30, 0, 0, 0, 1, 1]], 15)); const { ray } = createSurface({ scene }), hit = ray([0, 2.5, 0], [0, 0, -1], 50); close(hit.far, 9); assert.equal(hit.of, "metal"); assert.ok(hit.stays()); close(ray([0, 0, 0], [1, 0, 0], 50).far, 29.5);
  scene.children[0].geometry.attributes.dyeAt.data.array[0] = 4; assert.equal(hit.stays(), false, "what glides on takes no mark along");
});
test("a large shape gives the same answer as each of its triangles would", () => {
  const scene = new Scene(), ball = new Mesh(new SphereGeometry(3, 80, 60), new MeshLambertMaterial()); scene.add(ball); const { ray } = createSurface({ scene }); for (let n = 0; n < 40; n += 1) { const a = n * 0.157, from = [Math.sin(a) * 9, 0.4, Math.cos(a) * 9], hit = ray(from, [-Math.sin(a), 0, -Math.cos(a)], 20); close(Math.hypot(...hit.at), 3, 0.02); }
});
test("people, sky and what is laid over the picture stop nothing", () => { const scene = new Scene(), near = wallAt(-2), glass = wallAt(-3, new MeshLambertMaterial({ transparent: true, depthWrite: false })), group = new Group(); near.userData.unshot = true; group.add(near, glass); scene.add(group, wallAt(-5)); close(createSurface({ scene }).ray([0, 0, 0], [0, 0, -1], 50).far, 5); });
test("what a shape is made of is remembered once its own numbers are gone", () => { const mesh = wallAt(-5), g = mesh.geometry, many = g.attributes.position.count; g.setAttribute("stuff", new BufferAttribute(new Float32Array(many * 4).map((_, n) => (n % 4 ? 0 : 3)), 4)); g.setAttribute("tint", new BufferAttribute(new Float32Array(many * 3).fill(0.25), 3)); remembers(g); g.attributes.stuff.array = new Float32Array(0); g.attributes.tint.array = new Float32Array(0); const scene = new Scene(); scene.add(mesh); const hit = createSurface({ scene }).ray([0, 0, 0], [0, 0, -1], 50); assert.equal(hit.of, "glass"); close(hit.tint[0], 0.25, 0.01); });
test("there are never more marks than MOST, and none beyond the wall's edge", () => {
  const scene = new Scene(); scene.add(wallAt(-5)); const marks = createMarks({ scene, surface: createSurface({ scene }), camera, sun: light }); for (let n = 0; n < MOST + 90; n += 1) { marks.put(MARK.hole, [Math.sin(n) * 4, Math.cos(n * 1.7) * 4, -5], [0, 0, 1], 0.1); marks.step(0.016); } assert.equal(marks.many, MOST); const at = marks.meshes[0].geometry.attributes.position; for (let n = 0; n < marks.corners; n += 1) close(at.getZ(n), -5);
  marks.put(MARK.pool, [10, 0, -5], [0, 0, 1], 1); marks.step(0.016); for (let n = 0; n < marks.corners; n += 1) assert.ok(at.getX(n) <= 10.0001); marks.put(MARK.hole, [0, 0, 5], [0, 0, 1], 0.1); const had = marks.many; marks.step(0.016); assert.equal(marks.many, had, "nothing hangs in the air");
});
test("chips have a fixed most and go away by themselves", () => { const debris = createDebris({ scene: new Scene(), ground: () => 0 }); for (let n = 0; n < 60; n += 1) debris.throws([0, 1, 0], [0, 0, 1], 6); assert.equal(debris.many, CHIPS); for (let n = 0; n < 700; n += 1) debris.step(0.016); assert.equal(debris.many, 0); });
test("two shots break a pane, and the next one flies through", () => {
  const scene = new Scene(), pane = wallAt(-5, new MeshLambertMaterial({ transparent: true, depthWrite: false })), many = pane.geometry.attributes.position.count; pane.geometry.setAttribute("stuff", new BufferAttribute(new Float32Array(many * 4).map((_, n) => (n % 4 ? 0 : 3)), 4)); scene.add(pane, wallAt(-8)); const it = createImpact({ scene: new Scene(), world: scene, camera, ground: () => 0, sparks: silent, sounds: silent, sun: light }), way = [0, 0, -1];
  for (let n = 0; n < 2; n += 1) { const hit = it.ray([0, 0, 0], way, 50); close(hit.far, 5); assert.equal(hit.of, "glass"); it.lands(hit, way, FEEL.rifle); it.step(0.016); } close(it.ray([0, 0, 0], way, 50).far, 8); close(it.ray([4, 0, 0], way, 50).far, 5);
});
test("lightning burns its forks into a wall once, runs on along it, and breaks a pane", () => {
  const scene = new Scene(), runs = []; scene.add(wallAt(-5)); const it = createImpact({ scene: new Scene(), world: scene, camera, ground: () => 0, sparks: silent, sounds: silent, sun: light }), way = [0, 0, -1], hit = it.ray([0, 0, 0], way, 50);
  it.strikes(hit, way, (from, to) => runs.push([from, to])); for (let n = 0; n < 10; n += 1) it.step(0.016); assert.equal(it.marks.near(hit.at, 0.1, MARK.forks), 1); assert.equal(it.marks.near(hit.at, 0.1, MARK.melt), 1); assert.ok(it.debris.many > 0); assert.ok(runs.length > 2); for (const [from, to] of runs) { close(from[2], -4.95); close(to[2], -4.95); }
  const glass = { ...hit, of: "glass", clear: true }; runs.length = 0; it.strikes(glass, way, () => runs.push(1)); assert.equal(runs.length, 0); assert.equal(it.marks.near(hit.at, 0.1, MARK.forks), 1);
});
test("blood is what he has chosen, the Liss' is blue, and what is built has none", () => {
  assert.equal(goreNow(), "normal"); assert.equal(bloodOf("liss", true), null); const [r, , b] = bloodOf("liss"); assert.ok(b > r * 5); assert.ok(bloodOf()[0] > bloodOf()[2] * 5);
  const scene = new Scene(); scene.add(wallAt(-1)); const surface = createSurface({ scene }); for (const [level, more] of [["off", 0], ["normal", 1], ["full", 2]]) { const laid = [], gore = createGore({ sparks: silent, marks: { put: (kind) => laid.push(kind), near: () => 0 }, surface, ground: () => -1, level: () => level, dice: () => 0.5 }); gore.hit({ who: {}, at: [0, 0, 0], way: [0, 0, -1], tint: bloodOf(), died: true, where: () => [0, 0, 0] }); gore.step(2); assert.equal(laid.filter((one) => one === MARK.splash).length, more * 2); assert.equal(laid.includes(MARK.pool), level !== "off"); assert.equal(laid.includes(MARK.drip), level === "full"); }
});
test("a hit bends somebody where it struck them, and they straighten up slowly", () => {
  const row = () => new Float64Array(SIZE), front = [0, -1], me = (part, side = 1) => takesHit(createStruck(), { part, push: front, turn: Math.PI, side, hard: 0.75 }), at = (one, seconds) => { for (let t = 0; t < seconds; t += 0.01) springs(one, 0.01); return reeling(row(), one); };
  assert.ok(at(me("body"), 0.16)[CL] > 0.08, "bent over it"); assert.ok(at(me("legs"), 0.16)[HY] < -0.03, "the knee gives way"); const left = at(me("arm", 1), 0.16), right = at(me("arm", -1), 0.16); assert.ok(Math.abs(left[ARM[0] + AF]) > Math.abs(left[ARM[1] + AF])); assert.ok(Math.abs(right[ARM[1] + AF]) > Math.abs(right[ARM[0] + AF]));
  const one = me("head"); at(one, 6); assert.equal(one.wakes, false); assert.ok([...reeling(row(), one)].every((v) => v === 0));
});
test("nobody twitches: not at one hit, not in a burst, not as they begin to fall", () => {
  const front = [0, -1], RATE = 1 / 60, moves = (one, frames, hit) => { let was = reeling(new Float64Array(SIZE), one), most = 0, turns = 0, way = 0; for (let n = 0; n < frames; n += 1) { hit?.(n); springs(one, RATE); const now = reeling(new Float64Array(SIZE), one), by = now[CL] - was[CL]; for (let k = 0; k < SIZE; k += 1) most = Math.max(most, Math.abs(now[k] - was[k])); if (Math.abs(by) > 0.004 && Math.sign(by) !== way) { way = Math.sign(by); turns += 1; } was = now; } return { most, turns, was }; };
  const shot = (one, side) => takesHit(one, { part: "body", push: front, turn: Math.PI, side, hard: 0.75 }), once = createStruck(); shot(once, 1); const alone = moves(once, 90); assert.ok(alone.turns <= 2, "down once and up once"); assert.ok(alone.most < 0.09, `${alone.most} in one picture`);
  const burst = moves(createStruck(), 1); assert.equal(burst.most, 0); const many = createStruck(), all = moves(many, 60, (n) => { if (n % 5 === 0) shot(many, n % 10 ? 1 : -1); }); assert.ok(all.most < 0.09, `${all.most} in one picture`); assert.ok([...all.was].every((v) => Math.abs(v) < 0.6));
  const { most } = moves(lets(many), 40); assert.ok(most < 0.05);
});
test("nobody goes down the same way twice running, and where they were hit matters", () => { let last = ""; const seen = new Set(); for (let n = 0; n < 200; n += 1) { const how = downOf({ last: "body", hard: 0.55 }, (n * 0.37) % 1, last); assert.notEqual(how, last); assert.ok(DOWNS[how]); seen.add(how); last = how; } assert.ok(seen.size >= 4); assert.ok(["heap", "flat", "sprawl"].includes(downOf({ last: "head" }, 0.2))); });
test("a weapon thrown back comes to rest where it was", () => { const { stiff, damp, back } = FEEL.rifle, it = createSprings(1, stiff, damp); it.push(0, back); let most = 0; for (let n = 0; n < 200; n += 1) { it.step(0.01); most = Math.max(most, it.off[0]); } assert.ok(most > 0.02 && most < 0.12, String(most)); close(it.off[0], 0); });

test("whoever is shot against a wall stays before it: no hop to the side, none through it", () => {
  const solid = createSolid(); solid.line(-6, 0, 6, 0); solid.line(-6, -0.4, 6, -0.4); const clear = (x, z) => solid.clear(x, z), one = { x: 0.07, z: 1 };
  for (let n = 0; n < 400; n += 1) { const was = { ...one }; shoved(one, Math.sin(n) * 0.004, -0.012, clear); assert.ok(Math.hypot(one.x - was.x, one.z - was.z) < 0.02, `${n}: ${one.x} ${one.z}`); }
  assert.ok(one.z > 0.2 && one.z < 0.6, `${one.z}`); assert.ok(Math.abs(one.x) < 0.3, `${one.x}`);
});

test("whoever runs into a wall goes along it, a step at a time", () => {
  const solid = createSolid(); solid.line(-6, 0, 6, 0); solid.line(-6, -0.4, 6, -0.4); const clear = (x, z) => solid.clear(x, z); let one = { x: 0.07, z: 1 }; const dx = 0.05, dz = -0.08, step = Math.hypot(dx, dz);
  for (let n = 0; n < 60; n += 1) { const to = along(one, dx, dz, clear); assert.ok(Math.hypot(to.x - one.x, to.z - one.z) < step * 1.6 + 0.03, `${n}`); one = to; } assert.ok(one.z > 0.2, `${one.z}`); assert.ok(one.x > 1, `${one.x}`);
});

test("the quick look for a wall says what three.js's own does", () => {
  const meshes = [FrontSide, DoubleSide, BackSide].map((side, n) => { const mesh = new Mesh(new TorusKnotGeometry(3, 0.9, 260, 24), new MeshLambertMaterial({ side })); mesh.position.set(n * 7 - 7, n, -n); mesh.rotation.set(n, 1 - n, 0.4); mesh.scale.setScalar(1 + n * 0.2); mesh.updateMatrixWorld(true); return mesh; }), walls = wallsOf(meshes), rays = new Raycaster(); let seed = 7, met = 0; const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 400; n += 1) { const from = [dice() * 30 - 15, dice() * 12 - 6, dice() * 12 - 6], way = new Vector3(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(); rays.set(new Vector3(...from), way); rays.far = 20; const [theirs] = rays.intersectObjects(meshes, false), ours = walls(from, way.toArray(), 20); assert.equal(Boolean(ours), Boolean(theirs), `${n}`); if (!ours) continue; met += 1; close(ours.far, theirs.distance, 1e-3); assert.ok(ours.n[0] * way.x + ours.n[1] * way.y + ours.n[2] * way.z <= 1e-9); } assert.ok(met > 80, `${met}`);
  assert.equal(wallsOf([])([0, 0, 0], [0, 0, 1], 9), null);
});

test("every Liss bleeds blue, a machine not at all and everybody else red", () => {
  const of = (key, more = {}) => bloodFor({ row: {}, view: { found: { key } }, ...more }), red = of("kessari-trader"), blue = of("sea-liss-commander");
  assert.ok(red[0] > red[2] * 3); assert.ok(blue[2] > blue[0] * 3); for (const key of ["green-liss-scout", "violet-liss-seer", "thaleira", "nyvaren", "maelis", "ysrene", "sorvane", "talvenne"]) assert.deepEqual(of(key), blue, key); for (const key of ["hurn-man", "thrum-worker", "velune", "jiro"]) assert.deepEqual(of(key), red, key); for (const key of ["aurora", "soldier", "orrukai-breaker"]) assert.equal(of(key), null, key);
});

test("a shot meets another people's body where its surface is, and flies past beside it", () => {
  const bones = Object.fromEntries(["hips", "head", "capeL1"].map((name, n) => { const bone = new Bone(); bone.name = name; bone.position.set(0, 1 + n * 0.6, 0); bone.scale.setScalar(2); bone.updateMatrixWorld(true); return [name, bone]; })), ring = (r) => ({ skin: new Float32Array(Array.from({ length: 1200 }, (_, n) => [Math.cos(n * 2.4) * r, (n / 1200 - 0.5) * 0.3, Math.sin(n * 2.4) * r]).flat()) }), made = { hips: ring(0.1), head: ring(0.05), capeL1: ring(0.3) }, skins = skinOf(bones, made, 2.5);
  assert.deepEqual(skins.map((one) => one.bone), ["hips", "head"]); const hit = meetsSkin(bones, skins, [0, 1, 3], [0, 0, -1], 0.03); assert.equal(hit.part, "body"); close(hit.far, 2.8, 0.02); const head = meetsSkin(bones, skins, [0, 1.6, 3], [0, 0, -1], 0.03); assert.equal(head.part, "head"); assert.equal(head.times, 2.5); close(head.far, 2.9, 0.02); assert.equal(meetsSkin(bones, skins, [0.3, 1, 3], [0, 0, -1], 0.03), null);
  const near = nearestSkin(bones, skins, [0, 1, 0.5]); assert.equal(near.bone, "hips"); close(near.off, 0.3, 0.02); close(near.at[2], 0.2, 0.02);
});
