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

import { partnerDecision,relationshipContext } from "./relationshipDecisions.js";
import { herSide } from "./sceneHer.js";

test("same scene request changes with venue, experience and desire, without disclosure",()=>{
  const w=couple("Kim Hart, husband");
  w.circle.people.push({id:"k",name:"Kim Hart",born:"1989-04-10"});
  w.household=normalizeHousehold({
    lovers:[{name:partner.name,cheatingOn:"Kim Hart",cover:"Private project 9"}],
    profiles:[{name:partner.name,personality:"Bold"}],
  });
  w.scene={place:"restaurant",with:[partner.name],beats:[]};
  const mock=()=>herSide(w,partner.name,{date}).split("\n").find(s=>s.includes("Her choice"));
  assert.match(mock(),/private instead/);
  w.scene.beats.push({text:"Same input"});
  assert.match(mock(),/Wait for a change/);
  w.scene.place="at home";
  assert.match(mock(),/wait for the answer/);
  w.scene.beats=[];
  assert.match(mock(),/lead/);
  assert.match(herSide(w,partner.name,{date,desire:10}),/just like some time/);
  assert.equal(relationshipContext(w,partner,{id:"k"},{date}),"");
  assert.doesNotMatch(herSide(w,"Kim Hart",{date}),/Private project 9|Ren Bell|affair/i);
  w.scene.with.push("Kim Hart");
  assert.doesNotMatch(herSide(w,partner.name,{date}),/Kim Hart|Private project 9/);
  w.household.lovers[0].partnerKnows="knows";
  assert.match(relationshipContext(w,partner,{id:"k"},{date}),/You know/);
  assert.equal(partnerDecision(w,partner,{date,place:"restaurant"}).action,"lead");
});
test("a romantic invitation can become company, never a completed encounter",()=>{
  const w=couple("Kim Hart, exclusive");
  const next=invite(w,"Romantic date at home");
  assert.equal(life(next).projects[0].title,"Friendly catch-up");
  assert.equal(next.schedule,undefined);
  assert.equal(life(next).encounters.length,0);
  assert.equal(partnerDecision(w,partner,{date,withdrawn:true}).action,"stop");
  delete w.character.born;
  assert.equal(partnerDecision(w,partner,{date}).action,"pause");
  assert.equal(life(invite(w,"Romantic date")).projects[0].result,"Declined");
});
test("busy and personal boundaries change invitations, without lowering loyalty",()=>{
  let w=couple("Kim Hart, open, private only",{loyalty:"Devoted"});
  w=personalAction(w,"r",{type:"facts",busyUntil:due,boundary:"crowds"},date);
  const later=invite(w,"Tea at home");
  assert.equal(life(later).projects[0].due,"2016-01-04");
  assert.equal(later.schedule,undefined);
  assert.equal(life(invite(w)).projects[0].result,"Declined");
  assert.equal(w.circle.people[0].loyalty,"Devoted");
});

test("conflicting and unnamed ties never assign a breach to a guessed person",()=>{
  for (const title of ["Terms: exclusive","husband, exclusive","unknown, exclusive","monogamous"]) {
    const w=couple(title);
    assert.equal(classifyEncounter(w,partner,fact).partnerBreach,false,title);
  }
  const w=couple("Kim Hart, exclusive");
  w.circle.people.push({id:"k1",name:"Kim Hart"},{id:"k2",name:"Kim Hart"});
  assert.equal(classifyEncounter(w,partner,fact).partnerBreach,false);
  w.household=normalizeHousehold({brides:[{name:"Lee",notes:"exclusive"}]});
  w.circle.people.push({id:"l",name:"Lee",stage:"wife",relationship:"separated"});
  assert.deepEqual(classifyEncounter(w,partner,fact).playerBreaches,[]);
});

test("a new public date respects the last stop and keeps a private counteroffer private",()=>{
  const w=couple("Kim Hart, husband");
  w.household=normalizeHousehold({lovers:[{name:partner.name,cheatingOn:"Kim Hart"}]});
  assert.equal(partnerDecision(w,partner,{date,place:"Private room at the restaurant"}).action,"ask");
  assert.equal(partnerDecision(w,partner,{date,place:"A crowded private club"}).action,"private");
  assert.equal(partnerDecision(w,partner,{date,refused:true}).action,"stop");
  assert.match(herSide(w,partner.name,{date,refused:true}),/decision to stop/);
});
