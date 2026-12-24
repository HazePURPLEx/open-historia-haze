import test from "node:test";
import assert from "node:assert/strict";
import {
  advisorScienceBlock, applyScienceOps, daysLeft, emptyScience, fileScienceReply, keepsScience, lockedUnitTypes,
  normalizeScience, paceOf, readScienceLines, scienceUpdatesRule, settleResearch, skipScienceBlock, techStatus,
  withScienceRecord, withScienceSettings, withoutScienceLines, yearlyCostOf,
  fieldStanding, knownTierOf, standingText, withKnownTechs, KNOWN_TIER_STEP, autoResearch,
  heldSheet, holdRivals, tierScoreOf,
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
  assert.match(gameplay, /settleResearch\(worldWithImpacts, player, normalizeString\(baseGame\.gameDate\), normalizeString\(nextGame\.gameDate\), \{ round: Number\(baseGame\?\.round\) \|\| 0, bounds \}\)/);
  assert.match(gameplay, /fileScienceReply\(worldWithImpacts, scienceLines/);
  assert.match(gameplay, /skipScienceBlock\(world\.science/);
  assert.equal((gameplay.match(/scienceUpdatesRule\(playerName, \{ shield: normalizeScience\(world\.science\)\.settings\.shield \}\)/g) || []).length, 2);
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
  assert.match(read("../Game/GameUI/hudDock.js"), /"business", "power", "plan", "science", "notifications"/);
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
  assert.equal(pace(100), 2.85, "past 100 it keeps getting faster");
  assert.equal(pace(250), 5, "no faster than that");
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
  assert.match(advisorScienceBlock(s, { world: ahead(s), player: P }), /A field's score knows tier 1 at 20 and one more tier every 20 points/);
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /skipScienceBlock\(world\.science, \{ player: playerName, round: Number\(game\?\.round\) \|\| 0, world, describe: statDescriber\(stats\.statSheetDefinition\) \}\)/);
  assert.match(read("../Game/GameUI/science/ScienceScreen.jsx"), /techStatus\(view, tech\)/);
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
  assert.match(readFileSync(new URL("../Game/GameUI/science/WorkingOn.jsx", import.meta.url), "utf8"), /const on = event\.target\.checked; void write\(\(s\) => withScienceSettings\(s, \{ auto: on \}\)\)/);
});

// "Fusion is NOWHERE near in the real world and the republica already has fusion" (HazePURPLEx, 2026-12-07). The
// scenario's Physics: 25 the world of 2016, 35 commercial fusion, 45 fusion rockets.
const PHYSICS_SCALE = "Energy on a far-future scale: 25 the world of 2016, 35 commercial fusion, 45 fusion rockets.";
const ladder = (science) => withScienceSettings(science, { tierFrom: 35, tierStep: 10 });

test("the ladder of known tiers is the scenario's own, and the story reads the gap on its scale", () => {
  assert.deepEqual([24, 34, 35, 44, 45, 75, 100, 200].map((score) => knownTierOf(score, { tierFrom: 35, tierStep: 10 })), [0, 0, 1, 1, 2, 5, 7, 10]);
  assert.deepEqual([1, 2, 5].map((tier) => tierScoreOf(tier, { tierFrom: 35, tierStep: 10 })), [35, 45, 75]);
  const s = ladder(applyScienceOps(emptyScience(), readScienceLines([
    "[SCIENCE] tech add | name: Commercial Fusion | field: Physics | tier: 1",
    "[SCIENCE] tech add | name: Fusion Rockets | field: Physics | tier: 2 | requires: Commercial Fusion",
  ].join("\n")), {}).science);
  const view = withKnownTechs(s, { world: ahead(s), player: P });
  assert.equal(techStatus(view, view.tree[0]), "known", "Republica at 35 has commercial fusion");
  assert.equal(techStatus(view, view.tree[1]), "available");
  // Pace: two tiers of this ladder (20 points) ahead of the average is twice as fast.
  const going = applyScienceOps(s, readScienceLines("[SCIENCE] research start | tech: Fusion Rockets"), {}).science;
  assert.equal(paceOf(going, going.research[0], { world: ahead(going), player: P }).factors.stat, 1.45);
  const text = standingText(s, { world: ahead(s), player: P, describe: (key) => (key === "physicsTech" ? PHYSICS_SCALE : "") });
  assert.match(text, /What those scores mean, on this scenario's own scale \(read every gap on it, never as a few points\): Physics: Energy on a far-future scale: 25 the world of 2016, 35 commercial fusion/);
  assert.match(advisorScienceBlock(s, { world: ahead(s), player: P }), /A field's score knows tier 1 at 35 and one more tier every 10 points/);
});

test("the tech shield: no theft, no rival rising past where it stood, but by what is shared", () => {
  const s = withScienceSettings(ladder(tree()), { shield: true });
  // A theft the story writes is refused.
  const filed = fileScienceReply(ahead(s), ["stolen | name: Superconductors | by: Celestial Republic", "rival add | country: Celestial Republic | name: Better Batteries | field: Physics"], { date: "2016-02-01", public: true, player: P });
  const after = normalizeScience(filed.world.science);
  assert.equal(after.rivals.some((rival) => rival.stolenFromUs), false);
  assert.ok(filed.notes.some((note) => /cannot steal Superconductors through the tech shield/.test(note)));
  assert.equal(after.rivals.length, 1, "their own breakthroughs are still told");
  // The first skip holds each other power where it stands; then it never rises past that.
  const first = holdRivals(ahead(s), P);
  assert.deepEqual(normalizeScience(first.world.science).held["Celestial Republic"], { physicsTech: 27, biologyTech: 26, chemistryTech: 26 });
  assert.equal(normalizeScience(first.world.science).held[P], undefined, "the player is never held");
  // A field the player does not lead is left free: the United States at Space 20 against Republica's 5.
  const space = withScienceSettings(s, { fields: [{ name: "Physics", stat: "physicsTech" }, { name: "Space", stat: "spaceReach" }] });
  const spaceWorld = ahead(space, { physicsTech: 35, spaceReach: 5 });
  spaceWorld.countryStats["United States"].customStats.spaceReach = 20;
  const spaceHeld = holdRivals(spaceWorld, P);
  assert.deepEqual(normalizeScience(spaceHeld.world.science).held["United States"], { physicsTech: 25 });
  spaceHeld.world.countryStats["United States"].customStats.spaceReach = 26;
  assert.equal(holdRivals(spaceHeld.world, P).world.countryStats["United States"].customStats.spaceReach, 26);
  const climbed = { ...first.world, countryStats: { ...first.world.countryStats, "Celestial Republic": { customStats: { physicsTech: 31, biologyTech: 24, chemistryTech: 26 } } } };
  const second = holdRivals(climbed, P);
  assert.deepEqual(second.world.countryStats["Celestial Republic"].customStats, { physicsTech: 27, biologyTech: 24, chemistryTech: 26 }, "held, and free to fall");
  assert.deepEqual(second.held, [{ country: "Celestial Republic", stat: "physicsTech", from: 31, to: 27 }]);
  // Every stats write of another power is held the same way.
  assert.equal(heldSheet(first.world, "", "Celestial Republic", { customStats: { physicsTech: 40 } }).customStats.physicsTech, 27);
  // Off: nothing is held.
  const off = withScienceSettings(s, { shield: false });
  assert.equal(heldSheet({ ...first.world, science: off }, P, "Celestial Republic", { customStats: { physicsTech: 40 } }).customStats.physicsTech, 40);
  // The story is told, the rules for the story too.
  assert.match(standingText(s, { world: ahead(s), player: P }), /New Republica's technology is SHIELDED: no power can spy on it, steal it or catch up with it\..*New Republica has shared nothing\./);
  assert.doesNotMatch(scienceUpdatesRule(P, { shield: true }), /a power steal one of/);
  assert.match(scienceUpdatesRule(P, { shield: true }), /never write a stolen line/);
});

test("sharing lifts that power to the technology's tier and holds it there; the player's power manifests technology", () => {
  const s = withScienceSettings(ladder(tree()), { shield: true });
  const held = holdRivals(ahead(s), P).world;
  // Railgun Prototypes is tier 2: on this ladder, 45.
  const shared = fileScienceReply(held, "[SCIENCE] share | name: Railgun Prototypes | with: United States", { date: "2016-02-01", player: P });
  const usa = shared.world.countryStats["United States"].customStats;
  assert.equal(usa.physicsTech, 45);
  assert.equal(normalizeScience(shared.world.science).held["United States"].physicsTech, 45);
  assert.equal(holdRivals(shared.world, P).world.countryStats["United States"].customStats.physicsTech, 45, "kept");
  assert.deepEqual(normalizeScience(shared.world.science).shared.map((gift) => [gift.country, gift.name, gift.tier]), [["United States", "Railgun Prototypes", 2]]);
  // Stopped: no more is given, and what was learned is kept.
  const stopped = fileScienceReply(shared.world, "[SCIENCE] unshare | name: Railgun Prototypes | with: United States", { player: P });
  assert.equal(normalizeScience(stopped.world.science).shared.length, 0);
  assert.equal(holdRivals(stopped.world, P).world.countryStats["United States"].customStats.physicsTech, 45);
  // A time skip can neither share nor manifest.
  assert.equal(fileScienceReply(held, ["share | name: Railgun Prototypes | with: United States"], { public: true, player: P }).changed, false);
  // Manifested: discovered at once, its field raised as a discovery raises it, and told as made real.
  const made = fileScienceReply(held, "[SCIENCE] manifest | name: Railgun Prototypes", { date: "2016-02-02", round: 4, player: P });
  const found = normalizeScience(made.world.science).discoveries[0];
  assert.deepEqual([found.name, found.manifested, found.tier], ["Railgun Prototypes", true, 2]);
  assert.equal(made.world.countryStats[P].customStats.physicsTech, 38, "35 and a tier 2 discovery's 3");
  // Told to the very next skip, of the same round, as on no timeline yet, for it to write; not again after (the review
  // of 2026-12-07: it was told one skip late, as research already on the timeline).
  const nextSkip = skipScienceBlock(made.world.science, { player: P, round: 4, world: made.world });
  assert.match(nextSkip, /Made real at once by New Republica's own power since the last period, with no research at all, and on no timeline yet: Railgun Prototypes \(Physics\)\. Write an event of this period showing each one appear/);
  assert.doesNotMatch(nextSkip, /Breakthroughs New Republica made as the last period ended/);
  assert.doesNotMatch(skipScienceBlock(made.world.science, { player: P, round: 5, world: made.world }), /Made real at once|Breakthroughs New Republica made/);
  assert.match(advisorScienceBlock(s, { world: ahead(s), player: P }), /share \(name, with: the country he gives it to\)[^"]*manifest \(name, field, tier\)/);
});

test("the shield is kept wherever another power's stats are written", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /const shielded = holdRivals\(worldWithImpacts, player\);/);
  assert.match(gameplay, /sheet = heldSheet\(latestWorld, normalizeString\(latest\.game\?\.country\), name, sheet\);/);
  assert.match(gameplay, /const sheet = heldSheet\(worldAtStart, normalizeString\(bundle\.game\?\.country\), statCode, mergeCountryStatPatch\(/);
  assert.match(read("../Game/AI/countryStatsWorker.js"), /const shieldedSheet = heldSheet\(world, "", country, mergedSheet\);/);
  assert.match(read("../Game/AI/householdFiling.js"), /fileScienceReply\(sheet\.world, sheet\.reply, \{ date, round: Number\(game\?\.round\) \|\| 0, player, bounds \}\)/);
  assert.match(read("../Game/GameUI/science/ScienceScreen.jsx"), /const on = event\.target\.checked; void write\(\(s\) => withScienceSettings\(s, \{ shield: on \}\)\)/);
});

// "Know why i cant click this?" (HazePURPLEx, 2026-12-07): the switches read the box inside the save, which runs
// later, after the screen had put the box back to its saved state, so every click saved "off". They read it on the click.
test("the panel's switches read the box when it is clicked, never inside the save that runs later", async () => {
  const { readFileSync } = await import("node:fs");
  for (const file of ["ScienceScreen.jsx", "WorkingOn.jsx"]) assert.doesNotMatch(readFileSync(new URL(`../Game/GameUI/science/${file}`, import.meta.url), "utf8"), /write\(\([a-z]+\) => [^\n]*event\.target/, file);
});

test("the panels read a choice when it is made, not when the world's queue gets to it", async () => {
  const { readFileSync } = await import("node:fs");
  for (const file of ["../Game/GameUI/science.jsx", "../Game/GameUI/science/ScienceScreen.jsx", "../Game/GameUI/science/WorkingOn.jsx", "../Game/GameUI/household.jsx", "../Game/GameUI/people/PeopleScreen.jsx", "../Game/GameUI/people/PersonPage.jsx", "../Game/GameUI/character.jsx", "../Game/GameUI/laws.jsx"]) {
    const source = readFileSync(new URL(file, import.meta.url), "utf8");
    assert.doesNotMatch(source, /write\(\([a-z]+\) => [^\n]*event\.target/, file);
  }
});

test("the Advisor is told the scenario's unit types, the only names a technology may unlock", async () => {
  const { advisorScienceBlock } = await import("./science.js");
  const told = advisorScienceBlock({}, { world: { unitTypes: [{ name: "ATLAS War Robots" }, { name: "Strike Drone Swarm" }] }, player: "New Republica" });
  assert.match(told, /the only names a technology's unlocks may give[^\n]*: ATLAS War Robots, Strike Drone Swarm\./);
  assert.match(advisorScienceBlock({}, { world: {}, player: "P" }), /no unit types of its own: leave every technology's unlocks empty/);
});

test("a technology's effects move the player's stats once, when it is discovered, within the stats' ranges", async () => {
  const { settleResearch, parseEffects, normalizeScience, scienceSheetText, applyScienceOps, readScienceLines } = await import("./science.js");
  assert.deepEqual(parseEffects("industrialCapacity +10, publicHealth: -5, nonsense, x 0"), [{ stat: "industrialCapacity", change: 10 }, { stat: "publicHealth", change: -5 }]);
  const science = normalizeScience({
    settings: { moneyStat: "", fields: [{ name: "Engineering", stat: "" }] },
    tree: [{ name: "Arcology", field: "Engineering", tier: 1, effects: "industrialCapacity +10, housing +30, nowhere +5", description: "Cities in one tower." }],
    research: [{ tech: "Arcology", funding: "crash", progress: 99 }],
  });
  const world = { science, countryStats: { P: { customStats: { industrialCapacity: 50, housing: 80 } } } };
  const done = settleResearch(world, "P", "2016-01-01", "2016-01-08", { round: 3, bounds: { housing: [0, 100] } });
  assert.deepEqual(done.world.countryStats.P.customStats, { industrialCapacity: 60, housing: 100 });
  assert.deepEqual(done.discovered[0].effects, [{ stat: "industrialCapacity", change: 10 }, { stat: "housing", change: 20 }]);
  assert.equal(done.discovered[0].description, "Cities in one tower.");
  // The story is told what the discovery lets the player do.
  assert.match(scienceSheetText(done.world.science, { world: done.world, player: "P" }), /What its discoveries let it do now[^\n]*Arcology: Cities in one tower\./);
  // The Advisor writes effects on a tech line.
  const filed = applyScienceOps(normalizeScience({}), readScienceLines("[SCIENCE] tech add | name: Fusion | field: Physics | tier: 4 | effects: industrialCapacity +12, publicHealth +4"), {});
  assert.deepEqual((filed.science ?? filed).tree[0].effects, [{ stat: "industrialCapacity", change: 12 }, { stat: "publicHealth", change: 4 }]);
});

test("each breakthrough is put on the timeline by the game itself", async () => {
  const { readFileSync } = await import("node:fs");
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /scienceBreakthroughs = settled\.discovered\.map/);
  assert.match(gameplay, /id: `science-\$\{nextGame\.round\}-/);
  assert.match(gameplay, /source: "science"/);
  assert.match(gameplay, /tags: \[breakthroughTag\(found\)\],/);
});

// The review of 2026-12-07: tagged "Science", which no event may carry, the events lost their tag.
test("a breakthrough's event carries one of the six tags, and keeps it", async () => {
  const { breakthroughTag } = await import("./science.js");
  const { normalizeEventEntry } = await import("./gameState.js");
  assert.equal(breakthroughTag({ effects: [{ stat: "military.technology", change: 5 }], unlocks: [] }), "Military");
  assert.equal(breakthroughTag({ effects: [], unlocks: ["Railgun Battery"] }), "Military");
  assert.equal(breakthroughTag({ effects: [{ stat: "economy.gdpGrowth", change: 1 }], unlocks: [] }), "Economy");
  assert.equal(breakthroughTag({}), "Economy");
  for (const tag of ["Military", "Economy"]) {
    const event = normalizeEventEntry({ id: "science-3-loom", date: "2016-02-01", title: "T", description: "D", kind: "world", importance: "minor", source: "science", tags: [tag] }, 0);
    assert.deepEqual(event.tags, [tag]);
  }
});

test("a discovery's boost stops at the stat sheet's maximum, which may be past 100", async () => {
  const { settleResearch, normalizeScience, statBoundsFrom, fileScienceReply } = await import("./science.js");
  assert.deepEqual(statBoundsFrom([{ key: "physicsTech", minimum: 0, maximum: 200 }, { key: "strategicReserves", minimum: 0, maximum: null }]), { physicsTech: [0, 200], strategicReserves: [0, Infinity] });
  const science = normalizeScience({
    settings: { moneyStat: "", boost: [2, 3, 4, 5, 6], fields: [{ name: "Physics", stat: "physicsTech" }] },
    tree: [{ name: "Spacetime Loom", field: "Physics", tier: 5 }],
    research: [{ tech: "Spacetime Loom", funding: "crash", progress: 99.9 }],
  });
  const world = { science, countryStats: { P: { customStats: { physicsTech: 99 } } } };
  assert.equal(settleResearch(world, "P", "2016-01-01", "2016-01-08", { bounds: { physicsTech: [0, 200] } }).world.countryStats.P.customStats.physicsTech, 105);
  // With no sheet given, 100 as before.
  assert.equal(settleResearch(world, "P", "2016-01-01", "2016-01-08").world.countryStats.P.customStats.physicsTech, 100);
  // A technology made real at once by the Advisor's manifest line honours the sheet too.
  const manifested = fileScienceReply({ science: normalizeScience({ settings: { fields: [{ name: "Physics", stat: "physicsTech" }] } }), countryStats: { P: { customStats: { physicsTech: 99 } } } },
    "[SCIENCE] manifest | name: Loom | field: Physics | tier: 5", { player: "P", bounds: { physicsTech: [0, 200] } });
  assert.equal(manifested.world.countryStats.P.customStats.physicsTech, 105);
});

test("ten tiers, and effects on the game's own figures: forces, growth, autonomy, stability", async () => {
  const { settleResearch, normalizeScience, withTechEffects, effectWords, TIERS, knownTierOf, fileScienceReply } = await import("./science.js");
  assert.equal(TIERS.length, 10);
  assert.equal(knownTierOf(200), 10);
  const science = normalizeScience({
    settings: { moneyStat: "", baseDays: [60, 120, 240, 480, 900], fields: [{ name: "Physics", stat: "physicsTech" }] },
    tree: [{ name: "Warp Field", field: "Physics", tier: 8, effects: "military.technology +15, economy.gdpGrowth +2, population.annualGrowthRate +0.5, stability +5, indices.energyAutonomy +30, physicsTech +4" }],
    research: [{ tech: "Warp Field", funding: "crash", progress: 99.99 }],
  });
  // An old save's five-tier settings are filled out from the defaults.
  assert.equal(science.settings.baseDays.length, 10);
  assert.equal(science.settings.baseDays[7], 2400);
  const world = { science, polityOverrides: { P: { military: { technology: 70 } } }, countryStats: { P: { stability: 80, economy: { gdpGrowth: 5 }, population: { annualGrowthRate: 1 }, indices: { energyAutonomy: 90 }, customStats: { physicsTech: 150 } } } };
  const done = settleResearch(world, "P", "2016-01-01", "2016-01-08", { bounds: { physicsTech: [0, 200] } });
  const sheet = done.world.countryStats.P;
  assert.equal(sheet.military.technology, 85, "from the author's 70");
  assert.equal(sheet.economy.gdpGrowth, 7);
  assert.equal(sheet.population.annualGrowthRate, 1.5);
  assert.equal(sheet.stability, 85);
  assert.equal(sheet.indices.energyAutonomy, 100, "kept within its range");
  assert.equal(sheet.customStats.physicsTech, 166, "150, the tier 8 boost of 12, and +4");
  assert.match(effectWords(done.discovered[0].effects), /military technology \+15, yearly economic growth \+2, yearly population growth \+0\.5, stability \+5, energy autonomy \+10, physics tech \+4/);
  // A technology made real at once does the same.
  const manifested = fileScienceReply({ ...world, science: normalizeScience({ ...science, research: [] }) }, "[SCIENCE] manifest | name: Warp Field | field: Physics | tier: 8", { player: "P", bounds: { physicsTech: [0, 200] } });
  assert.equal(manifested.world.countryStats.P.military.technology, 85);
  assert.deepEqual(withTechEffects({}, [{ stat: "nowhere", change: 5 }]).applied, []);
});

// "3" (HazePURPLEx, 2026-12-07): an effect on one of the game's own figures that the sheet does not hold set it from 0
// ("indices.energyAutonomy +5" made a sheet without the index 5%, "stability +5" a sheet without stability 5). Only a
// figure the sheet holds is moved; a military one starts from the author's or 50, as before.
test("a technology's effect moves only a figure the sheet holds", async () => {
  const { withTechEffects, parseEffects, nativeFiguresOn } = await import("./science.js");
  const bare = { customStats: { physicsTech: 35 } };
  const out = withTechEffects(bare, parseEffects("indices.energyAutonomy +5, stability +5, economy.gdpGrowth +1, military.technology +10, physicsTech +5, nowhere +3"), { world: {}, player: "X" });
  assert.equal(out.sheet.indices, undefined);
  assert.equal(out.sheet.stability, undefined);
  assert.equal(out.sheet.economy, undefined);
  assert.equal(out.sheet.military.technology, 60, "military from 50");
  assert.equal(out.sheet.customStats.physicsTech, 40);
  assert.deepEqual(out.missing, ["indices.energyAutonomy", "stability", "economy.gdpGrowth", "nowhere"]);
  const held = withTechEffects({ stability: 70, indices: { energyAutonomy: 40 }, economy: { gdpGrowth: 2 } }, parseEffects("indices.energyAutonomy +5, stability +5, economy.gdpGrowth +1"), {});
  assert.deepEqual([held.sheet.indices.energyAutonomy, held.sheet.stability, held.sheet.economy.gdpGrowth, held.missing], [45, 75, 3, []]);
  // The Advisor is offered only what the sheet holds.
  assert.ok(nativeFiguresOn(bare).every((key) => key.startsWith("military.")));
  assert.ok(nativeFiguresOn({ stability: 0 }).includes("stability"), "a zero is held");
  const s = withScienceSettings(tree(), {});
  const block = advisorScienceBlock(s, { world: { countryStats: { [P]: bare } }, player: P });
  assert.doesNotMatch(block, /indices\.energyAutonomy \(/);
  assert.match(block, /military\.technology \(/);
  assert.match(block, /a figure his sheet does not hold yet is not moved by an effect/);
});

// "fix 4" (HazePURPLEx, 2026-12-07): a stat the sheet gave no minimum was kept from going below 0 by an effect, where
// the stats engine itself sets no floor.
test("an effect may take a stat the sheet gives no minimum below 0; a stat with one stops at it", async () => {
  const { statBoundsFrom, withTechEffects, parseEffects } = await import("./science.js");
  const bounds = statBoundsFrom([{ key: "budgetSurplus" }, { key: "publicOrder", minimum: 0, maximum: 100 }, { key: "debt", minimum: null, maximum: 50 }]);
  assert.deepEqual(bounds, { budgetSurplus: [-Infinity, Infinity], publicOrder: [0, 100], debt: [-Infinity, 50] });
  const out = withTechEffects({ customStats: { budgetSurplus: 5, publicOrder: 5 } }, parseEffects("budgetSurplus -20, publicOrder -20"), { bounds });
  assert.deepEqual(out.sheet.customStats, { budgetSurplus: -15, publicOrder: 0 });
  // With no sheet to read at all, a stat still stops at 0.
  assert.equal(withTechEffects({ customStats: { budgetSurplus: 5 } }, parseEffects("budgetSurplus -20"), {}).sheet.customStats.budgetSurplus, 0);
});

test("line-by-line review: effects written in words, free research, a standing told without a ceiling of 100", async () => {
  const { parseEffects, normalizeScience, standingText } = await import("./science.js");
  assert.deepEqual(parseEffects("industrial capacity +10, military technology +15, yearly economic growth +2, housing: +5"), [
    { stat: "industrialCapacity", change: 10 }, { stat: "military.technology", change: 15 }, { stat: "economy.gdpGrowth", change: 2 }, { stat: "housing", change: 5 },
  ]);
  assert.equal(normalizeScience({ settings: { costScale: 0 } }).settings.costScale, 0);
  assert.equal(normalizeScience({ settings: {} }).settings.costScale, 1);
  const told = standingText({}, { world: { countryStats: { P: { customStats: { physicsTech: 150 } }, Q: { customStats: { physicsTech: 30 } } } }, player: "P" });
  assert.doesNotMatch(told, /out of 100/);
});

test("an effect written as the sheet's path to a scenario stat moves that stat", async () => {
  const { normalizeScience, withTechEffects, parseEffects } = await import("./science.js");
  assert.deepEqual(parseEffects([{ stat: "customStats.industrialCapacity", change: 5 }, { stat: "military.technology", change: 2 }]), [{ stat: "industrialCapacity", change: 5 }, { stat: "military.technology", change: 2 }]);
  const s = normalizeScience({ tree: [{ name: "Commercial Fusion", field: "Physics", tier: 2, effects: [{ stat: "customStats.industrialCapacity", change: 5 }] }] });
  const moved = withTechEffects({ customStats: { industrialCapacity: 40 } }, s.tree[0].effects);
  assert.deepEqual(moved.missing, []);
  assert.equal(moved.sheet.customStats.industrialCapacity, 45);
});

test("tiers from grantedFrom up are never researched, only granted", async () => {
  const { normalizeScience, autoResearch, fileScienceReply, onlyGranted } = await import("./science.js");
  const tree = [
    { name: "Fusion", field: "Physics", tier: 5 },
    { name: "Tachyons", field: "Physics", tier: 6, requires: [] },
  ];
  const s = normalizeScience({ tree, settings: { auto: true, grantedFrom: 6 }, discoveries: [{ name: "Fusion", field: "Physics", tier: 5 }] });
  assert.equal(onlyGranted(s, s.tree[1]), true);
  assert.equal(onlyGranted(s, s.tree[0]), false);
  assert.deepEqual(autoResearch(s).started, [], "auto never starts one");
  const world = { science: s };
  const asked = fileScienceReply(world, ["research add | name: Tachyons"], { date: "2016-02-01" });
  assert.equal(normalizeScience(asked.world.science).research.length, 0);
  assert.match(asked.notes.join(" "), /only the player grants it/);
  const granted = fileScienceReply(world, ["manifest | name: Tachyons"], { date: "2016-02-01" });
  assert.ok(normalizeScience(granted.world.science).discoveries.some((entry) => entry.name === "Tachyons" && entry.manifested));
  assert.equal(normalizeScience({}).settings.grantedFrom, 11, "off unless set");
});

// Review, 2026-12-10: the lines as the Advisor and the skip also write them.
test("plural kinds, stop and pause words, funding and tier as written, effects split by commas", () => {
  let s = tree();
  s = applyScienceOps(s, readScienceLines([
    "[SCIENCE] labs add | name: Rose Lab | field: Quantum Physics",
    "[SCIENCE] research start | tech: Superconductors | lab: Rose Lab | funding: Crash program",
    "[SCIENCE] tech add | name: Fusion Grid, field: Physics, tier: Tier 4, effects: stability +5, industrialCapacity +10",
  ].join("\n")), { date: "2016-01-01" }).science;
  assert.equal(s.labs.find((lab) => lab.name === "Rose Lab").field, "Physics");
  assert.equal(s.research[0].funding, "crash");
  const grid = s.tree.find((tech) => tech.name === "Fusion Grid");
  assert.deepEqual([grid.tier, grid.effects.length], [4, 2]);
  s = applyScienceOps(s, readScienceLines("[SCIENCE] research pause | tech: Superconductors")).science;
  assert.equal(s.research[0].funding, "paused");
  s = applyScienceOps(s, readScienceLines("[SCIENCE] research resume | tech: Superconductors")).science;
  assert.equal(s.research[0].funding, "standard");
  s = applyScienceOps(s, readScienceLines("[SCIENCE] research cancel | tech: Superconductors")).science;
  assert.equal(s.research.length, 0);
  // A field none of his is: said, and a lab keeps none.
  const odd = applyScienceOps(s, readScienceLines("[SCIENCE] lab add | name: Odd Lab | field: Astrology"));
  assert.equal(odd.science.labs.find((lab) => lab.name === "Odd Lab").field, "");
  assert.match(odd.notes[0], /"Astrology" is not one of the fields/);
});

test("a time skip's bulleted rows are read, and it makes no secret lab", () => {
  const filed = fileScienceReply(world(tree()), ["- lab add | name: Open Lab | location: Reno", "1. lab add | name: Hidden Lab | secret: yes", "**scientist add** | name: Dr Vex"], { public: true, player: P });
  const s = normalizeScience(filed.world.science);
  assert.deepEqual(s.labs.map((lab) => lab.name), ["Caltech Annex", "Open Lab"]);
  assert.ok(s.scientists.some((person) => person.name === "Dr Vex"));
});

test("a person's research is paid from his own record, and his studies move his own stats", async () => {
  const { settleResearch } = await import("./science.js");
  const world = {
    person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency" }, { key: "suspicion", label: "Suspicion", kind: "index", minimum: 0, maximum: 100 }], values: { fortune: 50000, suspicion: 30 } },
    countryStats: { "Alex Carter": { customStats: {} } },
    science: {
      tree: [{ name: "Clean Money", field: "Money", tier: 1, effects: [{ stat: "suspicion", change: -10 }] }],
      research: [{ tech: "Clean Money", funding: "standard", progress: 0 }],
      settings: { moneyStat: "fortune", costScale: 0.0002, baseDays: [45, 90, 180, 365, 600, 1300, 1800, 2400, 3100, 4000], fields: [{ name: "Money", stat: "" }], tierFrom: 100, tierStep: 100, grantedFrom: 6, auto: false },
    },
  };
  const done = settleResearch(world, "Alex Carter", "2016-01-01", "2016-04-01");
  assert.deepEqual(done.discovered.map((found) => found.name), ["Clean Money"]);
  assert.ok(done.spent > 0);
  assert.equal(done.world.person.values.fortune, Math.round(50000 - done.spent), "held to the stat's own decimals");
  assert.equal(done.world.person.values.suspicion, 20);
  assert.equal("fortune" in done.world.countryStats["Alex Carter"].customStats, false);
});

// "fix the scientist" (HazePURPLEx, 2026-12-11): a player who is one person trained himself; a country has scientists.
test("a breakthrough's event names a country's scientists, and a person as having done it himself", async () => {
  const { breakthroughLead } = await import("./science.js");
  const found = { player: "Zandar Zandarian", name: "Basic Fitness", tier: 1, field: "Body" };
  assert.equal(breakthroughLead(found, { person: true }), "Zandar Zandarian completed Basic Fitness, a tier 1 advance in Body.");
  assert.equal(breakthroughLead({ ...found, player: "France", field: "Physics" }), "France's scientists completed Basic Fitness, a tier 1 advance in Physics.");
  const { readFileSync } = await import("node:fs");
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /breakthroughLead\(found, \{ person: playerIsPerson\(nextWorld, found\.player\) \}\)/);
});

// "Why are the prices so weird" (HazePURPLEx, 2026-12-11): research paid from his Fortune showed nowhere on his sheet.
test("research paid from his own Fortune is entered on his Character sheet's ledger", async () => {
  const { settleResearch } = await import("./science.js");
  const { noteResearchPaid, normalizeCharacter } = await import("./character.js");
  const world = {
    person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency" }], values: { fortune: 5000 } },
    countryStats: { Zandar: { customStats: {} } },
    science: {
      tree: [{ name: "Basic Fitness", field: "Body", tier: 1 }],
      research: [{ tech: "Basic Fitness", funding: "standard", progress: 0 }],
      settings: { moneyStat: "fortune", costScale: 0.00005, baseDays: [300, 600, 900, 1200, 1500, 1800, 2100, 2400, 3100, 4000], fields: [{ name: "Body", stat: "" }], grantedFrom: 6, auto: false },
    },
  };
  const done = settleResearch(world, "Zandar", "2016-01-01", "2016-01-08");
  assert.equal(done.own, true);
  assert.equal(done.days, 7);
  assert.ok(done.spent > 0);
  const noted = noteResearchPaid(done.world, done.spent, "2016-01-08", done.days);
  assert.deepEqual(normalizeCharacter(noted.character).ledger.map(({ date, text, amount }) => ({ date, text, amount })), [{ date: "2016-01-08", text: "Research, 7 days", amount: -done.spent }]);
  assert.equal(noteResearchPaid(done.world, 0, "2016-01-08"), done.world, "nothing paid, nothing entered");
  // A country's research is paid from its sheet, never his: no ledger line.
  const country = settleResearch({ ...world, person: undefined, countryStats: { Zandar: { customStats: { fortune: 5000 } } } }, "Zandar", "2016-01-01", "2016-01-08");
  assert.equal(country.own, false);
  const { readFileSync } = await import("node:fs");
  assert.match(readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8"), /settled\.own \? noteResearchPaid\(settled\.world, settled\.spent, normalizeString\(nextGame\.gameDate\), settled\.days\) : settled\.world/);
});

// "fitness, intellect, charm, business, ring control … Fix the code" (HazePURPLEx, 2026-12-11): a field linked to one of
// his own stats sets his pace by it and raises it with each advance, as a country's field stat does on its sheet.
test("a person's field stat on his own record sets his pace and rises with each advance", async () => {
  const { settleResearch, paceOf, fieldStanding } = await import("./science.js");
  const world = (fitness) => ({
    person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency" }, { key: "fitness", label: "Fitness", kind: "index", minimum: 0, maximum: 100 }, { key: "stress", label: "Stress", kind: "index", minimum: 0, maximum: 100 }], values: { fortune: 50000, fitness, stress: 30 } },
    countryStats: { Zandar: { customStats: {} }, France: { customStats: {} } },
    science: {
      tree: [{ name: "Basic Fitness", field: "Body", tier: 1, effects: [{ stat: "stress", change: -5 }] }],
      research: [{ tech: "Basic Fitness", funding: "standard", progress: 0 }],
      settings: { moneyStat: "fortune", costScale: 0.00005, baseDays: [30, 75, 150, 300, 540, 1300, 1800, 2400, 3100, 4000], fields: [{ name: "Body", stat: "fitness" }], tierFrom: 100, tierStep: 100, grantedFrom: 6, auto: false },
    },
  });
  const project = { tech: "Basic Fitness", funding: "standard", progress: 0 };
  const weak = paceOf(world(20).science, project, { world: world(20), player: "Zandar" });
  const fit = paceOf(world(80).science, project, { world: world(80), player: "Zandar" });
  assert.equal(weak.factors.stat, 0.7);
  assert.equal(fit.factors.stat, 1.3);
  assert.equal(fieldStanding(world(20).science, { world: world(20), player: "Zandar" })[0].mine, 20);
  const done = settleResearch(world(50), "Zandar", "2016-01-01", "2016-03-01");
  assert.deepEqual(done.discovered.map((found) => [found.name, found.boost]), [["Basic Fitness", 2]]);
  assert.equal(done.world.person.values.fitness, 52, "his field's stat rose by the tier's boost");
  assert.equal(done.world.person.values.stress, 25, "and its own effect moved his stress");
  assert.deepEqual(done.discovered[0].effects, [{ stat: "stress", change: -5 }], "his own effects are told with the breakthrough");
  assert.equal("fitness" in done.world.countryStats.Zandar.customStats, false, "never written onto a country's sheet");
});

// Review of the above (2026-12-11): a technology his power manifests at once moved a person's own stats nowhere.
test("a technology a person manifests raises his own field stat and moves his own stats", async () => {
  const { fileScienceReply } = await import("./science.js");
  const world = {
    person: { stats: [{ key: "ringControl", label: "Ring control", kind: "index", minimum: 0, maximum: 100 }, { key: "stress", label: "Stress", kind: "index", minimum: 0, maximum: 100 }], values: { ringControl: 10, stress: 30 } },
    countryStats: { Zandar: { customStats: {} } },
    science: {
      tree: [{ name: "Focus", field: "The Ring", tier: 2, effects: [{ stat: "stress", change: -4 }] }],
      settings: { moneyStat: "fortune", costScale: 0.00005, fields: [{ name: "The Ring", stat: "ringControl" }], tierFrom: 100, tierStep: 100, grantedFrom: 6, auto: false },
    },
  };
  const made = fileScienceReply(world, "[SCIENCE] manifest | name: Focus", { date: "2016-02-02", round: 4, player: "Zandar" });
  assert.equal(made.world.person.values.ringControl, 13, "tier 2's boost on his own record");
  assert.equal(made.world.person.values.stress, 26);
  assert.deepEqual(made.world.countryStats.Zandar.customStats, {}, "nothing written onto a country's sheet");
});

test("days left are the days a time skip takes, where he already knows part of it", () => {
  const from = "2016-01-01", sheet = { character: { powers: [{ name: "Memory", effects: "foresight" }] } };
  for (const funding of ["low", "standard", "crash"]) for (const progress of [0, 10, 70]) {
    const s = withScienceRecord(tree(), "research", { tech: "Superconductors", funding, progress, started: from });
    const w = { ...world(s), ...sheet }, left = daysLeft(s, s.research[0], { world: w, player: P });
    const day = (days) => new Date(Date.parse(from) + days * 864e5).toISOString().slice(0, 10);
    const found = (days) => settleResearch(w, P, from, day(days), { round: 2 }).discovered.length;
    assert.deepEqual([found(left - 1), found(left)], [0, 1], `${funding} from ${progress}%: ${left} days`);
  }
  // What was skipped once is not skipped again.
  const s = normalizeScience({ ...tree(), research: [{ tech: "Superconductors", funding: "standard", progress: 10, foresight: true }] });
  assert.ok(daysLeft(s, s.research[0], { world: { ...world(s), ...sheet }, player: P }) > daysLeft(s, { ...s.research[0], foresight: false }, { world: { ...world(s), ...sheet }, player: P }));
});
