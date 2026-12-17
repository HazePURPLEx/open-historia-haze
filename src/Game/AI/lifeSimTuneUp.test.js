// A life sim's lighter Advisor and skips (promptDedupe.js, promptContext.js lifeView, jumpSegments.js), the question
// before a skip past a meeting (schedule.js nextMeeting), and where he met people (circle.js).
import test from "node:test";
import assert from "node:assert/strict";
import { collapseRepeatedWorldContext, SIMULATION_RULES_POINTER } from "./promptDedupe.js";
import { buildEventHistoryText } from "./promptContext.js";
import { buildSegmentInstruction, segmentEventRange } from "./jumpSegments.js";
import { nextMeeting, withPlan } from "../../runtime/schedule.js";
import { advisorCircleBlock, fileCircleSkipLines } from "../../runtime/circle.js";

test("the world's rules are sent once where a conversation's rules are they and the chat rules together", () => {
  const rules = `PART 1\n${"The world's rules. ".repeat(60)}`.trim();
  const both = `${rules}\n\nPART 2\nThe chat's rules.`;
  const out = collapseRepeatedWorldContext(`Rules: ${both}\nSummary: Simulation rules: ${rules}\nEnd`, { simulationRules: both }, { rules });
  assert.equal(out.split("The world's rules. The world's rules.").length > 1, true);
  assert.equal(out.indexOf(rules), out.lastIndexOf(rules));
  assert.ok(out.includes(`Simulation rules: ${SIMULATION_RULES_POINTER}\nEnd`));
});

test("a life sim's history: the last skip whole, his own life before it, the rest short", () => {
  const long = (word) => `${word} `.repeat(300).trim();
  const event = (id, date, life) => ({ id, date, title: id, description: long(id), digest: `${id} in short`, life });
  const events = [event("oldlife", "2016-01-02", "life"), event("oldworld", "2016-01-03", "world"), event("midlife", "2016-01-10", "life"), event("midworld", "2016-01-11", "world"), event("newworld", "2016-01-20", "world")];
  const world = { simulationHistory: [{ eventIds: ["newworld"] }, { eventIds: ["midlife", "midworld"] }] };
  const told = buildEventHistoryText(events, { world, limit: 20, lifeView: true, currentDate: "2016-01-21" });
  for (const id of ["newworld", "midlife"]) assert.ok(told.includes(long(id)), id);
  for (const id of ["oldworld", "midworld"]) assert.ok(told.includes(`${id} in short`) && !told.includes(long(id)), id);
  assert.ok(told.includes("oldlife oldlife") && !told.includes(long("oldlife")));
});

test("a life-sim skip asks for fewer events, and a country's for as many as before", () => {
  assert.deepEqual([7, 14, 30, 90].map((days) => segmentEventRange(days, 0, { life: true })), [[3, 6], [5, 8], [8, 12], [12, 18]]);
  assert.deepEqual(segmentEventRange(30, 0), [10, 15]);
  assert.match(buildSegmentInstruction({ mode: "auto", life: { life: 4, country: 2, world: 1 } }), /8-12 a month/);
  assert.match(buildSegmentInstruction({ mode: "auto" }), /10-15 a month/);
});

test("his next meeting is a plan with someone in it, never one he makes alone", () => {
  let s = withPlan(null, { date: "2016-02-08", part: "morning", what: "Gym" });
  assert.equal(nextMeeting(s, "2016-02-06"), null);
  s = withPlan(s, { date: "2016-02-10", part: "evening", what: "Dinner", with: "Nell Draycott" });
  assert.deepEqual([nextMeeting(s, "2016-02-06").date, nextMeeting(s, "2016-02-06").days], ["2016-02-10", 4]);
  assert.equal(nextMeeting(s, "2016-02-10"), null);
});

test("the Advisor is told whom he has no meeting on record with, and a skip files a first one", () => {
  const circle = { people: [{ name: "Harriet Penrose", group: "people" }, { name: "Clemency Ashworth", group: "people", met: "Fennick's" }] };
  assert.match(advisorCircleBlock(circle), /NO MEETING ON RECORD with: Harriet Penrose\./);
  const filed = fileCircleSkipLines({ circle }, ["circle update | name: Harriet Penrose | met: Putney, 9 February", "circle update | name: Clemency Ashworth | met: somewhere else"], { date: "2016-02-10" }).world.circle;
  assert.deepEqual(filed.people.map((p) => p.met), ["Putney, 9 February", "Fennick's"]);
  assert.doesNotMatch(advisorCircleBlock(filed), /NO MEETING ON RECORD/);
});

test("in a life sim an Action card is his to ask for: none offered, and no second request looking for one", async () => {
  const { readFileSync } = await import("node:fs");
  const main = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  const advisor = readFileSync(new URL("../GameUI/advisor.jsx", import.meta.url), "utf8");
  assert.match(main, /\(lifeView \? buildLifeActionsDirective : buildAdvisorActionsDirective\)\(variables\.plannedActionsWithIds\)/);
  const life = main.slice(main.indexOf("const buildLifeActionsDirective"), main.indexOf("// Lets the UI offer a real \"Send message"));
  assert.match(life, /Only when his latest message itself asks for one/);
  assert.doesNotMatch(life, /actively recommend/);
  assert.match(advisor, /canPropose: canProposeActions && !lifeFocusOn\(moment\.world, actorGame\?\.country \|\| ""\)/);
});
