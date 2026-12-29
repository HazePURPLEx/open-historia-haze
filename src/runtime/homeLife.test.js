import test from "node:test";
import assert from "node:assert/strict";
import { homeAction, protectedPart, settleHome } from "./homeLife.js";
import { herRecordBlock, birthsDue, normalizeHousehold, withAffairStatus } from "./household.js";
import { settleSchedule } from "./schedule.js";
import { settleMirrors } from "./mirrors.js";
import { withRecordChange, undoRecordChange } from "./recordChanges.js";
import { personalAction } from "./personalLife.js";

const start="2016-01-01", end="2016-01-31";
const make=()=>({
  circle:{people:[{id:"m",name:"Mia"},{id:"a",name:"Ada"}]},
  household:normalizeHousehold({
    lovers:[{id:"existing",name:"Mia",cheatingOn:"Robin",status:"ongoing"}],
    pregnancies:[{id:"p",mother:"Mia",kind:"secret",raisedBy:"Robin",due:"2016-01-12"}],
    mirrors:[{name:"Mia",form:"paragon",knows:"yes",back:true}],
  }),
  character:{possessions:[{id:"house",name:"Lodge",home:true},{id:"piano",name:"Piano",location:"Lodge"}]},
  schedule:{away:[{date:"2016-01-03",until:"2016-01-04",where:"York"}],plans:[
    {date:"2016-01-10",part:"evening",what:"Concert"},
    {date:"2016-01-10",part:"morning",what:"Workshop"},
  ]},
});
const reserve=(w,kind="family",item="")=>homeAction(w,{type:"routine",kind,every:"daily",item},start);
const advance=(w,a,b)=>{
  const step=settleMirrors(settleSchedule(w,a,b).world,a,b).world;
  return {...step,household:birthsDue(step.household,b).household};
};
test("care spans a confidential pregnancy, a paused affair and one birth, with no disclosure by proximity",()=>{
  const w=reserve(make());
  const ref={collection:"pregnancies",id:"p"};
  const care=homeAction(w,{...ref,type:"care",active:true},start);
  const told=homeAction(care,{...ref,type:"disclose",witness:"a",confirmed:true},start);
  const before={...told,household:withAffairStatus(told.household,"existing","paused",{date:start})};
  const done=advance(before,start,end);
  const part=advance(before,start,"2016-01-05");
  assert.equal(part.household.children.length,0);
  const split=advance(JSON.parse(JSON.stringify(advance(part,"2016-01-05","2016-01-15"))),"2016-01-15",end);
  const child=done.household.children[0];
  assert.deepEqual(split.household.children,done.household.children);
  assert.equal(child.care.prepared,7);
  assert.equal(child.care.visits,20);
  assert.equal(child.secret,true);
  assert.equal(child.raisedBy,"Robin");
  assert.equal(child.affair,"existing");
  assert.deepEqual(child.care.informed,[{id:"a",name:"Ada",date:start}]);
  assert.match(herRecordBlock(done.household,"Ada"),/parentage/);
  assert.doesNotMatch(herRecordBlock(done.household,"Robin"),/parentage/);
  assert.equal(done.household.lovers[0].partnerKnows,"nothing");
  assert.equal(done.household.lovers[0].status,"paused");
  assert.doesNotMatch(JSON.stringify(done.schedule),/Mia|Robin|Ada/);
  assert.equal(done.household.routines[0].kept,27);
  assert.equal(done.household.routines[0].occupied,1);
  assert.deepEqual(advance(done,start,end).household.children,done.household.children);
  assert.match(done.household.personal[0].projects[0].result,/Hosted/);
});
test("travel capability, home equipment, competing invitations, pause and undo",()=>{
  const w=make();
  const strong=reserve({...w,character:{...w.character,powers:[{name:"Teleportation",level:"First Ring: active"}]}});
  assert.equal(settleHome(strong,start,end).household.routines[0].kept,29);
  const hobby=reserve(w,"hobby","piano");
  assert.ok(protectedPart(hobby,"2016-01-06","afternoon"));
  assert.equal(settleHome(hobby,start,end).household.routines[0].practice,28);
  assert.equal(settleHome({...hobby,character:{}},start,end).household.routines[0].practice,0);
  assert.throws(()=>personalAction(hobby,"a",{type:"invite",title:"Tea",due:"2016-01-06"},start));
  const off=homeAction(hobby,{type:"pause",kind:"hobby"},start);
  assert.equal(protectedPart(off,"2016-01-06","afternoon"),false);
  const undone=undoRecordChange(withRecordChange(w,hobby,{id:"reserve"}),"reserve").world;
  assert.equal(undone.household.routines,undefined);
  assert.equal(undone.schedule.entries.length,0);
});

test("up in space his family evenings are only with those who are there",()=>{
  const child={id:"c",name:"Rose",mother:"Mia",born:"2015-05-01",care:{active:true}};
  const there=(names,where)=>{ const w=make(); w.household.children=[child]; w.household.pregnancies=[]; w.schedule={...w.schedule,plans:[],away:[],there:[{date:start,until:"",where:"Mars Base, on Mars",with:names}]}; if(where) w.circle.people[0].where=where; return settleHome(reserve(w),start,end).household; };
  const alone=there([]);
  assert.equal(alone.children[0].care.visits||0,0);
  assert.equal(alone.routines[0].kept,0);
  assert.equal(there(["Mia"]).children[0].care.visits,30);
  assert.equal(there([],"Mars Base, on Mars").children[0].care.visits,30);
  assert.equal(there(["Ada"]).children[0].care.visits||0,0);
});
