/*! Open Historia — what the quick readings are told of a scenario's rules: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/AI/rulesExcerpt.test.js
//
// Runs without node_modules: rulesExcerpt.js imports nothing. The gameplay
// checks read its source as text.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { RULES_SUMMARY_MOST, scenarioRulesExcerpt } from "./rulesExcerpt.js";

const RULES = "CORE: the long rules. " + "Detail. ".repeat(600);
const SUMMARY = "The Barrier rings the old states; only the Protector crosses it. Nine powers inside.";

test("without a summary every reading is told the start of the rules, exactly as before", () => {
  assert.equal(scenarioRulesExcerpt({ rules: RULES, most: 700 }), RULES.trim().slice(0, 700));
  assert.equal(scenarioRulesExcerpt({ rules: RULES, summary: "   ", most: 1800 }), RULES.trim().slice(0, 1800));
  assert.equal(scenarioRulesExcerpt({ rules: "", most: 700 }), "");
});

test("a reading of 700 characters or fewer is told the summary alone", () => {
  assert.equal(scenarioRulesExcerpt({ rules: RULES, summary: SUMMARY, most: 700 }), SUMMARY);
  assert.equal(scenarioRulesExcerpt({ rules: RULES, summary: SUMMARY, most: 20 }), SUMMARY.slice(0, 20));
});

test("a longer reading is told the summary, then as much of the rules' opening as still fits", () => {
  const told = scenarioRulesExcerpt({ rules: RULES, summary: SUMMARY, most: 1800 });
  assert.ok(told.startsWith(SUMMARY + "\n\n" + "CORE: the long rules."));
  assert.equal(told.length, 1800);
  assert.equal(scenarioRulesExcerpt({ rules: "", summary: SUMMARY, most: 1800 }), SUMMARY);
});

test("a summary is never longer than the shortest reading holds", () => {
  assert.equal(RULES_SUMMARY_MOST, 700);
  const long = "y".repeat(2000);
  assert.equal(scenarioRulesExcerpt({ rules: RULES, summary: long, most: 700 }).length, 700);
  assert.ok(scenarioRulesExcerpt({ rules: RULES, summary: long, most: 1800 }).startsWith("y".repeat(700) + "\n\nCORE"));
});

test("every quick reading goes through it, and none cuts the rules itself any more", () => {
  const gameplay = fs.readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");
  assert.doesNotMatch(gameplay, /simulationRules\)\.slice\(/, "no reading cuts the rules on its own");
  assert.equal((gameplay.match(/const era = quickRules\((bundle\.world|world), 700\);/g) || []).length, 5, "the five readings of 700");
  assert.match(gameplay, /quickRules\(bundle\?\.world, 1800\)/, "a scenario's own stat sheet");
  assert.match(gameplay, /rules: quickRules\(world, 1200\),/, "the background stats refresh");
  assert.match(gameplay, /summary: getActiveWorldDirection\(\)\?\.rulesSummary,/, "the summary is world direction's");
});
