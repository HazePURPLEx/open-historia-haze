import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LIFE_FIGURES, hisMeansLines, lifePlanRequest, lifePlanRules, lifePlanSuffix, lifePlanTool, lifeTemplate } from "./lifeWords.js";
import { composePrompt } from "./promptGuidance.js";
import { ownerMeans } from "../../runtime/projectEngine.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const shipped = JSON.parse(read("./defaultPrompts.json")), prompt = (key) => (key === "leader" ? shipped.leader : shipped.tasks[key]);
const TOLD = ["projectPlan", "actions", "descriptionToAction", "interactiveCreation", "interactiveExecutor", "interactiveSummary", "goalProgress", "rostraFeed", "rostraMessage", "placeFeed", "chatActions",
  "leader", "phoneText", "phoneGroup", "datingProfiles", "sceneBeat", "sceneEnd", "newPerson", "eventConsolidator", "warRoom", "politicalLandscape", "countryStatSheet", "pregameHistory", "unitDirector", "structureDirector", "territoryDirector"];
const slots = (text) => new Set([...text.matchAll(/\$\{([^}]+)\}/g)].map((match) => match[1]));

test("each of these texts is told of one person, and loses none of what the game fills in", () => {
  for (const key of TOLD) {
    const life = lifeTemplate(key, prompt(key), prompt(key));
    assert.notEqual(life, prompt(key), key);
    assert.deepEqual([...slots(life)].filter((name) => !slots(prompt(key)).has(name)), [], `${key}: nothing the game doesn't fill in there`);
    // (Who writes a country's parties works for nobody now, so his name is not in that one.)
    assert.deepEqual([...slots(prompt(key))].filter((name) => !slots(life).has(name)), key === "politicalLandscape" ? ["PLAYER_POLITY"] : [], `${key}: nothing lost`);
    assert.doesNotMatch(life, /strategy game|Open Historia|The player leads|cabinet secretary|planning staff/, key);
  }
});

test("the skip, the Advisor and the notes from other powers are not touched, and nothing is without a text", () => {
  for (const key of ["jumpForward", "autoJumpForward", "advisor", "idleDiplomacy", "gameMaster"]) assert.equal(lifeTemplate(key, "As it was.", "As it was."), "As it was.");
  assert.equal(lifeTemplate("actions", undefined, prompt("actions")), undefined);
});

test("the rules on adults and scenes stay letter for letter", () => {
  for (const key of ["sceneBeat", "sceneEnd", "phoneText", "phoneGroup", "datingProfiles"]) {
    const old = prompt(key).split("\n"), life = lifeTemplate(key, prompt(key), prompt(key)).split("\n");
    assert.equal(life.length, old.length);
    assert.equal(old.filter((line, i) => line !== life[i]).length, 1, `${key}: the one line that says what the game is`);
  }
});

test("a scenario's own passages stand, and what is round them is still told of one person", () => {
  const own = composePrompt("descriptionToAction", prompt("descriptionToAction"), { kinds: "His own kinds.", length: "His own length.", closing: "His own closing." });
  const life = lifeTemplate("descriptionToAction", own, prompt("descriptionToAction"));
  for (const kept of ["His own kinds.", "His own length.", "His own closing.", "For a chat, write the first message as he would say it", "Mend his spelling and grammar.", "The action to write is:"]) assert.ok(life.includes(kept), kept);
  assert.doesNotMatch(life, /about 50%|Almost everything is an ACTION|his order, made clear/);
});

test("a project of his is planned from his own money, never in dollars", () => {
  const name = "Rowan Marsh", world = (fortune) => ({ groups: { [name]: { kind: "person" } }, person: { name, stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }], values: { fortune } } });
  const lines = (fortune) => hisMeansLines(world(fortune), name, ownerMeans(world(fortune), name, [], name));
  assert.deepEqual(lines(5000), ["Rowan Marsh, one person, not a country. His projects are paid from his own money: £5,000 now. Together they may take at most £500 a month, of which those already running take £0. One project may cost at most £250 a month.", "How fast his work goes: 1; 1 is the usual pace."]);
  for (const none of [0, -40]) assert.match(lines(none)[0], /^Rowan Marsh, one person, not a country\. He has no money for projects now: .* what it would really cost, in £, the money his own is counted in\.$/);
  assert.match(hisMeansLines({}, name, { budget: null, committed: 0, capacity: 1 })[0], /what it would really cost\.$/);
  const rules = /const PROJECT_PLAN_RULES = \[([\s\S]*?)\]\.join/.exec(read("./gameplay.js"))[1], life = lifePlanRules(rules.replace(/",?\n\s*"/g, "\n").replace(/^\s*"/gm, ""));
  assert.doesNotMatch(life, /USD|government simply|standing patrol|this country/);
  assert.match(life, /in the same money as his own, as \[His Means\] gives it/);
  assert.match(LIFE_FIGURES, /name that country/);
  const suffix = /const suffix = "([^"]+)"/.exec(read("./gameplay.js"))[1];
  assert.ok(lifePlanSuffix(suffix).startsWith("Put what he asked for first. Do not pad"));
});

test("what he typed himself is never changed, and the plan's form drops only the dollars", () => {
  assert.equal(lifePlanRequest("Name: constant-2026 USD fund\nWhat it is for: saving\nNative maximum expenditure: 20000 constant-2026 USD cents per 30 days. Return a lower price."),
    "Name: constant-2026 USD fund\nWhat it is for: saving\nNative maximum expenditure: 20000 cents per 30 days. Return a lower price.");
  const schema = /monthlyCost: \{ type: "number", description: "([^"]+)"/.exec(read("./gameplaySchemas.js"))[1], tool = { name: "t", schema: { properties: { monthlyCost: { type: "number", description: schema }, name: {} } } };
  assert.equal(lifePlanTool(tool).schema.properties.monthlyCost.description, "Monthly cost at normal funding. Zero for non-monetary scenarios.");
  assert.equal(tool.schema.properties.monthlyCost.description, schema);
});
