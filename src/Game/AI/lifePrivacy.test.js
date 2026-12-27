// His private life in a life-sim game (runtime/lifeEvents.js): every place that shows the world's events to anyone
// but him reads them without it. "the 50% of the players isnt shown to regular people" (HazePURPLEx, 2026-12-15).
// A new AI task, or a new world task that loads the game, fails here until it says what it may know.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { EVENT_KNOWLEDGE, eventsKnownByFor } from "../../runtime/lifeEvents.js";
import { buildPromptContext, getUnconsolidatedEvents } from "./promptContext.js";
import { planHistoryConsolidation } from "./historyConsolidation.js";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");

test("every AI task says what of his private life it may read, in one list only", () => {
  // The prompt pack's tasks, and every task the game names in code (a repair, a briefing).
  const named = [...read("./gameplay.js").matchAll(/taskKey: "([A-Za-z]+)"/g)].map((match) => match[1]);
  const tasks = [...new Set([...Object.keys(JSON.parse(read("./defaultPrompts.json")).tasks), ...named])];
  const listed = [...EVENT_KNOWLEDGE.his, ...EVENT_KNOWLEDGE.world, ...EVENT_KNOWLEDGE.person];
  assert.deepEqual(tasks.filter((task) => !listed.includes(task)), [], "a task in no list");
  assert.equal(new Set(listed).size, listed.length, "a task in two lists");
  assert.equal(eventsKnownByFor("jumpForward"), undefined);
  assert.equal(eventsKnownByFor("idleDiplomacy"), "");
  assert.equal(eventsKnownByFor("phoneText", "Saskia Lowther-Hale"), "Saskia Lowther-Hale");
  assert.equal(eventsKnownByFor("aTaskNobodyListed"), "", "unlisted: the world's");
});

const bundle = {
  game: { country: "Zandar", gameDate: "2016-02-01", round: 3 },
  world: {},
  events: [
    { id: "a", date: "2016-01-10", title: "Dinner at the Cherwell boathouse", description: "Just the two of them.", life: "life", knownBy: ["Saskia Lowther-Hale"] },
    { id: "b", date: "2016-01-11", title: "Budget announced", description: "The Chancellor's budget.", life: "country" },
  ],
  actions: [],
  chats: [],
  advisor: [],
};
const recent = async (options) => (await buildPromptContext(bundle, { ...options, requiredKeys: ["recentEvents"] })).recentEvents;

test("a prompt reads his private life only as its speaker may know it", async () => {
  assert.match(await recent({}), /boathouse/, "his own task");
  assert.match(await recent({ chatVisibleTo: "Zandar" }), /boathouse/, "his Advisor, speaking as him");
  assert.doesNotMatch(await recent({ eventsKnownBy: "" }), /boathouse/, "a world task");
  assert.doesNotMatch(await recent({ chatVisibleTo: "France" }), /boathouse/, "a leader");
  assert.match(await recent({ chatVisibleTo: "Saskia Lowther-Hale" }), /boathouse/, "her own chat, about the night she was there for");
  assert.doesNotMatch(await recent({ chatVisibleTo: "Freddie Osei" }), /boathouse/, "his, who was not");
  assert.match(await recent({ eventsKnownBy: "Saskia Lowther-Hale" }), /boathouse/, "someone who was there");
  assert.doesNotMatch(await recent({ eventsKnownBy: "Freddie Osei" }), /boathouse/, "someone who was not");
  assert.match(await recent({ eventsKnownBy: "" }), /Budget announced/);
});

test("the history everyone reads folds the world's events, and his private life stays in view for his own", () => {
  const events = [
    ...Array.from({ length: 30 }, (_, index) => ({ id: `w${index}`, date: `2016-01-${String(index + 1).padStart(2, "0")}`, title: `World ${index}`, life: "world" })),
    { id: "p1", date: "2016-01-02", title: "A private night", life: "life" },
  ];
  const plan = planHistoryConsolidation({ game: { round: 10 }, world: {}, events, chats: [], actions: [] }, { force: true });
  assert.ok(plan.eventsToConsolidate.length > 0);
  assert.equal(plan.eventsToConsolidate.some((event) => event.id === "p1"), false, "never folded");
  const world = { consolidatedHistory: [{ summary: "Folded.", throughEventId: "w10", throughDate: "2016-01-11" }] };
  const after = getUnconsolidatedEvents(events, world).map((event) => event.id);
  assert.ok(after.includes("p1"), "before the line, still in view");
  assert.equal(after.includes("w5"), false);
});

test("the world's own tasks load the game without his private life, and the rest of the game's readers too", () => {
  const gameplay = read("./gameplay.js");
  // Each of these loads the game for the world's eyes: stat sheets, intelligence, Rostra, polls, leaders' chat
  // actions, ballots, outreach and idle diplomacy.
  for (const name of ["generateCountryStats", "generatePlaceFeed", "generateRostraPosts", "answerPollsAfterSkip", "refreshRostraAfterSkip", "gatherIntelligence", "assessIntelligenceService", "ensureConflictBackends", "ensureMilitaryFigures", "refreshStaleStatSheets", "assessPoliticalLandscape", "generateCountryStatSheet", "runChatActionBatch", "runPostTurnInstitutionBallots", "processPendingEventOutreach", "maybeSendIdleDiplomacy"]) {
    const start = gameplay.search(new RegExp(`\\n(?:export )?const ${name} = `));
    assert.ok(start >= 0, name);
    const body = gameplay.slice(start, start + 40000);
    const next = body.slice(1).search(/\n(?:export )?const [A-Za-z0-9_]+ = (?:async )?\(/);
    assert.match(body.slice(0, next > 0 ? next + 1 : body.length), /worldView\(await read(?:GameStateBundle|SeenGameStateBundle|CountryStatsBundle)\(/, `${name} loads the world's view`);
  }
  assert.match(gameplay, /const eventsKnownBy = eventsKnownByFor\(taskKey, options\?\.eventsKnownBy\);/, "every task's prompt");
  assert.match(gameplay, /buildTemplateVariables\(bundle, \{ taskKey: "phoneText", eventsKnownBy: author \}\)/);
  assert.match(gameplay, /const events = eventsKnownTo\(\(await readEventsState\(\)\.catch\(\(\) => \[\]\)\) \|\| \[\], author\);/, "a texter's recent events");
  assert.match(gameplay, /buildTemplateVariables\(bundle, \{ taskKey: "rostraMessage", eventsKnownBy: author \}\)/);
  assert.match(gameplay, /audience: \[normalizeString\(context\.bundle\.game\.country\)\]/, "a shared game's other players");
  assert.match(gameplay, /historyDocumentContext: \[\s*\/?[^\n]*lifeFocusOn\(bundle\.world[^\n]*\[PUBLIC_HISTORY_RULE\]/, "the history's own rule, asked by a skip or on its own");
  assert.match(read("../GameUI/phone.jsx"), /const events = useMemo\(\(\) => publicEvents\(allEvents\), \[allEvents\]\);/, "the News app");
  assert.match(read("../../runtime/campaignLore.js"), /event\?\.life === "life"/, "the history export");
  assert.match(read("./historyConsolidation.js"), /getUnconsolidatedEvents\(publicEvents\(bundle\?\.events\), world\)/);
});

test("a life-sim skip's own values reach every copy of its variables: the context, each segment, a folded segment", () => {
  const gameplay = read("./gameplay.js");
  // (A spread copy drops what is kept off the keys, and the war parts were never left out, nor his countries known.)
  assert.match(gameplay, /variables: withLifeValues\(\{ \.\.\.variables, projectsForecast,/, "the skip's context");
  assert.match(gameplay, /withLifeValues\(segmentVariables, variables\);/, "each segment");
  assert.match(gameplay, /variables: folded \? withLifeValues\(\{ \.\.\.segmentVariables, \.\.\.foldedVariables \}, segmentVariables\) : segmentVariables,/, "a folded segment");
  // And the batch route's tool is the skip's tool.
  assert.equal((gameplay.match(/life: JUMP_TASK_KEYS\.has\(taskKey\) && Boolean\(variables\?\.lifeMix\)/g) || []).length, 2);
});

test("a life-sim game keeps no country stats: none asked of the skip, none taken from it, none refreshed between skips", async () => {
  const { getGameplayToolForStatIndices, withoutPolityStats, withLifeKinds } = await import("./gameplaySchemas.js");
  const tool = getGameplayToolForStatIndices("jumpForward", [{ key: "stability", label: "Stability" }], { custom: true });
  const change = (t) => t.schema.properties.events.items.properties.impacts.properties.polityChanges.items.properties;
  assert.ok(change(tool).stats && change(tool).military);
  const lean = withoutPolityStats(withLifeKinds(tool, true));
  assert.equal(change(lean).stats, undefined);
  assert.equal(change(lean).military, undefined);
  assert.ok(change(lean).reputation, "a country still changes otherwise");
  assert.ok(JSON.stringify(lean).length < JSON.stringify(tool).length);
  assert.ok(change(withLifeKinds(tool, false)).stats, "every other game keeps them");
  const gameplay = read("./gameplay.js");
  assert.match(gameplay, /const lived = life \? withoutCountryGame\(withoutPolityStats\(withLifeKinds\(shown, true\)\), \{ calm, orders, elections, shared: hostingSharedGame\(\) \}\) : withLifeKinds\(shown, false\);/);
  assert.match(gameplay, /changes\.map\(\(\{ stats: _stats, military: _military, \.\.\.change \}\) => change\)/, "what the skip writes anyway");
  assert.match(gameplay, /if \(variables\?\.lifeMix\) \{\n\s*\/\/ nothing: lifeMixBlock says so\n\s*\} else if \(stats\.customFullStatSheet\)/, "no stats sheet in the skip");
  assert.match(gameplay, /if \(lifeFocusOn\(world, normalizeString\(bundle\.game\?\.country\)\)\) return null;/, "no stale sheet refreshed");
  assert.match(read("../../runtime/lifeEvents.js"), /This game keeps no country stats: write no polity's stats or military figures/);
});
