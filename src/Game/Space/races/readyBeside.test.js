/*! Open Historia — meeting somebody doesn't stop the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { HIDE_AT } from "../../../SceneMaker/js/people/materials.js";
import { picturesReady } from "../zoom/madeReady.js";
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
