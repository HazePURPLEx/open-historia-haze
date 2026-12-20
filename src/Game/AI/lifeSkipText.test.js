/*! Open Historia — a one-person life's lighter time skip: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/AI/lifeSkipText.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LIFE_WORLD_RULES, lightLifePrompt } from "./lifeSkipText.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const PROMPT = [
  "You simulate.", "", "[Your Role]", "One man.", "", "[The Map]", "Regions.", "", "[Units and Structures]", "unitOps.", "", "[Diplomacy]", "land by agreement as regionTransfers", "",
  "[Extra Simulation Rules for This Preset]", "His own rules.", "- [secret] things stay secret.", "[PRESS] pitch | outlet: X", "",
  "[How the Board Is Kept]", "projectOps.", "", "[Game Map Description]", "The world as of 2016-01-31.", "", "Map ownership by power (counts):", "Other powers:", "- United Kingdom — 144 regions", "",
  "Unchanged since the last skip and not in play: 2 other powers, by exact name with the regions each holds: Russia (341), Bosnia and Herzegovina (47); list_regions and power_info give any of them.", "",
  "Borders between powers, with the regions:", "- Syria | Turkey: Afrin", "", "What each country is (ideology):", "No countries have defining tags.", "",
  "[Wars]", "No active or ceasefire canonical wars are recorded.", "", "[Projects & Operations]", "The board is empty.", "", "[The World's Share — counted by the engine]", "At least 35%.", "",
  "[PRIORITY RULES — set by this scenario's author]", "Mine.", "",
].join("\n");

test("the parts for running countries go, what is his stays word for word", () => {
  const light = lightLifePrompt(PROMPT);
  for (const gone of ["[The Map]", "unitOps", "projectOps", "regionTransfers", "Borders between", "Afrin", "At least 35%", "canonical wars", "(341)"]) assert.ok(!light.includes(gone), gone);
  for (const kept of ["[Your Role]\nOne man.", "His own rules.\n- [secret] things stay secret.\n[PRESS] pitch | outlet: X", "[PRIORITY RULES — set by this scenario's author]\nMine.", "by exact name: Russia, Bosnia and Herzegovina", "Where his life is: United Kingdom", "What was said in his chats binds"]) assert.ok(light.includes(kept), kept);
  assert.equal(light.split(LIFE_WORLD_RULES).length, 2, "said once");
  assert.equal(lightLifePrompt(light), light, "and only once over");
});

test("a board with something on it, or a war being fought, is still told; a prompt of another shape is left alone", () => {
  const busy = lightLifePrompt(PROMPT.replace("The board is empty.", "- The Foundry fit-out").replace("No active or ceasefire canonical wars are recorded.", "Russia against Ukraine."));
  assert.ok(busy.includes("[How the Board Is Kept]\nprojectOps.") && busy.includes("The Foundry fit-out") && busy.includes("Russia against Ukraine."));
  assert.equal(lightLifePrompt("[My Rules]\nAll mine."), "[My Rules]\nAll mine.");
});

test("only a life at peace is sent it, and its headings are the ones the prompt has", () => {
  const gameplay = read("./gameplay.js");
  // (Not while he has orders this round: they keep the levers his orders need, lifeOrderLevers.js.)
  assert.match(gameplay, /if \(jumpTask && variables\?\.lifeMix && variables\?\.lifeCalm && !variables\?\.lifeOrders\) systemPrompt = lightLifePrompt\(systemPrompt\);/);
  // A copy of the variables keeps the two values it is decided by, set apart from the rest.
  const copy = gameplay.slice(gameplay.indexOf("variables = withLifeValues({"), gameplay.indexOf("lightLifePrompt(systemPrompt);"));
  assert.match(copy, /^variables = withLifeValues\(\{\n\s*\.\.\.variables,[\s\S]*?\n\s*\}, variables\);/);
  const sources = [gameplay, read("./defaultPrompts.json"), read("./placement.js"), read("./projectsDirective.js"), read("./worldDirection.js"), read("../../runtime/statsDoctrine.js"), read("./promptContext.js")].join("\n");
  for (const heading of ["The Map]", "Polities]", "Placing Things", "Units and Structures]", "Levers]", "Every Event Carries Its Consequences]", "How Groups Are Recorded]", "Military Strength]", "National statistics doctrine", "The World's Share", "How the Board Is Kept]", "Projects & Operations]", "Game Map Description]"]) assert.ok(sources.includes(`[${heading}`), heading);
  for (const phrase of ["Borders between powers", "by exact name with the regions each holds: ", "The board is empty."]) assert.ok([sources, read("./regionVocab.js"), read("./projectsDirective.js")].join("\n").includes(phrase), phrase);
});
