import test from "node:test";
import assert from "node:assert/strict";
import { invitationsOpen, personalAction, mirrorDecisions } from "./personalLife.js";
import { settleMirrors } from "./mirrors.js";
import { normalizeHousehold } from "./household.js";
import { settleSchedule } from "./schedule.js";
import { withRecordChange, undoRecordChange } from "./recordChanges.js";

const start = "2016-01-01";
const world = () => ({
  circle:{people:[{id:"s",name:"Sophie",standing:"close",status:"active"}]},
  household:normalizeHousehold({mirrors:[{name:"Sophie",form:"paragon",back:true,knows:"yes"}]}),
});
const advance = (w,a,b) => settleMirrors(settleSchedule(w,a,b).world,a,b).world;
const reload = w => ({...JSON.parse(JSON.stringify(w)),household:normalizeHousehold(w.household)});
const record = w => w.household.personal[0];

test("a returned Mirror hosts independently, remembers the answer, and the planner owns attendance",()=>{
  const w = advance(world(),start,"2016-01-03");
  const action = {type:"join",key:record(w).projects[0].key};
  const yes = personalAction(w,"s",action,"2016-01-03");
  const saved = reload(withRecordChange(w,yes,{id:"choice"}));
  assert.equal(saved.schedule.plans.length,1);
  assert.equal(record(undoRecordChange(saved,"choice").world).projects[0].answer,"");
  const stopped = advance(saved,"2016-01-03","2016-01-08");
  assert.equal(mirrorDecisions(stopped).length,0);
  const done = advance(stopped,"2016-01-08","2016-02-01");
  assert.equal(record(done).kept,1);
  assert.equal(mirrorDecisions(done).length,1);
  assert.deepEqual(record(advance(reload(done),start,"2016-02-01")),record(done));
  const no = advance(personalAction(w,"s",{...action,type:"pass"},"2016-01-03"),"2016-01-03","2016-02-01");
  assert.equal(record(no).kept,0);
  assert.equal(mirrorDecisions(no).length,1);
  assert.equal(record(no).projects[0].answer,"Passed");
});

test("unrecruited Mirrors stay independent, friends remember interests and counteroffer",()=>{
  const w = world();
  w.household.mirrors[0].back=false;
  assert.equal(advance(w,start,"2016-01-30").household.personal,undefined);
  w.household.mirrors=[];
  const busy = personalAction(w,"s",{type:"facts",busyUntil:"2016-01-04",interest:"jazz",boundary:"opera"},start);
  const no = personalAction(busy,"s",{type:"invite",title:"Opera",due:"2016-01-02"},start);
  assert.equal(record(no).projects[0].result,"Declined");
  const later = personalAction(no,"s",{type:"invite",title:"Tea",due:"2016-01-02"},start);
  assert.equal(record(later).projects[1].due,"2016-01-05");
  assert.equal(later.schedule,undefined);
  assert.match(record(advance(later,start,"2016-01-08")).projects.at(-1).title,/jazz/);
});

test("sponsorship debits personal funds once, survives reload, and is reversible with its project",async()=>{
  const { herRecordBlock,advisorHouseholdBlock } = await import("./household.js");
  const base=world();
  base.person={stats:[{key:"fortune",label:"Fortune",kind:"currency"}],values:{fortune:300}};
  const w=advance(base,start,"2016-01-02");
  const action={type:"sponsor",key:record(w).projects[0].key,places:10};
  assert.throws(()=>personalAction(w,"s",{...action,places:13},"2016-01-02"));
  const paid=personalAction(w,"s",action,"2016-01-02");
  assert.equal(paid.person.values.fortune,50);
  const saved=reload(withRecordChange(w,paid,{id:"payment"}));
  assert.equal(personalAction(saved,"s",action,"2016-01-02").character.ledger.length,1);
  const undone=undoRecordChange(saved,"payment").world;
  assert.equal(undone.person.values.fortune,300);
  assert.equal(record(undone).projects[0].sponsored,0);
  const done=advance(saved,"2016-01-02","2016-02-01");
  assert.equal(mirrorDecisions(done)[0].delivered,10);
  assert.match(herRecordBlock(done.household,"Sophie"),/workshop places provided/);
  assert.doesNotMatch(herRecordBlock(done.household,"Someone else"),/workshop/);
  assert.match(advisorHouseholdBlock(done.household),/10 places already paid for/);
});

test("a moved invitation settles on the current planner date only",()=>{
  const w=world();
  const next=personalAction(w,"s",{type:"invite",due:"2016-01-05",title:"Lunch"},start);
  next.schedule.plans[0].date="2016-01-10";
  const part=advance(next,start,"2016-01-08");
  assert.equal(record(part).kept,0);
  assert.equal(record(part).projects[0].result,"");
  assert.equal(record(advance(part,"2016-01-08","2016-01-11")).kept,1);
});

test("kept meetings change standing and lead to the same initiative across split skips",async()=>{
  const {privateAction}=await import("./privateContinuity.js");
  const w=world();
  w.household.mirrors=[];
  Object.assign(w.circle.people[0],{standing:"neutral",loyalty:"Independent"});
  let next=personalAction(w,"s",{type:"facts",interest:"jazz",goal:"Music festival"},start);
  for (const visible of [true,false]) next=privateAction(next,"s",{type:"appearance",label:visible?"Jazz note":"Covered",visible,meaning:"Private"},start);
  for (const due of ["2016-01-03","2016-01-04"]) next=personalAction(next,"s",{type:"invite",title:"Tea",due},start);
  const full=advance(next,start,"2016-02-01");
  const split=advance(reload(advance(next,start,"2016-01-09")),"2016-01-09","2016-02-01");
  assert.equal(full.circle.people[0].standing,"warm");
  assert.equal(full.circle.people[0].loyalty,"Independent");
  assert.deepEqual(record(full).seen.map(o=>[o.label,o.meaning]),[["Jazz note",""]]);
  assert.deepEqual(record(full),record(split));
  assert.deepEqual(record(full).projects.map(p=>p.form),["invite","invite","surprise","goal"]);
  assert.deepEqual(record(advance(full,start,"2016-02-01")),record(full));
});

test("only an invitation that can still be answered is asked about: nobody missing, nothing answered, no day gone by",()=>{
  const w = advance(world(),start,"2016-01-03"), due = record(w).projects[0].due, key = record(w).projects[0].key;
  const open = (world,date,status="active") => invitationsOpen(normalizeHousehold(world.household),{...world.circle.people[0],status},date).map(p=>p.key);
  assert.deepEqual(open(w,"2016-01-03"),[key]);
  assert.deepEqual(open(w,due),[key]);
  assert.deepEqual(open(w,"2016-03-01"),[]);
  assert.deepEqual(open(w,"2016-01-03","missing"),[]);
  assert.equal(record(w).projects.length,1);
  assert.deepEqual(open(reload(personalAction(w,"s",{type:"pass",key},"2016-01-03")),"2016-01-03"),[]);
});
