/*! Open Historia — the person the player plays: where he lives, and his own stats: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/person.test.js

import test from "node:test";
import assert from "node:assert/strict";

import { advisorPersonBlock, homeOf, keepsPerson, normalizePerson, personStatValue, readPersonLines, skipPersonBlock, withHome, withPersonStat } from "./person.js";
import { chargeProjectSpending, fortuneOf, withFortune } from "./character.js";
import { withHouseholdStats } from "./household.js";
import { personFundsOf } from "./personFunds.js";
import { describeRecordChanges, undoRecordChange, withRecordChange } from "./recordChanges.js";
import { describePlayerGroupForPrompt } from "./groups.js";
import { worldWithPlayerGroup } from "./newGameWorld.js";

const STATS = [
  { key: "fortune", label: "Fortune", kind: "currency", prefix: "£", minimum: 0 },
  { key: "suspicion", label: "Suspicion", kind: "index", description: "How closely the authorities watch him." },
  { key: "brides", label: "Brides", kind: "number", minimum: 0 },
];
const world = (person = {}) => ({
  ownerCodes: ["United Kingdom", "Japan", "France", "Alex Carter"],
  groups: { "Alex Carter": { name: "Alex Carter", description: "A young heir.", kind: "person" } },
  person: { home: "United Kingdom", stats: STATS, values: { fortune: 5_000_000, suspicion: 10, brides: 0 }, ...person },
  countryStats: { "Alex Carter": { customStats: { fortune: 1 } } },
});

test("the record is normalised: a home, moves, stats as stat rows without a country's bindings, values held to range", () => {
  const person = normalizePerson({
    home: " Japan ",
    stats: [...STATS, { key: "gdp", label: "GDP", kind: "currency", nativeMetric: "gdp" }, { key: "mix", label: "Mix", kind: "composition" }, "nonsense"],
    values: { fortune: -50, suspicion: 140, brides: "3", gdp: 9 },
    moves: [{ date: "2016-02-01", from: "United Kingdom", to: "Japan", note: "x" }, { to: "" }],
  });
  assert.equal(person.home, "Japan");
  assert.deepEqual(person.stats.map((stat) => stat.key), ["fortune", "suspicion", "brides", "gdp"]);
  assert.equal(person.stats[3].nativeMetric, undefined);
  assert.deepEqual(person.values, { fortune: 0, suspicion: 100, brides: 3, gdp: 9 });
  assert.equal(person.moves.length, 1);
  assert.equal(keepsPerson({}), false);
  assert.equal(keepsPerson(world()), true);
});

test("he moves only to a country of the world, never to where he already lives or to himself, and the move is logged", () => {
  const moved = withHome(world(), "japan", { date: "2016-03-01", note: "a Tokyo flat", player: "Alex Carter" });
  assert.equal(moved.moved, true);
  assert.equal(homeOf(moved.world), "Japan");
  assert.deepEqual(normalizePerson(moved.world.person).moves, [{ date: "2016-03-01", from: "United Kingdom", to: "Japan", note: "a Tokyo flat" }]);
  assert.equal(withHome(world(), "Atlantis", { player: "Alex Carter" }).moved, false);
  assert.equal(withHome(world(), "United Kingdom", { player: "Alex Carter" }).moved, false);
  assert.equal(withHome(world(), "Alex Carter", { player: "Alex Carter" }).moved, false);
});

test("the Advisor's [HOME] and [STATS] lines are filed and taken out of what is shown; Fortune is never moved by one", () => {
  const done = readPersonLines(world(), "He signs the lease.\n[HOME] Japan | bought a Tokyo flat\n[STATS] Suspicion | +15 | seen at the docks\n[STAT] fortune | 1m | a gift", { date: "2016-03-01", player: "Alex Carter" });
  assert.equal(done.reply, "He signs the lease.");
  assert.equal(homeOf(done.world), "Japan");
  assert.equal(personStatValue(done.world, "suspicion"), 25);
  assert.equal(personStatValue(done.world, "fortune"), 5_000_000);
  assert.match(done.notes.join("\n"), /Fortune is moved only by what he buys, sells and earns/);
  // Set to a value, held to the range.
  assert.equal(personStatValue(readPersonLines(world(), "[STATS] suspicion | 250", { player: "Alex Carter" }).world, "suspicion"), 100);
});

test("a time skip's untagged lines move him and his stats, but prose that starts with the word is left alone", () => {
  const text = "home | France | fled the press\nHome was quiet that week.\nstat | suspicion | -5 | a quiet month\nstats: Brides | 2";
  const done = readPersonLines(world(), text, { tagged: false, player: "Alex Carter", date: "2016-04-01" });
  assert.equal(homeOf(done.world), "France");
  assert.equal(personStatValue(done.world, "suspicion"), 5);
  // Brides is the Household's count (its default bridesStat): a line never sets it.
  assert.equal(personStatValue(done.world, "brides"), personStatValue(world(), "brides"));
  assert.equal(done.reply, "Home was quiet that week.");
});

test("his Fortune, his project funds and the household's counts live in his own record where it keeps them", () => {
  const w = world();
  assert.equal(fortuneOf(w, "Alex Carter"), 5_000_000);
  assert.equal(personFundsOf(w, "Alex Carter"), 5_000_000);
  const paid = withFortune(w, "Alex Carter", -250_000);
  assert.equal(paid.fortune, 4_750_000);
  assert.equal(personStatValue(paid.world, "fortune"), 4_750_000);
  // His polity's sheet is not touched.
  assert.equal(paid.world.countryStats["Alex Carter"].customStats.fortune, 1);
  const charged = chargeProjectSpending(w, "Alex Carter", 1000, "2016-02-01");
  assert.equal(personStatValue(charged.world, "fortune"), 4_999_000);
  const counted = withHouseholdStats({ ...w, household: { settings: { bridesStat: "brides" }, roster: [{ name: "Mia", role: "bride" }, { name: "Zoe", role: "bride" }] } }, "Alex Carter");
  assert.ok(personStatValue(counted, "brides") >= 0);
  assert.equal(counted.countryStats["Alex Carter"].customStats.fortune, 1);
});

test("a move and a stat change are entered in the history of changes, and undone", () => {
  const before = world();
  const after = withPersonStat(withHome(before, "Japan", { player: "Alex Carter" }).world, "suspicion", 40).world;
  const described = describeRecordChanges(before, after, { player: "Alex Carter" });
  assert.deepEqual(described.sections, ["schedule", "person"], "where he lives from day to day goes with him");
  assert.deepEqual(described.notes, ["Home: Japan", "Moved from United Kingdom to Japan", "Suspicion: 10 → 40"]);
  const logged = withRecordChange(before, after, { id: "c1", source: "Advisor", player: "Alex Carter" });
  const undone = undoRecordChange(logged, "c1");
  const world2 = undone.world ?? undone;
  assert.equal(homeOf(world2), "United Kingdom");
  assert.notEqual(world2.schedule?.settings?.home, "Japan", "and comes back with him");
  assert.equal(personStatValue(world2, "suspicion"), 10);
});

test("every task is told where he lives; the Advisor and a time skip are shown his stats and their lines", () => {
  assert.match(describePlayerGroupForPrompt(world(), "Alex Carter"), /Alex Carter lives in United Kingdom\./);
  const advisor = advisorPersonBlock(world(), { player: "Alex Carter" });
  assert.match(advisor, /Suspicion \(suspicion\) 10\/100: How closely/);
  assert.match(advisor, /Fortune \(fortune\) £5,000,000 \(kept by the game/);
  assert.match(advisor, /\[HOME\] <country> \| in: <the city or town> \| <why>/);
  assert.match(skipPersonBlock(world(), { player: "Alex Carter" }), /home \| <country> \| <why>/);
  assert.equal(advisorPersonBlock({}, {}), "");
});

test("a new person game keeps the home he picked, and the scenario's where he picked none", () => {
  const picked = worldWithPlayerGroup({ person: { home: "United Kingdom", stats: STATS } }, { name: "Alex Carter", kind: "person", home: "Japan" }).world;
  assert.equal(picked.person.home, "Japan");
  assert.equal(picked.person.stats.length, 3);
  const none = worldWithPlayerGroup({ person: { home: "United Kingdom" } }, { name: "Alex Carter", kind: "person", home: "" }).world;
  assert.equal(none.person.home, "United Kingdom");
  // A group never gets one.
  assert.equal(worldWithPlayerGroup({}, { name: "Cartel", home: "Japan" }).world.person, undefined);
});

test("his starting Fortune may be set once by a [STATS] line, never again once it has moved", async () => {
  const { readPersonLines } = await import("./person.js");
  const world = { person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency" }], values: { fortune: 0 } }, character: { ledger: [] } };
  const first = readPersonLines(world, "[STATS] fortune | 250000 | the money he starts with");
  assert.equal(first.world.person.values.fortune, 250000);
  const second = readPersonLines(first.world, "[STATS] fortune | 900000 | more");
  assert.equal(second.world.person.values.fortune, 250000);
  assert.equal(readPersonLines(world, "[STATS] fortune | +5000 | a gift").world.person.values.fortune, 0, "a change is never a starting amount");
  const spent = { ...world, character: { ledger: [{ date: "2016-01-02", text: "bought", amount: -10 }] } };
  assert.equal(readPersonLines(spent, "[STATS] fortune | 250000").world.person.values.fortune, 0);
});

test("a start form's cash line, filed before his starting Fortune, leaves the Fortune free to set", async () => {
  const { readPersonLines } = await import("./person.js");
  const { fileCharacterReply, normalizeCharacter } = await import("./character.js");
  const world = { person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency" }], values: { fortune: 0 } }, character: {} };
  // As the filing runs (AI/householdFiling.js): his character sheet first, then his own stats.
  const lines = "[STATS] fortune | 2940 | starting money, in the bank\n[CHARACTER] cash set | amount: 60";
  const sheet = fileCharacterReply(world, lines, { player: "Zandar", date: "2016-01-01" });
  const done = readPersonLines(sheet.world, sheet.reply, { date: "2016-01-01" });
  assert.equal(done.world.person.values.fortune, 2940);
  assert.equal(normalizeCharacter(done.world.character).cash, 60);
});

test("a stat the Household counts is never set by a [STATS] line", async () => {
  const { readPersonLines } = await import("./person.js");
  const world = {
    household: { settings: { bridesStat: "wives", partnersStat: "partners" } },
    person: { stats: [{ key: "partners", label: "Partners", kind: "number" }, { key: "wives", label: "Wives", kind: "number" }, { key: "stress", label: "Stress", kind: "index", minimum: 0, maximum: 100 }], values: { partners: 2, wives: 1, stress: 10 } },
  };
  const done = readPersonLines(world, "[STATS] partners | +1 | a new woman\n[STATS] wives | 2\n[STATS] stress | +5 | money trouble");
  assert.deepEqual(done.world.person.values, { partners: 2, wives: 1, stress: 15 });
  assert.match(done.notes.join(" "), /counted by the game/);
});

// "see if links between stats work" (HazePURPLEx, 2026-12-12): the AI is told what each of his stats decides, and
// which the game moves itself, so it neither ignores a skill nor counts the same thing twice.
test("his stats are told with what they decide and what the game moves itself", async () => {
  const { personStatsText } = await import("./person.js");
  const world = {
    person: { stats: [
      { key: "fitness", label: "Fitness", kind: "index", minimum: 0, maximum: 100, description: "Strength.", simulationInfluence: "Fights and chases." },
      { key: "connections", label: "Connections", kind: "index", minimum: 0, maximum: 100, simulationInfluence: "Decides access." },
      { key: "partners", label: "Partners", kind: "count", description: "Women." },
      { key: "stress", label: "Stress", kind: "index", minimum: 0, maximum: 100 },
    ], values: { fitness: 30, connections: 5, partners: 2, stress: 10 } },
    household: { settings: { partnersStat: "partners" } },
    science: { settings: { fields: [{ name: "Body", stat: "fitness" }] } },
    schedule: { entries: [{ kind: "routine", what: "the gym", every: "Mon, Wed, Fri", builds: "Fitness +2, stress -1" }, { kind: "routine", what: "yoga", every: "Sun", builds: "stress -1", active: false }] },
  };
  const lines = personStatsText(world).split("\n");
  assert.equal(lines[0], "- Fitness (fitness) 30/100: Strength. It decides: Fights and chases. (the game moves it as his research raises it and his routines build it (the gym): write a line only for anything else)");
  assert.equal(lines[1], "- Connections (connections) 5/100 Decides access.");
  assert.match(lines[2], /\(counted by the game from his Household: never write a line for it\)$/);
  assert.match(lines[3], /\(the game moves it as his routines build it \(the gym\): write a line only for anything else\)$/, "a paused routine is not named");
  assert.ok(!personStatsText(world, { reasons: false }).includes("It decides"));
});

test("the game moves his stats itself over a period: toward rest, and up when his bills go unpaid", async () => {
  const { settlePersonDrift, normalizePerson } = await import("./person.js");
  const world = { person: {
    stats: [{ key: "stress", label: "Stress", kind: "index", minimum: 0, maximum: 100, decimals: 0 }, { key: "suspicion", label: "Suspicion", kind: "index", minimum: 0, maximum: 100, decimals: 0 }],
    values: { stress: 40, suspicion: 3 },
    drift: { stress: { toward: 10, perMonth: 6, unpaid: 8 }, suspicion: { toward: 0, perMonth: 5 }, nothing: { toward: 1, perMonth: 1 } },
  } };
  assert.deepEqual(Object.keys(normalizePerson(world.person).drift), ["stress", "suspicion"]);
  assert.deepEqual(settlePersonDrift(world, { from: "2016-01-01", to: "2016-01-31" }).world.person.values, { stress: 34, suspicion: 0 });
  assert.equal(settlePersonDrift(world, { from: "2016-01-01", to: "2017-01-01" }).world.person.values.stress, 10);
  assert.equal(settlePersonDrift(world, { from: "2016-01-01", to: "2016-01-31", unpaid: true }).world.person.values.stress, 42);
  assert.equal(settlePersonDrift({ person: { ...world.person, drift: {} } }, { from: "2016-01-01", to: "2016-02-01" }).notes.length, 0);
});

test("Fate's start choices give his bank and his cash, adding up to the money each choice names", async () => {
  const { readFileSync } = await import("node:fs");
  const { readPersonLines } = await import("./person.js");
  const { fileCharacterReply, normalizeCharacter } = await import("./character.js");
  const fate = JSON.parse(readFileSync(new URL("../../server/seed/bundled/fate/scenario.json", import.meta.url), "utf8"));
  const choices = fate.data.world.startForm.fields.flatMap((field) => field.options ?? []).filter((option) => /^M[0-4]$/.test(option.value));
  assert.equal(choices.length, 5);
  for (const choice of choices) {
    const world = { person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency" }], values: { fortune: 0 } }, character: {} };
    const lines = choice.lines.filter((line) => /fortune|cash/.test(line)).join("\n");
    const sheet = fileCharacterReply(world, lines, { player: "Zandar", date: "2016-01-01" });
    const done = readPersonLines(sheet.world, sheet.reply, { date: "2016-01-01" });
    const cash = normalizeCharacter(done.world.character).cash;
    const named = Number(choice.label.match(/£([\d,]+)/)[1].replace(/,/g, ""));
    assert.ok(cash > 0, choice.value);
    assert.equal(done.world.person.values.fortune + cash, named, choice.value);
  }
});

// A whole-number stat drifting a little a month moves in short skips too: the days add up until they make a whole step
// (HazePURPLEx, 2026-12-15: Public profile never fell in weekly skips).
test("his stats drift in weekly skips too, the days adding up to a whole step", async () => {
  const { settlePersonDrift } = await import("./person.js");
  let world = { person: {
    stats: [{ key: "publicProfile", label: "Public profile", kind: "index", decimals: 0, minimum: 0, maximum: 100 }, { key: "stress", label: "Stress", kind: "index", decimals: 0, minimum: 0, maximum: 100 }],
    values: { publicProfile: 20, stress: 10 },
    drift: { publicProfile: { toward: 0, perMonth: 1.5 }, stress: { toward: 10, perMonth: 4, unpaid: 8 } },
  } };
  const seen = [];
  for (const [from, to] of [["2016-01-01", "2016-01-08"], ["2016-01-08", "2016-01-15"], ["2016-01-15", "2016-01-22"], ["2016-01-22", "2016-01-29"], ["2016-01-29", "2016-02-05"], ["2016-02-05", "2016-02-12"]]) {
    world = settlePersonDrift(world, { from, to }).world;
    seen.push(world.person.values.publicProfile);
  }
  assert.deepEqual(seen, [20, 20, 19, 19, 19, 18], "a step every three weeks or so, 1.5 a month");
  assert.equal(world.person.values.stress, 10, "at rest, nothing moves");
  assert.ok(!("stress" in (world.person.driftFrom || {})));
  // A stat the story moved keeps drifting from where its days began; one that moved starts again from that skip.
  let after = settlePersonDrift({ person: { ...world.person, values: { ...world.person.values, stress: 30 } } }, { from: "2016-02-12", to: "2016-02-19" }).world;
  assert.equal(after.person.values.stress, 30, "under a whole step in a week at 4 a month");
  assert.equal(after.person.driftFrom.stress, "2016-02-12");
  const { normalizePerson } = await import("./person.js");
  assert.equal(normalizePerson(after.person).driftFrom.stress, "2016-02-12", "kept when the world is saved");
  after = settlePersonDrift(after, { from: "2016-02-19", to: "2016-02-26" }).world;
  assert.equal(after.person.values.stress, 29, "the second week makes it whole");
  // Six months in one skip: the whole of it.
  const long = settlePersonDrift({ person: { ...world.person, values: { publicProfile: 20, stress: 40 }, driftFrom: {} } }, { from: "2016-01-01", to: "2016-07-01" }).world;
  assert.deepEqual(long.person.values, { publicProfile: 11, stress: 16 });
});

test("bills unpaid weigh by the month: single days come to what one skip of them does", async () => {
  const { settlePersonDrift } = await import("./person.js");
  const world = { person: { stats: [{ key: "stress", label: "Stress", min: 0, max: 100, decimals: 0 }], values: { stress: 30 }, drift: { stress: { toward: 10, perMonth: 4, unpaid: 8 } } } };
  const by = (days, unpaid = true) => { let now = world, at = Date.parse("2016-01-01"); const day = () => new Date(at).toISOString().slice(0, 10); for (let done = 0; done < 60; done += days) { const from = day(); at += days * 864e5; now = settlePersonDrift(now, { from, to: day(), unpaid }).world; } return now.person.values.stress; };
  assert.equal(by(60), 38);
  for (const days of [1, 5, 7.5, 30]) if (Number.isInteger(days)) assert.ok(Math.abs(by(days) - 38) <= 1, `${days} days at a time: ${by(days)}`);
  assert.equal(by(60, 0.5), 30, "half of it unpaid");
});
