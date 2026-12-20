// Fate London Roboticist 6.1: the time skips' guidance of 5.4.1 restored ("why are events so basic", HazePURPLEx,
// 2026-12-20; docs/integration/roboticist-6.1.md). Every passage must be within the editor's limit, or the editor
// will not save the scenario and a game drops the passage for the built-in one (promptGuidance.js normalizePackGuidance).
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { buildGuidanceDefaults, overLimitPackGuidance } from "../Game/AI/promptGuidance.js";

const load = async (version) => {
  const zip = await JSZip.loadAsync(await readFile(new URL(`../../scenarios/Fate-London-Roboticist-${version}-Scenario.zip`, import.meta.url)));
  return JSON.parse(await zip.file("scenario.json").async("string"));
};
const defaults = buildGuidanceDefaults(JSON.parse(await readFile(new URL("../Game/AI/defaultPrompts.json", import.meta.url), "utf8")));

test("Roboticist 6.1 is its own scenario, every passage within its limit, and the time skips' guidance restored", async () => {
  const [next, before] = await Promise.all([load("6.1"), load("6.0")]);
  assert.equal(next.scenario.id, "fate-london-roboticist-6-1");
  assert.equal(next.scenario.name, "Fate: London, Roboticist 6.1");
  assert.equal(next.data.prompts.bypassLengthLimit === true, false);
  assert.deepEqual(overLimitPackGuidance(next.data.prompts, defaults), [], "the editor saves it and a game keeps every passage");
  for (const task of ["jumpForward", "autoJumpForward"]) {
    const g = next.data.prompts.guidance.tasks[task];
    assert.match(g.quality, /a major one \([^)]*\) to five to eight, separated by blank lines/);
    assert.match(g.quality, /Quote the people involved/);
    assert.match(g.reactions, /pursues them whether or not he deals with them/);
    assert.match(g.reactions, /never add suspicion, scandal, danger or conflict just to balance his power/);
    assert.match(g.agency, /An ignored offer is a choice/);
    assert.match(g.orders, /Long work is carried forward at its real stage/);
    assert.match(g.difficulty, /no crisis is added to balance it/);
    assert.doesNotMatch(JSON.stringify(g), /Posts: a day 4\+/, "6.0 dropped the fixed post quotas, and they stay dropped");
  }
  assert.match(next.data.prompts.guidance.tasks.autoJumpForward.stopping, /Stop for the moments a life remembers/);
  // Nothing but the skips' guidance and the name changed: the world, its rules and the start are 6.0's.
  assert.deepEqual(next.data.world, before.data.world);
  assert.deepEqual(next.data.game, before.data.game);
  assert.deepEqual(next.data.prompts.guidance.advisor, before.data.prompts.guidance.advisor);
});
