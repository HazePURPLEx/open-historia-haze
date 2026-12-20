// Fate London Roboticist 6.2: Seraphina's and Valeria's own content, approved by the owner (2026-12-20 14:28), two
// Bedroom acts for them, and Sophie's recognition line and married-only lines (docs/integration/roboticist-6.2.md).
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { buildGuidanceDefaults, overLimitPackGuidance } from "../Game/AI/promptGuidance.js";
import { normalizeWorldState } from "./gameState.js";
import { fedTonight, mirrorsOf } from "./mirrors.js";

const load = async (version) => {
  const zip = await JSZip.loadAsync(await readFile(new URL(`../../scenarios/Fate-London-Roboticist-${version}-Scenario.zip`, import.meta.url)));
  return JSON.parse(await zip.file("scenario.json").async("string"));
};

test("Roboticist 6.2: each of the three has her own content, and a night with her act is hers", async () => {
  const [next, before] = await Promise.all([load("6.2"), load("6.1")]);
  assert.equal(next.scenario.id, "fate-london-roboticist-6-2");
  assert.deepEqual(overLimitPackGuidance(next.data.prompts, buildGuidanceDefaults(JSON.parse(await readFile(new URL("../Game/AI/defaultPrompts.json", import.meta.url), "utf8")))), []);
  const world = normalizeWorldState(next.data.world);
  const mirrors = Object.fromEntries(mirrorsOf(world).map((mirror) => [mirror.name, mirror]));
  const acts = world.household.bedroom.practices.map((act) => act.name);
  for (const [name, line] of [["Seraphina Gaskell", "You ended the world because I went soft. I didn't."], ["Valeria Thorne", "Our child still calls you Mother."], ["Sophie Sterling", "The saint can come down from the balcony now."]]) {
    const her = mirrors[name];
    assert.ok(her.craves && her.secret, name);
    assert.equal(her.code.length, 7, name);
    assert.ok(her.asks.length >= 6, name);
    assert.equal(her.recognise, line);
    assert.ok(acts.includes(her.feeds), `${name}'s act is in the Bedroom`);
    const known = { ...world, household: { ...world.household, mirrors: world.household.mirrors.map((mirror) => mirror.name === name ? { ...mirror, knows: "yes" } : mirror) } };
    assert.equal(fedTonight(known, { with: [name], beats: [{ acts: [her.feeds] }] }, "2016-01-05").length, 1, `${name}: a night with her act counts`);
  }
  assert.equal(mirrors["Seraphina Gaskell"].feeds, "Rough");
  assert.equal(mirrors["Valeria Thorne"].feeds, "Under Orders");
  assert.ok(mirrors["Seraphina Gaskell"].offers && mirrors["Valeria Thorne"].offers);
  assert.equal(mirrors["Seraphina Gaskell"].picks, undefined, "only Sophie picks women");
  assert.ok(Array.isArray(mirrors["Sophie Sterling"].picks));
  assert.equal(mirrors["Sophie Sterling"].whileMarried.length, 3);
  assert.ok(mirrors["Sophie Sterling"].whileMarried.every((text) => /husband/i.test(text)));
  assert.ok(!mirrors["Sophie Sterling"].doings.some((text) => /husband/i.test(text)));
  assert.deepEqual(mirrors["Sophie Sterling"].marriedAsks, ["Edmund is in Rotterdam until Thursday. I'm only mentioning it."]);
  // Nothing else changed: the rules, the start and the prompts are 6.1's.
  assert.deepEqual(next.data.prompts, before.data.prompts);
  assert.equal(next.data.world.simulationRules, before.data.world.simulationRules);
  assert.equal(next.data.world.chatRules, before.data.world.chatRules);
  assert.deepEqual(next.data.game, before.data.game);
});
