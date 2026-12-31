/*! Open Historia — meeting somebody doesn't stop the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { nextTask } from "../../../runtime/nextTask.js";
import { HIDE_AT } from "../../../SceneMaker/js/people/materials.js";
import { BoxGeometry, DirectionalLight, Mesh, MeshStandardMaterial, PerspectiveCamera, PointLight, Scene } from "three";
import { createFinish } from "../walk/finish.js";
import { joinsReady, lampsReady, picturesReady, sceneReady } from "../zoom/madeReady.js";
import { NOISE, TIDE } from "./tide.js";

// Windows' compiler writes out every turn of a loop whose length it knows, at every place it is asked for. The skin of one of the Liss took it six seconds a piece, and the game stood still for them (2026-12-30).
const known = (text) => [...text.matchAll(/for \(int (\w+) = -?\d+; \1 <=? -?\d+;/g)].map(([all]) => all);
test("the patterns of a skin and the light on the Liss have no loop Windows would write out", () => {
  for (const text of [HIDE_AT, NOISE, TIDE]) assert.deepEqual(known(text), []);
  assert.match(HIDE_AT, /k < 27 \+ hideStill/); assert.match(NOISE, /n < 4 \+ still_/); assert.deepEqual(known("for (int k = 0; k < 8; k++)"), ["for (int k = 0; k < 8;"]);
});
test("each kind of noise is asked for in few places", () => { assert.equal(HIDE_AT.split("hc(").length - 1, 2); assert.ok(HIDE_AT.split("hn(").length - 1 <= 8); assert.equal(NOISE.split("wave_(").length - 1, 2); });
test("whoever is met is made ready before they are first drawn", () => {
  const text = fs.readFileSync(new URL("./faceToFace.js", import.meta.url), "utf8"), at = text.indexOf("await madeReady("); assert.ok(at > 0); assert.ok(at < text.indexOf("draw(0)")); assert.ok(at < text.indexOf("requestAnimationFrame(turn); }") || text.indexOf("requestAnimationFrame(turn); }") < 0);
});
test("only the pictures something is drawn with go to the graphics card beforehand, each once, and none once it is shut", async () => {
  const picture = (name) => ({ isTexture: true, image: {}, name, version: 1 }), a = picture("a"), b = picture("b"), c = picture("c"), late = picture("late"), sent = [], material = {}, unmade = {};
  const kept = new Map([[material, { uniforms: { map: { value: a }, many: { value: [b, a] }, unused: { value: c }, much: { value: 2 } }, currentProgram: { isReady: () => true, getUniforms: () => ({ seq: [{ id: "map" }, { id: "many" }, { id: "much" }, { id: "gone" }] }) } }], [unmade, { uniforms: { map: { value: late } }, currentProgram: { isReady: () => false } }]]);
  const renderer = { properties: { get: (m) => kept.get(m) || {} }, initTexture: (one) => sent.push(one.name) };
  await picturesReady(renderer, [{ material }, { material: [material, unmade] }]); assert.deepEqual(sent, ["a", "b"]);
  sent.length = 0; await picturesReady(renderer, [{ material }], () => sent.length > 0); assert.deepEqual(sent, ["a"]);
  // (One that is there already isn't sent again; one of three.js's own materials has its picture in its hand, and only names it once it is drawn.)
  sent.length = 0; kept.set(a, { __version: 3 }); a.version = 3; const own = { map: c }; kept.set(own, { uniforms: { map: { value: null } }, currentProgram: { isReady: () => true, getUniforms: () => ({ seq: [{ id: "map" }] }) } }); await picturesReady(renderer, [{ material }, { material: own }]); assert.deepEqual(sent, ["b", "c"]);
});
// (A graphics card that takes a while: every number of lamps, and every thing that throws a shadow, wants something of its own.)
const slowCard = () => {
  const made = new Map(), asked = [], card = { shadowMap: { enabled: true }, target: null, getRenderTarget: () => card.target, setRenderTarget: (to) => { card.target = to; }, initTexture() {}, properties: { get: (m) => made.get(m) || {} } };
  card.compile = (things, camera, scene) => { let lamps = 0; scene.traverseVisible((one) => { if (one.isPointLight) lamps += 1; }); things.traverse(({ material }) => { const own = made.get(material) || { programs: new Map() }, key = `${material.type} ${lamps}`; if (!own.programs.has(key)) { const its = { done: false, isReady: () => its.done, getUniforms: () => ({ seq: [] }) }; asked.push({ key, its }); own.programs.set(key, its); } own.currentProgram = own.programs.get(key); made.set(material, own); }); };
  return { card, asked, done() { for (const { its } of asked) its.done = true; } };
};
const wait = (ms) => new Promise((go) => { setTimeout(go, ms); });
test("a lamp shines only once all that is drawn round it is ready for one more, and what throws a shadow is made ready for that too", async () => {
  const { card, asked, done } = slowCard(), scene = new Scene(), sun = new DirectionalLight(), wall = new Mesh(new BoxGeometry(), new MeshStandardMaterial()), lamp = new PointLight(), camera = new PerspectiveCamera(); sun.castShadow = wall.castShadow = true; lamp.visible = false; scene.add(sun, wall, lamp);
  const first = sceneReady(card, scene, camera); await wait(5); assert.deepEqual(asked.map(({ key }) => key), ["MeshStandardMaterial 0", "MeshDepthMaterial 0"]); done(); await wait(20); done(); await first;
  asked.length = 0; const shines = lampsReady(card, scene, camera, [lamp], true); await wait(5); assert.deepEqual(asked.map(({ key }) => key), ["MeshStandardMaterial 1", "MeshDepthMaterial 1"]); assert.equal(lamp.visible, false); assert.equal(card.target, null);
  // (Somebody who comes meanwhile is made for the lamp that shines by then.)
  const who = new Mesh(new BoxGeometry(), new MeshStandardMaterial()); who.visible = false; scene.add(who); const comes = joinsReady(card, scene, camera, who); await wait(15); assert.equal(asked.length, 2); done(); await shines; assert.equal(lamp.visible, true);
  await wait(5); assert.deepEqual(asked.slice(2).map(({ key }) => key), ["MeshStandardMaterial 1"]); done(); await comes;
  let gone = false; const out = lampsReady(card, scene, camera, [lamp], false, { gone: () => gone }); await wait(5); gone = true; await out; assert.equal(lamp.visible, true);
});
test("the last steps of a picture are made ready too: those that end in a picture for one, the very last for the screen", async () => {
  const made = new Map(), asked = [], card = { target: "his", getRenderTarget: () => card.target, setRenderTarget: (to) => { card.target = to; }, properties: { get: (m) => made.get(m) || {} } };
  card.compile = (things) => things.traverse(({ material }) => { if (!material) return; const its = { done: false, isReady: () => its.done }; made.set(material, { programs: new Map([["", its]]) }); asked.push({ its, material, screen: card.target === null }); });
  const finish = createFinish(card), first = finish.ready(); let over = false; void first.then(() => { over = true; }); assert.equal(asked.length, 5); assert.deepEqual(asked.filter(({ screen }) => screen).map(({ material }) => material), [finish.last]); assert.equal(card.target, "his");
  await wait(25); assert.equal(over, false); for (const { its } of asked) its.done = true; await first; finish.dispose();
});
test("lamps asked for together are made ready once, and what no lamp shines on goes on with what it is drawn with", async () => {
  const { card, asked, done } = slowCard(), scene = new Scene(), sky = new Mesh(new BoxGeometry(), new MeshStandardMaterial()), one = new PointLight(), two = new PointLight(), camera = new PerspectiveCamera(); one.visible = two.visible = false; scene.add(sky, one, two);
  const first = sceneReady(card, scene, camera); await wait(5); done(); await wait(20); done(); await first; const its = card.properties.get(sky.material), had = its.currentProgram; its.needsLights = false; asked.length = 0;
  const all = Promise.all([lampsReady(card, scene, camera, [one], true), lampsReady(card, scene, camera, [two], true)]); await wait(5); assert.deepEqual(asked.map(({ key }) => key), ["MeshStandardMaterial 2"]); assert.equal(its.currentProgram, had); assert.equal(its.programs.size, 2); assert.equal(one.visible || two.visible, false);
  done(); await all; assert.ok(one.visible && two.visible);
});
test("many things are made ready a few at a time, and the page goes on between", async () => {
  const { card, done } = slowCard(), scene = new Scene(), camera = new PerspectiveCamera(), made = card.compile; let most = 0, now = 0, all_ = 0; card.compile = (...how) => { const end = performance.now() + 3; while (performance.now() < end); now += 1; all_ += 1; made(...how); };
  for (let n = 0; n < 60; n += 1) scene.add(new Mesh(new BoxGeometry(), new MeshStandardMaterial())); let on = true; const turn = () => { most = Math.max(most, now); now = 0; if (on) void nextTask().then(turn); }; turn();
  const all = sceneReady(card, scene, camera); await wait(120); done(); await wait(120); done(); await all; on = false; assert.ok(all_ >= 20); assert.ok(most <= 4, `${most} at once`);
});
