// Run the tests: node --test src/runtime/bedroom.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ADULTS_ONLY, bedroomBlock, everydayVoicesBlock, keepsBedroom, normalizeBedroom, withBedroomCard, withBedroomText, withoutBedroomCard } from "./bedroom.js";
import { advisorHouseholdBlock, herRecordBlock, keeperBlock, keepsHousehold, normalizeHousehold } from "./household.js";
import { withRecordChange } from "./recordChanges.js";

// "a sex tab where we can put sex rules and how sex works", "where u can remind advisor who talks with you"
// (HazePURPLEx, 2026-12-10). The texts here stand for the player's own.
const BEDROOM = {
  rules: "RULE TEXT\n\n1. first rule",
  scenes: "SCENE TEXT",
  voices: [
    { name: "Voice A", is: "his inner voice", hears: "only him", when: "always", lines: "two a reply", sounds: "loud", everywhere: true },
    { name: "Voice B", is: "her side", when: "sex", sounds: "teasing" },
  ],
  practices: [{ name: "Practice One", does: "DESCRIPTION", counts: "one" }, { name: "Practice Two" }],
};

test("the Bedroom keeps the player's text as written, its paragraphs too", () => {
  const b = normalizeBedroom(BEDROOM);
  assert.equal(b.rules, "RULE TEXT\n\n1. first rule");
  assert.deepEqual(b.voices.map((voice) => [voice.name, voice.when, voice.everywhere]), [["Voice A", "always", true], ["Voice B", "sex", false]]);
  assert.deepEqual(normalizeBedroom(b), b, "the same every read");
  assert.equal(keepsBedroom({}), false);
  assert.equal(keepsBedroom(BEDROOM), true);
  assert.equal(normalizeBedroom({ voices: [{ name: "X", when: "in bed" }] }).voices[0].when, "sex");
});

test("the tab's edits", () => {
  let b = withBedroomText({}, "rules", "R");
  b = withBedroomCard(b, "voices", { name: "Voice A", when: "always" });
  const id = b.voices[0].id;
  b = withBedroomCard(b, "voices", { id, name: "Voice A", when: "woman" });
  assert.equal(b.voices.length, 1);
  assert.equal(b.voices[0].when, "woman");
  b = withBedroomCard(b, "practices", { name: "P" });
  assert.equal(withoutBedroomCard(b, "voices", id).voices.length, 0);
  assert.equal(withBedroomText(b, "nonsense", "x").rules, "R");
});

test("who is told what: the Advisor all, a woman her side, the keeper the rules and practices", () => {
  const advisor = bedroomBlock(BEDROOM, { for: "advisor" });
  for (const text of ["RULE TEXT", "SCENE TEXT", "Voice A", "Voice B", "Practice One: DESCRIPTION", "counted in the log as \"one\"", ADULTS_ONLY]) assert.ok(advisor.includes(text), text);
  const keeper = bedroomBlock(BEDROOM, { for: "keeper" });
  assert.ok(keeper.includes("RULE TEXT") && keeper.includes("Practice Two") && keeper.includes("Count a night in the log by these names"));
  assert.ok(!keeper.includes("SCENE TEXT") && !keeper.includes("Voice A"));
  assert.match(bedroomBlock(BEDROOM, { for: "her" }), /she is always free to say no/);
  assert.equal(bedroomBlock({}), "");
  // His other chats hear only the voices marked to be heard everywhere.
  const everyday = everydayVoicesBlock(BEDROOM, { leader: "Zandar" });
  assert.ok(everyday.includes("Voice A") && !everyday.includes("Voice B") && everyday.includes(ADULTS_ONLY));
  assert.equal(everydayVoicesBlock({ voices: [{ name: "B" }] }), "");
});

test("in the household: kept, told to the Advisor, a woman, the log's keeper; never a woman under 18 or his child", () => {
  const h = normalizeHousehold({
    bedroom: BEDROOM,
    brides: [{ name: "Mia", age: "24" }, { name: "Tess", age: "17" }],
    children: [{ name: "Lily", mother: "Mia" }],
    lovers: [{ name: "Lily" }],
    settings: { logKeeper: "Scarlet" },
  });
  assert.equal(keepsHousehold({ household: { bedroom: BEDROOM } }), true);
  assert.match(advisorHouseholdBlock(h), /\[The Bedroom: His Own Rules for Sex/);
  assert.match(herRecordBlock(h, "Mia", { leader: "Zandar" }), /\[The Bedroom: Zandar's Own Rules for Sex[\s\S]*SCENE TEXT/);
  assert.doesNotMatch(herRecordBlock(h, "Tess", { leader: "Zandar" }), /Bedroom/);
  assert.doesNotMatch(herRecordBlock(h, "Lily", { leader: "Zandar" }), /Bedroom/);
  assert.match(keeperBlock(h, "Scarlet"), /Practice One/);
  // A scenario's household keeps its Bedroom (server/scenarioRecords.js keeps all but the log and chronicle).
});

test("its changes are told in the history of changes", () => {
  const world = { household: {} };
  const changed = withRecordChange(world, { ...world, household: { bedroom: BEDROOM } }, { id: "x", source: "You (Household)" });
  const notes = changed.recordChanges.at(-1).notes;
  for (const note of ["Bedroom: rules changed", "Bedroom: how scenes are played changed", "Bedroom: + voice Voice A", "Bedroom: + practice Practice One"]) assert.ok(notes.includes(note), notes.join("; "));
});

test("wired in: his other chats hear the everyday voices, the tab is in the Household panel", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../Game/AI/main.jsx"), /everydayVoicesBlock\(worldData\?\.household\?\.bedroom/);
  assert.match(read("../Game/AI/gameplay.js"), /everydayVoicesBlock\(bundle\.world\?\.household\?\.bedroom/);
  assert.match(read("../Game/GameUI/household.jsx"), /\["bedroom", "Bedroom"\]/);
});
