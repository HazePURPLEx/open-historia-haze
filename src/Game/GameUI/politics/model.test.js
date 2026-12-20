/*! Open Historia — Politics projection regression tests. AGPL-3.0-or-later. */
import test from "node:test";
import assert from "node:assert/strict";
import { POLITICS_TABS, POLITICS_GROUP, allocation, lawHistory, politicsView } from "./model.js";
import { assessPoliticalLegislativeCoverage } from "../../../runtime/politicalLegislature.js";

const polity = "United Kingdom";
const context = { polity, playerId: "p", player: "Alex" };
const actor = { polityKey: polity, government: { legislatureSeats: 21, legislatureVacancies: 1, legislatureIndependentSeats: 2 },
  parties: [{ name: "Alliance", seats: 18, privateNotes: "hidden", support: { percent: 9 } }] };
const world = {
  politicalActors: { byPolity: { [polity]: actor } },
  person: { stats: [{ key: "influence", label: "Political influence", kind: "index" }], values: { influence: 0 } },
  laws: ["Alex", polity].map(country => ({ country, id: country, title: country, text: "Test", enacted: "2016-02-02" })),
};
const records = { polity, chamber: assessPoliticalLegislativeCoverage(actor),
  careers: [{ personId: "s", name: "Alex", approval: 90 }], parties: [{ name: "hidden" }] };

test("all eight destinations have unique IDs in the given order", () => {
  assert.equal(new Set(POLITICS_GROUP[2]).size, 8);
  assert.deepEqual(POLITICS_GROUP[2], POLITICS_TABS.map(([id]) => id));
});
test("unresolved and shared contexts do not present personal records", () => {
  for (const c of [null, { ...context, shared: true }, { ...context, polity: "Alex" }])
    assert.equal(politicsView(world, c, records), null);
  const moved = politicsView(world, { ...context, polity: "France" }, records);
  assert.deepEqual(moved.careers, []);
  assert.deepEqual(moved.laws, []);
});
test("public facts, label-based influence and personal approval stay separate", () => {
  const before = structuredClone(world);
  const view = politicsView(world, context, records);
  assert.equal(view.influence, 0);
  assert.equal(view.approval, undefined);
  assert.equal(view.parties[0].name, "Alliance");
  assert.ok(!JSON.stringify(view).includes("hidden"));
  assert.deepEqual(view.laws.map(l => l.country), [polity]);
  assert.deepEqual(world, before);
  const after = politicsView(world, context, { ...records, careers: [...records.careers, { personId: "p", approval: 0 }] });
  assert.equal(after.approval, 0);
});
test("vacancies and independents reconcile exactly and polls never replace missing seats", () => {
  const view = politicsView(world, context, records);
  assert.deepEqual(allocation(view).map(r => r.seats), [18, 2, 1]);
  for (const seats of [null, 0, 19, 17, 17.5, -18, undefined])
    assert.deepEqual(allocation({ ...view, parties: [{ seats, support: { percent: 100 } }] }), []);
  assert.deepEqual(allocation({ ...view, chamber: { ...view.chamber, unknownPartyIds: ["x"] } }), []);
  assert.deepEqual(allocation({ ...view, chamber: null }), []);
});
test("dated changes stay distinct from proposed bills and sort latest first", () => {
  const view = politicsView(world, context, { ...records, bills: [{ title: "Proposal" }] });
  assert.equal(view.bills.length, 1);
  assert.deepEqual(lawHistory([{ ...view.laws[0], amended: "2016-03-01", repealed: "2016-04-03" }]).map(r => r.action),
    ["Repealed", "Amended", "Enacted"]);
});
