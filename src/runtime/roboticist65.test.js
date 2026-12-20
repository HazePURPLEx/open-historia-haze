// Fate London Roboticist 6.5: the New Year Storm and his lightning are blue and gold, and he comes down out of it
// wrapped in it (the owner, 2026-12-20). Built by build_roboticist_65.py from 6.4; nothing else changes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeWorldState } from "./gameState.js";
import { powersLastBlock } from "./powersInPlay.js";

const load = async (version) => {
  const zip = await JSZip.loadAsync(await readFile(new URL(`../../scenarios/Fate-London-Roboticist-${version}-Scenario.zip`, import.meta.url)));
  return JSON.parse(await zip.file("scenario.json").async("string"));
};

test("Roboticist 6.5: blue and gold in the opening, in what the world saw, and in his Lightning", async () => {
  const [next, before] = await Promise.all([load("6.5"), load("6.4")]);
  assert.equal(next.scenario.id, "fate-london-roboticist-6-5");
  const world = normalizeWorldState(next.data.world);
  assert.match(world.chatRules, /in a cage of blue and gold lightning\./);
  assert.match(world.chatRules, /blue and gold lightning still crawling over him and crackling in the air all around him\. For a second his eyes burn gold\./);
  assert.match(world.simulationRules, /bolt after bolt of blue and gold lightning[^.]*still wrapped in it, his eyes burning gold\./);
  assert.match(powersLastBlock(world.character, { date: "2016-01-01", question: "chain lightning", world }), /- Lightning: Blue and gold lightning from his hands/);
  // The opening still stops on his choice, and nothing else changed.
  assert.match(world.chatRules, /Then it sinks back into him and is gone\. The lights of London come back on one by one[^]*Then stop: what he does next is his\./);
  const plain = (pack) => {
    const copy = JSON.parse(JSON.stringify(pack)); delete copy.scenario;
    for (const key of ["chatRules", "simulationRules"]) delete copy.data.world[key];
    for (const power of copy.data.world.character.powers) if (power.name === "Lightning") delete power.does;
    return copy;
  };
  assert.deepEqual(plain(next), plain(before));
});
