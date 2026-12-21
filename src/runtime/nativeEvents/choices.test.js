import test from "node:test";
import assert from "node:assert/strict";
import { normalizeWorldState } from "../gameState.js";
import { fortuneOf } from "../character.js";
import { withPlanDone } from "../schedule.js";
import { settlePersonalLife } from "../personalLife.js";
import { resolve, commit } from "./choices.js";
import { initialize, acceptPlan, cancel, rewind, recordMemories, prune } from "./state.js";

const today="2016-01-15", tomorrow="2016-01-16";
const owner="Test Player";
const options=[["test","scheduleCalibration"],["review","offerPeerReview"],["defer","dismiss"]];
const slot={id:"slot",date:tomorrow,part:"morning",where:"Workshop"};
const reload=s=>({...s,world:normalizeWorldState(JSON.parse(JSON.stringify(s.world)))});
function setup(choices=options) {
  const d={id:"case",version:1,template:"sample",audience:"private",trigger:"work",subject:"projectId",
    requires:{activeResearchTag:"robotics",minimumActiveDays:7,power:"Insight"},cooldownDays:60,
    choices:choices.map(([id,effect])=>({id,effect}))};
  const raw={campaignId:"save",player:owner,date:"2016-01-01",definitions:[d],
    projects:[{id:"arm",active:true,workingPrototype:true,tag:"robotics",started:"2016-01-01"}],
    workshopSlots:[{...slot}],meetingSlots:[{...slot}],reviewers:[{id:"peer",available:true}],
    world:{circle:{people:[{name:"Test Partner",id:"peer",status:"active",born:"1987-04-06"}]},
      character:{born:"1990-04-15",powers:[{name:"Insight",always:true}]},
      schedule:{plans:[]},countryStats:{[owner]:{customStats:{fortune:100}}}}};
  const s=initialize(raw,4);
  const offer={...d,occurrenceId:"one",definitionId:d.id,campaignId:"save",subjectId:"arm",
    date:"2016-01-08",priority:0,blocking:false,cooldownKey:'["case","arm"]'};
  const saved=acceptPlan({...s,date:today},{occurrences:[offer]});
  assert.ok(saved.ok,saved.reason);
  return saved.snapshot;
}
function choose(s,option="test",key="one") {
  const r=resolve(s,key,option);
  assert.ok(r.ok,r.reason);
  const c=commit(s,r.operations,r.receipt);
  assert.ok(c.ok,c.reason);
  return c.snapshot;
}

test("two views, serialized reload and rewind preserve one actual booking and receipt",()=>{
  const s=setup(), before=structuredClone(s);
  const r=resolve(s,"one","test"), result=reload(choose(s));
  assert.deepEqual(s,before);
  assert.equal(result.world.schedule.plans.length,1);
  assert.equal(result.world.schedule.plans[0].status,"planned");
  const n=result.world.nativeEvents;
  assert.equal(n.receipts.length,1);
  assert.equal(n.receipts[0].planId,result.world.schedule.plans[0].id);
  assert.equal(n.cooldowns['["case","arm"]'],"2016-03-08");
  assert.equal(n.pending.length,0);
  assert.equal(commit(result,r.operations,r.receipt).snapshot,result);
  assert.deepEqual(rewind(result,before).snapshot,s);
  assert.deepEqual(reload(choose(before)).world,result.world);
  assert.equal(rewind(result,{...before,campaignId:"other"}).ok,false);
});
test("stale actor, changed option, power, science, slot, price or resource invalidates preview",()=>{
  for (const change of [
    s=>s.player="P2",s=>s.activeId="b",s=>s.viewer="b",s=>s.shared=true,s=>s.date=tomorrow,
    s=>s.world.character.powers[0].setting="Off",s=>s.projects[0].active=false,
    s=>s.world.nativeEvents.pending[0].choices[0].effect="dismiss",
    s=>s.workshopSlots=[],s=>s.workshopSlots[0].cost=10,s=>s.workshopSlots[0].part="night",
    s=>s.world.schedule.plans.push({...slot,what:"Other"}),
    s=>s.world.schedule.away=[{date:tomorrow,where:"Paris"}],
    s=>s.world.character.wearing="missing",s=>s.projects[0].researchId="cancelled"
  ]) {
    const s=setup(),r=resolve(s,"one","test");
    change(s);
    const before=structuredClone(s), result=commit(s,r.operations,r.receipt);
    assert.equal(result.ok,false,String(change));
    assert.equal(result.snapshot,s);
    assert.deepEqual(s,before);
  }
});
test("unknown IDs and mutated operations cannot move money or book",()=>{
  const s=setup();
  for (const input of ["Recalibrate it","first one","I do not want to recalibrate","one","TEST"," test "])
    assert.equal(resolve(s,"one",input).ok,false);
  const r=resolve(s,"one","test");
  r.operations.push({type:"pay",amount:10});
  assert.equal(commit(s,r.operations,r.receipt).snapshot,s);
  assert.equal(choose(s,"defer").world.schedule,s.world.schedule);
  const c=cancel(s,"one").snapshot;
  assert.equal(resolve(c,"one","test").ok,false);
  assert.equal(cancel(c,"one").snapshot,c);
});
test("paid appointment is atomic with Fortune, including failed and replayed saves",()=>{
  const s=setup();
  s.workshopSlots[0].cost=80;
  assert.equal(resolve(s,"one","test").reason,"funds");
  s.bindings={one:{slotId:"slot",effect:"scheduleCalibration",authorizedCost:80}};
  const r=resolve(s,"one","test"), done=reload(choose(s));
  assert.equal(fortuneOf(done.world,owner),20);
  assert.equal(done.world.character.ledger.filter(x=>x.amount===-80).length,1);
  assert.equal(commit(done,r.operations,r.receipt).snapshot,done);
  s.world.countryStats[owner].customStats.fortune=79;
  assert.equal(commit(s,r.operations,r.receipt).snapshot,s);
  assert.equal(fortuneOf(s.world,owner),79);
  assert.deepEqual(s.world.schedule.plans,[]);
});
test("review is a request, never acceptance or a trust grant",()=>{
  const s=setup(),done=reload(choose(s,"review"));
  const [p]=done.world.household.personal;
  assert.equal(p.memories.length,1);
  assert.equal(p.trust,0);
  assert.equal(done.world.schedule.plans.length,0);
  s.reviewers[0].available=false;
  assert.equal(resolve(s,"one","review").reason,"contact");
});
test("mutual invitation links the real appointment and only earns trust on completion",()=>{
  const s=setup([["join","acceptInvitation"]]);
  s.bindings={one:{contactId:"peer"}};
  s.factsBySubject={arm:{mutualInterest:true,contactAvailable:true,boundariesClear:true}};
  const w=reload(choose(s,"join")).world;
  const [p]=w.household.personal;
  assert.equal(p.trust,0);
  assert.equal(p.projects[0].plan,w.schedule.plans[0].id);
  const after=settlePersonalLife({...w,schedule:withPlanDone(w.schedule,p.projects[0].plan)},today,"2016-01-17");
  assert.equal(after.household.personal[0].trust,1);
  s.factsBySubject.arm.mutualInterest=false;
  assert.equal(resolve(s,"one","join").ok,false);
  s.factsBySubject.arm.mutualInterest=true;
  s.world.circle.people[0].born="2001-01-01";
  assert.equal(resolve(s,"one","join").ok,false);
});
test("old saves activate today, unknown versions remain untouched, memory corrections stay private",()=>{
  const s=setup(),old={...s,world:{}};
  assert.equal(resolve(old,"one","test").snapshot,old);
  assert.equal(acceptPlan(initialize(old,4),{occurrences:[]}).ok,false);
  assert.deepEqual(old.world,{});
  const check={date:today,status:"matched",audience:"private",checkpointId:"history"};
  const saved=recordMemories(s,[check,{...check,date:tomorrow,status:"diverged"}]);
  assert.equal(saved.world.nativeEvents.memories.history.status,"matched");
  assert.equal(recordMemories(saved,[{...check,status:"unresolved"}]).world.nativeEvents.memories.history.status,"unresolved");
  const n=s.world.nativeEvents;
  n.version=2;
  assert.equal(resolve(s,"one","test").reason,"version");
  const ids=Array.from({length:600},(_,i)=>String(i));
  assert.equal(prune({...n,resolvedIds:ids,followUps:[{parentId:"0"}]}).resolvedIds.length,513);
});

import { prepareChains } from "./chains.js";
import { withoutPlan } from "../schedule.js";

function follow(s,requires,choices) {
  s.definitions[0].followUps=["next"];
  s.definitions.push({id:"next",version:1,template:"second",audience:"private",
    requires,choices:choices.map(([id,effect])=>({id,effect}))});
}
function deliver(s) {
  const [q]=s.world.nativeEvents.followUps;
  const d=s.definitions[1];
  const o={...d,definitionId:d.id,campaignId:s.campaignId,parentId:q.parentId,occurrenceId:"child",
    subjectId:q.subjectId,date:q.date,cooldownKey:'["next","arm"]',cooldownDays:0};
  const result=acceptPlan(s,{occurrences:[o]});
  assert.ok(result.ok,result.reason);
  assert.equal(result.snapshot.world.nativeEvents.checks.length,0);
  return result.snapshot;
}
test("only a completed calibration unlocks a result, only a recorded pass opens a demo",()=>{
  const s=setup();
  follow(s,{calibrationCompleted:true},[["show","schedulePublicDemo"]]);
  const booked=reload(choose(s));
  const [{id:planId}]=booked.world.schedule.plans;
  booked.date="2016-01-17";
  assert.equal(prepareChains(booked).world.nativeEvents.followUps.length,0);
  assert.equal(prepareChains({...booked,world:{...booked.world,
    schedule:withoutPlan(booked.world.schedule,planId)}}).world.nativeEvents.checks.length,0);
  booked.world.schedule=withPlanDone(booked.world.schedule,planId);
  const prepared=prepareChains(booked);
  assert.deepEqual(prepareChains(prepared),prepared);
  const child=deliver(prepared);
  child.workshopSlots=[{...slot,date:"2016-01-18"}];
  assert.equal(resolve(child,"child","show").reason,"requirements");
  child.projects[0].calibration={planId,date:tomorrow,passed:true};
  child.projects[0].workingPrototype=false;
  assert.equal(resolve(child,"child","show").reason,"requirements");
  child.projects[0].workingPrototype=true;
  const done=reload(choose(child,"show","child"));
  assert.equal(done.world.schedule.plans.length,2);
  assert.equal(done.world.schedule.plans[1].status,"planned");
  assert.equal(resolve(done,"child","show").reason,"resolved");
});
test("a reviewer can refuse, or accept and reuse their existing appointment",()=>{
  const s=setup();
  follow(s,{reviewerAccepted:true},[["meet","scheduleFeedback"]]);
  const offered=reload(choose(s,"review"));
  offered.date="2016-01-17";
  const answer={parentId:"one",subjectId:"arm",contactId:"peer",campaignId:"save",date:tomorrow,accepted:false};
  assert.equal(prepareChains({...offered,reviewDecisions:[answer]}).world.nativeEvents.checks.length,0);
  assert.equal(prepareChains(offered).world.nativeEvents.followUps.length,0);
  offered.reviewDecisions=[{...answer,accepted:true}];
  const s2=deliver(prepareChains(offered));
  s2.world.schedule.plans=[{id:"linked",what:"Feedback",date:"2016-01-19",with:"Test Partner",status:"planned"}];
  s2.bindings={child:{planId:"linked"}};
  const result=choose(s2,"meet","child");
  assert.equal(result.world.schedule.plans.length,1);
  assert.equal(result.world.nativeEvents.receipts.at(-1).planId,"linked");
});
test("science cancellation and insufficient calendar capacity do not partially debit",()=>{
  const s=setup();
  s.projects[0].researchId="active";
  s.world.science={research:[{tech:"A",id:"active",started:"2016-01-01"}]};
  assert.ok(resolve(s,"one","test").ok);
  s.world.science.research=[];
  assert.equal(resolve(s,"one","test").reason,"project");
  delete s.projects[0].researchId;
  s.workshopSlots[0].cost=80;
  s.bindings={one:{slotId:"slot",effect:"scheduleCalibration",authorizedCost:80}};
  s.world.schedule.plans=Array.from({length:300},(_,i)=>({id:String(i),date:today,what:"Busy"}));
  assert.equal(resolve(s,"one","test").reason,"capacity");
  assert.equal(fortuneOf(s.world,owner),100);
  assert.equal(s.world.character.ledger,undefined);
});
test("identity change invalidates the card and an authorized alias pays from its own money",()=>{
  const s=setup();
  Object.assign(s.world.character,{wearing:"alias",identities:[{id:"alias",name:"Cover",status:"active",fortune:90}]});
  assert.equal(resolve(s,"one","test").reason,"identity");
  s.world.nativeEvents.pending[0].identityId="alias";
  s.workshopSlots[0].cost=80;
  s.bindings={one:{slotId:"slot",effect:"scheduleCalibration",authorizedCost:80}};
  const paid=reload(choose(s));
  assert.equal(fortuneOf(paid.world,owner),100);
  assert.equal(paid.world.character.identities[0].fortune,10);
  assert.equal(paid.world.nativeEvents.receipts[0].identityId,"alias");
});

import { cardView } from "./adapters/view.js";
test("private projection is local, reloadable and scoped to the active owner",()=>{
  const s=setup(), copy=structuredClone(s);
  const v=cardView(s);
  assert.equal(v.check({id:"one"},"test").ok,true);
  assert.equal(cardView({...s,viewer:"other"}),null);
  assert.equal(cardView({...s,shared:true}),null);
  assert.deepEqual(s,copy);
  const done=reload(choose(s));
  const [row]=cardView(done).snapshot.world.nativeEvents.resolved;
  assert.equal(row.receipt.optionId,"test");
  assert.equal(row.facts.slot,"16 January 2016, morning");
  assert.equal(done.world.nativeEvents.resolved,undefined);
  assert.equal(done.world.nativeEvents.receipts.length,1);
});
test("a refusal or a different date invalidates a social preview before settlement",()=>{
  const s=setup([["join","acceptInvitation"]]);
  s.bindings={one:{contactId:"peer"}};
  const facts={mutualInterest:true,contactAvailable:true,boundariesClear:true,date:tomorrow};
  s.factsBySubject={arm:facts};
  const r=resolve(s,"one","join");
  assert.equal(r.ok,true);
  for (const change of [{refused:true},{withdrawn:true},{date:"2016-01-17"}]) {
    const live={...s,factsBySubject:{arm:{...facts,...change}}};
    assert.equal(commit(live,r.operations,r.receipt).snapshot,live);
    assert.equal(live.world.household,undefined);
    assert.deepEqual(live.world.schedule.plans,[]);
  }
});

test("a stale research card still closes once without buying or promising anything",()=>{
  for (const [row,reason] of [[{stalled:true},"projectPaused"],[{progress:100},"projectFinished"],[null,"projectCancelled"]]) {
    const s=setup();
    s.projects[0].researchId="science";
    s.projects[0].active=false;
    s.world.science={research:row?[{id:"science",tech:"Arm",started:"2016-01-01",...row}]:[]};
    const open=reload(s);
    const {check}=cardView(open);
    for (const option of ["test","review"]) assert.deepEqual(check({id:"one"},option),{ok:false,reason});
    assert.equal(check({id:"one"},"defer").ok,true);
    const done=reload(choose(open,"defer"));
    assert.equal(done.world.nativeEvents.pending.length,0);
    assert.equal(done.world.nativeEvents.receipts.length,1);
    assert.equal(done.world.nativeEvents.checks.length,0);
    assert.equal(resolve(done,"one","defer").reason,"resolved");
    for (const field of ["schedule","countryStats","character","household","science"])
      assert.deepEqual(done.world[field],open.world[field]);
    assert.equal(resolve({...open,shared:true},"one","defer").ok,false);
    assert.equal(resolve({...open,activeId:"other"},"one","defer").ok,false);
  }
});

test("hidden footage cannot disclose a civilian even when a registry drops the choice identity",()=>{
  const s=setup([["statement","recordStatement"],["watch","watchStory"]]);
  const [d]=s.definitions;
  d.trigger="media.emperorFootage";
  d.subject="footageId";
  d.requires={civilianIdentityHidden:true,footageInconclusive:true};
  s.factsBySubject={arm:{...d.requires,identity:"Civilian",outlet:"Gazette"}};
  assert.equal(resolve(s,"one","statement").reason,"identity");
  d.choices[0].identity="The Emperor";
  const saved=reload(choose(s,"statement"));
  assert.equal(saved.world.deals.press[0].headline,"Statement from The Emperor");
  for (const data of [saved.world.deals.press,saved.world.nativeEvents.receipts,
    cardView(s).snapshot.world.nativeEvents.pending,choose(s,"watch").world.nativeEvents.receipts])
    assert.equal(JSON.stringify(data).includes("Civilian"),false);
});

test("a booked time on a card must match the first actually free slot",()=>{
  const s=setup();
  s.world.schedule.plans.push({...slot,what:"Other"});
  s.workshopSlots.push({...slot,id:"later",part:"afternoon"});
  const slotOf=s=>cardView(s).snapshot.world.nativeEvents;
  const text="16 January 2016, afternoon";
  assert.equal(slotOf(s).pending[0].facts.slot,text);
  assert.equal(slotOf(reload(choose(s))).resolved[0].facts.slot,text);
});

import { withMoment, backTo } from "../rewind.js";
test("a paid booking cannot leave a hidden debit after same-day rewind",()=>{
  const s=setup();
  s.world.character.powers.push({name:"Back",act:"back"});
  s.world=withMoment(s.world,{date:today,id:"before"});
  assert.equal(s.world.moments.length,1);
  s.workshopSlots[0].cost=80;
  s.bindings={one:{slotId:"slot",effect:"scheduleCalibration",authorizedCost:80}};
  const r=resolve(s,"one","test");
  if (r.ok) {
    const saved=choose(s);
    const restored=backTo(saved.world,"before").world;
    assert.equal(fortuneOf(restored,owner),100);
    assert.equal(restored.schedule.plans.length,0);
    assert.equal(restored.nativeEvents.pending.length,1);
  } else {
    assert.equal(r.reason,"rewind");
    assert.equal(r.snapshot,s);
    assert.equal(fortuneOf(s.world,owner),100);
    assert.equal(s.world.schedule.plans.length,0);
  }
  s.workshopSlots[0].cost=0;
  assert.ok(resolve(s,"one","test").ok);
});

test("paused and temporarily hidden checks survive until their owner returns",()=>{
  const s=setup();
  follow(s,{calibrationCompleted:true},[["view","acknowledge"]]);
  s.projects[0].researchId="active";
  s.world.science={research:[{tech:"A",id:"active",started:"2016-01-01"}]};
  const done=reload(choose(s));
  const id=done.world.schedule.plans[0].id;
  done.world.schedule=withPlanDone(done.world.schedule,id);
  done.date="2016-01-17";
  done.world.science.research[0].stalled=true;
  const paused=prepareChains(done);
  assert.equal(paused.world.nativeEvents.checks.length,1);
  paused.world.science.research[0].stalled=false;
  Object.assign(paused.world.character,{wearing:"alias",identities:[{id:"alias",name:"Cover",status:"active"}]});
  const hidden=prepareChains(paused);
  assert.equal(hidden.world.nativeEvents.followUps.length,0);
  assert.equal(hidden.world.nativeEvents.checks.length,1);
  hidden.world.character.wearing="";
  assert.equal(prepareChains(hidden).world.nativeEvents.followUps.length,1);
});
