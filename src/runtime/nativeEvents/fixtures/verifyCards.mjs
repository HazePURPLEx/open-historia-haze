// Optional combined check. Run with core, effects and cards over the common base.
// All opportunity rows and office records here are synthetic. No model or real save.
import assert from "node:assert/strict";
import { createRegistry } from "../registry.js";
import { plan, withCalendarOpportunities } from "../engine.js";
import { conditionContext, eligible } from "../conditions.js";
import { ROBOTICIST_PACK as pack } from "../packs/roboticist/index.js";
import { ROBOTICIST_EVENT_CASES as cases } from "../packs/roboticist/cases.js";
import { ROBOTICIST_PACK_DEPENDENCIES as dependencies } from "../packs/roboticist/dependencies.js";
import { effectIds } from "../effects.js";
import { initialize, acceptPlan } from "../state.js";
import { resolve, commit } from "../choices.js";
import { cardView } from "../adapters/view.js";
import { cardsFor } from "../cards.js";
import { londonFixture, FROM } from "./london.js";

const registry = createRegistry(pack.definitions, { effectIds, templateIds: Object.keys(pack.texts) });
const week = "2016-01-08";
const initial = londonFixture();
delete initial.world.nativeEvents;
initial.world.character.powers.push({ name: "The Talent Eye" });
initial.world.character.looks = 8;
const base = initialize({ ...initial, registry, opportunities: [] }, 4);
const context = conditionContext(base);
assert.deepEqual(new Set(pack.definitions.map(d => d.trigger)), new Set(Object.keys(dependencies.triggers)));
assert.equal(pack.definitions.length, 13); // events 6 and 9 removed by the owner, 21 December
for (const { id } of pack.definitions) {
  const d = registry.get(id);
  const { eligible: good, ineligible: bad } = cases[id];
  for (const row of [good, bad]) {
    assert.ok([...registry.forTrigger(row)].includes(d), id);
    assert.equal(eligible(d, row[d.subject], row.facts, 7, context), row === good, id);
  }
  if (d.category === "memory") continue; // Generated from the game calendar below.
  const run = (row, seed) => plan({ ...base, opportunities: [{ ...row, date: week, eligibleFrom: FROM }] },
    FROM, week, seed).occurrences;
  let seed = 0;
  while (seed < 512 && !run(good, seed).length) seed++;
  assert.ok(seed < 512, id);
  assert.deepEqual(run(good, seed).map(o => o.definitionId), [id]);
  assert.deepEqual(run(bad, seed), [], id);
  assert.deepEqual(run({ ...good, campaignId: "other" }, seed), [], id);
}
console.log("13 definitions compiled. All positive and negative condition cases passed.");

function land(s, date) {
  const live = withCalendarOpportunities({ ...s, date });
  const batch = plan(live, s.date, date);
  const accepted = acceptPlan(live, batch, s.date);
  assert.ok(accepted.ok, accepted.reason);
  return accepted.snapshot;
}
const reopen = s => withCalendarOpportunities({ ...s, world: JSON.parse(JSON.stringify(s.world)),
  opportunities: s.opportunities.filter(r => !["calendar.memoryApproaching", "history.checkpointSettled"].includes(r.trigger)) });
function render(s) {
  const { snapshot, check } = cardView(s);
  const show = id => cardsFor(snapshot, { id, campaignId: s.campaignId }, s.date, { packs: [pack], check });
  assert.deepEqual(show("other"), []);
  return show(s.player);
}
function choose(s, card, id) {
  const r = resolve(s, card.occurrenceId, id);
  assert.ok(r.ok, r.reason);
  const c = commit(s, r.operations, r.receipt);
  assert.ok(c.ok, c.reason);
  assert.equal(resolve(c.snapshot, card.occurrenceId, id).ok, false);
  return reopen(c.snapshot);
}

for (const passed of [false, true]) {
  const row = cases["roboticist.coldStart"].eligible;
  const result = passed ? "passed" : "failed";
  const s = { ...base, opportunities: [{ ...row, date: week, facts: { ...row.facts, result } }],
    projects: [{ ...base.projects[0], calibration: { planId: row.bookingId, date: week, passed } }],
    world: { ...base.world, schedule: { plans: [{ id: row.bookingId, date: week, status: "done" }] } } };
  const [o] = plan(s, FROM, week).occurrences;
  assert.deepEqual(o.facts, { result });
  const bindings = { [o.occurrenceId]: { projectId: s.projects[0].id } };
  const live = reopen(land({ ...s, bindings }, week));
  const [card] = render(live);
  assert.deepEqual(card.options.map(c => c.id), passed ? ["noted"] : ["retest", "review"]);
  assert.equal(resolve(live, o.occurrenceId, passed ? "retest" : "noted").ok, false);
}
console.log("Recorded test results control both displayed options and stale choice rejection.");

const july = "2016-07-13";
for (const [holder, expected] of [["Theresa May", "matched"], ["David Cameron", "diverged"], [null, "unresolved"]]) {
  const world = { politicalActors: { byPolity: { "United Kingdom": { government: { headOfGovernment: holder } } } } };
  const s = { ...base, ukRecords: holder ? [{ date: july, world }] : [] };
  const oneSkip = plan(s, FROM, july).occurrences;
  assert.deepEqual(oneSkip.map(o => o.date), ["2016-06-16", "2016-07-06", july]);
  let current = s;
  for (const [date, reminder] of [["2016-06-16", "2016-06-23"], ["2016-07-06", july]]) {
    current = reopen(land(current, date));
    const card = render(current).find(c => c.status === "pending");
    assert.equal(card.definitionId, "roboticist.dateRemembered");
    assert.match(card.body.english, reminder === july ? /13 July 2016/ : /23 June 2016/);
    current = choose(current, card, "diary");
    assert.ok(cardView(current).reminders.some(r => r.remindOn === reminder));
  }
  current = reopen(land(current, july));
  const card = render(current).find(c => c.status === "pending");
  assert.equal(card.definitionId, "roboticist.differentJuly");
  assert.match(card.body.english, holder ? /leads the government/ : /not settled/);
  if (holder) assert.ok(card.body.english.includes(holder));
  const saved = choose(current, card, "noted");
  assert.equal(saved.world.nativeEvents.receipts.at(-1).facts.status, expected);
  assert.deepEqual(saved.world.nativeEvents.receipts.map(r => r.occurrenceId), oneSkip.map(o => o.occurrenceId));
  assert.equal(render({ ...saved, ukRecords: [], opportunities: [] }).at(-1).body.english, card.body.english);
}
console.log("Both private reminders and all three July outcomes passed through reload and resolution.");
