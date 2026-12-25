import test from "node:test";
import assert from "node:assert/strict";
import { privateAction, privateContext } from "./privateContinuity.js";
import { normalizeHousehold } from "./household.js";
import { withSceneLeft } from "./sceneHer.js";
import { sceneGate } from "./sceneGate.js";
import { withRecordChange, undoRecordChange } from "./recordChanges.js";
const date="2016-01-03";
const make=()=>({
  circle:{people:["Alex Smith","Alex Jones"].map((name,i)=>({id:String(i),name,born:"1988-04-09"}))},
  character:{born:"1990-03-01"}, household:normalizeHousehold({}),
});
const act=(w,a,id="0")=>privateAction(w,id,a,date);
const end=(w,id,told=[])=>withSceneLeft(w,{id,started:date,with:w.circle.people.map(c=>c.name),beats:[{acts:["dancing"],asked:"Check in with her"}]},told,{happened:true});
const read=w=>normalizeHousehold(JSON.parse(JSON.stringify(w.household))).personal.find(r=>r.id==="0");
test("covered marks, individual knowledge and a separate explanation",()=>{
  const mark={type:"appearance",kind:"tattoo",label:"River",meaning:"My old home"};
  const observe={type:"observe",label:"River"};
  let w=act(make(),mark);
  assert.equal(act(w,observe).household.personal,undefined);
  w=act(act(w,{...mark,visible:true}),observe);
  assert.equal(read(act(w,observe)).memories.length,1);
  assert.doesNotMatch(privateContext(w,w.circle.people[0]),/My old home/);
  w=act(act(w,mark),{...observe,type:"explain"});
  assert.match(privateContext(w,w.circle.people[0]),/My old home/);
  assert.equal(privateContext(w,w.circle.people[1]),"");
});
test("same-day scenes, failed recap, exact names, individual preferences, confirmation, undo",()=>{
  const w=act(make(),{type:"preferences",preference:"dancing"});
  const one=end(w,"one",[{name:"Alex Jones",learned:"jazz"}]);
  assert.equal(one.household.profiles.find(p=>p.name==="Alex Smith")?.likes||"","");
  const two=end(one,"two");
  const before=end(two,"two");
  assert.equal(read(before).encounters.length,2);
  const confirm={type:"confirm",source:"one",mutual:true};
  assert.equal(read(act(before,{...confirm,mutual:false})).rapport,0);
  const yes=act(before,confirm);
  assert.equal(read(act(yes,confirm)).familiarity,1);
  assert.equal(read(act(yes,{...confirm,source:"two"})).familiarity,2);
  // A shared activity cannot establish who chose it.
  assert.equal(read(yes).rapport,act(before,confirm,"1").household.personal.find(r=>r.id==="1").rapport);
  assert.equal(read(yes).encounters[0].matched,false);
  const undone=undoRecordChange(withRecordChange(before,yes,{id:"reaction"}),"reaction").world;
  assert.equal(read(undone).rapport,0);
});
test("refusal, unknown age, underage and recorded limits block progress",()=>{
  for(const born of ["","2001-01-01","1998"]){
    const w=make(); w.character.born=born;
    assert.equal(end(w,"x").household.personal,undefined);
  }
  const w=make(); delete w.circle.people[0].born;
  assert.throws(()=>act(w,{type:"preferences"}));
  const limited=end(act(make(),{type:"preferences",limit:"dancing"}),"x");
  assert.equal(read(act(limited,{type:"confirm",source:"x",mutual:true})).rapport,0);
  const no=act(end(make(),"y"),{type:"refuse",source:"y"});
  assert.equal(sceneGate(no,["Alex Smith"],{date}).ok,false);
  assert.equal(read(act(no,{type:"confirm",source:"y",mutual:true})).rapport,0);
  assert.equal(sceneGate(act(no,{type:"preferences",paused:false}),["Alex Smith"],{date}).ok,true);
});
test("established abilities improve rapport only after confirmation",()=>{
  const strong=make();
  Object.assign(strong.character,{appearance:{build:"athletic"},looks:10,powers:[{name:"Intimate mastery",always:true}]});
  const score=w=>read(act(end(w,"x"),{type:"confirm",source:"x",mutual:true})).rapport;
  assert.equal(score(strong)-score(make()),3);
});
