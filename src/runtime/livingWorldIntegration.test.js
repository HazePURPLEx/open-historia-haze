import test from "node:test";
import assert from "node:assert/strict";
import {executeAdvisorCommand} from "./advisorCommands.js";
import {settleCommitments} from "./commitments.js";
import {settleSchedule} from "./schedule.js";
import {settleInvestors} from "./investors.js";
import {enterpriseOf,firmsForecastText} from "./enterprise.js";
import {fortuneOf} from "./character.js";
import {normalizeWorldState} from "./gameState.js";
import {addGameDays} from "./gameDates.js";
import {undoRecordChange} from "./recordChanges.js";

const date="2016-01-01",player="P1";
const day=n=>addGameDays(date,n);
const ask=(w,text,id="one")=>executeAdvisorCommand(w,text,{id,player,date,chief:true,round:1});
const order="Start a robotics business, invest £20m, appoint the best available CEO and ask Sophie to organise a launch next month.";
const seed=(fortune=30000000)=>({
  countryStats:{P1:{customStats:{fortune}}},
  household:{mirrors:[{name:"Sophie Sterling",age:34,back:true}],contacts:[{id:"ceo",name:"Rae Evans",age:44}]},
  deals:{deals:[{id:"contract",with:"Rae Evans",signed:date,status:"accepted",
    terms:[["Employer","Northgate Robotics"],["Role","CEO"],["Annual salary","£60000"]].map(([point,his])=>({point,his,theirs:his}))}]}
});
const reload=w=>normalizeWorldState(JSON.parse(JSON.stringify(w)));
function advance(w,a,b){
  const from=day(a),to=day(b);
  const jobs=settleCommitments(w,from,to,{player}).world;
  const plans=settleSchedule(jobs,from,to,{player}).world;
  return settleInvestors(plans,from,to).world;
}

test("affordability is local, changes with funds and never writes",()=>{
  for(const [balance,answer] of [[19999999,/^No.*Shortfall £1\./],[20000000,/^Yes.*Remaining after funding £0\./]]){
    const w=seed(balance),before=structuredClone(w);
    const reply=ask(w,"Could we afford a £20m robotics company?");
    assert.match(reply.text,answer);
    assert.equal(reply.world,w);
    assert.deepEqual(w,before);
  }
});

test("one order, one manufacturer, one launch booking, reversible and replay safe",()=>{
  const issued=ask(seed(),order);
  const w=issued.world;
  const firm=w.character.businesses[0];
  assert.equal(firm.directors[0].name,"Rae Evans",issued.text);
  assert.equal(enterpriseOf(w).firms.length,1);
  assert.equal(enterpriseOf(w).firms[0].id,firm.id);
  assert.equal(w.schedule.plans.length,1);
  assert.equal(ask(w,order).world,w);
  const second=ask(w,"Invest £1m in that company","two");
  assert.equal(second.world.character.businesses[0].bank,21000000);
  assert.equal(enterpriseOf(second.world).firms.length,1);
  const back=undoRecordChange(second.world,"two").world;
  assert.equal(back.character.businesses[0].bank,20000000);
  const original=undoRecordChange(back,"one").world;
  assert.equal(fortuneOf(original,player),30000000);
  assert.equal(enterpriseOf(original)?.firms?.length || 0,0);
  assert.equal(original.schedule?.plans?.length || 0,0);
});

test("one month matches daily and interrupted enterprise settlement through reload",()=>{
  const w=ask(seed(),order).world;
  const stopped=advance(w,0,3);
  assert.equal(enterpriseOf(stopped).firms[0].stage,"building");
  const resumed=advance(reload(stopped),3,30);
  let daily=w;
  for(let i=0;i<30;i++)daily=advance(daily,i,i+1);
  const month=advance(w,0,30);
  const projection=firmsForecastText(w,{origin:date,to:day(30)});
  assert.match(projection,/Rae Evans/);
  assert.match(projection,/19,925,000/);
  for(const state of [month,resumed,daily,advance(reload(month),0,30)]){
    const f=enterpriseOf(state).firms[0];
    assert.equal(f.stage,"launched");
    assert.equal(f.totals.equipment,7500000);
    assert.equal(f.events.filter(e=>e.text.includes("signed a standing")).length,1);
    assert.equal(state.character.businesses[0].bank,19925000);
    assert.equal(fortuneOf(state,player),10000000);
    assert.equal(state.schedule.plans.length,1);
  }
});

test("a signed Advisor CEO runs production for six months without duplicating payroll",()=>{
  const w=reload(ask(seed(),order).world);
  const forecast=firmsForecastText(w,{origin:date,to:day(180)});
  const final=advance(w,0,180);
  const f=enterpriseOf(final).firms[0];
  assert.ok(f.cycles>0);
  assert.equal(f.executives.length,0);
  assert.equal(final.character.businesses[0].directors.length,1);
  assert.ok(f.totals.sales>0);
  assert.ok(forecast.includes(Math.round(f.closing/100).toLocaleString("en-GB")),forecast);
});
