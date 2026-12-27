import test from "node:test";
import assert from "node:assert/strict";
import {businessCommand,enterpriseOf} from "./enterprise.js";
import {settleInvestors} from "./investors.js";
import {addGameDays} from "./gameDates.js";

const day=n=>addGameDays("2016-01-01",n);
const firm=w=>enterpriseOf(w).firms[0];
const skip=(w,a,b)=>settleInvestors(w,day(a),day(b)).world;
const act=(w,n,type,extra={})=>businessCommand(w,"A",day(n),{type,id:type+n,firm:enterpriseOf(w)?.firms[0]?.id,...extra});
function signed(rating){
  let w=act({countryStats:{A:{customStats:{fortune:3000000}}}},0,"found",{name:"Forge",capital:260000000});
  w=act(skip(w,0,14),14,"launch");
  w=skip(act(w,14,"search",{role:"CEO"}),14,17);
  firm(w).candidate.rating=rating;
  w=skip(act(w,17,"hire",{candidate:firm(w).candidate.id}),17,24);
  assert.equal(firm(w).contract,true,"The newly appointed CEO signed distribution");
  w=act(w,24,"delegate",{limit:50000000,reserve:1000});
  return skip(w,24,44);
}
test("a delegated CEO reviews the signed line once, with earlier commissioning for a stronger team",()=>{
  const slow=signed(1),fast=signed(5);
  const before=skip(fast,44,47);
  assert.equal(firm(before).expansion.date,day(58));
  const review=skip(JSON.parse(JSON.stringify(before)),47,48);
  assert.equal(firm(review).expansion.date,day(54));
  assert.equal(firm(skip(slow,44,48)).expansion.date,day(58));
  assert.equal(firm(skip(fast,44,53)).capacity,400);
  const final=skip(fast,44,54);
  assert.equal(firm(final).capacity,800);
  assert.equal(firm(final).events.filter(e=>e.text.includes("commissioned")).length,1);
  assert.deepEqual(firm(skip(review,48,54)).events,firm(final).events);
  assert.equal(firm(skip(act(fast,44,"delegate",{limit:0}),44,54)).capacity,400);
  assert.equal(firm(skip(final,44,54)).capacity,800);
  const team=structuredClone(fast);
  firm(team).executives.push({id:"ops",role:"COO",rating:5,name:"Kai",salary:50000,date:day(44)});
  assert.equal(firm(skip(team,44,52)).capacity,800);
});
test("only the assigned working specialist helps and an early slot cannot cancel the original booking",()=>{
  const w=signed(5);
  w.character.ais=[{id:"line",name:"Line",good:"Robotics",tier:"advanced",job:{kind:"company",company:"Forge"}}];
  const active=act(w,44,"automate",{operator:"line"});
  assert.equal(firm(skip(active,44,48)).expansion.date,day(53));
  active.character.ais[0].paused=true;
  assert.equal(firm(skip(active,44,48)).expansion.date,day(54));
  const reviewed=skip(w,44,48);
  reviewed.character.businesses[0]={...reviewed.character.businesses[0],bank:10};
  const waiting=skip(reviewed,48,54);
  assert.equal(firm(waiting).expansion.date,day(58));
  assert.equal(firm(waiting).capacity,400);
});
