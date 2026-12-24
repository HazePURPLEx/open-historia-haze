import test from "node:test";
import assert from "node:assert/strict";
import {
  eventsKnownTo, isPrivateLifeEvent, lifeKindOf, lifeMixBlock, lifeMixTally, lifeMixTargets, normalizeKnownBy,
  normalizeLifeKind, publicEvents, worldRoundupsFor,
} from "./lifeEvents.js";
import { normalizeEventEntry } from "./gameState.js";

test("an event's kind and who was there, as the skip writes them and a save keeps them", () => {
  assert.equal(normalizeLifeKind("Your life"), "life");
  assert.equal(normalizeLifeKind("COUNTRY"), "country");
  assert.equal(normalizeLifeKind("gossip"), "");
  assert.deepEqual(normalizeKnownBy(["Saskia Lowther-Hale", "saskia lowther-hale", "", "Freddie Osei"]), ["Saskia Lowther-Hale", "Freddie Osei"]);
  const kept = normalizeEventEntry({ title: "A night at the Bullingdon", life: "life", knownBy: ["Saskia Lowther-Hale"] });
  assert.equal(kept.life, "life");
  assert.deepEqual(kept.knownBy, ["Saskia Lowther-Hale"]);
  // Who was there is his life's alone; an event saved before kinds has none.
  assert.equal(normalizeEventEntry({ title: "Budget day", life: "country", knownBy: ["X"] }).knownBy, undefined);
  assert.equal("life" in normalizeEventEntry({ title: "Old event" }), false);
});

test("his life is private: the world knows the rest, and each person only what they were there for", () => {
  const events = [
    { id: "a", title: "Dinner with Saskia", life: "life", knownBy: ["Saskia Lowther-Hale"] },
    { id: "b", title: "Alone in the library", life: "life", knownBy: [] },
    { id: "c", title: "Budget day", life: "country" },
    { id: "d", title: "The world this week", life: "world" },
    { id: "e", title: "An event from before kinds" },
  ];
  assert.equal(isPrivateLifeEvent(events[0]), true);
  assert.equal(isPrivateLifeEvent(events[4]), false, "an old event stays public, as before");
  assert.deepEqual(publicEvents(events).map((event) => event.id), ["c", "d", "e"]);
  assert.deepEqual(eventsKnownTo(events, "saskia lowther-hale").map((event) => event.id), ["a", "c", "d", "e"]);
  assert.deepEqual(eventsKnownTo(events, "Saskia").map((event) => event.id), ["c", "d", "e"], "her exact name, never part of it");
  assert.deepEqual(eventsKnownTo(events, "").map((event) => event.id), ["c", "d", "e"]);
});

test("what he does in front of the world is everyone's news: his life, marked public", () => {
  const speech = { id: "s", title: "His maiden speech in the Commons", life: "life", public: true };
  const night = { id: "n", title: "A night in", life: "life" };
  assert.equal(isPrivateLifeEvent(speech), false);
  assert.equal(isPrivateLifeEvent(night), true, "left out, it is private");
  assert.deepEqual(publicEvents([speech, night]).map((event) => event.id), ["s"]);
  assert.equal(normalizeEventEntry({ title: "Speech", life: "life", public: true }).public, true);
  assert.equal(normalizeEventEntry({ title: "Budget", life: "country", public: true }).public, undefined, "only his life is marked");
  assert.match(lifeMixBlock(lifeMixTargets({ min: 3, max: 6, spanDays: 7 }), {}), /mark public: true on what everyone knows \(a speech, an election/);
});

test("an event left unmarked is given its kind from exact data", () => {
  const countries = ["United Kingdom"];
  const placeCountries = (event) => event.country ? [event.country] : [];
  assert.equal(lifeKindOf({ life: "world", playerRelated: true }, { countries }), "world", "the skip's own mark stands");
  assert.equal(lifeKindOf({ playerRelated: true }, { countries }), "life");
  assert.equal(lifeKindOf({ country: "United Kingdom" }, { countries, placeCountries }), "country");
  assert.equal(lifeKindOf({ concerns: ["United Kingdom"] }, { countries }), "country");
  assert.equal(lifeKindOf({ country: "Japan" }, { countries, placeCountries }), "world");
  assert.equal(lifeKindOf({}, { countries: [] }), "world");
});

test("the mix by the skip's length: half his life, a quarter his country, one to three world roundups", () => {
  assert.deepEqual([7, 10, 11, 45, 46, 365].map(worldRoundupsFor), [1, 1, 2, 2, 3, 3]);
  // A week of 3 to 6 events: about 5, one roundup, three of his life, one of his country.
  assert.deepEqual(lifeMixTargets({ min: 3, max: 6, spanDays: 7 }), { life: 3, country: 1, world: 1, total: 5 });
  // A month of 10 to 15: two roundups.
  assert.deepEqual(lifeMixTargets({ min: 10, max: 15, spanDays: 30 }), { life: 8, country: 3, world: 2, total: 13 });
  // A third of a nine-month skip asks for its share of the three roundups.
  assert.equal(lifeMixTargets({ min: 8, max: 10, spanDays: 92, totalDays: 276 }).world, 1);
});

test("the skip is told the mix, and the next one what fell short", () => {
  const targets = lifeMixTargets({ min: 10, max: 15, spanDays: 30 });
  const block = lifeMixBlock(targets, { player: "Zandar", country: "United Kingdom", last: "1 world roundup where exactly 2 were asked." });
  assert.match(block, /about 8 of this period's events\): his own life: the people around him[^\n]*What he did himself is only what \[What He Did This Period\] lists/);
  assert.match(block, /the news of United Kingdom/);
  assert.match(block, /world \(exactly 2\): 2 roundups/);
  assert.match(block, /knownBy, each by the exact name of his People card/);
  assert.match(block, /The last skip fell short: 1 world roundup where exactly 2 were asked/);
  assert.doesNotMatch(lifeMixBlock(targets, {}), /fell short/);
  const kept = lifeMixTally([...Array(8).fill({ life: "life" }), ...Array(3).fill({ life: "country" }), { life: "world" }, { life: "world" }], targets);
  assert.deepEqual(kept, { counts: { life: 8, country: 3, world: 2 }, short: "" });
  const off = lifeMixTally([...Array(4).fill({ life: "life" }), ...Array(7).fill({ life: "country" }), { life: "world" }], targets);
  assert.equal(off.short, "1 world roundup where exactly 2 were asked.", "too few of his life is no fault: told of it, a skip made some up");
});

test("real history's own events are not counted as world roundups", () => {
  const targets = { life: 1, country: 1, world: 1, total: 3 }, beat = { life: "world", scriptedBeat: "cal-2016-07-14-lorry-attack-in-nice" };
  const wrote = [{ life: "life" }, { life: "country" }, { life: "world" }, beat, { ...beat, scriptedBeat: "cal-2016-07-15-coup-attempt-in-turkey" }];
  assert.deepEqual(lifeMixTally(wrote, targets), { counts: { life: 1, country: 1, world: 1 }, short: "" });
  assert.equal(lifeMixTally(wrote.slice(3), { ...targets, country: 0 }).short, "0 world roundups where exactly 1 was asked.", "nor do they stand in for one");
});

// "4 world roundups where exactly 1 was asked" (HazePURPLEx's save, 2026-12-15): each of three world storylines had its
// own event every week, because "What Is in Motion" said MUST MOVE and nothing said where. In a life-sim skip they move
// inside the roundups.
test("a life-sim skip moves the world's storylines inside its roundups", async () => {
  const { buildWorldInitiativeContext, LIFE_SIM_WORLD_LINE } = await import("../Game/AI/nativeWorldDirector.js");
  const quiet = console.info; console.info = () => {};
  try {
    const bundle = { game: { gameDate: "2016-02-12", country: "Zandar Zandarian" }, events: [], actions: [], world: { storylines: [{ id: "nk", kind: "crisis", status: "active", title: "North Korea nuclear test fallout", pressure: 80, momentum: 40, participants: ["North Korea"] }] } };
    assert.ok(buildWorldInitiativeContext(bundle, { targetDate: "2016-02-19", life: true }).text.includes(LIFE_SIM_WORLD_LINE));
    assert.ok(!buildWorldInitiativeContext(bundle, { targetDate: "2016-02-19" }).text.includes(LIFE_SIM_WORLD_LINE));
  } finally { console.info = quiet; }
  assert.match(lifeMixBlock({ life: 4, country: 2, world: 1 }), /storylines and pressures under \[What Is in Motion\] are told inside these roundups/);
  const { readFileSync } = await import("node:fs");
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /regionNames: directorRegionNames, life: Boolean\(state\.life\) \}/);
});

// HazePURPLEx's log (2026-12-15): two-thirds of a London life's skip instruction was world politics: private briefings
// on Somalia, Russia, Brazil, Somaliland and Kenya, and 7,800 characters on how events move country stats this game
// does not keep. And roundups' storyline records were refused for naming no country in concerns.
test("a life-sim skip briefs only the countries of his life, keeps no stat guidance, and roundups name their countries", async () => {
  const { readFileSync } = await import("node:fs");
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /const lifeWithin = state\.life \? new Set\(normalizeArray\(variables\?\.lifeCountries\)/);
  assert.match(gameplay, /people: humanCountriesOf\(bundle\.game\),\n\s*within: lifeWithin,/);
  assert.match(gameplay, /const statInfluenceContext = state\.life \? "" : buildCustomStatInfluenceContext\(/);
  assert.match(gameplay, /politicalCapsuleBound\(influencePeople\), \{ within: lifeWithin \}\),\n\s*\], \{lookups/);
  assert.match(gameplay, /if \(within && !people\.has\(key\) && !within\.has\(key\)\) return;/);
  assert.match(lifeMixBlock({ life: 4, country: 2, world: 1 }), /lists in its concerns every country it tells of/);
});

// HazePURPLEx's save (2026-12-15, after the roundup rule): "1 of his life where about 4 were asked; 8 world roundups
// where exactly 1 was asked". Every life-sim skip still ended "Simulate everything that happens in the world", and the
// world director still listed pressures and economies to write from.
test("a life-sim skip ends by asking for his life, and its world is its storylines alone", async () => {
  const { buildSegmentInstruction } = await import("../Game/AI/jumpSegments.js");
  const base = { minEvents: 6, maxEvents: 8, durationLabel: "1 week", segmentDurationLabel: "1 week", originDate: "2016-03-24", targetDate: "2016-03-31", segmentTargetDate: "2016-03-31" };
  const life = { life: 4, country: 2, world: 1, player: "Zandar Zandarian", home: "United Kingdom" };
  const one = buildSegmentInstruction({ ...base, life });
  assert.match(one, /^Simulate Zandar Zandarian's life from the Origin Date/);
  assert.doesNotMatch(one, /everything that happens in the world/);
  assert.match(one, /at most 4 of his own life \([^)]*What He Did This Period[^)]*\), about 2 of United Kingdom's news, and exactly 1 world roundup\. Everything else abroad, every world storyline included, is told inside that roundup/);
  assert.match(buildSegmentInstruction(base), /^Simulate everything that happens in the world/);
  assert.match(buildSegmentInstruction({ ...base, segmentCount: 2, segmentIndex: 1, life: { ...life, world: 2 } }), /exactly 2 world roundups\. Everything else abroad/);
  assert.match(buildSegmentInstruction({ ...base, mode: "auto", life }), /stop at the first event that needs the player[\s\S]*exactly 1 world roundup/);

  const { buildWorldInitiativeContext } = await import("../Game/AI/nativeWorldDirector.js");
  const quiet = console.info; console.info = () => {};
  try {
    const bundle = { game: { gameDate: "2016-02-12", country: "Zandar Zandarian" }, events: [], actions: [], world: { storylines: [{ id: "nk", kind: "crisis", status: "active", title: "North Korea nuclear test fallout", pressure: 80, momentum: 40, participants: ["North Korea"] }] } };
    const on = buildWorldInitiativeContext(bundle, { targetDate: "2016-02-19", life: true }).text;
    const off = buildWorldInitiativeContext(bundle, { targetDate: "2016-02-19" }).text;
    assert.doesNotMatch(on, /Pressures in the record|Economic baselines/);
    assert.match(off, /Pressures in the record[\s\S]*Economic baselines/);
    assert.match(on, /North Korea nuclear test fallout[\s\S]*\[Storyline Records\]/);
  } finally { console.info = quiet; }

  const { readFileSync } = await import("node:fs");
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /priorEvents: state\.generatedSoFar,\n\s*life: segmentVariables\.lifeMix \? \{ \.\.\.segmentVariables\.lifeMix, player:/);
});

// C2, 2026-12-24: a life's skip was told "the player's focus (Balanced) asks for at least 2" and "cover the wider world as well
// as the player's own front" at the top of the next one, by rules it was never given, beside a mix that says at most.
test("a life's skip is not told off for too few events, nor for a focus it was never given", async () => {
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(source, /\(eventCount < minEvents && !state\.life\) \|\| eventCount > maxEvents/);
  // (Four scripted events beside "at most 6, about 2 and exactly 2" are 14, where 8 to 12 were asked.)
  assert.match(source, /eventCount > maxEvents \+ \(state\.life \? scriptedBeats\.length : 0\)/);
  assert.match(source, /const focusShortfall = state\.life \? null : playerFocusShortfall\(/);
});
