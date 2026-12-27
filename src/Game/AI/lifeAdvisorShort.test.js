// The Advisor of one person's life in fewer words (27 December 2026): each cut, and what must still be told.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LIFE_FORMATTING_DIRECTIVE, lifeAdvisorTemplate, withoutNothingTold } from "./lifeAdvisor.js";
import { describeWeatherForAdvisor } from "./advisorWeather.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { advisorGovernmentBlock, fileGovernmentReply, governmentHand } from "../../runtime/government.js";
import { advisorRostraContext } from "../../runtime/advisorRostra.js";
import { advisorScienceBlock, nativeFiguresOn } from "../../runtime/science.js";

const prompts = JSON.parse(readFileSync(new URL("./defaultPrompts.json", import.meta.url), "utf8"));

test("one person who leads no country founds no body of state: the Advisor is told of no line the game would refuse", () => {
  const line = "Done.\n[GOVERNMENT] add | name: The Privy Council | kind: council | status: active";
  const world = { groups: { Zandar: { name: "Zandar", kind: "person" } } };
  assert.ok(playerIsPerson({ ...world, groups: { ...world.groups } }, "Zandar"));
  const refused = fileGovernmentReply(world, line, { polity: "Zandar" });
  assert.equal(refused.changed, false);
  assert.match(refused.reply, /once you lead it/);
  const hand = governmentHand(world, "Zandar");
  assert.equal(advisorGovernmentBlock({}, { player: "Zandar", hand }), "");
  // A scenario's own bodies are still told, to read.
  const given = fileGovernmentReply({}, line, { date: "2016-01-01" }).world.government;
  const told = advisorGovernmentBlock(given, { player: "Zandar", hand });
  assert.match(told, /The Privy Council/);
  assert.doesNotMatch(told, /\[GOVERNMENT\]/);
  // Whoever plays a country has all of it, as before.
  assert.match(advisorGovernmentBlock({}, { player: "Zandar" }), /\[GOVERNMENT\] <add\|update\|remove>/);
});

test("the weather: every zone that has any, the rest clear", () => {
  const world = { climateZones: undefined, battlefields: [] };
  const full = describeWeatherForAdvisor({ world, player: "A", date: "2016-01-01", seed: "x" });
  const short = describeWeatherForAdvisor({ world, player: "A", date: "2016-01-01", seed: "x", life: true });
  if (!full) return assert.equal(short, "");
  assert.match(short, /clear skies/);
  assert.ok(short.length < full.length);
  const clear = full.match(/clear skies: ([^;]*)\./)?.[1] ?? "";
  for (const [, name] of full.replace(clear, "").matchAll(/(?:: |, )([A-Z][^(;]*?) \(/g)) assert.ok(short.includes(name), name);
});

test("charts and layout: every chart type, colour and hard rule is still said", () => {
  const said = lifeAdvisorTemplate(prompts.tasks?.advisor ?? prompts.advisor);
  assert.match(said, /\[Charts\] Only where one really helps/);
  for (const word of ["```chart", "bar, line, pie or doughnut", "#34d399", "#f472b6", "#fbbf24", "#a78bfa", "#f87171", "#38bdf8", "\"unit\": \"percent\""]) assert.ok(said.includes(word), word);
  const example = said.match(/Example: (\{"type".*\})/)?.[1];
  assert.equal(JSON.parse(example).type, "bar");
  assert.match(LIFE_FORMATTING_DIRECTIVE, /No HTML, ever/);
  assert.match(LIFE_FORMATTING_DIRECTIVE, /send button/);
});

test("only lines that say there is nothing are left out", () => {
  const said = "Difficulty: standard\nWorld before round one: (The pre-round-one briefing is reproduced in full earlier in this prompt.)\nSimulation rules: Do as he says.\n\nTerritorial changes from the base scenario:\nCrimea: Russia\n\nWhat each country is (ideology, alignment, posture). Bind.\nNo countries have defining tags.\n\nEnd";
  assert.equal(withoutNothingTold(said), "Difficulty: standard\nSimulation rules: Do as he says.\n\nTerritorial changes from the base scenario:\nCrimea: Russia\n\nEnd");
  assert.equal(advisorRostraContext({ feed: null, enabled: true, life: true }).split("\n").length, 2);
  assert.equal(advisorRostraContext({ feed: null, enabled: false, life: true }), "");
});

test("science in a life names every figure an effect may still move", () => {
  const world = { countryStats: { P: { economy: { gdpGrowth: 2 } } } };
  const said = advisorScienceBlock({}, { world, player: "P", life: true });
  const line = said.split("\n").find((one) => one.startsWith("Effects may also move the game's own figures"));
  for (const key of nativeFiguresOn(world.countryStats.P)) assert.ok(line.includes(key), key);
  assert.match(said, /Tiers 6 to 10 are what lies past anything on Earth/);
});
