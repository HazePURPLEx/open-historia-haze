/*! Open Historia — Intervene tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/AI/intervene.test.js
//
// Runs without node_modules: intervene.js imports only runtime/gameDates.js.

import test from "node:test";
import assert from "node:assert/strict";

import { closingDateAfterIntervene, describeIntervention, journalTurn, placeByDay, shownCount, truncateTurn } from "./intervene.js";

const event = (id, date, title) => ({ id, date, title, description: `${title}.`, impacts: {} });
const turn = () => journalTurn({
    events: [
        event("event-ai-r0002-20140425-001", "2014-04-25", "Ultimatum delivered"),
        event("event-ai-r0002-20140503-002", "2014-05-03", "Columns cross the border"),
        event("event-ai-r0002-20140510-003", "2014-05-10", "Kharkiv falls"),
        event("event-ai-r0002-20140518-004", "2014-05-18", "Ceasefire talks open"),
        event("espionage-2-4", "2014-05-21", "An agent is exposed"),
    ],
    excludeEventIds: ["espionage-2-4"],
    warUpdates: [
        { id: "war-1", op: "start", eventIds: ["event-ai-r0002-20140503-002"] },
        { id: "war-1", op: "ceasefire", eventIds: ["event-ai-r0002-20140518-004"] },
        { id: "baseline", op: "note" },
    ],
    relationUpdates: [{ id: "rel-1", a: "A", b: "B", eventIndexes: [3] }],
    agreementUpdates: [],
    puppetUpdates: [
        { id: "puppet-1", op: "install", overlord: "Russia", puppet: "Crimea", eventIds: ["event-ai-r0002-20140503-002"] },
        { id: "puppet-2", op: "release", overlord: "Russia", puppet: "Crimea", eventIds: ["event-ai-r0002-20140518-004"] },
    ],
    storylineUpdates: [{ id: "story-1", eventIds: ["event-ai-r0002-20140425-001", "event-ai-r0002-20140518-004"] }],
    stopDate: "2014-05-21",
    summary: "A month of war.",
    outreach: [{ title: "Mediation", countries: ["France"], speaker: "France", openingMessage: "Talk?" }],
    clearActions: true,
    mode: "jump",
});

test("the journal keeps the model's events in reveal order and leaves the engine's own out", () => {
    const journal = turn();
    assert.deepEqual(journal.events.map((entry) => entry.title), ["Ultimatum delivered", "Columns cross the border", "Kharkiv falls", "Ceasefire talks open"]);
    assert.equal(journal.stopDate, "2014-05-21");
    assert.equal(journal.mode, "jump");
    assert.deepEqual(journal.puppetUpdates.map((update) => update.id), ["puppet-1", "puppet-2"], "the puppet changes are journaled with the other ledgers");
    assert.deepEqual(journalTurn().events, []);
    assert.deepEqual(journalTurn().puppetUpdates, []);
});

test("stopping after the second event keeps two, drops two, and closes on the second's date", () => {
    const { result, kept, dropped, closingDate } = truncateTurn(turn(), 2, { originDate: "2014-04-21", minimumDate: "2014-04-22" });
    assert.deepEqual(kept.map((entry) => entry.title), ["Ultimatum delivered", "Columns cross the border"]);
    assert.deepEqual(dropped.map((entry) => entry.title), ["Kharkiv falls", "Ceasefire talks open"]);
    assert.equal(closingDate, "2014-05-03");
    assert.equal(result.stopDate, "2014-05-03");
    assert.equal(result.events.length, 2);
});

test("ledger records bound only to discarded events go with them; baselines and records bound to kept ones stay", () => {
    const { result } = truncateTurn(turn(), 2, { originDate: "2014-04-21" });
    assert.deepEqual(result.warUpdates.map((update) => update.op), ["start", "note"], "the ceasefire was bound to a discarded event");
    assert.deepEqual(result.relationUpdates, [], "bound by index to the fourth event");
    assert.deepEqual(result.puppetUpdates.map((update) => update.op), ["install"], "a kept event's puppet stays; a discarded one's goes");
    assert.equal(result.storylineUpdates.length, 1, "bound to a kept event as well as a discarded one");
    // The same rule whatever the order of the rows: the later row is the kept one here.
    const reordered = truncateTurn({
        ...turn(),
        puppetUpdates: [
            { op: "install", overlord: "A", puppet: "C", eventIds: ["event-ai-r0002-20140510-003"] },
            { op: "loyalty", overlord: "D", puppet: "E", eventIds: ["event-ai-r0002-20140425-001"] },
        ],
    }, 2, { originDate: "2014-04-21" });
    assert.deepEqual(reordered.result.puppetUpdates.map((update) => update.op), ["loyalty"], "the install was bound to a discarded event");
});

test("a stop keeps at least one event and never more than the round has", () => {
    assert.equal(truncateTurn(turn(), 99, {}).dropped.length, 0, "asking for more than there is keeps everything");
    assert.equal(truncateTurn(turn(), 0, {}).kept.length, 1, "at least one event is always kept");
});

test("the outreach and the summary ride along; the mode is the turn's", () => {
    const { result } = truncateTurn(turn(), 1, {});
    assert.equal(result.outreach.length, 1);
    assert.equal(result.summary, "A month of war.");
    assert.equal(result.clearActions, true);
    assert.equal(result.mode, "jump");
});

test("the posts written by the closing date come along, a later one does not, and each keeps its place", () => {
    const journal = journalTurn({
        events: [event("e1", "2014-04-25", "Ultimatum delivered"), event("e2", "2014-05-10", "Kharkiv falls"), event("e3", "2014-05-20", "Talks open")],
        socialPosts: [
            { author: "A B", text: "Before.", date: "2014-04-26" },
            { author: "C D", text: "After.", date: "2014-05-12" },
            { author: "E F", text: "Quoting the first.", date: "2014-04-27", quote: "#1" },
        ],
    });
    const { result } = truncateTurn(journal, 2, { originDate: "2014-04-21" });
    assert.deepEqual(result.socialPosts.map((post) => post?.text ?? null), ["Before.", null, "Quoting the first."]);
    assert.deepEqual(journalTurn().socialPosts, []);
});

test("the closing date is the last kept event's, never before the day after the round began", () => {
    assert.equal(closingDateAfterIntervene({ keptEvents: [event("a", "2014-04-21", "same day")], originDate: "2014-04-21", minimumDate: "2014-04-22" }), "2014-04-22");
    assert.equal(closingDateAfterIntervene({ keptEvents: [event("a", "2014-04-30", "x"), event("b", "2014-04-25", "y")], originDate: "2014-04-21" }), "2014-04-30", "the latest date, whatever the order");
    assert.equal(closingDateAfterIntervene({ keptEvents: [], originDate: "2014-04-21" }), "2014-04-21");
});

test("BC closing dates follow the calendar across a year boundary", () => {
    const kept = [event("a", "-0218-12-20", "Winter quarters"), event("b", "-0217-01-15", "The thaw")];
    assert.equal(closingDateAfterIntervene({ keptEvents: kept, originDate: "-0218-12-10", minimumDate: "-0218-12-11" }), "-0217-01-15", "217 BC comes after 218 BC");
    assert.equal(closingDateAfterIntervene({ keptEvents: [kept[1]], originDate: "-0218-12-10", minimumDate: "-0218-12-11" }), "-0217-01-15", "a later BC year is not before the floor");
    assert.equal(closingDateAfterIntervene({ keptEvents: [event("c", "-0218-12-10", "Same day")], originDate: "-0218-12-10", minimumDate: "-0218-12-11" }), "-0218-12-11");
});

test("the receipt names where the player stopped and what never happened", () => {
    const { kept, dropped, closingDate } = truncateTurn(turn(), 2, {});
    const text = describeIntervention({ kept, dropped, closingDate });
    assert.match(text, /stopped the round after "Columns cross the border" \(2014-05-03\)/);
    assert.match(text, /2 events you wrote after it were discarded/);
    assert.match(text, /"Kharkiv falls", "Ceasefire talks open"/);
    assert.match(text, /stands at 2014-05-03/);
    assert.equal(describeIntervention({ kept, dropped: [], closingDate }), "", "nothing to say when nothing was dropped");
});

test("what he learned is shown on its own day, and Intervene counts it though it is made again (B-100)", () => {
    const shown = [event("a", "2016-01-04", "Floods in Leeds"), event("b", "2016-01-15", "A strike"), event("c", "2016-01-25", "A treaty"), event("espionage-2-3", "2016-01-10", "An agent is exposed")];
    const learned = [event("science-1", "2016-01-05", "He learns Robotics"), event("science-2", "2016-01-30", "He learns Optics")];
    for (const entry of learned) shown.splice(placeByDay(shown, entry, ["espionage-2-3"]), 0, entry);
    assert.deepEqual(shown.map((entry) => entry.id), ["a", "science-1", "b", "c", "science-2", "espionage-2-3"], "by the day, and before what the engine adds at the end");
    const journal = journalTurn({ events: shown, excludeEventIds: ["espionage-2-3"], ownEventIds: ["science-1", "science-2"], warUpdates: [{ id: "w", eventIndexes: [1] }] });
    assert.deepEqual([journal.events.map((entry) => entry.id), shownCount(journal)], [["a", "b", "c"], 5]);
    const at = (keep) => { const cut = truncateTurn(journal, keep, { originDate: "2016-01-01", minimumDate: "2016-01-02" }); return [cut.kept.map((entry) => entry.id), cut.closingDate, cut.unseen, cut.last.title]; };
    assert.deepEqual(at(1), [["a"], "2016-01-04", 4, "Floods in Leeds"]);
    assert.deepEqual(at(2), [["a"], "2016-01-05", 3, "He learns Robotics"], "stopped at what he learned: the day he learned it");
    assert.deepEqual(at(3), [["a", "b"], "2016-01-15", 2, "A strike"]);
    assert.deepEqual(at(4), [["a", "b", "c"], "2016-01-25", 1, "A treaty"], "what he would have learned later is still to be stopped");
    assert.deepEqual(at(9), [["a", "b", "c"], "2016-01-30", 0, "He learns Optics"]);
    assert.equal(truncateTurn(journal, 2).result.warUpdates.length, 0, "a record of an event that never happened goes with it");
    assert.equal(truncateTurn(journal, 3).result.warUpdates.length, 1);
});

test("the day an Action got him out of prison is kept only where the turn is cut short after it", () => {
    const cut = (day, kept) => truncateTurn({ ...turn(), prisonEscape: day }, kept, { originDate: "2014-04-20" }), first = cut("2014-05-10", 3);
    assert.equal(cut(first.closingDate, 3).result.prisonEscape, first.closingDate);
    assert.ok(!("prisonEscape" in cut("2014-05-20", 1).result)); assert.ok(!("prisonEscape" in cut("", 3).result)); assert.ok(!("prisonEscape" in turn()));
});
