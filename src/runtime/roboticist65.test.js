// Fate London Roboticist 6.5: the New Year Storm (the owner, 2026-12-20): blue and gold, a hundred bolts in the sky above
// the river live on television, his face lost in the glare, and "THE EMPEROR HAS ARRIVED"; the game starts there. Built by build_roboticist_65.py from 6.4; nothing else changes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeWorldState } from "./gameState.js";
import { powersLastBlock } from "./powersInPlay.js";
import { advisorCharacterBlock, skipIdentitiesBlock } from "./character.js";

const load = async (version) => {
  const zip = await JSZip.loadAsync(await readFile(new URL(`../../scenarios/Fate-London-Roboticist-${version}-Scenario.zip`, import.meta.url)));
  return JSON.parse(await zip.file("scenario.json").async("string"));
};

test("Roboticist 6.5: the storm carries him into the sky, a hundred bolts, his one line, and the game starts there", async () => {
  const [next, before] = await Promise.all([load("6.5"), load("6.4")]);
  assert.equal(next.scenario.id, "fate-london-roboticist-6-5");
  const world = normalizeWorldState(next.data.world);
  // The opening: up into the sky, a hundred bolts or more, live on television with his face lost in the glare; then his
  // one scripted line, and the game starts with him still in the sky.
  assert.match(world.chatRules, /carries him up into the sky above the river[^.]*a hundred of them or more/);
  assert.match(world.chatRules, /catch all of it live, in front of the whole country, but in the glare his face cannot be made out/);
  assert.match(world.chatRules, /"THE EMPEROR HAS ARRIVED\." \(These are the only words the game ever says for him[^)]*the one exception to the rule that his words are only what the player types\.\)/);
  assert.match(world.chatRules, /Then stop: he is still in the sky above the river, every camera on him, and what he does next is his\./);
  assert.doesNotMatch(world.chatRules, /comes down slowly|came down on his feet/);
  // His Arrival and the world's account tell the same storm.
  assert.match(world.chatRules, /struck him with a hundred bolts of blue and gold lightning[^.]*said, so that all London heard it, "THE EMPEROR HAS ARRIVED\."/);
  assert.match(world.simulationRules, /a hundred bolts of blue and gold lightning or more, live on BBC television[^]*"THE EMPEROR HAS ARRIVED\." In the glare his face cannot be made out on any footage\./);
  assert.match(world.simulationRules, /Everyone wants to know who the Emperor is;/);
  assert.doesNotMatch(world.simulationRules, /came down on his feet/);
  assert.match(powersLastBlock(world.character, { date: "2016-01-01", question: "chain lightning", world }), /- Lightning: Blue and gold lightning from his hands/);
  // From the owner's first 6.5 game (2026-12-20). His voices wake with the merge, not on the ledge.
  assert.match(world.chatRules, /his powers wake through him all at once, and his voices with them: none of his voices speaks before this moment\./);
  // The Emperor is a secret identity of his from the start, unidentified and world-famous: what he does as the Emperor
  // moves its fame, never his own Public profile (which went 20 to 40 in that game).
  const [emperor] = world.character.identities;
  assert.deepEqual([emperor.name, emperor.status, emperor.fame, emperor.knownBy], ["The Emperor", "active", 90, ""]);
  assert.match(world.simulationRules, /Until someone links them, the Emperor is a secret identity of his \(1\.5, on his sheet\)[^.]*never his own Public profile\./);
  assert.match(advisorCharacterBlock(world.character, { player: "Rowan Marsh", date: "2016-01-01" }), /Secret identities: The Emperor \(active, exposure unidentified[^)]*fame 90/);
  assert.match(skipIdentitiesBlock(world.character), /- The Emperor: fame 90\/100\./);
  // The opening still stops on his choice, and nothing else changed.
  const plain = (pack) => {
    const copy = JSON.parse(JSON.stringify(pack)); delete copy.scenario;
    for (const key of ["chatRules", "simulationRules"]) delete copy.data.world[key];
    for (const power of copy.data.world.character.powers) if (power.name === "Lightning") delete power.does;
    delete copy.data.world.character.identities;
    return copy;
  };
  assert.deepEqual(plain(next), plain(before));
});
