/*! Open Historia — who leads abroad because of him: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/leadersKept.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "./countryDays.js";
import { normalizeWorldState } from "./gameState.js";
import { getPoliticalProfile } from "./politicalActors.js";
import { skipVotesBlock, splitVoteLines } from "./votes.js";

const BEATS = [{ id: "cal-2017-02-22", date: "2017-02-22", title: "Seven worlds" }];
const actor = (name, headOfState, headOfGovernment) => ({ polityKey: name, name, government: { form: "Republic", headOfState, headOfGovernment }, parties: [] });
const world = (more = {}) => normalizeWorldState({ person: { home: "United Kingdom" }, politicalActors: { byPolity: {
  Italy: actor("Italy", "Sergio Mattarella", "Matteo Renzi"), Peru: actor("Peru", "Ollanta Humala", "Ollanta Humala"), France: actor("France", "François Hollande", "Manuel Valls"),
  "United Kingdom": actor("United Kingdom", "Elizabeth II", "David Cameron"),
} }, ...more });
const who = (now, country, office = "headOfGovernment") => { const holder = getPoliticalProfile(now, country).government[office]; return holder?.name ?? holder; };
// A skip whose answer has these lines: read, then lived.
const events = (date) => [{ date, title: "What he did", impacts: { actionIds: ["a1"] } }];
const skip = (start, lines, { from, to, on = to }) => {
  const read = splitVoteLines(start, lines, { events: events(on), orders: ["a1"], from, to, beats: BEATS });
  return { ...read, world: normalizeWorldState(runDays(start, { from, to, beats: BEATS, given: { kept: read.kept } }).world) };
};
const live = (start, from, to) => normalizeWorldState(runDays(start, { from, to, beats: BEATS }).world);

test("a leader he kept in stays, past the day they really left; untouched, history has its way", () => {
  assert.equal(who(live(world(), "2016-12-01", "2016-12-31"), "Italy"), "Paolo Gentiloni");
  const out = skip(world(), ["leads | country: Italy | leader: Matteo Renzi | action: a1"], { from: "2016-12-01", to: "2016-12-08", on: "2016-12-04" });
  assert.deepEqual(out.refused, []); assert.deepEqual(out.rest, []);
  const later = live(out.world, "2016-12-08", "2018-06-30");
  assert.equal(who(later, "Italy"), "Matteo Renzi", "neither Gentiloni nor Conte");
  // The whole of it in one skip comes to the same.
  assert.equal(who(skip(world(), ["leads | country: Italy | leader: Matteo Renzi | action: a1"], { from: "2016-12-01", to: "2018-06-30", on: "2016-12-04" }).world, "Italy"), "Matteo Renzi");
});
test("once somebody else has the office in the story, it says nothing any more", () => {
  const kept = skip(world(), ["leads | country: Italy | leader: Matteo Renzi | action: a1"], { from: "2016-12-01", to: "2016-12-08" }).world;
  const told = structuredClone(kept); told.politicalActors.byPolity.Italy.government.headOfGovernment = "Paolo Gentiloni";
  const next = live(told, "2017-01-01", "2018-06-30");
  assert.equal(who(next, "Italy"), "Giuseppe Conte", "history goes on from there");
  assert.equal(next.leadersKept, undefined);
});
test("another winner takes over on their day, and the real one never does", () => {
  const won = skip(world(), ["leads | country: Peru | leader: Keiko Fujimori | from: 2016-07-28 | action: a1"], { from: "2016-06-01", to: "2016-06-08" });
  assert.equal(who(won.world, "Peru"), "Ollanta Humala", "not before the day");
  const later = live(won.world, "2016-06-08", "2016-08-30");
  assert.deepEqual([who(later, "Peru"), who(later, "Peru", "headOfState")], ["Keiko Fujimori", "Keiko Fujimori"]);
  assert.equal(who(live(world(), "2016-06-08", "2016-08-30"), "Peru"), "Pedro Pablo Kuczynski");
});
test("only by an Action of his that was carried out, and not where votes are counted", () => {
  const span = { from: "2016-12-01", to: "2016-12-31" };
  const none = skip(world(), ["leads | country: Italy | leader: Matteo Renzi"], span);
  assert.equal(none.refused.length, 1); assert.equal(who(none.world, "Italy"), "Paolo Gentiloni");
  for (const line of ["leads | country: France | leader: Marine Le Pen | action: a1", "leads | country: United Kingdom | leader: Boris Johnson | action: a1", "leads | country: Atlantis | leader: Ann | action: a1", "leads | country: Italy | action: a1"]) {
    const out = skip(world(), [line], span);
    assert.equal(out.kept.length, 0, line); assert.equal(out.refused[0].his, true, line);
  }
});
test("the AI is told of the line only in a skip with Actions of his, where history runs by itself", () => {
  const told = (options) => skipVotesBlock(world(), { from: "2016-12-01", to: "2016-12-08", beats: BEATS, ...options });
  assert.match(told({ orders: true }), /leads \| country/);
  assert.doesNotMatch(told({ orders: false }), /leads \| country/);
  assert.doesNotMatch(told({ orders: true, beats: [] }), /leads \| country/);
});
