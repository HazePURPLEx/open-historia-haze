import test from "node:test";
import assert from "node:assert/strict";
import { normalizeHousehold } from "./household.js";
import { addGameDays } from "./gameDates.js";
import { normalizeCircle } from "./circle.js";
import { privateAction } from "./privateContinuity.js";
import { withSceneLeft,herSide } from "./sceneHer.js";
import { settlePersonalLife,personalAction } from "./personalLife.js";
import { settleSchedule } from "./schedule.js";
import { textThreadWith } from "./phoneTexts.js";
import { withRecordChange,undoRecordChange } from "./recordChanges.js";

const date="2016-01-01";
const tomorrow=addGameDays(date,1);
const name="Ren Bell";
const id="r";
function ending(terms,options={}) {
  const scene={id:"a",started:date,with:[name],beats:[{acts:["dancing"],asked:"Check in with her"}]};
  const w={
    character:{born:"1990-01-01"},phone:{threads:[]},
    circle:normalizeCircle({people:[{id,name,partner:terms,born:"1988-01-01",standing:"close"}]}),
    household:normalizeHousehold({lovers:options.secret ? [{id:"a1",name,cheatingOn:"Kim Hart",partnerKnows:options.knows}] : []}),
    sceneNights:[{id:"a",date,with:scene.with,next:options.next || []}],
  };
  const pending=withSceneLeft(w,scene,[],{happened:true});
  return privateAction(pending,id,{type:options.stop?"refuse":"confirm",mutual:true,source:"a"},date);
}
const advance=(w,from,to)=>settlePersonalLife(settleSchedule(w,from,to).world,from,to);
const plans=w=>w.household.personal[0].projects;
const messages=w=>textThreadWith(w.phone,name)?.messages || [];
const reload=w=>JSON.parse(JSON.stringify(w));

test("same evening, different agreements, same mock recap, private decisions reach the phone without automatic dates",()=>{
  for(const [terms,options,title] of [
    ["Kim Hart, exclusive",{},"Meet in private"],
    ["Kim Hart, open relationship",{},"Tea together"],
    ["Kim Hart, husband",{secret:true},"Meet in private"],
    ["Kim Hart, husband",{secret:true,knows:"knows"},"Tea together"],
    ["Kim Hart, separated",{},"Tea together"],
    ["Kim Hart, spouse",{},"Tea together"],
    ["",{},"Tea together"],
  ]) {
    const w=ending(terms,options);
    const next=advance(w,date,tomorrow);
    assert.equal(plans(next).length,1);
    assert.equal(plans(next)[0].title,title);
    assert.equal(messages(next).length,1);
    assert.doesNotMatch(messages(next)[0].text,/Kim|affair|cheat/i);
    assert.equal(next.schedule?.plans?.length || 0,0);
    const accepted=personalAction(next,id,{type:"join",key:plans(next)[0].key},tomorrow);
    assert.equal(accepted.schedule.plans[0].what,title);
    const replay=advance(reload(next),date,tomorrow);
    assert.deepEqual(plans(replay),plans(next));
    assert.deepEqual(messages(replay),messages(next));
    assert.match(herSide(next,name,{date:tomorrow}),/checked in|little time/);
  }
});
test("no means space, a pending model message or a prior invitation suppresses duplicate outreach",()=>{
  for(const w of [
    ending("",{stop:true}),
    ending("",{next:[{name,text:"Tea?"}]}),
    personalAction(ending(""),id,{type:"invite",title:"Lunch",due:addGameDays(date,4)},date),
  ]) assert.equal(messages(advance(w,date,tomorrow)).length,0);
  const quiet=ending("");
  quiet.phone.settings={often:"never"};
  assert.equal(messages(advance(quiet,date,tomorrow)).length,0);
});
test("30 days in one pass, daily, interrupted with reload and a quiet year agree without offscreen encounters",()=>{
  const w=ending("Kim Hart, exclusive");
  const end=addGameDays(date,30);
  const month=advance(w,date,end);
  let daily=w;
  for(let i=0;i<30;i++) daily=advance(daily,addGameDays(date,i),addGameDays(date,i+1));
  const stop=addGameDays(date,3);
  const resumed=advance(reload(advance(w,date,stop)),stop,end);
  for(const result of [daily,resumed,advance(month,date,end),advance(w,date,addGameDays(date,365))]) {
    assert.deepEqual(result.household,month.household);
    assert.deepEqual(messages(result),messages(month));
    assert.equal(result.household.personal[0].encounters.length,1);
    assert.equal(result.household.lovers[0].partnerKnows,"nothing");
    assert.equal(result.household.pregnancies.length,0);
  }
  const before=withRecordChange(w,month,{id:"month"});
  const undo=undoRecordChange(before,"month");
  assert.deepEqual(undo.world.household,w.household);
});

test("an established partner initiates without any prior scene or player bookkeeping",()=>{
  const base={
    circle:normalizeCircle({people:[{id,name,born:"1992-06-01",stage:"girlfriend",standing:"close"}]}),
    character:{born:"1989-01-03"},phone:{threads:[]},
    household:normalizeHousehold({profiles:[{name,likes:"Quiet time together"}]}),
  };
  const quiet=advance(base,date,tomorrow);
  assert.equal(plans(quiet)[0].title,"Tea at home");
  assert.equal(messages(quiet).length,1);
  assert.equal(quiet.household.lovers.length,0);
  const bold=reload(base);
  bold.household.profiles[0].likes="";
  bold.household.profiles[0].personality="Confident";
  assert.equal(plans(advance(bold,date,tomorrow))[0].title,"An afternoon together");
  bold.household.profiles[0].personality="";
  assert.equal(messages(advance(bold,date,tomorrow)).length,0);
  const busy=personalAction(base,id,{type:"facts",busyUntil:tomorrow},date);
  assert.equal(messages(advance(busy,date,tomorrow)).length,0);
  const month=advance(busy,date,addGameDays(date,30));
  assert.equal(messages(month).length,1);
  assert.equal(messages(month)[0].date,"2016-01-03");
  const decline=personalAction(quiet,id,{type:"pass",key:plans(quiet)[0].key},tomorrow);
  const later=advance(decline,tomorrow,addGameDays(date,30));
  assert.equal(messages(later).length,1);
  assert.equal(later.circle.people[0].standing,"close");
  assert.equal(later.household.personal[0].kept,0);
});

test("a pending Advisor date, booked time together or a queued reply suppresses a second invitation",()=>{
  for(const w of [ending(""),{
    circle:normalizeCircle({people:[{id,name,born:"1992-06-01",stage:"girlfriend",standing:"close"}]}),
    character:{born:"1989-01-03"},phone:{threads:[]},
    household:normalizeHousehold({profiles:[{name,likes:"Quiet time together"}]}),
  }]){
    const future=addGameDays(date,4);
    for(const extra of [
      {advisorOrders:{commitments:[{kind:"invite",person:name,date:future,status:"awaiting"}]}},
      {schedule:{plans:[{with:name,date:future,status:"planned",what:"Tea",part:"afternoon"}]}},
      {sceneNights:[{id:"previous",date,with:[name],next:[{name,text:"Tea?"}]}]},
    ]){
      const next=advance({...w,...extra},date,tomorrow);
      assert.equal(messages(next).length,0);
      assert.equal(next.household.personal?.[0]?.projects.length||0,0);
    }
  }
});
