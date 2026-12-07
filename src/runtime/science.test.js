import test from "node:test";
import assert from "node:assert/strict";
import {
  advisorScienceBlock, applyScienceOps, daysLeft, emptyScience, fileScienceReply, keepsScience, lockedUnitTypes,
  normalizeScience, paceOf, readScienceLines, scienceUpdatesRule, settleResearch, skipScienceBlock, techStatus,
  withScienceRecord, withScienceSettings, withoutScienceLines, yearlyCostOf,
  fieldStanding, knownTierOf, standingText, withKnownTechs, KNOWN_TIER_STEP, autoResearch,
} from "./science.js";

const P = "New Republica";
// Physics 19: no tier of it known yet by standing (science.js KNOWN_TIER_STEP), and no other power to measure against.
const world = (science, stats = {}) => ({ science, countryStats: { [P]: { customStats: { strategicReserves: 1e9, physicsTech: 19, ...stats } } } });
const tree = (s) => applyScienceOps(s ?? emptyScience(), readScienceLines([
  "[SCIENCE] tech add | name: Superconductors | field: Physics | tier: 1",
  "[SCIENCE] tech add | name: Railgun Prototypes | field: physics | tier: 2 | requires: Superconductors | unlocks: Railgun Battery, Ion Cannon Battery",
  "[SCIENCE] lab add | name: Caltech Annex | field: Physics | quality: 20 | location: Pasadena",
  "[SCIENCE] scientist add | name: Dr Mira Patel | field: Physics | lab: Caltech Annex | skill: 10",
].join("\n")), { date: "2016-01-01" }).science;

test("the tree: what needs what, and what stays locked until it is discovered", () => {
  const s = tree();
  assert.equal(s.tree.length, 2);
  assert.equal(s.tree[1].field, "Physics");
  assert.deepEqual(s.tree[1].requires, ["Superconductors"]);
  assert.equal(techStatus(s, s.tree[0]), "available");
  assert.equal(techStatus(s, s.tree[1]), "locked");
  assert.deepEqual(lockedUnitTypes(s).map((lock) => lock.unit), ["Railgun Battery", "Ion Cannon Battery"]);
  const known = applyScienceOps(s, readScienceLines("[SCIENCE] discovery add | name: Railgun Prototypes"), { date: "2016-01-02" }).science;
  assert.equal(lockedUnitTypes(known).length, 0);
});

test("research moves by its days at a pace set by tier, funding, stat, lab and momentum, and costs its stat", () => {
  let s = applyScienceOps(tree(), readScienceLines("[SCIENCE] research start | tech: Superconductors | lab: Caltech Annex | funding: standard"), { date: "2016-01-01" }).science;
  const w = world(s);
  const { perDay, factors } = paceOf(s, s.research[0], { world: w, player: P });
  // Tier 1: 100% in 60 days, stat 19 alone is ×0.69, lab 20 + skill 10 is ×1.3, no discoveries yet ×1.
  assert.deepEqual(factors, { funding: 1, stat: 0.69, lab: 1.3, momentum: 1 });
  assert.equal(perDay, Math.round((100 / 60) * 0.69 * 1.3 * 1000) / 1000);
  assert.equal(yearlyCostOf(s, s.research[0]), 50e6);
  assert.equal(daysLeft(s, s.research[0], { world: w, player: P }), 67);
  const ten = settleResearch(w, P, "2016-01-01", "2016-01-11", { round: 3 });
  assert.equal(normalizeScience(ten.world.science).research[0].progress, Math.round(perDay * 10 * 100) / 100);
  assert.equal(ten.spent, Math.round((50e6 * 10 / 365) * 100) / 100);
  assert.equal(ten.world.countryStats[P].customStats.strategicReserves, 1e9 - ten.spent);
  // Crash funding is twice as fast and three times the cost; paused does nothing and costs nothing.
  s = applyScienceOps(s, readScienceLines("[SCIENCE] research update | tech: Superconductors | funding: crash"), {}).science;
  assert.equal(paceOf(s, s.research[0], { world: w, player: P }).factors.funding, 2);
  assert.equal(yearlyCostOf(s, s.research[0]), 150e6);
  s = applyScienceOps(s, readScienceLines("[SCIENCE] research update | tech: Superconductors | funding: paused"), {}).science;
  const paused = settleResearch(world(s), P, "2016-01-01", "2016-03-01");
  assert.equal(paused.spent, 0);
  assert.equal(normalizeScience(paused.world.science).research[0].progress, 0);
});

test("a project that reaches 100% is a discovery that raises its field's stat and speeds the field", () => {
  const s = applyScienceOps(tree(), readScienceLines("[SCIENCE] research start | tech: Superconductors | lab: Caltech Annex"), { date: "2016-01-01" }).science;
  const done = settleResearch(world(s), P, "2016-01-01", "2016-03-31", { round: 4 });
  assert.equal(done.discovered.length, 1);
  assert.equal(done.discovered[0].name, "Superconductors");
  assert.equal(done.discovered[0].date, "2016-03-08");
  assert.equal(done.world.countryStats[P].customStats.physicsTech, 21);
  const after = normalizeScience(done.world.science);
  assert.equal(after.research.length, 0);
  assert.equal(after.discoveries[0].round, 4);
  assert.equal(techStatus(after, after.tree[1]), "available");
  const next = applyScienceOps(after, readScienceLines("[SCIENCE] research start | tech: Railgun Prototypes"), {}).science;
  assert.equal(paceOf(next, next.research[0], { world: done.world, player: P }).factors.momentum, 1.05);
  // The next skip is told of it, the Advisor too.
  assert.match(skipScienceBlock(after, { player: P, round: 5 }), /Breakthroughs New Republica made as the last period ended[^\n]*Superconductors \(Physics\)/);
  assert.doesNotMatch(skipScienceBlock(after, { player: P, round: 6 }), /Breakthroughs/);
  assert.match(advisorScienceBlock(after, { world: done.world, player: P, round: 5 }), /Breakthroughs at the end of the last time skip: Superconductors\./);
});

test("research whose needs are unmet, or that the money stat cannot pay for, stalls", () => {
  let s = applyScienceOps(tree(), readScienceLines("[SCIENCE] research start | tech: Railgun Prototypes"), {}).science;
  let out = settleResearch(world(s), P, "2016-01-01", "2016-02-01");
  assert.deepEqual(out.stalled, ["Railgun Prototypes"]);
  assert.equal(normalizeScience(out.world.science).research[0].stalled, true);
  s = applyScienceOps(tree(), readScienceLines("[SCIENCE] research start | tech: Superconductors"), {}).science;
  out = settleResearch(world(s, { strategicReserves: 10 }), P, "2016-01-01", "2016-02-01");
  assert.deepEqual(out.stalled, ["Superconductors"]);
  assert.equal(out.world.countryStats[P].customStats.strategicReserves, 10);
  // With no money stat, research is free.
  const free = withScienceSettings(s, { moneyStat: "" });
  assert.equal(settleResearch(world(free, { strategicReserves: 10 }), P, "2016-01-01", "2016-02-01").stalled.length, 0);
});

test("rivals, thefts both ways, labs and scientists come from the time skip; his own research never does", () => {
  const s = tree();
  const lines = [
    "rival add | country: Celestial Republic | name: Fusion Ignition | field: Physics",
    "steal | name: Fusion Ignition | from: Celestial Republic",
    "stolen | name: Superconductors | by: Eurasian Federation",
    "scientist update | name: Dr Mira Patel | status: defected",
    "research start | tech: Superconductors",
    "discovery add | name: Warp Drive",
  ];
  const filed = fileScienceReply(world(s), lines, { date: "2016-02-01", round: 2, public: true });
  const after = normalizeScience(filed.world.science);
  assert.deepEqual(after.rivals.map((r) => `${r.country}: ${r.name}${r.stolenFromUs ? " (ours)" : ""}`), ["Celestial Republic: Fusion Ignition", "Eurasian Federation: Superconductors (ours)"]);
  assert.equal(after.discoveries.length, 1);
  assert.equal(after.discoveries[0].stolenFrom, "Celestial Republic");
  assert.equal(after.scientists[0].status, "defected");
  assert.equal(after.research.length, 0);
  // A defected scientist no longer speeds his lab.
  const project = applyScienceOps(after, readScienceLines("[SCIENCE] research start | tech: Superconductors | lab: Caltech Annex"), {}).science;
  assert.equal(paceOf(project, project.research[0]).factors.lab, 1.2);
  assert.match(scienceUpdatesRule(P), /never write them/);
  const reply = fileScienceReply(world(s), "Done.\n[SCIENCE] lab add | name: Area 9 | secret: yes", { date: "2016-02-01" });
  assert.equal(reply.reply, "Done.");
  assert.doesNotMatch(skipScienceBlock(normalizeScience(reply.world.science), { player: P }), /Area 9/);
  assert.match(advisorScienceBlock(normalizeScience(reply.world.science), { player: P }), /Area 9/);
  assert.equal(withoutScienceLines("a\n[SCIENCE] x\nb"), "a\nb");
});

test("the panel's edits, the settings and the wiring", async () => {
  let s = withScienceRecord(emptyScience(), "tree", { name: "Antigravity", field: "Physics", tier: 4 });
  assert.ok(keepsScience({ science: s }));
  assert.ok(!keepsScience({ science: emptyScience() }));
  s = withScienceSettings(s, { costScale: 2, fields: [{ name: "Arcana", stat: "magic" }] });
  assert.equal(s.settings.fields[0].name, "Arcana");
  assert.equal(normalizeScience(s).tree[0].field, "Arcana");
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /settleResearch\(worldWithImpacts, player, normalizeString\(baseGame\.gameDate\), normalizeString\(nextGame\.gameDate\), \{ round: Number\(baseGame\?\.round\) \|\| 0 \}\)/);
  assert.match(gameplay, /fileScienceReply\(worldWithImpacts, normalizeArray\(result\.scienceUpdates\)\.map\(String\)/);
  assert.match(gameplay, /skipScienceBlock\(world\.science/);
  assert.equal((gameplay.match(/scienceUpdatesRule\(playerName\)/g) || []).length, 2);
  const schemas = await import("../Game/AI/gameplaySchemas.js").catch(() => null);
  assert.match(read("../Game/AI/gameplaySchemas.js"), /scienceUpdates: \{ type: "string"/);
  assert.match(gameplay, /withPlayerRecords\(settlingTool, variables\?\.playerRecords \|\| \{\}\)/);
  if (schemas) {
    const tool = { schema: { properties: { events: {} } } };
    assert.deepEqual(Object.keys(schemas.withPlayerRecords(tool, { science: true }).schema.properties), ["events", "scienceUpdates"]);
    assert.equal(schemas.withPlayerRecords(tool, {}), tool);
  }
  const { mergeSegmentPayloads } = await import("../Game/AI/jumpSegments.js");
  assert.equal(mergeSegmentPayloads([{ events: [], scienceUpdates: "rival add | country: X | name: Y" }]).scienceUpdates.length, 1);
  assert.match(read("../Game/AI/main.jsx"), /advisorScienceBlock\(worldData\?\.science/);
  assert.match(read("../Game/AI/householdFiling.js"), /fileScienceReply\(/);
  assert.match(read("./gameState.js"), /science: normalizeScience\(nextWorld\.science\)/);
  assert.match(read("../multiplayer/host/projection.js"), /"science",/);
  assert.match(read("../Game/GameUI/hudDock.js"), /"character", "science", "notifications"/);
});

// "is there any way to change the tech research to reflect the nation's tech score?" (HazePURPLEx, 2026-12-07). The
// save: New Republica at Physics 35, Biology 40, Chemistry 40; the nine other powers at about 25.
const ahead = (science, mine = { physicsTech: 35, biologyTech: 40, chemistryTech: 40 }) => ({
  science,
  countryStats: {
    [P]: { customStats: { strategicReserves: 1e9, ...mine } },
    "United States": { customStats: { physicsTech: 25, biologyTech: 25, chemistryTech: 25 } },
    "Celestial Republic": { customStats: { physicsTech: 27, biologyTech: 26, chemistryTech: 26 } },
  },
});

test("a field's score is a tier already known: never researched, and found for what needs it", () => {
  assert.deepEqual([0, 19, 20, 35, 40, 99, 100, null].map(knownTierOf), [0, 0, 1, 1, 2, 4, 5, 0]);
  assert.equal(KNOWN_TIER_STEP, 20);
  const s = tree();
  const w = ahead(s);
  const view = withKnownTechs(s, { world: w, player: P });
  assert.equal(techStatus(view, view.tree[0]), "known", "tier 1 Physics at 35");
  assert.equal(techStatus(view, view.tree[1]), "available", "its needs met by what is known");
  assert.equal(techStatus(withKnownTechs(s, { world: ahead(s, { physicsTech: 45 }), player: P }), view.tree[1]), "known");
  // A project on what is known is ended, and the known is never kept.
  const s2 = applyScienceOps(s, readScienceLines("[SCIENCE] research start | tech: Superconductors"), {}).science;
  const out = settleResearch(ahead(s2), P, "2016-01-01", "2016-02-01");
  assert.deepEqual(out.known, ["Superconductors"]);
  assert.equal(out.spent, 0);
  const kept = normalizeScience(out.world.science);
  assert.equal(kept.research.length, 0);
  assert.equal(kept.discoveries.length, 0);
  assert.equal(out.world.countryStats[P].customStats.physicsTech, 35, "no breakthrough, no rise");
});

test("research is faster the further ahead of the other powers' average, slower behind", () => {
  const s = applyScienceOps(tree(), readScienceLines("[SCIENCE] research start | tech: Railgun Prototypes"), {}).science;
  const pace = (physicsTech) => paceOf(s, s.research[0], { world: ahead(s, { physicsTech }), player: P }).factors.stat;
  assert.equal(pace(26), 1, "level with the others' average of 26");
  assert.equal(pace(35), 1.23);
  assert.equal(pace(100), 2.5, "no faster than that");
  assert.equal(pace(0), 0.5, "nor slower than that");
  const standing = fieldStanding(s, { world: ahead(s), player: P }).find((row) => row.name === "Physics");
  assert.deepEqual(standing, { name: "Physics", stat: "physicsTech", mine: 35, average: 26, best: { country: "Celestial Republic", value: 27 }, knownTier: 1 });
});

test("the time skip and the Advisor are told where the player stands, and that a rival behind is catching up", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const s = tree();
  const text = standingText(s, { world: ahead(s), player: P });
  assert.match(text, /Physics 35 \(best: Celestial Republic 27\); Biology 40 \(best: Celestial Republic 26\)/);
  assert.match(text, /New Republica is ahead of every other power in Physics \(by 8\), Biology \(by 14\), Chemistry \(by 14\)\. A rival's breakthrough there reaches what New Republica already has: tell it as catching up/);
  assert.match(text, /up to tier 1 in Physics, tier 2 in Biology, tier 2 in Chemistry: never an achievement or a breakthrough/);
  const skip = skipScienceBlock(s, { player: P, round: 3, world: ahead(s) });
  assert.match(skip, /Already known by its standing in the field \(not researched\): Superconductors \(Physics, tier 1\)/);
  assert.match(skip, /Where New Republica stands in each field/);
  assert.match(advisorScienceBlock(s, { world: ahead(s), player: P }), /Every 20 points of a field's score is a tier of it already known/);
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /skipScienceBlock\(world\.science, \{ player: playerName, round: Number\(game\?\.round\) \|\| 0, world \}\)/);
  assert.match(read("../Game/GameUI/science.jsx"), /techStatus\(view, tech\)/);
});

test("an Advisor's line written with commas is read field by field, and \"None\" is no requirement", () => {
  // As in the save of 2026-12-07.
  const [op] = readScienceLines("[SCIENCE] tech add | name: Super-Conductive Grids, field: Physics, tier: 1, requires: None, unlocks: Maglev Tank, description: Lossless power lines, the first step");
  assert.equal(op.fields.name, "Super-Conductive Grids");
  assert.equal(op.fields.field, "Physics");
  assert.equal(op.fields.tier, "1");
  assert.equal(op.fields.description, "Lossless power lines, the first step", "a comma before no field stays in the value");
  const s = applyScienceOps(emptyScience(), [op], {}).science;
  assert.deepEqual(s.tree[0].requires, []);
  assert.deepEqual(s.tree[0].unlocks, ["Maglev Tank"]);
  const [start] = readScienceLines("[SCIENCE] research start, tech: Super-Conductive Grids, lab: The Rose Collider, funding: standard");
  assert.deepEqual([start.kind, start.op, start.fields.tech, start.fields.lab, start.fields.funding], ["research", "start", "Super-Conductive Grids", "The Rose Collider", "standard"]);
  const withLab = applyScienceOps(s, readScienceLines("[SCIENCE] lab add | name: Rose Collider | field: Physics | quality: 45"), {}).science;
  const project = applyScienceOps(withLab, [start], {}).science.research[0];
  assert.equal(paceOf(withLab, project).factors.lab, 1.45, "\"The Rose Collider\" is the Rose Collider");
});

// "Can we add an option to automate it too?" (HazePURPLEx, 2026-12-07).
test("with research chosen automatically, each idle lab starts the next technology of its field, lowest tier first", async () => {
  const grown = applyScienceOps(tree(), readScienceLines([
    "[SCIENCE] tech add | name: Fusion Ignition | field: Physics | tier: 3 | requires: Railgun Prototypes",
    "[SCIENCE] tech add | name: Gene Repair | field: Biology | tier: 1",
    "[SCIENCE] lab add | name: Vitae Center | field: Biology | quality: 40",
  ].join("\n")), {}).science;
  // Off: nothing starts.
  assert.deepEqual(autoResearch(grown).started, []);
  assert.equal(settleResearch(ahead(grown), P, "2016-01-01", "2016-02-01").started.length, 0);
  // On: at Physics 35 Superconductors is known, so the Physics lab starts Railgun Prototypes; Biology at 40 knows
  // Gene Repair, so the Biology lab has nothing to start.
  const on = withScienceSettings(grown, { auto: true });
  const out = settleResearch(ahead(on), P, "2016-01-01", "2016-02-01");
  assert.deepEqual(out.started, [{ tech: "Railgun Prototypes", lab: "Caltech Annex" }]);
  const after = normalizeScience(out.world.science);
  assert.equal(after.research.length, 1);
  assert.ok(after.research[0].progress > 0, "and it moves from the period's first day");
  assert.equal(after.discoveries.length, 0, "the known is never kept");
  // A busy lab is left alone.
  assert.deepEqual(settleResearch(out.world, P, "2016-02-01", "2016-02-11").started, []);
  // Below the known tiers, the lowest tier is first.
  const low = settleResearch(world(on), P, "2016-01-01", "2016-01-02");
  assert.deepEqual(low.started.map((entry) => entry.tech), ["Superconductors", "Gene Repair"]);
  // No labs: one at a time.
  const bare = withScienceSettings(applyScienceOps(emptyScience(), readScienceLines("[SCIENCE] tech add | name: A | field: Physics | tier: 2\n[SCIENCE] tech add | name: B | field: Physics | tier: 1"), {}).science, { auto: true });
  assert.deepEqual(autoResearch(bare, { date: "2016-01-01" }).started, [{ tech: "B", lab: "" }]);
  // The Advisor is told, and the panel has the switch.
  assert.match(advisorScienceBlock(on, { world: ahead(on), player: P }), /The player has the game choose the research/);
  assert.doesNotMatch(advisorScienceBlock(grown, { world: ahead(grown), player: P }), /choose the research/);
  const { readFileSync } = await import("node:fs");
  assert.match(readFileSync(new URL("../Game/GameUI/science.jsx", import.meta.url), "utf8"), /withScienceSettings\(current, \{ auto: event\.target\.checked \}\)/);
});
