// Run with node --test after applying keep-plans.patch to the integration candidate.
import test from "node:test";
import assert from "node:assert/strict";
import { personalAction } from "../../src/runtime/personalLife.js";
import { homeAction } from "../../src/runtime/homeLife.js";
import { settleMirrors } from "../../src/runtime/mirrors.js";
import { settleSchedule, withPlan } from "../../src/runtime/schedule.js";

const start = "2016-01-01";
const end = "2016-03-31";
const advance = (w,from,to) => settleMirrors(settleSchedule(w,from,to).world,from,to).world;
test("the shared planner hands off early attendance and family conflicts before retention expires", () => {
  let w = {circle:{people:[{id:"contact",name:"Ren"}]},household:{}};
  w = homeAction(w,{type:"routine",kind:"family",every:"daily"},start);
  w = personalAction(w,"contact",{type:"invite",title:"Coffee",due:"2016-01-04"},start);
  w.schedule = withPlan(w.schedule,{date:"2016-01-05",part:"evening",what:"Concert"});
  const one = advance(w,start,end);
  const split = advance(advance(w,start,"2016-02-15"),"2016-02-15",end);
  assert.equal(one.household.personal[0].kept,1);
  assert.equal(one.household.routines[0].kept,89);
  assert.deepEqual(one.household.personal,split.household.personal);
  assert.deepEqual(one.household.routines,split.household.routines);
  assert.equal(advance(one,end,"2016-04-01").schedule.plans.length,0);
});
