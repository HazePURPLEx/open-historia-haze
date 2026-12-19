import test from "node:test";
import assert from "node:assert/strict";
import {normalizeCircle} from "./circle.js";
import {normalizeHousehold} from "./household.js";
import {settleMirrors} from "./mirrors.js";
import {settleSchedule} from "./schedule.js";
import {personalAction} from "./personalLife.js";
import {textThreadWith} from "./phoneTexts.js";
import {addGameDays} from "./gameDates.js";

const start="2016-01-01", day=n=>addGameDays(start,n);
const name="Rae Lee";
function initial(stage="friend",likes=""){
  return {character:{born:"1990-02-01"},phone:{threads:[]},
    circle:normalizeCircle({people:[{name,id:"r",stage,born:"1988-01-01",standing:"close",group:"friend"}]}),
    household:normalizeHousehold({profiles:[{name,likes}]})};
}
const skip=(w,a,b)=>settleMirrors(settleSchedule(w,day(a),day(b)).world,day(a),day(b)).world;
const life=w=>w.household.personal[0];
const texts=w=>textThreadWith(w.phone,name)?.messages || [];
test("friends pursue their own ambition, with an earlier review after real help",()=>{
  const w=personalAction(initial(),"r",{type:"facts",goal:"Music festival"},start);
  const plan=life(w).projects[0];
  const month=skip(w,0,30);
  assert.match(life(month).projects[0].result,/shortlist/);
  assert.equal(life(month).kept,0);
  assert.equal(texts(month).length,1);
  assert.match(texts(month)[0].text,/Music festival/);
  const help=skip(personalAction(w,"r",{type:"join",key:plan.key},start),0,10);
  assert.equal(life(help).kept,1);
  assert.equal(life(help).projects[1].due,day(14));
  assert.equal(life(month).projects[1].due,day(21));
  const pass=skip(personalAction(w,"r",{type:"pass",key:plan.key},start),0,30);
  assert.match(life(pass).projects[0].result,/shortlist/);
  assert.equal(texts(pass).length,0);
  let daily=w;
  for(let i=0;i<30;i++) daily=skip(daily,i,i+1);
  for(const result of [daily,skip(JSON.parse(JSON.stringify(skip(w,0,3))),3,30),skip(month,0,30),skip(w,0,365)]){
    assert.deepEqual(life(result),life(month));
    assert.deepEqual(texts(result),texts(month));
  }
});
test("partner suggests planning a weekend, family suggests lunch, neither reserves travel",()=>{
  for(const [stage,likes,title] of [["wife","Travel","Plan a weekend away"],["family","Family meals","Family lunch"]]){
    const w=skip(initial(stage,likes),0,1);
    const p=life(w).projects[0];
    assert.equal(p.title,title);
    assert.equal(p.due,day(8));
    assert.equal(w.schedule?.plans?.length||0,0);
    const joined=personalAction(w,"r",{type:"join",key:p.key},day(1));
    assert.equal(joined.schedule.plans.length,1);
    assert.equal(life(skip(joined,1,30)).kept,1);
    assert.equal(texts(skip(w,1,365)).length,1);
  }
});
