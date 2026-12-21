// Native event cards (cards.js) and the Roboticist pack: docs/integration/native-event-engine.md, Agent 3.
import test from "node:test";
import assert from "node:assert/strict";

import { cardsFor, fallbacksFor, occurrencesOf, packTextProblems, NATIVE_EVENT_REASON_TEXTS } from "./cards.js";
import { ROBOTICIST_PACK } from "./packs/roboticist/index.js";
import { ROBOTICIST_PACK_DEPENDENCIES } from "./packs/roboticist/dependencies.js";
import { ROBOTICIST_EVENT_CASES } from "./packs/roboticist/cases.js";

// The agreed day-one fixture (the plan's "Shared handoff" table; Agent 1's fixtures/london.js, 11d35186): the same
// ids and shape, kept here until the integrator joins the branches.
const pendingOccurrence = {
  occurrenceId: "demo-arm-01-week-1", definitionId: "roboticist.sensorDrift", version: 1,
  campaignId: "demo-london", subjectId: "arm-01", date: "2016-01-08",
  priority: 0, blocking: false, audience: "private", template: "sensorDrift",
  choices: [{ id: "test", effect: "scheduleCalibration" }, { id: "review", effect: "offerPeerReview" }, { id: "defer", effect: "dismiss" }],
};
const fixture = ({ reviewerAvailable = true, slots = true, occurrence = pendingOccurrence, list = "pending" } = {}) => ({
  campaignId: "demo-london", player: "P1", date: "2016-01-15",
  world: {
    circle: { people: [{ id: "reviewer-01", name: "Alex Reed", born: "1984-03-20", status: "active" }] },
    schedule: { plans: [] },
    nativeEvents: { seed: 4, [list]: [structuredClone(occurrence)], resolvedIds: [], cooldowns: {}, followUps: [] },
  },
  projects: [{ id: "arm-01", tag: "robotics", active: true, workingPrototype: true }],
  workshopSlots: slots ? [{ id: "slot-01", date: "2016-01-16", part: "morning", where: "London workshop" }] : [],
  reviewers: [{ id: "reviewer-01", available: reviewerAvailable }],
});
const player = { id: "P1", campaignId: "demo-london" };
const packs = [ROBOTICIST_PACK];

test("the fixture's pending offer is one card with the three agreed option ids, every word local", () => {
  const cards = cardsFor(fixture(), player, "2016-01-15", { packs });
  assert.equal(cards.length, 1);
  const [card] = cards;
  assert.equal(card.occurrenceId, "demo-arm-01-week-1");
  assert.equal(card.status, "pending");
  assert.equal(card.title.english, "An elegant solution");
  assert.match(card.body.english, /^Your project passes every test/);
  assert.deepEqual(card.body.fallbacks, { project: { text: "your project", capital: true } }, "the screen translates the fallback too");
  assert.deepEqual(card.options.map((option) => [option.id, option.enabled]), [["test", true], ["review", true], ["defer", true]]);
  assert.equal(card.options[0].hint.english, "Book a test at your next free workshop session: 16 January 2016, morning.");
  assert.equal(card.options[1].hint.english, "Offer Alex Reed a look at the readings.");
});

test("an option that cannot be taken is shown disabled with its reason; the others stay open", () => {
  const [card] = cardsFor(fixture({ reviewerAvailable: false }), player, "2016-01-15", { packs });
  assert.deepEqual(card.options.map((option) => [option.id, option.enabled, option.reason]), [["test", true, ""], ["review", false, "noReviewer"], ["defer", true, ""]]);
  assert.equal(card.options[1].reasonText.english, NATIVE_EVENT_REASON_TEXTS.noReviewer);
  const [noSlot] = cardsFor(fixture({ slots: false }), player, "2016-01-15", { packs });
  assert.deepEqual(noSlot.options.map((option) => option.enabled), [false, true, true]);
  assert.equal(noSlot.options[0].reason, "noFreeSlot");
  // The effects' own check (Agent 2's resolve as a dry run) wins over the pack's preview.
  const [checked] = cardsFor(fixture(), player, "2016-01-15", { packs, check: (_, optionId) => (optionId === "defer" ? { ok: false, reason: "expired" } : { ok: true }) });
  assert.deepEqual(checked.options.map((option) => option.enabled), [true, true, false]);
});

test("a private card is its own player's alone, never shown before its date or in another campaign", () => {
  const snapshot = fixture();
  assert.equal(cardsFor(snapshot, { id: "P2", campaignId: "demo-london" }, "2016-01-15", { packs }).length, 0, "another player");
  assert.equal(cardsFor(snapshot, {}, "2016-01-15", { packs }).length, 0, "a public view");
  assert.equal(cardsFor(snapshot, player, "2016-01-07", { packs }).length, 0, "before its date");
  assert.equal(cardsFor(snapshot, { id: "P1", campaignId: "other" }, "2016-01-15", { packs }).length, 0, "another campaign");
  const open = fixture({ occurrence: { ...pendingOccurrence, audience: "public" } });
  assert.equal(cardsFor(open, {}, "2016-01-15", { packs }).length, 1, "a public card is anyone's in the campaign");
  assert.equal(cardsFor(snapshot, player, "2016-01-15").length, 0, "no pack, no card: nothing is made up");
});

test("a resolved card shows what was chosen and its outcome, and offers nothing more", () => {
  const resolved = { ...pendingOccurrence, status: "resolved", resolved: { optionId: "test", date: "2016-01-15" } };
  const [card] = cardsFor(fixture({ occurrence: resolved, list: "resolved" }), player, "2016-01-15", { packs });
  assert.equal(card.status, "resolved");
  assert.equal(card.chosen.optionId, "test");
  assert.equal(card.chosen.label.english, "Recalibrate it");
  assert.equal(card.chosen.outcome.english, "A cold-start test is in your diary for 16 January 2016, morning.");
  assert.ok(card.options.every((option) => !option.enabled && option.reason === "alreadyResolved"));
  const expired = cardsFor(fixture({ occurrence: { ...pendingOccurrence, status: "expired" }, list: "occurrences" }), player, "2016-01-15", { packs })[0];
  assert.ok(expired.options.every((option) => option.reason === "expired"));
  assert.equal(expired.chosen, null);
});

test("the same records give the same cards: replay, a record listed twice, and nothing written", () => {
  const snapshot = fixture();
  snapshot.world.nativeEvents.occurrences = [structuredClone(pendingOccurrence)];
  const frozen = structuredClone(snapshot);
  const deepFreeze = (value) => { if (value && typeof value === "object") { Object.values(value).forEach(deepFreeze); Object.freeze(value); } return value; };
  deepFreeze(snapshot);
  const once = cardsFor(snapshot, player, "2016-01-15", { packs });
  assert.equal(once.length, 1, "one card for one occurrence, whichever lists hold it");
  assert.deepEqual(cardsFor(snapshot, player, "2016-01-15", { packs }), once);
  assert.deepEqual(snapshot, frozen);
  assert.equal(occurrencesOf(snapshot).length, 1);
});

test("the cold-start test offers what its recorded result allows", () => {
  const occurrence = { occurrenceId: "cold-1", definitionId: "roboticist.coldStart", version: 1, campaignId: "demo-london", subjectId: "booking-01", date: "2016-01-16", audience: "private", facts: { result: "passed" } };
  const passed = cardsFor(fixture({ occurrence }), player, "2016-01-16", { packs })[0];
  assert.deepEqual(passed.options.map((option) => option.id), ["noted"]);
  assert.match(passed.body.english, /ran clean/);
  const failed = cardsFor(fixture({ occurrence: { ...occurrence, facts: { result: "failed" } } }), player, "2016-01-16", { packs })[0];
  assert.deepEqual(failed.options.map((option) => option.id), ["retest", "review"]);
  assert.match(failed.body.english, /still shows the drift/);
});

test("every one of the fifteen events shows as a whole card, and every choice has its outcome", () => {
  const definitions = ROBOTICIST_PACK.definitions;
  assert.equal(definitions.length, 15);
  for (const definition of definitions) {
    const facts = ROBOTICIST_EVENT_CASES[definition.id]?.cardFacts;
    assert.ok(facts, `${definition.id}: card facts`);
    const occurrence = { occurrenceId: `${definition.id}-1`, definitionId: definition.id, version: definition.version, campaignId: "demo-london", subjectId: "x", date: "2016-03-01", audience: definition.audience, facts };
    const [card] = cardsFor(fixture({ occurrence }), player, "2016-03-01", { packs });
    assert.ok(card, `${definition.id}: a card`);
    const shown = [card.title, card.body, ...card.options.flatMap((option) => [option.label, option.hint].filter(Boolean))];
    for (const words of shown) {
      assert.doesNotMatch(words.english, /\{\{|\}\}|undefined|null/, `${definition.id}: ${words.english}`);
      assert.ok(words.english.trim(), `${definition.id}: an empty text`);
    }
    assert.ok(card.options.length >= 1);
    for (const choice of card.options) {
      const effect = definition.choices.find((entry) => entry.id === choice.id).effect;
      const settled = { ...occurrence, status: "resolved", resolved: { optionId: choice.id } };
      const [done] = cardsFor(fixture({ occurrence: settled, list: "resolved" }), player, "2016-03-01", { packs });
      assert.ok(done.chosen?.outcome?.english, `${definition.id}: an outcome for ${choice.id} (${effect})`);
      assert.doesNotMatch(done.chosen.outcome.english, /\{\{/);
    }
  }
});

test("the pack is whole: unique ids, every trigger, condition and effect listed for Agents 1 and 2, no ${} text", () => {
  assert.deepEqual(packTextProblems(ROBOTICIST_PACK), []);
  const ids = ROBOTICIST_PACK.definitions.map((definition) => definition.id);
  assert.equal(new Set(ids).size, ids.length);
  const { triggers, conditions, effects } = ROBOTICIST_PACK_DEPENDENCIES;
  for (const definition of ROBOTICIST_PACK.definitions) {
    assert.ok(triggers[definition.trigger], `${definition.id}: trigger ${definition.trigger}`);
    for (const key of Object.keys(definition.requires ?? {})) assert.ok(conditions[key], `${definition.id}: condition ${key}`);
    for (const choice of definition.choices) {
      assert.ok(effects[choice.effect], `${definition.id}: effect ${choice.effect}`);
      assert.ok(definition.outcomes.includes(choice.effect), `${definition.id}: outcome for ${choice.effect}`);
      for (const key of Object.keys(choice.requires ?? {})) assert.ok(conditions[key], `${definition.id}.${choice.id}: condition ${key}`);
    }
    assert.ok(["private", "public"].includes(definition.audience));
    assert.ok(Number.isInteger(definition.cooldownDays) && definition.cooldownDays >= 0);
    const chance = definition.chancePerWeek ?? definition.chance;
    assert.ok(chance > 0 && chance <= 1, `${definition.id}: chance`);
    const cases = ROBOTICIST_EVENT_CASES[definition.id];
    assert.equal(cases.eligible.trigger, definition.trigger);
    assert.ok(cases.ineligible.failing in (definition.requires ?? {}) || cases.ineligible.failing === "power", `${definition.id}: the ineligible case fails a real condition`);
  }
  // The first event is Agent 1's fixture definition, field for field.
  const first = ROBOTICIST_PACK.definitions[0];
  assert.deepEqual({ ...first, outcomes: undefined }, { ...first, outcomes: undefined, id: "roboticist.sensorDrift", version: 1, trigger: "research.weekCompleted", subject: "projectId", chancePerWeek: 0.15, cooldownDays: 60, template: "sensorDrift" });
  assert.deepEqual(first.requires, { activeResearchTag: "robotics", minimumActiveDays: 7, power: "Absolute Mind" });
});

test("the familiar face keeps attention from ever meaning interest; the invitation needs both adults' recorded interest", () => {
  const familiar = ROBOTICIST_PACK.definitions.find((definition) => definition.id === "roboticist.familiarFace");
  assert.equal(familiar.chancePerWeek, 0.05);
  assert.deepEqual(familiar.chanceModifiers, { looks: { 8: 1.5, 10: 3 }, magnetismFull: 2, socialGathering: 2, cap: 0.6 });
  assert.ok(familiar.requires.contactAdult && familiar.requires.playerAdult);
  assert.deepEqual(familiar.choices.map((choice) => choice.effect), ["logConversation", "dismiss"]);
  const invitation = ROBOTICIST_PACK.definitions.find((definition) => definition.id === "roboticist.invitationForTwo");
  assert.ok(invitation.requires.mutualInterest && invitation.requires.contactAdult && invitation.requires.playerAdult);
  assert.ok(invitation.choices.some((choice) => choice.effect === "declineInvitation"));
});

test("a fallback word is flagged for translation, and only when the fact is missing", () => {
  assert.deepEqual(fallbacksFor("{{project}} works.", {}), { project: { text: "your project", capital: true } });
  assert.deepEqual(fallbacksFor("Offer {{reviewer}} a look.", {}), { reviewer: { text: "a colleague", capital: false } });
  assert.deepEqual(fallbacksFor("Offer {{reviewer}} a look.", { reviewer: "Alex Reed" }), {});
});

test("a name that opens a sentence takes its capital; one inside a sentence keeps its own", () => {
  const snapshot = fixture();
  snapshot.projects[0].name = "the Mk I arm";
  const [card] = cardsFor(snapshot, player, "2016-01-15", { packs });
  assert.match(card.body.english, /^The Mk I arm passes/);
  assert.equal(card.body.params.project, "The Mk I arm");
  assert.equal(card.options[1].hint.english, "Offer Alex Reed a look at the readings.");
});
