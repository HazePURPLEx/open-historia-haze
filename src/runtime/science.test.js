import test from "node:test";
import assert from "node:assert/strict";
import {
  advisorScienceBlock, applyScienceOps, daysLeft, emptyScience, fileScienceReply, keepsScience, lockedUnitTypes,
  normalizeScience, paceOf, readScienceLines, scienceUpdatesRule, settleResearch, skipScienceBlock, techStatus,
  withScienceRecord, withScienceSettings, withoutScienceLines, yearlyCostOf,
} from "./science.js";

const P = "New Republica";
const world = (science, stats = {}) => ({ science, countryStats: { [P]: { customStats: { strategicReserves: 1e9, physicsTech: 50, ...stats } } } });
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
  // Tier 1: 100% in 60 days, stat 50 is ×1, lab 20 + skill 10 is ×1.3, no discoveries yet ×1.
  assert.deepEqual(factors, { funding: 1, stat: 1, lab: 1.3, momentum: 1 });
  assert.equal(perDay, Math.round((100 / 60) * 1.3 * 1000) / 1000);
  assert.equal(yearlyCostOf(s, s.research[0]), 50e6);
  assert.equal(daysLeft(s, s.research[0], { world: w, player: P }), 47);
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
  assert.equal(done.discovered[0].date, "2016-02-17");
  assert.equal(done.world.countryStats[P].customStats.physicsTech, 52);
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
