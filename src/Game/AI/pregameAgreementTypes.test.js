/*! Open Historia — a pre-game history's agreement types: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/AI/pregameAgreementTypes.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { decodePregameHistoryTransportPayload, withKnownPregameAgreementTypes } from "./gameplaySchemas.js";

test("an agreement type the world has none of becomes the nearest one or other, never a failed history", () => {
  const facts = [
    { kind: "agreement", type: "Trade Economic" },
    { kind: "agreement", type: "defence pact" },
    { kind: "agreement", type: "cultural_exchange" },
    { kind: "agreement", type: "alliance" },
    { kind: "war", type: "anything" },
  ];
  assert.deepEqual(withKnownPregameAgreementTypes(facts).map((fact) => fact.type), ["trade_economic", "mutual_defense", "other", "alliance", "anything"]);
  const decoded = decodePregameHistoryTransportPayload({ eventsJson: "[]", summary: "s", canonicalUpdatesJson: JSON.stringify([{ kind: "agreement", type: "cultural_exchange" }]) });
  assert.equal(decoded.payload.canonicalUpdates[0].type, "other");
});
