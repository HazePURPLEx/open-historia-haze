/*! Open Historia — a scenario's own reputation stat follows the turn's reputation © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/gameState.ownReputation.test.js
//
// Modern Day 2026 keeps International Reputation as a stat of its own sheet (customStats.internationalReputation,
// bound to nothing). A turn moved Argentina's reputation to 52 and the Stats tab went on showing 54 (HazePURPLEx,
// 2026-12-11).

import test from "node:test";
import assert from "node:assert/strict";
import { applyEventImpactsToWorld } from "./gameState.js";

const event = (polityChanges) => ({ date: "2026-02-02", title: "Export talks", description: "Talks with Washington.", impacts: { polityChanges } });
const world = () => ({
  polityOverrides: { Argentina: { name: "Argentina", aliases: [], color: "#75aadb", note: "" } },
  internationalReputation: { Argentina: 54 },
  countryStats: { Argentina: { stability: 48, customStats: { innovation: 44, internationalReputation: 54 } } },
});

test("the turn's reputation moves the scenario's own reputation stat", () => {
  const { world: after } = applyEventImpactsToWorld({ world: world(), events: [event([{ operation: "update", code: "Argentina", reputation: 52 }])] });
  assert.equal(after.internationalReputation.Argentina, 52);
  assert.equal(after.countryStats.Argentina.customStats.internationalReputation, 52);
  assert.equal(after.countryStats.Argentina.customStats.innovation, 44);
});

test("a sheet with no reputation stat of its own gets none", () => {
  const w = world();
  delete w.countryStats.Argentina.customStats.internationalReputation;
  const { world: after } = applyEventImpactsToWorld({ world: w, events: [event([{ operation: "update", code: "Argentina", reputation: 52 }])] });
  assert.equal(after.internationalReputation.Argentina, 52);
  assert.equal(after.countryStats.Argentina.customStats.internationalReputation, undefined);
});
