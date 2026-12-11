/*! Open Historia — what of the player's records a scenario passes to a new game: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test server/scenarioRecords.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { SCENARIO_RECORD_KEYS, scenarioRecordSeed } from "./scenarioRecords.js";
import { buildFreshWorldSeedFromScenario } from "../src/runtime/web/models.js";
import { TEMPLATE_WORLD_OVERRIDE_KEYS } from "../src/runtime/web/storeConstants.js";
import { normalizeScience, skipScienceBlock } from "../src/runtime/science.js";
import { normalizeHousehold } from "../src/runtime/household.js";
import { normalizeCharacter } from "../src/runtime/character.js";
import { normalizeLaws } from "../src/runtime/laws.js";

// A world as a game 30 rounds in leaves it.
const played = () => ({
  science: {
    tree: [{ name: "Commercial Fusion", field: "Physics", tier: 1 }, { name: "Fusion Rockets", field: "Physics", tier: 2, requires: ["Commercial Fusion"] }],
    research: [{ tech: "Fusion Rockets", lab: "Rose Collider", funding: "crash", progress: 72, started: "2016-05-01" }],
    discoveries: [
      { name: "Commercial Fusion", field: "Physics", tier: 1, date: "2016-03-01", round: 12, boost: 2 },
      { name: "Gene Repair", field: "Biology", tier: 1, known: true },
    ],
    labs: [{ name: "Rose Collider", field: "Physics", quality: 40 }],
    scientists: [{ name: "Dr. Aria Venn", field: "Physics", lab: "Rose Collider", skill: 20, status: "working" }],
    rivals: [{ country: "Celestial Republic", name: "High-Density Superconductors", field: "Physics" }],
    shared: [{ country: "United States", name: "Commercial Fusion", field: "Physics", tier: 1 }],
    held: { "Celestial Republic": { physicsTech: 27 } },
    settings: { tierFrom: 35, tierStep: 10, shield: true, auto: true },
  },
  household: {
    brides: [{ name: "Velvet" }],
    lovers: [{ name: "Ivy" }],
    children: [{ name: "Aurelia", mother: "Velvet" }],
    pregnancies: [],
    chronicle: [{ date: "2016-04-01", text: "A night at the palace." }],
    log: { columns: ["Times"], rows: [{ name: "Velvet", times: 41 }], nights: [{ name: "Velvet", date: "2016-04-01" }] },
    settings: { tiers: "Bride, Rose" },
  },
  character: {
    body: "Seven feet tall, wings of light.",
    powers: [{ name: "Manifest", secret: true }],
    possessions: [{ name: "Crown", value: 1000 }],
    businesses: [{ name: "Rose Holdings", stake: 100 }],
    health: { condition: "well", injuries: [] },
    ledger: [{ date: "2016-04-01", amount: -500, what: "Gala" }],
    settings: { fortuneStat: "fortune" },
  },
  laws: [
    { id: "law1", country: "New Republica", title: "The Shield Act", status: "in force", enacted: "2016-01-01", enactedRound: 3, amended: "2016-05-01", amendedRound: 25 },
    { id: "law2", country: "New Republica", title: "The Old Curfew", status: "repealed", enacted: "2016-01-01", enactedRound: 2, repealed: "2016-02-01", repealedRound: 8 },
  ],
});

test("a new game takes the tech tree as set up: no research under way, rivals, shares or held scores", () => {
  const seeded = normalizeScience(scenarioRecordSeed("science", played().science));
  assert.deepEqual(seeded.tree.map((tech) => tech.name), ["Commercial Fusion", "Fusion Rockets"]);
  assert.deepEqual(seeded.labs.map((lab) => lab.name), ["Rose Collider"]);
  assert.deepEqual(seeded.scientists.map((person) => person.name), ["Dr. Aria Venn"]);
  assert.deepEqual(seeded.research, []);
  assert.deepEqual(seeded.rivals, []);
  assert.deepEqual(seeded.shared, []);
  assert.deepEqual(seeded.held, {});
  assert.equal(seeded.settings.tierFrom, 35, "its settings are its own");
  assert.deepEqual(seeded.discoveries.map((entry) => [entry.name, entry.round]), [["Commercial Fusion", 0]], "known by standing is worked out again");
  // Begun with, never announced as fresh news at the first skip.
  const world = { science: seeded, countryStats: { "New Republica": { customStats: { physicsTech: 30 } } } };
  assert.doesNotMatch(skipScienceBlock(seeded, { player: "New Republica", round: 1, world }), /Breakthroughs New Republica made/);
});

test("the household's people and settings, never its log's tallies, nights or chronicle", () => {
  const seeded = normalizeHousehold(scenarioRecordSeed("household", played().household));
  assert.deepEqual(seeded.brides.map((bride) => bride.name), ["Velvet"]);
  assert.deepEqual(seeded.lovers.map((lover) => lover.name), ["Ivy"]);
  assert.deepEqual(seeded.children.map((child) => child.name), ["Aurelia"]);
  assert.deepEqual(seeded.chronicle, []);
  assert.deepEqual(seeded.log.rows, []);
  assert.deepEqual(seeded.log.nights, []);
  assert.equal(seeded.settings.tiers, "Bride, Rose");
});

test("the Character sheet without its Fortune ledger, and the laws in force as enacted at the start", () => {
  const character = normalizeCharacter(scenarioRecordSeed("character", played().character));
  assert.equal(character.body, "Seven feet tall, wings of light.");
  assert.deepEqual(character.powers.map((power) => [power.name, power.secret]), [["Manifest", true]]);
  assert.deepEqual(character.possessions.map((item) => item.name), ["Crown"]);
  assert.deepEqual(character.businesses.map((business) => business.name), ["Rose Holdings"]);
  assert.deepEqual(character.ledger, []);
  const laws = normalizeLaws(scenarioRecordSeed("laws", played().laws));
  assert.deepEqual(laws.map((law) => [law.title, law.status, law.enactedRound, law.amendedRound]), [["The Shield Act", "in force", 0, undefined]]);
});

test("every other key, and anything that is no record, passes as it is", () => {
  assert.deepEqual(scenarioRecordSeed("unitTypes", [{ name: "Angel Guard" }]), [{ name: "Angel Guard" }]);
  assert.equal(scenarioRecordSeed("science", null), null);
  assert.equal(scenarioRecordSeed("laws", "nonsense"), "nonsense");
  for (const key of SCENARIO_RECORD_KEYS) assert.ok(TEMPLATE_WORLD_OVERRIDE_KEYS.includes(key), key);
});

test("both ways a new game is made from a scenario take the setup alone", () => {
  const scenarioWorld = played();
  const fresh = buildFreshWorldSeedFromScenario({ baseWorld: { science: { research: [{ tech: "x" }] } }, scenarioWorld });
  assert.deepEqual(normalizeScience(fresh.science).research, [], "not even the fallback world's");
  assert.deepEqual(normalizeHousehold(fresh.household).chronicle, []);
  assert.equal(scenarioWorld.science.research.length, 1, "the scenario itself is left as it is");
  const server = readFileSync(new URL("./libraryStore.js", import.meta.url), "utf8");
  assert.match(server, /nextWorld\[key\] = scenarioRecordSeed\(key, cloneJson\(scenarioWorld\[key\]\)\);/);
  assert.match(server, /import \{ scenarioRecordSeed \} from "\.\/scenarioRecords\.js";/);
});

test("a scenario's schedule and circle come as set up, without another game's diary, clashes or silences", () => {
  const schedule = scenarioRecordSeed("schedule", {
    entries: [{ kind: "place", what: "Malibu house", every: "weekends" }], settings: { home: "Rosehaven" },
    diary: [{ date: "2016-01-02", where: "Malibu house" }], clashes: [{ date: "2016-01-03", event: "x" }],
  });
  assert.deepEqual(schedule.entries.map((entry) => entry.what), ["Malibu house"]);
  assert.equal(schedule.settings.home, "Rosehaven");
  assert.deepEqual([schedule.diary, schedule.clashes], [[], []]);
  const circle = scenarioRecordSeed("circle", { people: [{ name: "Storm", where: "Omsk", quiet: "2016-01-01", deeds: [{ text: "x" }] }] });
  assert.deepEqual(circle.people, [{ name: "Storm", where: "Omsk", deeds: [] }]);
});

// The review of 2026-12-10: another game's abolished institutions and its uses of the powers.
test("a new game takes no institution another game abolished, nor how it used the powers", () => {
  const g = scenarioRecordSeed("government", { institutions: [{ name: "The Court", founded: "2015-01-01" }, { name: "The Old Council", status: "abolished", founded: "2016-03-01" }] });
  assert.deepEqual(g.institutions.map((entry) => [entry.name, entry.founded]), [["The Court", "2015-01-01"]]);
  const c = scenarioRecordSeed("character", { ledger: [1], powers: [{ name: "Flight", does: "flies", uses: [{ date: "2016-01-01" }], lastUsed: "2016-01-01" }, { name: "Mind", secret: false, revealed: "2016-02-01" }] });
  assert.deepEqual(c.powers, [{ name: "Flight", does: "flies" }, { name: "Mind", secret: true }]);
  assert.equal(c.ledger, undefined);
});
