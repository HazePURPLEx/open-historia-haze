import test from "node:test";
import assert from "node:assert/strict";
import { issuePath, revisePath, briefFor, advancePaths } from "./pathOrders.js";
import { settleCults } from "./threeForms.js";
const start = "2016-01-01";
const base = { household: { mirrors: [{ name: "Valeria", form: "architect", back: true }] },
  circle: { people: [{ name: "Ada", id: "a", group: "secret", status: "active", deal: "Introductions", born: "1987" }] } };
const request = { id: "1", kind: "network", task: "access", target: "Guild", agent: "mirror:architect" };
test("private channels survive interruption, reload and replay. Briefing reveals only the selected assignment", () => {
  const w = issuePath(base, request, start);
  assert.equal(issuePath(w,request,start),w);
  assert.equal(briefFor(w,"circle:a").length,0);
  const shared = revisePath(w,"1",start,"circle:a");
  assert.equal(briefFor(shared,"circle:a").length,1);
  assert.deepEqual(briefFor(shared,"stranger"),[]);
  const early = settleCults(shared,start,"2016-01-02").world;
  assert.equal(early.paths.access.length,0);
  const done = settleCults(JSON.parse(JSON.stringify(early)),"2016-01-02","2016-01-03").world;
  assert.equal(done.paths.access.length,1);
  assert.equal(advancePaths(done,"2016-01-03"),done);
  const next = issuePath(done,{...request,id:"2",task:"audience"},"2016-01-03");
  assert.equal(next.paths.orders[1].due,"2016-01-04");
  assert.equal(briefFor(next,"circle:a").length,1);
  assert.equal(advancePaths(next,"2016-01-04").paths.access[0].audiences,1);
  assert.equal(advancePaths(revisePath(w,"1",start),"2016-02-01").paths.access.length,0);
  assert.equal(base.paths,undefined);
});
test("no unrecruited Mirror, invented access or underage agent",()=>{
  assert.throws(()=>issuePath({},request,start));
  assert.throws(()=>issuePath(base,{...request,task:"audience"},start));
  assert.throws(()=>issuePath({ circle:{people:[{...base.circle.people[0],born:"2005"}]} },{...request,agent:"circle:a"},start));
});

const commandBase = { household: { mirrors: [{ name: "Seraphina", form: "warlord", back: true }] },
  character: { rivals: [{ id: "r", name: "Company", status: "at war", stages: [] }],
    turf: [{ id: "t", name: "Port", status: "contested", contestedBy: "Company", stages: [], pays: 900 }] } };
const protect = { id: "3", kind: "command", task: "secure", turf: "t", rival: "r", agent: "mirror:warlord" };
test("Seraphina secures contested turf, keeps other posts intact, and stands down on recall",()=>{
  const planned = issuePath(commandBase,protect,start);
  const both = issuePath(planned,{...protect,id:"4",task:"guard",target:"Office",rival:""},start);
  const done = advancePaths(both,"2016-01-02");
  assert.equal(done.character.rivals[0].status,"bowed");
  assert.equal(done.character.turf[0].status,"held");
  assert.equal(done.character.turf[0].pays,900);
  assert.equal(done.paths.command.posts.length,2);
  assert.equal(advancePaths(done,"2016-01-31"),done);
  const recalled = revisePath(done,"3","2016-01-04");
  assert.deepEqual(recalled.paths.command.posts.map(p=>p.target),["Office"]);
  assert.equal(commandBase.character.turf[0].status,"contested");
});
test("personal capabilities matter and a routine escort invents no rival",()=>{
  const order = {...protect,agent:"player",task:"escort",target:"Delegate"};
  const ordinary = advancePaths(issuePath(commandBase,order,start),"2016-01-02");
  assert.equal(ordinary.paths.orders[0].status,"active");
  const powered = {...commandBase,character:{...commandBase.character,powers:[{name:"Shield",level:"Ring: active"}]}};
  const done = advancePaths(issuePath(powered,order,start),"2016-01-02");
  assert.equal(done.character.rivals[0].status,"bowed");
  assert.equal(done.paths.command.escorts,1);
  const quiet = advancePaths(issuePath(commandBase,{...order,rival:""},start),"2016-01-31");
  assert.deepEqual(quiet.character,commandBase.character);
});

import { normalizeHousehold } from "./household.js";
const chapterBase = { ...base, household: normalizeHousehold({
  mirrors:[{form:"paragon",back:true,name:"Sophie"}],
  cults:[{id:"c",name:"Guild",secret:true,ranks:"Member, Officer, Head",members:[{id:"m",name:"Lee",rank:"Member",devotion:72}]}] }),
  circle: {people:[{id:"p",name:"Jo",born:"1980",status:"active",standing:"warm",role:"Tutor"}]} };
const gathering = { id:"g", kind:"chapter", task:"gather", scope:"c", agent:"member:m", target:"Tutoring", cadence:7, volunteers:["p"] };
test("weekly chapter work, one real volunteer, identical month split at an early stop",()=>{
  const w = issuePath(chapterBase,gathering,start);
  const early = settleCults(w,start,"2016-01-03").world;
  assert.equal(early.household.cults[0].members.length,1);
  const month = settleCults(w,start,"2016-02-01").world;
  const split = settleCults(JSON.parse(JSON.stringify(early)),"2016-01-03","2016-02-01").world;
  assert.deepEqual(split,month);
  assert.equal(month.paths.orders[0].cycles,5);
  assert.equal(month.household.cults[0].members.length,2);
  assert.equal(month.household.cults[0].members[1].joined,"2016-01-04");
  assert.deepEqual(settleCults(month,start,"2016-02-01").world,month);
  const stopped = revisePath(month,"g","2016-02-01");
  assert.equal(advancePaths(stopped,"2017-02-01"),stopped);
  assert.equal(chapterBase.household.cults[0].members.length,1);
});
test("Sophie mobilises early, no assumed volunteers, mentoring promotes without replacing head",()=>{
  const w = issuePath(chapterBase,{...gathering,agent:"mirror:paragon",volunteers:[]},start);
  const early = advancePaths(w,"2016-01-02");
  assert.equal(early.paths.orders[0].cycles,1);
  assert.equal(early.household.cults[0].members.length,1);
  const trained = advancePaths(issuePath(early,{...gathering,id:"t",task:"mentor",volunteers:[]},"2016-01-02"),"2016-05-01");
  assert.equal(trained.household.cults[0].members[0].rank,"Officer");
  assert.equal(trained.household.cults[0].members[0].devotion,100);
  assert.throws(()=>issuePath(chapterBase,{...gathering,volunteers:["unknown"]},start));
  const gone = advancePaths({...w,household:normalizeHousehold({})},"2016-03-01");
  assert.equal(gone.paths.orders[0].status,"recalled");
});

test("a single private endorsement can be reserved, released and spent once, with no sponsor in the chapter",()=>{
  let world = {...chapterBase,household:{...chapterBase.household,mirrors:[...base.household.mirrors,...chapterBase.household.mirrors]}};
  world = advancePaths(issuePath(world,request,start),"2016-01-03");
  world = advancePaths(issuePath(world,{...request,id:"a",task:"audience"},"2016-01-03"),"2016-01-04");
  world = advancePaths(issuePath(world,{...request,id:"b",task:"backing"},"2016-01-04"),"2016-01-05");
  const endorsed = {...gathering,sponsor:"1",volunteers:[]};
  const pending = issuePath(world,endorsed,"2016-01-05");
  assert.throws(()=>issuePath(pending,{...endorsed,id:"x"},"2016-01-05"));
  const retry = issuePath(revisePath(pending,"g","2016-01-06"),{...endorsed,id:"new"},"2016-01-06");
  const done = advancePaths(retry,"2016-02-01");
  assert.equal(done.paths.access[0].backing,0);
  assert.equal(done.paths.orders.at(-1).history.filter(h=>h.supported).length,1);
  assert.equal(JSON.stringify(done.household.cults).includes("Valeria"),false);
});

test("mock skip delivery stops on the real date, without duplicating mixed operations after reload",()=>{
  const w = {...chapterBase, character:commandBase.character,
    household:{...chapterBase.household,mirrors:[...base.household.mirrors,...commandBase.household.mirrors,...chapterBase.household.mirrors]}};
  const queued = [request,protect,gathering].reduce((s,o)=>issuePath(s,o,start),w);
  const skip = (world,response) => settleCults(world,start,response.actualStop).world;
  const early = skip(queued,{actualStop:"2016-01-02",requested:"2016-02-01"});
  assert.equal(early.paths.access.length,0);
  assert.equal(early.character.rivals[0].status,"bowed");
  const end = { actualStop:"2016-02-01" };
  const resumed = skip(JSON.parse(JSON.stringify(early)),end);
  assert.deepEqual(resumed,skip(queued,end));
  assert.deepEqual(skip(resumed,end),resumed);
});

test("earned milestones expand recruitment under a different officer and matching interests change progress",()=>{
  const people = ["Jo","Rae","May"].map(name=>({...chapterBase.circle.people[0],id:name,name}));
  const world = {...chapterBase, circle:{people:[...people,{id:"lee",name:"Lee",status:"active",role:"Tutoring coordinator"}]}};
  const service = {...gathering,agent:"mirror:paragon",task:"service",volunteers:[]};
  const first = advancePaths(issuePath(world,service,start),"2016-01-09");
  assert.equal(first.paths.orders[0].progress,45);
  const after = revisePath(first,"g","2016-01-09");
  const intake = {...gathering,id:"new",volunteers:["Jo","May","Rae"],cadence:0};
  const initial = advancePaths(issuePath(world,intake,start),"2016-01-04");
  const expanded = advancePaths(issuePath(after,intake,"2016-01-09"),"2016-01-12");
  assert.equal(initial.household.cults[0].members.length,2);
  assert.equal(expanded.household.cults[0].members.length,3);
});
test("a delegated post ends on loss of authorisation, without erasing past deterrence",()=>{
  const done = advancePaths(issuePath(commandBase,protect,start),"2016-01-02");
  const next = advancePaths({...done,household:{mirrors:[]}},"2016-01-03");
  assert.deepEqual(next.paths.command.posts,[]);
  assert.equal(next.paths.command.deterred,1);
  assert.equal(next.character.rivals[0].status,"bowed");
});
test("briefing a second contact does not reveal the network or the agent's loyalty",()=>{
  const pending = issuePath(base,request,start);
  const informed = revisePath(pending,"1",start,"circle:a");
  const [notice] = briefFor(informed,"circle:a");
  assert.equal(notice.target,"Guild");
  for (const key of ["agent","informed","name","loyalty","role"]) assert.equal(key in notice,false);
});

test("retrying overlapping windows cannot double-credit a recorded conversation",()=>{
  const world = {...chapterBase,household:normalizeHousehold({...chapterBase.household,contacts:[{name:"Lee",lastSpoke:"2016-01-06"}]})};
  const first = settleCults(world,start,"2016-01-07").world;
  assert.equal(first.household.cults[0].members[0].devotion,74);
  assert.deepEqual(settleCults(first,start,"2016-01-10").world,first);
});
