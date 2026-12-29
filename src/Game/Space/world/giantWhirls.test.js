/*! Open Historia — tests: the giants of other stars and their whirls © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { placeAt } from "../../../runtime/space/places.js";
import { beltsOf, isGiant, sparksOf } from "../globes.js";
import { windNumbers } from "./cloudSkin.js";
import { windsOf } from "./windsGl.js";
import { DYES, dyedSkin } from "./worldMaps.js";
import { typeOf } from "./worldTypes.js";

const windsFor = (key) => windsOf(beltsOf(key).dice);
const plain = (w, h) => new Uint8Array(w * h * 2).fill(128);

test("a giant's winds are its own, and the same each time it is looked at", () => {
  assert.deepEqual(windsFor("jove:7"), windsFor("jove:7"));
  assert.notDeepEqual(windsFor("jove:7").starts, windsFor("jove:8").starts);
});

test("bands go from south to north whichever way up the whirls lie, and each storm stands in the half its turning belongs to", () => {
  const seen = new Set();
  for (let seed = 1; seed < 40; seed += 1) {
    const { edges, paces, starts, eyes, turns, mirror } = windsFor(`teal:${seed}`); seen.add(mirror);
    assert.equal(edges.length, 8); assert.equal(paces.length, 9); assert.equal(starts.length, 9); assert.equal(eyes.length, 8); assert.equal(turns.length, 8);
    for (let n = 1; n < 8; n += 1) assert.ok(edges[n] > edges[n - 1]);
    for (let n = 1; n < 9; n += 1) assert.ok(paces[n] * paces[n - 1] < 0, "two bands side by side go opposite ways");
    eyes.forEach(([, lat], n) => assert.ok(lat * turns[n] < 0));
  }
  assert.deepEqual([...seen].sort(), [-1, 1]);
});

test("the small picture of a giant has its own colours in every row", () => {
  const { strong, dice, ...belts } = beltsOf("ember:3"), w = 64, h = 32, small = dyedSkin({ w, h, data: plain(w, h), belts, dyed: strong, winds: windsOf(dice) }, w, h);
  assert.equal(small.data.length, w * h * 3);
  for (let y = 0; y < h; y += 1) {
    const at = Math.round((1 - (y + 0.5) / h) * (belts.rows - 1)), near = Array.from({ length: 13 }, (_, n) => Math.max(0, Math.min(belts.rows - 1, at + n - 6)) * 4);
    for (let k = 0; k < 3; k += 1) { const all = near.map((one) => belts.data[one + k]), got = small.data[y * w * 3 + k]; assert.ok(got >= Math.min(...all) - 3 && got <= Math.max(...all) + 3, `row ${y}`); }
  }
});

test("only a giant round another star has them, and a plain skin after one leaves nothing of it behind", () => {
  assert.equal(isGiant("jove:7"), true); assert.equal(isGiant("mars"), false);
  const { strong, dice, ...belts } = beltsOf("jade:2"), it = windNumbers({ belts, dyed: strong, winds: windsOf(dice) });
  assert.equal(it.uniforms.windy.value, 1); assert.ok(it.uniforms.belts.value);
  it.wear(null); assert.equal(it.uniforms.windy.value, 0); assert.equal(it.uniforms.dyed.value, 0); assert.equal(it.uniforms.belts.value, null);
});

test("the thunder world and the violet storm have lightning, no other giant has, and all three from the owner's models stand where they should", () => {
  assert.ok(sparksOf("thunder:21").heart); assert.ok(sparksOf("wraith:8")); assert.equal(sparksOf("jove:7"), null); assert.equal(sparksOf("azure:5"), null);
  const { strong, dice, ...belts } = beltsOf("thunder:21"), it = windNumbers({ belts, dyed: strong, winds: windsOf(dice), sparks: sparksOf("thunder:21") });
  assert.ok(it.uniforms.bolt.value.z > 0); assert.equal(it.uniforms.heart.value.w, 1); assert.ok(Math.abs(Math.hypot(it.uniforms.heart.value.x, it.uniforms.heart.value.y, it.uniforms.heart.value.z) - 1) < 1e-6);
  it.wear({ belts, dyed: strong, winds: windsOf(dice), sparks: null }); assert.equal(it.uniforms.bolt.value.z, 0); assert.equal(it.uniforms.heart.value.w, 0);
  for (const [place, look, moon] of [["p:barnards-star:5", "thunder", "slate"], ["p:wolf-359:5", "wraith", "sulphur"], ["p:epsilon-indi:3", "azure", "cream"], ["p:kapteyns-star:4", "copper", "patina"]]) { const world = placeAt(place), type = typeOf(world); assert.equal(world.kind, "giant"); assert.equal(type.globe.split(":")[0], look); assert.equal(type.moon, moon); assert.ok(DYES[moon] || moon === "sulphur"); /* (That one has maps of its own.) */ assert.ok(landsOn(place).length); }
});
