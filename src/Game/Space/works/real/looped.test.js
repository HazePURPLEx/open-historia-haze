/*! Open Historia — what is drawn on taking off is made ready quickly © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createSun } from "../../fly/system/sun.js";
import { createWorld } from "../../fly/planet.js";
import { LOOPED, NOISE } from "./kit.js";

// Windows' compiler writes out every turn of a loop whose length it knows: the ground of a world took it a minute, and the game stood still for it (2026-12-29).
const known = (text) => [...text.matchAll(/for \(int (\w) = 0; \1 < (\d+);[^)]*\)/g)].filter(([all, , turns]) => Number(turns) > 4 && !text.slice(text.indexOf(all)).slice(0, 90).includes("+ still")).map(([all]) => all);
test("the noise asked for many times is the same noise, in loops Windows leaves as loops", () => {
  assert.notEqual(LOOPED, NOISE); assert.match(LOOPED, /if \(n >= turns \+ still\) break;/); assert.equal(LOOPED.replace("uniform highp int still; ", "").replace(" + still", ""), NOISE); assert.deepEqual(known(LOOPED), []); assert.equal(known(NOISE).length, 1);
});
test("the ground of a world and the Sun have no long loop Windows would write out, and the ground asks for its noise in one place", () => {
  const sun = createSun(1).shell.material.fragmentShader; assert.deepEqual(known(sun), []);
  const map = { data: new Uint8Array(4), width: 1, height: 1 }, world = createWorld({ maps: { heights: map, rivers: map, clouds: map, base: map }, look: { bars: { air: 0, warmth: 0, water: 0, life: 0 }, sea: 0, veil: 0, veilColour: [0, 0, 0], roof: 0 } }, 1), text = world.shell.material.fragmentShader;
  assert.deepEqual(known(text), []); assert.ok(text.split("cloudy(").length < 16, "noise is asked for in many places again"); assert.equal(text.split("dents(").length, 3); world.dispose();
});
