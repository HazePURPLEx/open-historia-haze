/*! Open Historia — made worlds in the game: the ground at his feet, tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { GROUNDS, bedOf, groundsOf, strewn } from "./underfoot.js";

const pebble = { shape: "pebble", kinds: 2, net: "low", every: 2, size: [0.05, 0.2], patch: [9, 0.4, 0.6], chance: 0.5 };
test("every ground named has its picture", () => { for (const name of Object.keys(GROUNDS)) assert.ok(existsSync(new URL(`../../../../../public/space-age/made/underfoot/${name}.webp`, import.meta.url)), name); });
test("a world without pebbles gets neither loose stones nor bare rock", () => { assert.deepEqual(groundsOf({ skins: ["sand", "grass", "rock", "gravel"], grows: [] }), ["sand", "", "rock", "gravel", "", ""]); });
test("a stony world has both, ice under snow, and what has no photograph stays without", () => {
  assert.deepEqual(groundsOf({ skins: ["snow", "ice", "rock", "bark"], grows: [pebble] }), ["snow", "ice", "rock", "", "scree", "ice"]);
  assert.deepEqual(groundsOf({ skins: ["sand", "grass", "rock", "gravel"], grows: [pebble], underfoot: { scree: "", ledge: "slate" } }).slice(4), ["", "slate"]); assert.ok(groundsOf({ skins: ["sand", "grass", "rock", "gravel"], grows: [pebble], underfoot: false }).every((one) => !one));
});
test("pebbles lie in two sizes instead of their one row, and nothing is added where there are none", () => {
  const other = { shape: "fern", net: "low" }, out = strewn([pebble, other]); assert.equal(out.length, 3); assert.equal(out.filter((one) => one.shape === "fern").length, 1);
  assert.deepEqual(out.filter((one) => one !== other).map((one) => one.shape).sort(), ["grit", "pebble"]); assert.deepEqual(strewn([other]), [other]);
});
test("grass is photographed only where most of the ground is grass", () => { assert.equal(groundsOf({ skins: ["grass", "gravel", "rock", "sand"] })[0], "grass"); assert.equal(groundsOf({ skins: ["sand", "grass", "rock", "gravel"] })[1], ""); });
test("bare rock takes the colour of the steep ground", () => { const a = bedOf({ ground: [{ colours: ["#ffffff"] }, { steep: true, colours: ["#000000"] }] }); assert.deepEqual(a, [0, 0, 0]); });
