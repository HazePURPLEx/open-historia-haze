import test from "node:test";
import assert from "node:assert/strict";
import { personalAction, mirrorDecisions } from "./personalLife.js";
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
