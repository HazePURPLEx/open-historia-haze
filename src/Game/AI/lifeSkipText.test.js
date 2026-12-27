/*! Open Historia — a one-person life's lighter time skip: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/AI/lifeSkipText.test.js
import { difficultyPassage, difficultyPriorityBlock, taskCarriesDifficulty } from "../../runtime/difficulty.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { POLITICAL_ACTOR_GENERATED_ARG_GUIDANCE } from "../../runtime/politicalActorOps.js";
import { LIFE_ORDER_FORMS, LIFE_WORLD_RULES, lightLifePrompt } from "./lifeSkipText.js";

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
  // (With Actions of his too: they bring the page of what they may do, below, and no more.)
  assert.match(gameplay, /if \(jumpTask && variables\?\.lifeMix && variables\?\.lifeCalm\) systemPrompt = lightLifePrompt\(systemPrompt, \{ orders: Boolean\(variables\?\.lifeOrders\) \}\);/);
  // A copy of the variables keeps the two values it is decided by, set apart from the rest.
  const copy = gameplay.slice(gameplay.indexOf("variables = withLifeValues({"), gameplay.indexOf("lightLifePrompt(systemPrompt, {"));
  assert.match(copy, /^variables = withLifeValues\(\{\n\s*\.\.\.variables,[\s\S]*?\n\s*\}, variables\);/);
  const sources = [gameplay, read("./defaultPrompts.json"), read("./placement.js"), read("./projectsDirective.js"), read("./worldDirection.js"), read("../../runtime/statsDoctrine.js"), read("./promptContext.js")].join("\n");
  for (const heading of ["The Map]", "Polities]", "Placing Things", "Units and Structures]", "Levers]", "Every Event Carries Its Consequences]", "How Groups Are Recorded]", "Military Strength]", "National statistics doctrine", "The World's Share", "How the Board Is Kept]", "Projects & Operations]", "Game Map Description]"]) assert.ok(sources.includes(`[${heading}`), heading);
  for (const phrase of ["Borders between powers", "by exact name with the regions each holds: ", "The board is empty."]) assert.ok([sources, read("./regionVocab.js"), read("./projectsDirective.js")].join("\n").includes(phrase), phrase);
});

// "Yeah do step 1" (HazePURPLEx, 2026-12-22): one ordinary Action brought back every rule for running a country.
test("with Actions of his the country's rules stay out, and a page says what an Action may do to the world", () => {
  const levers = ["[Levers]", "Every change rides in impacts.", "• polityChanges: a rename.", "• markerOps: build.", "• strikes: rocket launch, orbital beam.", "• institutionLifecycleOps: found.",
    "• politicalActorOps {\"op\"}: set-government, create / update / set-party-*, create / update / set-power-bloc-*, set-political-system, set-strategy, set-traits, set-perceptions / remove-perception. Never guess.",
    "• strange new lever: x.", "Inside argsJson, encode one object:", "- create-party argsJson={}", "- set-traits argsJson={}", "- set-government argsJson={}", "When replacing an officeholder, resolve it.", ""];
  const orders = [...levers, "[What His Orders Do to the World]", "Exactly what the order did.", "", "[Taking Ground]", "Troops.", "", "[Military Feasibility]", "Eras.", "", "[How Wars Are Recorded]", "Ledger.", "",
    "[How Relations and Agreements Are Recorded]", "Climate.", "", "[What an Order Can Do]", "It happens as he wrote it.", ""].join("\n");
  const prompt = `${PROMPT}\n${orders}`;
  const light = lightLifePrompt(prompt, { orders: true });
  for (const gone of ["[Levers]", "Every change rides", "polityChanges: a rename", "[Taking Ground]", "[Military Feasibility]", "Ledger.", "Climate.", "strange new lever", "power-bloc", "set-traits", "set-perceptions", "[The Map]", "projectOps"]) assert.ok(!light.includes(gone), gone);
  for (const kept of ["• markerOps: build.", "• strikes: rocket launch, orbital beam.", "• institutionLifecycleOps: found.", "create / update / set-party-*, set-political-system. Never guess.", "- create-party argsJson={}", "- set-government argsJson={}", "When replacing an officeholder, resolve it.",
    "[What His Orders Do to the World]\nExactly what the order did.", "[What an Order Can Do]\nIt happens as he wrote it.", "His own rules.", LIFE_WORLD_RULES]) assert.ok(light.includes(kept), kept);
  assert.equal(light.split(LIFE_ORDER_FORMS).length, 2, "said once");
  for (const field of ["unitOps", "regionControlOps", "regionTransfers", "warUpdates", "relationUpdates", "agreementUpdates", "puppetUpdates"]) assert.ok(LIFE_ORDER_FORMS.includes(field), field);
  // A country he declares: told nowhere else once [Polities] is out.
  assert.match(LIFE_ORDER_FORMS, /a name that is not on the map founds that country under exactly that name/);
  // Without Actions there is no such page.
  assert.ok(!lightLifePrompt(prompt).includes("[How to Record What His Orders Do]"));
});

test("what the page takes from the skip's own levers is written there in the words it looks for", () => {
  const gameplay = read("./gameplay.js");
  for (const start of ["• markerOps", "• strikes", "• groupOps", "• regionClaims", "• institutionLifecycleOps", "• politicalActorOps", "• On an event completing a national Political", "create / update / set-power-bloc-*", "set-strategy, set-traits, set-perceptions / remove-perception"]) assert.ok(gameplay.includes(start), start);
  for (const shape of ["Inside argsJson", "- create-power-bloc", "- update-power-bloc", "- set-power-bloc-influence", "- set-strategy", "- set-traits", "- set-perceptions", "- remove-perception", "Dependency order"]) assert.ok(`\n${POLITICAL_ACTOR_GENERATED_ARG_GUIDANCE}`.includes(`\n${shape}`), shape);
  for (const heading of ["[Units and Structures on the Map]", "[Military Feasibility]", "[Taking Ground]", "[How Wars Are Recorded]", "[How Relations and Agreements Are Recorded]", "[Reading the Diplomatic Ledger]"]) assert.ok(gameplay.includes(heading), heading);
});

test("the regions of the powers in play stay out whichever way the map is written, and what pointed at the old engine goes", () => {
  const long = PROMPT.replace("Map ownership by power (counts):\nOther powers:\n- United Kingdom — 144 regions", ["Map ownership (this IS the comma-separated region list referenced above):", "Regions of the powers currently in play:",
    "- United Kingdom [144 regions]: Aberdeen, Alloa", "- Russia [377 regions]: Agalatovo, Alagir", "Every other power, none of them changed: France (112; led by François Hollande)"].join("\n"))
    + ["[Standing]", "International reputation: 50/100 (mixed).", "", "[Relations and Agreements]", "The relevant slice of the ledger is under What Is in Motion above.",
      "Relations, agreements and client states are recorded as [How Relations and Agreements Are Recorded] above says.", "", "[Today in the Game]", "Friday.", ""].join("\n");
  const light = lightLifePrompt(long);
  for (const gone of ["Agalatovo", "Alloa", "[Standing]", "International reputation", "[Relations and Agreements]"]) assert.ok(!light.includes(gone), gone);
  for (const kept of ["The countries in play, by exact name: United Kingdom, Russia", "led by François Hollande", "[Today in the Game]\nFriday."]) assert.ok(light.includes(kept), kept);
  // A relation that is told stays.
  assert.ok(lightLifePrompt(`${PROMPT}[Relations and Agreements]\nFrance and Germany: 80, close.\n`).includes("France and Germany: 80, close."));
  const source = read("./gameplay.js");
  for (const phrase of ["The relevant slice of the ledger is under What Is in Motion above.", "How each change is recorded (the levers,", "Relations, agreements and client states are recorded as ${DIPLOMATIC_LEDGER_RULES_HEADING} above says."]) assert.ok(source.includes(phrase), phrase);
});

test("the difficulty is explained once: the priority in front of every skip has the rest", () => {
  const passage = difficultyPassage("medium");
  const said = lightLifePrompt(`Opening.\n\n[Units and Structures]\nUnits.\n\n[Difficulty]\n${passage}\nThe scenario's own words.\n\n[Your Role]\nHis.`);
  assert.match(said, /\[Difficulty\]\nThe difficulty is Medium, as the priority at the top says;/);
  assert.doesNotMatch(said, /It tilts what is uncertain/);
  // The level's own way of judging, and the scenario's words, stay.
  assert.ok(said.includes(passage.split("\n").slice(1).join("\n")) && said.includes("The scenario's own words."));
  assert.ok(taskCarriesDifficulty("jumpForward") && taskCarriesDifficulty("autoJumpForward"));
  assert.match(difficultyPriorityBlock("medium"), /each happens exactly as he wrote it, in full/);
});
