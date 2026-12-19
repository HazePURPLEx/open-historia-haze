import test from "node:test";
import assert from "node:assert/strict";
import { personalAction } from "./personalLife.js";
import { normalizeHousehold } from "./household.js";
import { normalizeCircle } from "./circle.js";

const date = "2016-01-01";
const due = "2016-01-03";
const partner = { id:"r", name:"Ren Bell", born:"1990-02-12", standing:"close" };
function couple(terms,extra={}) {
  return {
    character:{born:"1989-06-01"},
    circle:normalizeCircle({people:[{...partner,partner:terms,...extra}]}),
    household:normalizeHousehold({}),
  };
}
const invite = (w,title="Dinner at a public restaurant") => personalAction(w,"r",{type:"invite",title,due},date);
const life = w => w.household.personal.find(r=>r.id==="r");
test("a discreet existing affair counteroffers in private without booking or changing anyone's knowledge",()=>{
  const w=couple("Kim Hart, spouse");
  w.household=normalizeHousehold({lovers:[{name:partner.name,cheatingOn:"Kim Hart",meets:"in private"}]});
  const next=invite(w);
  assert.equal(next.schedule?.plans?.length || 0,0);
  assert.match(life(next).projects[0].title,/private/i);
  assert.equal(next.household.lovers[0].partnerKnows,"nothing");
  const accepted=personalAction(next,"r",{type:"join",key:life(next).projects[0].key},date);
  assert.match(accepted.schedule.plans[0].what,/private/i);
  assert.equal(invite(w,"Dinner at my private home").schedule.plans.length,1);
});

import { classifyEncounter,relationshipOf } from "./relationshipDecisions.js";
const fact = {date,kind:"encounter",accepted:true,mutual:true,completed:true};
test("only explicit current agreements and accepted facts establish a breach, in either direction",()=>{
  for (const [card,terms] of [["Kim Hart, spouse","unknown"],["Kim Hart, exclusive","exclusive"],
      ["Kim Hart, open marriage","open"],["Kim Hart, separated","separated"],["","unknown"],
      ["Kim Hart, not exclusive","unknown"],["Kim Hart, open, exclusive","unknown"]]) {
    const w=couple(card);
    w.household=normalizeHousehold({brides:[{name:"Lee",id:"b",notes:"Agreement: exclusive"},{name:"Jo"}]});
    const result=classifyEncounter(w,partner,fact);
    assert.equal(result.terms,terms);
    assert.equal(result.partnerBreach,terms==="exclusive");
    assert.deepEqual(result.playerBreaches,["b"]);
    for (const override of [{kind:"invite"},{kind:"chat"},{completed:false},{withdrawn:true},{mutual:false}])
      assert.equal(classifyEncounter(w,partner,{...fact,...override}),null);
    assert.equal(invite(w).household.lovers.length,0);
  }
});
test("separation supersedes a Mirror's stale spouse card, explicit open terms respect a privacy clause",()=>{
  const w=couple("Kim Hart, husband");
  w.household=normalizeHousehold({mirrors:[{form:"paragon",name:partner.name,husband:{name:"Kim Hart",left:true,since:date}}]});
  assert.equal(relationshipOf(w,partner,date).terms,"separated");
  assert.equal(invite(couple("Kim Hart, open relationship")).schedule.plans.length,1);
  assert.equal(invite(couple("Kim Hart, open relationship, private only")).schedule,undefined);
  w.circle.people.push({...w.circle.people[0],id:"second"});
  assert.equal(relationshipOf(w,partner.name,date),null);
  assert.equal(classifyEncounter(w,partner,fact),null);
});
