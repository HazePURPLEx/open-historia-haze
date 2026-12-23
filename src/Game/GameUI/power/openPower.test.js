/*! Open Historia — the old Politics pages open the Power screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { powerTabOf } from "../characterTabs.js";
import { POLITICS_TABS } from "../politics/model.js";
import { POWER_TABS } from "./openPower.js";

test("in a game played as one person every Politics page has its place on Power, and a country's game keeps them", () => {
  const his = { person: { home: "United Kingdom" } };
  for (const [key] of POLITICS_TABS) {
    assert.ok(POWER_TABS.some(([tab]) => tab === powerTabOf(key, his)), key);
    assert.equal(powerTabOf(key, {}), "", key);
  }
  assert.equal(powerTabOf("wealth", his), "");
});
