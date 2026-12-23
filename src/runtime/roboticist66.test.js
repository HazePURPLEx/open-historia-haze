// Fate London Roboticist 6.6 (the owner, 2026-12-21: "Do you think we need to change our senario due to all these updates"
// / "Yes fix them"): the scenario's own words brought into line with the game. Magnetism draws people in and sways their
// decisions (it no longer says it never makes anyone like or want him); Dick's calls are dirty talk about what he will do;
// her pussy's voice is heard on his calls. Built by build_roboticist_66.py from 6.5; nothing else changes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeWorldState } from "./gameState.js";
import { warsOf } from "../../server/gameFeatures.js";
import { powersLastBlock } from "./powersInPlay.js";
import { lifeOnMap, placeFinder } from "./lifeOnMap.js";
import { buildCityPlaceEntries } from "./placeSearch.js";

const load = async (version) => {
  const zip = await JSZip.loadAsync(await readFile(new URL(`../../scenarios/Fate-London-Roboticist-${version}-Scenario.zip`, import.meta.url)));
  return JSON.parse(await zip.file("scenario.json").async("string"));
};

test("Roboticist 6.6: Magnetism, Dick's calls and her voice agree with the game, and nothing else changed", async () => {
  const [next, before] = await Promise.all([load("6.6"), load("6.5")]);
  assert.equal(next.scenario.id, "fate-london-roboticist-6-6");
  assert.equal(next.scenario.name, "Fate: London, Roboticist 6.6");
  const world = normalizeWorldState(next.data.world);
  const power = (name) => world.character.powers.find((entry) => entry.name === name);

  // Magnetism: interest and swayed decisions, the cost now and then, their choice their own.
  const magnetism = power("Magnetism");
  assert.match(magnetism.does, /many want him and show it/);
  assert.match(magnetism.does, /quietly sways what people decide, without their knowing it/);
  assert.match(magnetism.does, /Now and then it costs him/);
  assert.match(magnetism.limits, /Their interest is real and their own, and what they do about it is their own choice/);
  assert.doesNotMatch(JSON.stringify(next), /never like him, want him/);
  assert.equal(magnetism.setting, "Full");

  // Dick's calls: the command, dirty talk about what he will do; the truth, the flutter and the limits as before.
  const calls = power("Dick's Long Distance");
  assert.match(calls.does, /CALL > \[her name\]/);
  assert.match(calls.does, /Dick talks filthy about exactly what he is going to do to her the next time/);
  assert.match(calls.does, /The pussy is her and tells the truth/);
  assert.match(calls.does, /she only feels a sudden warm flutter/);
  assert.equal(calls.limits, before.data.world.character.powers.find((entry) => entry.name === "Dick's Long Distance").limits);

  // Her voice: heard on his calls, and nowhere else outside sex.
  const voice = world.household.bedroom.voices.find((entry) => entry.name === "Her pussy");
  assert.match(voice.sounds, /Outside sex it is heard only on Dick's calls \(Dick's Long Distance\), never anywhere else\./);

  // What the Advisor reads last carries the new Magnetism.
  assert.match(powersLastBlock(world.character, { date: "2016-01-01" }), /\[How People Take Him: Every Reply\]/);

  // Nothing else changed: the same world but for these three texts.
  const strip = (data) => {
    const copy = JSON.parse(JSON.stringify(data));
    delete copy.scenario;
    for (const p of copy.data.world.character.powers) if (["Magnetism", "Dick's Long Distance"].includes(p.name)) { delete p.does; delete p.limits; }
    for (const v of copy.data.world.household.bedroom.voices) if (v.name === "Her pussy") delete v.sounds;
    // (And, later the same day, that his Actions happen as written: the test below.)
    for (const task of ["jumpForward", "autoJumpForward"]) { delete copy.data.prompts.guidance.tasks[task].orders; delete copy.data.prompts.guidance.tasks[task].difficulty; }
    // (And where on the map her part of London is, 2026-12-22: the last test.)
    delete copy.data.world.character.places;
    copy.data.world.simulationRules = copy.data.world.simulationRules.replace(/A crime (never silently succeeds just because he ordered it|he orders happens as he wrote it, but never silently: the law can still answer it)\./, "");
    return copy;
  };
  assert.deepEqual(strip(next), strip(before));
  assert.doesNotMatch(JSON.stringify(next).toLowerCase(), /zandar/);
});

// "Actions are meant to be a way for the player to submit events into game" (the owner, 2026-12-21): the scenario told the
// skip that every order was an attempt that could fail, beside the game's own rule that each happens as written.
test("Roboticist 6.6: his queued orders happen as he wrote them, and nothing in it says they can fail", async () => {
  const { data } = await load("6.6");
  for (const task of ["jumpForward", "autoJumpForward"]) {
    const { orders, difficulty } = data.prompts.guidance.tasks[task];
    assert.match(orders, /Every queued order is his author instruction, not an attempt: it happens this period exactly as he wrote it/);
    assert.match(orders, /The rules on adults and consent still hold/);
    assert.doesNotMatch(orders, /partial success|cannot be carried out|ATTEMPT/);
    assert.match(difficulty, /^[\s\S]*His queued orders happen as he wrote them\. Anything else he may ATTEMPT/);
  }
  assert.match(data.world.simulationRules, /A crime he orders happens as he wrote it, but never silently: the law can still answer it\./);
});

// B-19 (2026-12-21): "Super Bowl 50 … Unless events in play have already changed or prevented it, it happens as it really
// did." was shown to the player where the game wrote the event itself. The condition is the simulator's, in square brackets.
test("Roboticist 6.6: its dated events show the player the event, and the AI the condition", async () => {
  const { buildScriptedEventsInstruction, scriptedEventFor } = await import("../Game/AI/worldDirection.js");
  const { scenario } = await load("6.6");
  const beats = scenario.features.worldDirection.scriptedEvents;
  assert.equal(beats.length, 20);
  for (const beat of beats) {
    const shown = scriptedEventFor(beat);
    assert.doesNotMatch(`${shown.title} ${shown.description}`, /[[\]]|events in play|really did/, beat.title);
    assert.ok(shown.description.length > 20, beat.title);
  }
  // Said once under a year of them (23 December 2026), and by the entry's own words where there is only one.
  assert.ok(buildScriptedEventsInstruction(beats).endsWith("\n[Each of them: Unless events in play have already changed or prevented it, it happens as it really did.]"));
  assert.ok(buildScriptedEventsInstruction(beats.slice(0, 1)).endsWith(beats[0].text));
});

// "These icons all appear directly on the player atm looks awkward" (the owner, 2026-12-22): the map knows no "Mayfair" or
// "Putney", so all seven stood on the middle of London, with his room. Each has her own place now, on the map alone.
test("Roboticist 6.6: he and the people in his life each stand at their own place on the map", async () => {
  const { data } = await load("6.6");
  const world = normalizeWorldState(data.world);
  const entries = buildCityPlaceEntries([{ name: "London", lng: -0.1207, lat: 51.5232, tier: 3, capital: true, population: 8_000_000 }, { name: "Dubai", lng: 55.3193, lat: 25.2499, tier: 2 }], {});
  const { him, things } = lifeOnMap(world, "2016-01-01", placeFinder({ entries, remembered: world.character.places }));
  assert.deepEqual([him.lng, him.lat], [-0.0553, 51.545]);
  assert.equal(things.length, 12);
  assert.equal(new Set(things.map((thing) => `${thing.lng},${thing.lat}`)).size, 12);
  assert.deepEqual(things.filter((thing) => thing.atHim).map((thing) => thing.name), ["Rented room in a shared house in Hackney"]);
  // His room's own location stays "London": standing for Hackney council reads it (domesticFacts.js).
  assert.equal(world.character.possessions.find((item) => item.home).location, "London");
});

// He is one person: the old war engine (its fronts, and the war room that opens on them) is off. (The one plan, 2026-12-22.)
test("Roboticist 6.6: the game fights no land war of its own", async () => {
  const { scenario } = await load("6.6");
  assert.deepEqual(warsOf(scenario.features), { battlefields: false, air: false, navies: false });
});
