import test from "node:test";
import assert from "node:assert/strict";
import { reshelveJumpAnswer } from "../Game/AI/jumpAnswerShelves.js";
import { headOf } from "./countryParts.js";
import { runDays } from "./countryDays.js";
import { sumsOf, withSumsBegun } from "./countrySums.js";
import { withNewLeader } from "./leadersChanged.js";
import { officeChangeOps } from "./officeChanges.js";

const government = (approval, stability, head) => ({ government: { ...(approval === null ? {} : { approval }), stability, headOfState: head }, leader: { name: head }, parties: [] });
const world = (person = { home: "United Kingdom" }) => ({ person, politicalActors: { byPolity: {
  "United Kingdom": government(42, 80, "Elizabeth II"), France: government(40, 70, "François Hollande"), Belgium: government(45, 68, "Philippe"), Italy: government(42, 60, "Sergio Mattarella"),
} } });
const beats = [{ id: "cal-2016-07-14-lorry-attack-in-nice", date: "2016-07-14" }, { id: "cal-2016-03-22-bombings-in-brussels", date: "2016-03-22" }];

test("a country other than his own moves with what happens to it: Nice hits France, Brussels hits Belgium", () => {
  const { world: after } = runDays(world(), { from: "2016-01-01", to: "2016-07-20", beats });
  assert.ok(sumsOf(after, "France").now.safety < sumsOf(after, "France").start.safety - 12);
  assert.ok(sumsOf(after, "Belgium").now.safety < sumsOf(after, "Belgium").start.safety - 8);
  // The same days in two skips come to the same.
  const half = runDays(world(), { from: "2016-01-01", to: "2016-04-01", beats }).world, whole = runDays(half, { from: "2016-04-01", to: "2016-07-20", beats }).world;
  for (const country of ["France", "Belgium"]) for (const [part, value] of Object.entries(sumsOf(after, country).now)) assert.ok(Math.abs(value - sumsOf(whole, country).now[part]) < 1e-9, `${country} ${part}`);
});
test("a game of countries begins none by itself", () => {
  assert.equal(sumsOf(runDays(world({}), { from: "2016-01-01", to: "2016-01-05", beats: [] }).world, "France"), null);
});
test("a new leader's country keeps numbers to begin from, whichever country it is", () => {
  const was = world(), now = structuredClone(was);
  delete now.politicalActors.byPolity.Italy.government.approval;
  const next = withNewLeader(now, { country: "Italy", from: "A", to: "B", date: "2016-03-08", was });
  assert.equal(next.politicalActors.byPolity.Italy.government.approval, 42);
  // One left blank by an older game begins from the middle.
  const begun = sumsOf(withSumsBegun(now, "Italy", "2017-06-01"), "Italy");
  assert.equal(Math.round(headOf(begun.now, "support")), 50);
});
test("a change of leader written on the event itself is the same change", () => {
  const line = "Italy~headOfGovernment~Paolo Gentiloni~~", event = (impacts, more) => ({ date: "2016-03-08", title: "Renzi goes", description: "He went.", impacts, ...more });
  for (const one of [event({}, { officeChanges: line }), event({ officeChanges: line }, { officeChanges: line }), event({}, { officeChanges: [line] })]) {
    const { payload } = reshelveJumpAnswer({ events: [one], stopDate: "2016-04-01" }), { ops, unresolved } = officeChangeOps(world(), payload.events[0].impacts.officeChanges);
    assert.equal(ops.length, 1);
    assert.equal(unresolved.length, 0);
  }
});
