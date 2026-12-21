// Run after native-events/core is present. Uses the real planner and the
// shipped 6.5 start, with explicitly injected test-only workshop records.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeWorldState } from "../../gameState.js";
import { addGameDays } from "../../gameDates.js";
import { withPlanDone } from "../../schedule.js";
import { normalizeStartForm, startFormLines, withPlayerName } from "../../startForm.js";
import { installKit } from "../../advisorSetup.js";
import { prepareHouseholdFiling } from "../../../Game/AI/householdFiling.js";
import { fortuneOf } from "../../character.js";
import { londonFixture, pendingOccurrence, sensorDrift, FROM, TO, QUIET_SEED } from "../fixtures/london.js";
import { createRegistry } from "../registry.js";
import { plan } from "../engine.js";
import { ukCheckpoints } from "../history/uk.js";
import { effectIds } from "../effects.js";
import { resolve, commit } from "../choices.js";
import { acceptPlan, initialize, recordMemories, rewind } from "../state.js";
import { prepareChains } from "../chains.js";

const reload=s=>({...s,world:normalizeWorldState(JSON.parse(JSON.stringify(s.world)))});
function choose(s,option) {
  const [{occurrenceId}]=s.world.nativeEvents.pending;
  const r=resolve(s,occurrenceId,option);
  assert.ok(r.ok,r.reason);
  const c=commit(s,r.operations,r.receipt);
  assert.ok(c.ok,c.reason);
  const reopened=reload(c.snapshot);
  assert.equal(commit(reopened,r.operations,r.receipt).snapshot,reopened);
  return reopened;
}
function land(s,to) {
  const settled=prepareChains({...s,date:to});
  const batch=plan(settled,s.date,to);
  const next=acceptPlan(settled,batch,s.date);
  assert.ok(next.ok,next.reason);
  return reload(next.snapshot);
}
const demo=londonFixture({pending:true});
assert.equal(choose(demo,"test").world.schedule.plans.length,1);
assert.equal(choose(demo,"defer").world.schedule.plans.length,0);
assert.equal(choose(demo,"review").world.household.personal[0].memories.length,1);
assert.equal(resolve(londonFixture({pending:true,reviewerAvailable:false}),pendingOccurrence.occurrenceId,"review").ok,false);
assert.equal(plan(londonFixture(),FROM,TO,QUIET_SEED).occurrences.length,0);

const zip=await JSZip.loadAsync(await readFile(new URL("../../../../scenarios/Fate-London-Roboticist-6.5-Scenario.zip",import.meta.url)));
const {world,game}=JSON.parse(await zip.file("scenario.json").async("string")).data;
const player="Morgan Finch";
const start=normalizeWorldState({...world,groups:{...world.groups,[player]:{kind:"person"}}});
const lines=startFormLines(withPlayerName(normalizeStartForm(start.startForm),player),{start:"london"});
const clock={...game,country:player,round:1};
const file=await prepareHouseholdFiling(lines.join("\n"),{advisor:true},clock);
const life=normalizeWorldState(installKit(file(start).world,clock,"setup"));
assert.equal(life.nativeEvents,undefined);
const child={category:"intelligence",version:1,audience:"private",trigger:"child",subject:"projectId"};
const registry=createRegistry([
  {...sensorDrift,followUps:["testResult"]},
  {...child,id:"testResult",template:"result",requires:{calibrationCompleted:true},
    choices:[{id:"continue",effect:"acknowledge"}],followUps:["demo"]},
  {...child,id:"demo",template:"view",requires:{workingPrototype:true,calibrationPassed:true},
    choices:[{id:"private",effect:"schedulePrivateDemo"},{id:"public",effect:"schedulePublicDemo"}]}
],{effectIds});
const source=londonFixture();
life.science={...life.science,research:[{id:"research",tech:"Workshop arm",started:FROM}]};
const initial=initialize({...source,registry,world:life,player,projects:[{...source.projects[0],researchId:"research"}]},4);
let s=choose(land(initial,TO),"test");
const [calibration]=s.world.schedule.plans;
assert.equal(calibration.date,"2016-01-16");
assert.equal(calibration.status,"planned");
assert.equal(s.world.nativeEvents.followUps.length,0);
const complete={...s,world:{...s.world,schedule:withPlanDone(s.world.schedule,calibration.id)}};
const result=choose(land(complete,"2016-01-17"),"continue");
assert.equal(land(result,"2016-01-18").world.nativeEvents.pending.length,0);
result.projects=[{...result.projects[0],calibration:{planId:calibration.id,passed:true,date:calibration.date}}];
const ready=land(result,"2016-01-18");
ready.workshopSlots=[{...source.workshopSlots[0],date:"2016-01-19"}];
const viewed=choose(ready,"private");
assert.equal(viewed.world.schedule.plans.length,2);
assert.equal(viewed.world.nativeEvents.receipts.length,3);
assert.equal(viewed.world.nativeEvents.checks.length,0);
assert.equal(fortuneOf(viewed.world,player),fortuneOf(life,player));
assert.equal(rewind(viewed,initial).snapshot.world.schedule.plans.length,0);
let daily=initial;
for (let i=1;i<=30;i++) daily=land(daily,addGameDays(FROM,i));
const long=land(initial,addGameDays(FROM,30));
assert.deepEqual(daily.world.nativeEvents,long.world.nativeEvents);
const records=[{date:"2016-06-24",referendumResult:"leave"},{date:"2016-07-13",world:life}];
const checks=ukCheckpoints({from:FROM,to:"2016-07-14",records});
const memory=reload(recordMemories({...viewed,date:"2016-07-14"},checks));
assert.equal(memory.world.nativeEvents.memories["uk.succession"].status,"diverged");
assert.equal(memory.world.nativeEvents.memories["uk.referendum"].status,"matched");
assert.deepEqual(memory.world.politicalActors,viewed.world.politicalActors);
console.log("6.5 · balance",fortuneOf(life,player),"→",fortuneOf(viewed.world,player),
  "· plans",viewed.world.schedule.plans.map(p=>[p.date,p.what,p.status]),"· 3 receipts, 30 daily landings matched");

const stress=londonFixture();
stress.registry=createRegistry(Array.from({length:1000},(_,i)=>({...sensorDrift,id:"bench."+i,choices:[],cooldownDays:28})));
delete stress.world.nativeEvents;
const end=addGameDays(FROM,366), trial=initialize(stress,4);
const batch=plan(trial,FROM,end);
const t=performance.now();
const accepted=acceptPlan({...trial,date:end},batch);
assert.ok(accepted.ok,accepted.reason);
const n=accepted.snapshot.world.nativeEvents;
assert.equal(n.receipts.length,128);
assert.equal(n.resolvedIds.length,512);
assert.equal(acceptPlan(accepted.snapshot,batch,FROM).ok,false);
console.log("366-day fixture ·",batch.occurrences.length,"observations · acceptance",
  Math.round(performance.now()-t),"ms ·",Buffer.byteLength(JSON.stringify(n)),"bytes · no writes");

// When Agent 3's files are present, also exercise the actual pack choices,
// independent of the core registry's supported trigger/condition vocabulary.
if (process.argv.includes("--cards")) {
  const {cardsFor}=await import("../cards.js");
  const {ROBOTICIST_PACK:pack}=await import("../packs/roboticist/index.js");
  const {cardView}=await import("./view.js");
  let tested=0;
  for (const d of pack.definitions) for (const option of d.choices) {
    assert.ok(effectIds.includes(option.effect),option.effect);
    const s=londonFixture({pending:true});
    const [o]=s.world.nativeEvents.pending;
    const [c]=s.world.circle.people;
    c.talent="Precision design";
    const [project]=s.projects;
    project.name="Arm";
    const subjectId=({contactId:c.id,projectId:project.id,bookingId:"test",milestoneId:d.milestones?.[0]?.id})[d.subject] ?? "subject";
    Object.assign(o,{definitionId:d.id,subjectId,template:d.template,audience:d.audience,
      choices:d.choices,cooldownDays:d.cooldownDays,cooldownKey:JSON.stringify([d.id,subjectId])});
    s.definitions=[d];
    if (d.milestones) s.date=o.date=addGameDays(d.milestones[0].date,-d.requires.leadDays);
    s.world.character.powers.push({name:"The Talent Eye"});
    s.meetingSlots=s.workshopSlots;
    s.bindings={[o.occurrenceId]:{projectId:project.id}};
    const facts={...d.requires,contactAvailable:true,reviewerAccepted:true,boundariesClear:true,identity:"Public alias",
      skill:c.talent,outlet:"Test Gazette",venue:"Gallery",date:"2016-01-16"};
    s.factsBySubject={[subjectId]:facts};
    project.calibration={planId:"test",date:"2016-01-10",passed:option.requires?.result!=="failed"};
    s.world.schedule.plans.push({id:"test",date:"2016-01-10",what:"Test",status:"done"});
    const render=live=>{
      const {snapshot,check}=cardView(live);
      return cardsFor(snapshot,{id:s.player,campaignId:s.campaignId},live.date,{packs:[pack],check});
    };
    assert.equal(render(s)[0].status,"pending");
    const saved=choose(s,option.id);
    const [card]=render(saved);
    assert.equal(card.status,"resolved");
    assert.equal(card.chosen.optionId,option.id);
    assert.ok(card.chosen.outcome);
    assert.equal(saved.world.nativeEvents.receipts[0].optionId,option.id);
    if (option.effect==="noteTalent") assert.equal(saved.world.circle.people[0].notes,c.talent);
    if (option.effect==="addDiaryReminder") assert.equal(cardView(saved).reminders[0].remindOn,d.milestones[0].date);
    if (option.identity) assert.equal(saved.world.deals.press[0].headline,"Statement from "+option.identity);
    if (option.requires) {
      project.calibration.passed=!project.calibration.passed;
      assert.equal(resolve(s,o.occurrenceId,option.id).ok,false);
    }
    tested++;
  }
  console.log("Real pack options with injected eligibility and duplicate rejection:",tested);
}

if (process.argv.includes("--cards")) {
  const {calibrationPath}=await import("./calibration.js");
  const {ROBOTICIST_PACK:pack}=await import("../packs/roboticist/index.js");
  const registry=calibrationPath(pack,createRegistry);
  const first=choose(land({...initial,registry},TO),"test");
  const [p]=first.world.schedule.plans;
  const done={...first,world:{...first.world,schedule:withPlanDone(first.world.schedule,p.id)}};
  assert.equal(land(done,"2016-01-17").world.nativeEvents.pending.length,0);
  for (const passed of [false,true]) {
    const projects=[{...done.projects[0],calibration:{planId:p.id,date:p.date,passed}}];
    const cold=land({...done,projects},"2016-01-17");
    cold.workshopSlots=[{...source.workshopSlots[0],date:"2016-01-19"}];
    const [offer]=cold.world.nativeEvents.pending;
    assert.equal(offer.definitionId,"roboticist.coldStart");
    assert.equal(resolve(cold,offer.occurrenceId,passed?"retest":"noted").ok,false);
    const next=land(choose(cold,passed?"noted":"retest"),"2016-01-18");
    if (passed) {
      assert.equal(next.world.nativeEvents.pending[0].definitionId,"roboticist.prototypeAudience");
      assert.equal(choose(next,"privateViewing").world.schedule.plans.length,2);
    } else {
      assert.equal(next.world.nativeEvents.pending.length,0);
      assert.equal(next.world.schedule.plans.length,2);
    }
  }
  console.log("Authored calibration path: missing, failed and passed results verified");
}
