/*! Open Historia — nothing is made ready that isn't there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { homeParts } from "../world/homesGl.js";
import { createGreen } from "./green.js";
import { createStuff } from "./stuff.js";

const made = (extra) => { const s = { uniforms: {}, vertexShader: "", fragmentShader: "#include <common>\n#include <color_fragment>\n#include <lights_physical_fragment>" }; createStuff({}, { extra }).onBeforeCompile(s); return s.fragmentShader; };

test("where nothing grows no trees are made ready", () => { assert.equal(createGreen({}, { trees: [], forest: [], theme: null }).meshes.length, 0); });
test("a plain stuff leaves out the rooms behind windows and the adverts, and keeps its own kinds", () => {
  const own = "else if(k==45.){c=vec3(.1);}", all = made({ key: "a", kinds: own }), plain = made({ key: "b", kinds: own, plain: true });
  for (const kind of ["k==3.||k==4.||k==11.", "k==17."]) { assert.ok(all.includes(kind)); assert.ok(!plain.includes(kind)); }
  assert.ok(plain.includes(own)); assert.ok(plain.length < all.length);
});
test("the map of the Hurn's world can leave out the light and shade (fly/oddWorld.js)", () => { assert.equal(homeParts(14).ground.split("i<12+still").length, 2); });
