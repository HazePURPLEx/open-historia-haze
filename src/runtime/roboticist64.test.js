// Fate London Roboticist 6.4: a new First Ring power, Lightning (Chain Lightning and Lightning Strike), asked for by the
// owner (2026-12-20). Built by build_roboticist_64.py from 6.3; nothing else changes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeWorldState } from "./gameState.js";
import { sceneCharacterBlock } from "./character.js";
import { powersLastBlock, powersSkipText } from "./powersInPlay.js";

const load = async (version) => {
  const zip = await JSZip.loadAsync(await readFile(new URL(`../../scenarios/Fate-London-Roboticist-${version}-Scenario.zip`, import.meta.url)));
  return JSON.parse(await zip.file("scenario.json").async("string"));
};

test("Roboticist 6.4: Lightning is his, beside Plasma Swords, and the Advisor, scenes and skips are told it", async () => {
  const [next, before] = await Promise.all([load("6.4"), load("6.3")]);
  assert.equal(next.scenario.id, "fate-london-roboticist-6-4");
  const world = normalizeWorldState(next.data.world);
  const names = world.character.powers.map((power) => power.name);
  assert.equal(names[names.indexOf("Plasma Swords") + 1], "Lightning");
  const lightning = world.character.powers.find((power) => power.name === "Lightning");
  assert.equal(lightning.level, "The First Ring: active");
  assert.match(lightning.does, /Chain Lightning: .*Lightning Strike: /);
  // Wherever his powers are told (the Advisor's "Write by These" list, a scene, a time skip), Lightning is.
  for (const block of [powersLastBlock(world.character, { date: "2016-01-01", question: "I hit them with chain lightning", world }), sceneCharacterBlock(world.character, { player: "Rowan Marsh", date: "2016-01-01" }), powersSkipText(world.character, { player: "Rowan Marsh", date: "2016-01-01" })])
    assert.match(block, /- Lightning: Lightning from his hands/);
  // Nothing else changed.
  const without = JSON.parse(JSON.stringify(next));
  without.data.world.character.powers = without.data.world.character.powers.filter((power) => power.name !== "Lightning");
  delete without.scenario; const old = JSON.parse(JSON.stringify(before)); delete old.scenario;
  assert.deepEqual(without, old);
});
