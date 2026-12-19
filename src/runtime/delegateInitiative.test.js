import test from "node:test";
import assert from "node:assert/strict";
import {withRegistry} from "./marketRegistry.js";
import {normalizeHousehold} from "./household.js";
import {issuePath,briefFor,revisePath} from "./pathOrders.js";
import {settleCults} from "./threeForms.js";
import {textThreadWith} from "./phoneTexts.js";
import {addGameDays} from "./gameDates.js";
const day=n=>addGameDays("2016-01-01",n);
const skip=(w,a,b)=>settleCults(w,day(a),day(b)).world;
const agent={id:"a",name:"Rae",status:"active",born:"1980",group:"secret",deal:"Introductions"};
test("a trusted contact checks a named market target after access, once and privately",()=>{
  const enterprise=withRegistry({market:[]},{seed:"contact",date:day(0)});
  const company=enterprise.registry.issuers.find(i=>!i.model);
  const w=issuePath({circle:{people:[agent]},phone:{threads:[]},ventures:{enterprise}},
    {id:"access",agent:"circle:a",kind:"network",task:"access",target:company.name},day(0));
  const access=skip(w,0,7);
  assert.equal(access.paths.orders[0].intel,undefined);
  const done=skip(w,0,30);
  const order=briefFor(done,"player")[0];
  assert.equal(order.intel.issuer,company.id);
  assert.equal(order.intel.date,day(10));
  assert.match(order.result,/per share/);
  assert.deepEqual(briefFor(done,"stranger"),[]);
  assert.equal(textThreadWith(done.phone,"Rae").messages.length,1);
  assert.doesNotMatch(textThreadWith(done.phone,"Rae").messages[0].text,/share|£/);
  assert.deepEqual(skip(JSON.parse(JSON.stringify(access)),7,30),done);
  assert.deepEqual(skip(done,0,30),done);
  assert.equal(skip(revisePath(w,"access",day(1)),0,30).paths.orders[0].intel,undefined);
  const busy={...access,household:{personal:[{id:"a",name:agent.name,busyUntil:day(12)}]}};
  assert.equal(skip(busy,7,12).paths.orders[0].intel,undefined);
  assert.equal(skip(busy,7,14).paths.orders[0].intel.date,day(13));
  access.circle={people:[{...agent,status:"retired"}]};
  assert.equal(skip(access,7,30).paths.orders[0].intel,undefined);
});
test("an officer chooses a specialist for service, then rotates the duty, respecting availability",()=>{
  const w={circle:{people:[agent,{...agent,id:"b",name:"Ellis",role:"Clinic nurse"},{...agent,id:"c",name:"Kim",role:"Driver"}]},
    household:normalizeHousehold({cults:[{id:"relief",name:"Relief",head:"Rae",ranks:"Member, Officer, Head",
      members:["Rae","Ellis","Kim"].map((name,i)=>({id:String(i),name,rank:i?"Member":"Head",devotion:80}))}]})};
  const initial=issuePath(w,{id:"shift",agent:"member:0",scope:"relief",kind:"chapter",task:"service",target:"Clinic",cadence:7},day(0));
  const month=skip(initial,0,30), order=month.paths.orders[0];
  assert.deepEqual(order.history.map(o=>o.lead),["1","2","1","2"]);
  const busy=structuredClone(initial);
  busy.household.personal=[{id:"b",name:"Ellis",busyUntil:day(6)}];
  const early=skip(busy,0,4);
  assert.equal(early.paths.orders[0].history[0].lead,"2");
  assert.ok(early.paths.orders[0].progress<order.history[0].progress);
  assert.deepEqual(skip(skip(initial,0,3),3,30),month);
  assert.match(order.result,/Kim/);
});

import {assignmentsFor} from "./privateAssignments.js";
import {personalAction} from "./personalLife.js";
test("only the assigned contact's card can recall a standing post",()=>{
  const c={...agent,deal:"Security"};
  const b={...agent,id:"b",name:"Tao"};
  const w=skip({circle:{people:[c,b]},character:{turf:[{id:"l",name:"Lab",status:"held",runBy:c.name}]}},0,5);
  assert.equal(assignmentsFor(w,b).length,0);
  const [a]=assignmentsFor(w,c);
  const action={type:"recallWatch",id:a.id};
  assert.equal(personalAction(w,"b",action,day(5)),w);
  const done=personalAction(w,"a",action,day(5));
  assert.equal(done.paths.command.posts.length,0);
  assert.equal(assignmentsFor(done,c)[0].result,"withdrawn");
});
