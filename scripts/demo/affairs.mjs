// Run from the repository root with node scripts/demo/affairs.mjs.
// Synthetic adults only. No model, network, UI or campaign files required.
import assert from "node:assert/strict";
import {normalizeCircle} from "../../src/runtime/circle.js";
import {normalizeHousehold} from "../../src/runtime/household.js";
import {personalAction,settlePersonalLife} from "../../src/runtime/personalLife.js";
import {privateAction} from "../../src/runtime/privateContinuity.js";
import {herSide,withSceneLeft} from "../../src/runtime/sceneHer.js";
import {partnerDecision,relationshipContext} from "../../src/runtime/relationshipDecisions.js";
import {settleSchedule} from "../../src/runtime/schedule.js";
import {textThreadWith} from "../../src/runtime/phoneTexts.js";

const date = "2016-01-02", tomorrow = "2016-01-03";
const actor = {name:"Ren Bell",id:"r",born:"1990-02-12",standing:"close",stage:"dating"};
const viewer = {name:"Kim Hart",id:"k",born:"1989-05-01"};
const place = "Dinner at a public restaurant";
const mock = () => ({told:[],beats:[{acts:["dancing"],asked:"Check in with her"}]});
export function fixture(terms,knowledge) {
  const lovers = knowledge ? [{id:"a1",name:actor.name,cheatingOn:viewer.name,partnerKnows:knowledge}] : [];
  return {
    character:{born:"1988-01-01"},phone:{threads:[]},
    circle:normalizeCircle({people:[{...actor,partner:viewer.name+", "+terms},viewer]}),
    household:normalizeHousehold({lovers,profiles:[{name:actor.name,personality:"Confident"}]}),
  };
}

function run(label,terms,knowledge) {
  const w = fixture(terms,knowledge);
  const invitation = personalAction(w,actor.id,{type:"invite",title:place,due:date},"2016-01-01");
  const offer = invitation.household.personal[0].projects[0];
  const opening = partnerDecision(w,actor,{date,place});
  const during = partnerDecision(w,actor,{date,place,turn:1});
  assert.ok(herSide(w,actor.name,{date,scene:{with:[actor.name],place,beats:[]}}).includes(opening.reason));
  assert.equal(invitation.household.lovers.length,w.household.lovers.length);
  assert.equal(invitation.schedule?.plans?.length || 0,label==="secret" ? 0 : 1);
  // The public preview is discarded. Separately replay the same mutually
  // confirmed private evening for all six saves, including the counteroffer.
  const {told,beats} = mock();
  const scene = {id:"s",started:date,with:[actor.name],place:"At home in private",beats};
  const pending = withSceneLeft({...w,sceneNights:[{id:"s",date,with:scene.with,next:[]}]},scene,told,{happened:true});
  const closed = privateAction(pending,actor.id,{type:"confirm",mutual:true,source:scene.id},date);
  const next = settlePersonalLife(settleSchedule(closed,date,tomorrow).world,date,tomorrow);
  const line = textThreadWith(next.phone,actor.name).messages.at(-1).text;
  assert.ok(herSide(next,actor.name,{date:tomorrow}).includes(line));
  if (knowledge!=="knows") assert.equal(relationshipContext(next,actor,viewer,{date:tomorrow}),"");
  const later = partnerDecision(next,actor,{date:tomorrow,place});
  return {label,offer:offer.title,opening:opening.action,during:during.action,
    link:closed.household.lovers[0]?.cheatingOn || "none",morning:line,later:later.action};
}

export function demo() {
  return [run("exclusive","exclusive"),run("open","open relationship"),run("secret","spouse","nothing"),
    run("known","spouse","knows"),run("separated","separated"),run("unknown","spouse")];
}
function play(answer) {
  const start = fixture("spouse","nothing");
  const invited = personalAction(start,actor.id,{type:"invite",title:place,due:date},"2016-01-01");
  const offer = invited.household.personal[0].projects[0];
  console.log(invited.household.personal[0].memories.at(-1).text,offer.title,offer.due);
  if (!["join","pass"].includes(answer)) return;
  const choice = personalAction(invited,actor.id,{type:answer,key:offer.key},"2016-01-01");
  const result = settlePersonalLife(settleSchedule(choice,"2016-01-01",tomorrow).world,"2016-01-01",tomorrow);
  const life = result.household.personal[0];
  assert.equal(life.kept,answer==="join" ? 1 : 0);
  assert.equal(life.encounters.length,0);
  console.log({answer,kept:life.kept,encounters:life.encounters.length,knowledge:result.household.lovers[0].partnerKnows});
}
if (process.argv[1]?.replaceAll("\\","/").endsWith("/affairs.mjs")) {
  if (process.argv[2]) play(process.argv[2]);
  else console.table(demo());
}
