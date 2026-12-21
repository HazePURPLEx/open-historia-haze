// Combined check with native-events/core b6dfd47 and native-events/cards 2c720ea.
// Use the authored definitions directly. Never import the old host translation.
import assert from "node:assert/strict";
import { normalizeWorldState } from "../../gameState.js";
import { withPlanDone } from "../../schedule.js";
import { londonFixture, FROM, TO } from "../fixtures/london.js";
import { createRegistry } from "../registry.js";
import { plan } from "../engine.js";
import { ROBOTICIST_PACK as pack } from "../packs/roboticist/index.js";
import { cardsFor } from "../cards.js";
import { acceptPlan, initialize } from "../state.js";
import { prepareChains } from "../chains.js";
import { resolve, commit } from "../choices.js";
import { effectIds } from "../effects.js";
import { cardView } from "./view.js";

const registry=createRegistry(pack.definitions,{effectIds,templateIds:Object.keys(pack.texts)});
const initial=londonFixture();
delete initial.world.nativeEvents;
const start=initialize({...initial,registry},4);
const reload=s=>({...s,world:normalizeWorldState(JSON.parse(JSON.stringify(s.world)))});

function land(s,date) {
  const live=prepareChains({...s,date});
  const next=acceptPlan(live,plan(live,s.date,date),s.date);
  assert.ok(next.ok,next.reason);
  return reload(next.snapshot);
}
function pending(s,key) {
  const {snapshot,check}=cardView(s);
  const card=cardsFor(snapshot,{id:s.player,campaignId:s.campaignId},s.date,{packs:[pack],check})
    .find(c=>c.status==="pending" && c.definitionId===key);
  assert.ok(card,key);
  return card;
}
function take(s,key,option) {
  const card=pending(s,key);
  const choice=resolve(s,card.occurrenceId,option);
  assert.ok(choice.ok,choice.reason);
  const result=commit(s,choice.operations,choice.receipt);
  assert.ok(result.ok,result.reason);
  const saved=reload(result.snapshot);
  assert.equal(commit(saved,choice.operations,choice.receipt).ok,false);
  return saved;
}

const drift="roboticist.sensorDrift",cold="roboticist.coldStart",demo="roboticist.prototypeAudience";
const booked=take(land(start,TO),drift,"test");
const [p]=booked.world.schedule.plans;
const done={...booked,world:{...booked.world,schedule:withPlanDone(booked.world.schedule,p.id)}};
const later="2016-01-17";
assert.equal(land(done,later).world.nativeEvents.pending.length,0);
for (const passed of [true,false]) {
  const projects=[{...done.projects[0],calibration:{planId:p.id,date:p.date,passed}}];
  const tested=land({...done,projects},later);
  const card=pending(tested,cold);
  assert.equal(tested.world.nativeEvents.pending[0].subjectId,p.id);
  assert.deepEqual(card.options.map(o=>o.id),passed?["noted"]:["retest","review"]);
  assert.equal(resolve(tested,card.occurrenceId,passed?"retest":"noted").ok,false);
  tested.workshopSlots=[{...start.workshopSlots[0],date:"2016-01-19"}];
  const saved=take(tested,cold,passed?"noted":"retest");
  const audience=land(saved,"2016-01-18");
  if (!passed) {
    assert.equal(audience.world.nativeEvents.pending.length,0);
    assert.equal(audience.world.schedule.plans.length,2);
    continue;
  }
  assert.equal(audience.world.nativeEvents.pending[0].subjectId,projects[0].id);
  const secret=take(audience,demo,"secrecy");
  assert.deepEqual(secret.world.nativeEvents.checks,[]);
  const viewed=take(audience,demo,"privateViewing");
  assert.equal(viewed.world.schedule.plans.length,2);
  assert.equal(viewed.world.nativeEvents.receipts.length,3);
}
console.log("Raw pack: booking, missing/failed/passed results, retest, secrecy and viewing passed.");

const june=land({...start,opportunities:[]},"2016-06-16");
const reminder=take(june,"roboticist.dateRemembered","diary");
assert.equal(cardView(reminder).reminders[0].remindOn,"2016-06-23");
const july=land({...reminder,ukRecords:[{date:"2016-07-13",world:{politicalActors:{byPolity:{
  "United Kingdom":{government:{headOfGovernment:"David Cameron"}}
}}}}]},"2016-07-13");
const forgotten={...july,ukRecords:[],opportunities:[]};
assert.ok(pending(forgotten,"roboticist.differentJuly").body.english.includes("David Cameron"));
const read=take(forgotten,"roboticist.differentJuly","noted");
assert.equal(read.world.nativeEvents.receipts.at(-1).facts.status,"diverged");
console.log("Raw calendar: reminder and saved July comparison passed without reconstructed opportunity rows.");

const asked=take(land(start,TO),drift,"review");
const [request]=asked.world.nativeEvents.receipts;
const decision={campaignId:asked.campaignId,parentId:request.occurrenceId,subjectId:request.subjectId,
  contactId:request.contactId,date:"2016-01-16",accepted:true};
const review="roboticist.secondPairOfEyes";
const declined=land({...asked,reviewDecisions:[{...decision,accepted:false}]},later);
assert.equal(declined.world.nativeEvents.pending.length,0);
const peer=land({...asked,reviewDecisions:[decision]},later);
const reviewCard=pending(peer,review);
assert.equal(peer.world.nativeEvents.pending[0].subjectId,decision.contactId);
assert.equal(resolve({...peer,reviewDecisions:[]},reviewCard.occurrenceId,"notes").ok,false);
const notes=take(peer,review,"notes");
assert.equal(notes.world.household.personal[0].memories.length,2);
assert.equal(notes.world.schedule.plans.length,0);
console.log("Raw peer review: refusal, acceptance, changed evidence and written notes passed.");
