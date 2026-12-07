/*! Open Historia — battlefields and fronts: a formation's own strike when it fights: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/fronts/beams.test.js

import test from "node:test";
import assert from "node:assert/strict";

import { runFronts } from "./engine.js";
import { beamStrikes, isBeamStrike } from "./beams.js";
import { normalizeStrike } from "../strikes.js";
import { normalizeUnitTypes } from "../unitTypes.js";
import { frontInput, syntheticMap } from "./syntheticMap.js";

const layout = Array.from({ length: 6 }, () => "AAAAAABBBBBB");
const sheet = () => syntheticMap({ layout, legend: { A: "Aland", B: "Borduria" }, west: 20, north: 53, step: 1, stepLat: 0.5, key: "beams" });
const titanType = (strike) => normalizeUnitTypes([{ id: "titan", name: "Titan", base: "armor", attack: 10, toughness: 10, speed: 2, icon: "🦾", strike }]);
// On the line: Aland's ground ends at 26°E.
const titan = { id: "Crimson", name: "Crimson", type: "armor", unitType: "titan", ownerCode: "Aland", strength: 100, lng: 25.6, lat: 51.25, regionId: "x" };
const advance = (battle, side) => (battle.sides[side][0] === "Aland" ? { order: "advance", sector: "all" } : { order: "hold", sector: "all" });
const run = (strike) => runFronts(frontInput(sheet(), { arenas: new Map(), days: 6, staff: true, staffPolicy: advance, units: [titan], unitTypes: titanType(strike) }));

test("a titan that fights is handed back as its type's strike, from where it stands at what it fought", () => {
  const result = run("titan strike");
  assert.ok(result.battlefields[0].named.some((entry) => entry.unitId === "Crimson"), "it fights there");
  const [beam] = result.beams ?? [];
  assert.ok(beam, "its fighting was noted");
  assert.equal(beam.weapon, "titan strike");
  assert.equal(beam.owner, "Aland");
  assert.ok(beam.days >= 1);
  // Dated the run's last day, from where it stands at the end: where the map's replay leaves its counter.
  assert.equal(beam.date, result.battlefields[0].asOf);
  const entry = result.battlefields[0].named.find((one) => one.unitId === "Crimson");
  assert.ok(entry);
  const [strike] = beamStrikes(result.beams);
  // Its id is its turn's: next turn's is another, and is played.
  assert.ok(isBeamStrike(strike) && strike.id.includes(beam.date) && strike.id.length <= 40, strike.id);
  const kept = normalizeStrike(strike);
  assert.ok(kept, "a strike the world keeps");
  assert.ok(kept.count >= 1 && kept.count <= 3);
  assert.ok(Math.abs(kept.from.lng - 26) < 2 && kept.to.lng > kept.from.lng - 1, `${kept.from.lng} → ${kept.to.lng}`);
});

test("a type with no strike, or one the map does not know, plays none", () => {
  assert.equal(run(undefined).beams, undefined);
  assert.equal(run("death ray").beams, undefined);
  assert.equal(titanType("Titan Strike")[0].strike, "titan strike");
});
