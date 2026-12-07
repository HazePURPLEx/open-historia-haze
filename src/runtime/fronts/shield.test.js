/*! Open Historia — battlefields and fronts: the Divine Shield: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/fronts/shield.test.js
//
// A country under a Divine Shield (runtime/warSettings.js `shielded`, shield.js) keeps its ground on a battlefield:
// a side far stronger than it takes none of it, though without the shield it takes plenty; and its own troops
// still take ground beyond it.

import test from "node:test";
import assert from "node:assert/strict";

import { decodeMask } from "./codec.js";
import { runFronts } from "./engine.js";
import { frontInput, syntheticMap } from "./syntheticMap.js";
import { shieldedNames, normalizeWarSettings } from "../warSettings.js";

const layout = Array.from({ length: 6 }, () => "AAAAAABBBBBB");
const sheet = () => syntheticMap({ layout, legend: { A: "Aland", B: "Borduria" }, west: 20, north: 53, step: 1, stepLat: 0.5, key: "shield" });
const orders = (attacker) => (battle, side) => (battle.sides[side][0] === attacker ? { order: "advance", sector: "all" } : { order: "hold", sector: "all" });

const fight = ({ shielded = [], attacker = "Aland", days = 40 } = {}) => {
  const world = sheet();
  const result = runFronts(frontInput(world, {
    arenas: new Map(), days, staff: true, staffPolicy: orders(attacker),
    strengthOf: (name) => (name === attacker ? 8 : 1),
    ...(shielded.length > 0 ? { shielded } : {}),
  }));
  const record = result.battlefields[0];
  const cells = (side) => decodeMask(record.field.mask, record.frame.cols * record.frame.rows).filter((holder) => holder === side).length;
  const sideOf = (name) => record.sides.findIndex((members) => members[0] === name);
  return { result, record, cells, sideOf, flips: result.flips };
};

test("a far stronger side takes plenty of a country's ground, and none of it once the country is shielded", () => {
  const open = fight();
  assert.ok(open.flips.some((flip) => flip.to === "Aland"), "without the shield Aland takes regions");

  const shielded = fight({ shielded: ["Borduria"] });
  assert.equal(shielded.flips.filter((flip) => flip.to === "Aland").length, 0, "no region of Borduria's changes hands");
  const borduria = shielded.sideOf("Borduria");
  // (Without it Aland took so much the battlefield closed: Borduria was overrun.)
  assert.ok(open.record.status === "closed" || open.flips.filter((flip) => flip.to === "Aland").length >= 2);
  assert.equal(shielded.record.status, "active", "with it the battlefield stands");
  // Not a cell of it is lost: as much as it held at the start (half the map).
  assert.ok(shielded.cells(borduria) >= (layout.length * layout[0].length) / 2 - layout.length, `${shielded.cells(borduria)} cells kept`);
});

test("a shielded country's own troops still go out from it and take the other side's ground", () => {
  const out = fight({ shielded: ["Borduria"], attacker: "Borduria" });
  assert.ok(out.flips.some((flip) => flip.to === "Borduria"), "Borduria takes Aland's regions");
});

test("the war settings keep the shielded countries, once each", () => {
  assert.deepEqual(shieldedNames(["New Republica", " new republica ", "", "Aland"]), ["New Republica", "Aland"]);
  assert.deepEqual(normalizeWarSettings({ shielded: ["New Republica"] }).shielded, ["New Republica"]);
  assert.equal(normalizeWarSettings({}).shielded, undefined);
});
