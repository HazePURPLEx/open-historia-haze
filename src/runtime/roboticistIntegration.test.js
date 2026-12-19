import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import JSZip from "jszip";
import {normalizeWorldState} from "./gameState.js";
import {executeAdvisorCommand} from "./advisorCommands.js";
import {settleCommitments, inviteResponse} from "./commitments.js";
import {settleSchedule} from "./schedule.js";
import {settleMirrors} from "./mirrors.js";
import {settleCults} from "./threeForms.js";
import {issuePath, briefFor} from "./pathOrders.js";
import {futureKnowledgeOf} from "./foresight.js";
import {withRecordChange, undoRecordChange} from "./recordChanges.js";
import {run} from "../../scripts/stress/delegationStress.mjs";

const player = "P1", date = "2016-01-01", end = "2016-02-01";
const reload = w => normalizeWorldState(JSON.parse(JSON.stringify(w)));
const advance = (w,from,to) => {
  w = settleCommitments(w,from,to,{player}).world;
  w = settleSchedule(w,from,to,{player}).world;
  w = settleCults(w,from,to).world;
  return settleMirrors(w,from,to).world;
};

test("5.4.1 fresh world, then recruited Mirrors, one shared calendar and reversible orders",async()=>{
  const zip = await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip",import.meta.url)));
  const {world,game} = JSON.parse(await zip.file("scenario.json").async("string")).data;
  assert.equal(game.gameDate,date);
  const w = normalizeWorldState(world);
  assert.equal(futureKnowledgeOf(w).year,2115);
  assert.equal(futureKnowledgeOf(w).advisorYear,2115);
  assert.equal(w.household.mirrors.filter(m=>m.back).length,0);
  const access = {id:"private",kind:"network",task:"access",agent:"mirror:architect",target:"Guild"};
  assert.throws(()=>issuePath(w,access,date));
  for(const m of w.household.mirrors) {m.back=true;m.knows="yes";m.since=date;}
  w.household.cults.push({id:"guild",name:"Guild",ranks:"Member, Officer, Head",members:[]});
  const initial = reload(w);
  let ordered = executeAdvisorCommand(initial,"JAX, keep my evenings free for family, coordinate Sophie's event and let my research team carry on. Only bring me decisions that need me.",{id:"family",chief:true,player,date,round:1}).world;
  const instructions = "Assign Valeria to open confidential access to Guild and assign Seraphina to escort Office and assign Sophie to hold weekly meetings for Guild";
  const ctx = {id:"paths",chief:true,player,date,round:1};
  assert.equal(executeAdvisorCommand(ordered,"What if I "+instructions+"?",ctx),null);
  ordered = executeAdvisorCommand(ordered,instructions,ctx).world;
  assert.equal(ordered.paths.orders.length,3);
  assert.equal(executeAdvisorCommand(ordered,instructions,ctx).world.paths.orders.length,3);
  const month = advance(ordered,date,end);
  const split = advance(reload(advance(ordered,date,"2016-01-04")),"2016-01-04",end);
  for(const state of [month,split]) {
    assert.equal(state.paths.access.length,1);
    assert.equal(state.paths.command.escorts,1);
    assert.equal(state.paths.orders.find(o=>o.kind==="chapter").cycles,5);
    assert.deepEqual(briefFor(state,"circle:stranger"),[]);
    assert.equal(state.household.routines.find(r=>r.kind==="family").kept,31);
    const event = state.advisorOrders.commitments.find(o=>o.domain==="event");
    const events = state.household.personal.flatMap(r=>r.projects).filter(p=>p.form==="paragon");
    assert.equal(events.length,1);
    assert.equal(events[0].plan,event.eventPlanId);
    assert.match(events[0].result,/Hosted/);
    assert.equal(state.schedule.plans.filter(p=>p.with===event.assignee.name).length,1);
    assert.equal(settleCommitments(state,date,end,{player}).world,state);
  }
  const journal = withRecordChange(initial,month,{date:end,id:"month"});
  const restored = undoRecordChange(JSON.parse(JSON.stringify(journal)),"month");
  assert.deepEqual(restored.undone,["month"]);
  assert.equal(restored.world.paths?.orders?.length||0,0);
  assert.equal(restored.world.household.routines?.length||0,0);
  assert.equal(restored.world.advisorOrders?.commitments?.length||0,0);
});

test("Advisor invitations respect personal boundaries and availability",()=>{
  const world={circle:{people:[{id:"c",name:"Ren",status:"active",standing:"close"}]}, household:{personal:[{id:"c",name:"Ren",boundary:"opera",busyUntil:"2016-01-04"}]}};
  const invite={person:"Ren",what:"opera",date:"2016-01-02",part:"evening"};
  assert.equal(inviteResponse(world,player,invite).answer,"declined");
  assert.equal(inviteResponse(world,player,{...invite,what:"Dinner"}).date,"2016-01-05");
});

test("delegation gives the same annual balances, positions and staffing across skip lengths",()=>{
  const [a,b]=[true,false].map(monthly=>run(12,{monthly}).snapshots.at(-1));
  for(const k of ["fortune","firmBank","mandates"]) assert.deepEqual(a[k],b[k],k);
  for(const k of ["sites","staff","audience"]) assert.equal(a.cafe[k],b.cafe[k],k);
});
