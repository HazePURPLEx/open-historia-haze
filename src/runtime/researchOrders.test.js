import test from "node:test";
import assert from "node:assert/strict";
import { executeAdvisorCommand } from "./advisorCommands.js";
import { commitmentsOf, settleCommitments, withCommitmentCancelled, missedReport } from "./commitments.js";
import { settleResearch } from "./science.js";
import { normalizeWorldState } from "./gameState.js";
import { undoRecordChange } from "./recordChanges.js";
import { researchForecastText } from "./skipForecast.js";

const make = () => ({
  countryStats: { P: { customStats: { cash: 5000 } } },
  science: {
    settings: { fields: [{name:"Craft"}, {name:"Logic"}], moneyStat:"cash", baseDays:Array(10).fill(10), yearlyCost:Array(10).fill(365) },
    tree: [
      { name:"Poetry", field:"Logic", tier:1 },
      { name:"Circuits", field:"Logic", tier:1 },
      { name:"Controls", field:"Craft", tier:2, requires:["Circuits"] },
      { name:"Assembly", field:"Craft", tier:3, requires:["Controls"] },
      { name:"Engines", field:"Craft", tier:4 },
    ],
  },
});
const start = "2016-01-01", end = "2016-07-01";
const order = (world,text,id="order") => executeAdvisorCommand(world,text,{player:"P",date:start,round:1,id,chief:true});
const reopen = world => normalizeWorldState(JSON.parse(JSON.stringify(world)));
const skip = (world,from=start,to=end) => settleResearch(settleCommitments(world,from,to,{player:"P"}).world,"P",from,to);
const names = result => result.discovered.map(row => row.name);
const goal = "Continue my research on Assembly";

test("a named goal follows the saved prerequisites across fields, finishes once and stops spending",()=>{
  const w = order(make(),goal).world;
  const result = skip(reopen(w));
  assert.deepEqual(names(result), ["Circuits","Controls","Assembly"]);
  assert.equal(result.world.countryStats.P.customStats.cash,5000-result.spent);
  assert.equal(commitmentsOf(result.world,"P")[0].status,"done");
  assert.match(missedReport(result.world,"P"),/Assembly/);
  assert.ok(!result.world.science.settings.carryOn);
  assert.equal(skip(reopen(result.world),end,"2017-01-01").spent,0);
  const forecast=researchForecastText(w,"P",{origin:start,to:end});
  assert.match(forecast,/Assembly/);
  assert.doesNotMatch(forecast,/Poetry|Engines/);
  const early = skip(w,start,"2016-01-12");
  const late = skip(reopen(early.world),"2016-01-12",end);
  assert.deepEqual([...names(early),...names(late)],names(result));
  assert.equal(early.spent+late.spent,result.spent);
});

test("field delegation waits for new work, picks it up on reload and can be revoked",()=>{
  const w=order(make(),"Let my research team carry on with Craft").world;
  const out=skip(w);
  assert.deepEqual(names(out),["Circuits","Controls","Assembly","Engines"]);
  const next=reopen(out.world);
  next.science.tree.push({name:"Gears",field:"Craft",tier:2});
  assert.deepEqual(names(skip(next,end,"2017-01-01")),["Gears"]);
  const revoked=withCommitmentCancelled(next,"P",commitmentsOf(next,"P")[0].id,end);
  assert.deepEqual(names(skip(revoked,end,"2017-01-01")),[]);
});

test("impossible and unknown goals never fall back to unrelated research",()=>{
  for (const needs of [["Absent"],["Assembly"],["Circuits","Absent"]]) {
    const w=make();
    w.science.tree[2].requires=needs;
    const result=skip(order(w,goal).world);
    assert.equal(result.spent,0);
    assert.deepEqual(names(result),[]);
  }
  const w=make();
  assert.equal(order(w,"Continue my research on Time travel").world,w);
  w.science.tree[3].tier=10;
  w.science.settings.grantedFrom=10;
  assert.equal(skip(order(w,goal).world).spent,0);
});

test("a lab held by paused work stays paused and a stalled lab spends nothing",()=>{
  const w=make();
  w.science.research=[{tech:"Circuits",funding:"paused",progress:19}];
  const paused=skip(order(w,goal).world);
  assert.equal(paused.spent,0);
  assert.equal(paused.world.science.research[0].progress,19);
  const poor=make();
  poor.countryStats.P.customStats.cash=0;
  const stalled=skip(order(poor,goal).world);
  assert.equal(stalled.spent,0);
  assert.deepEqual(stalled.stalled,["Circuits"]);
});

test("revoking an AI's research permission removes its authority even after reload",()=>{
  const w=make();
  w.character={ais:[{id:"nova",name:"Nova",tier:"advanced"}]};
  const a=order(w,"Let Nova carry on with Assembly").world;
  const b=order(a,"Revoke Nova's research permission","b").world;
  assert.equal(skip(reopen(b)).spent,0);
  assert.equal(order(b,"Let Nova carry on with Assembly","c").world,b);
});

test("a research build leaves existing jobs intact, works from completion and cannot duplicate on replay",()=>{
  const w=make();
  w.science.settings.baseDays=Array(10).fill(500);
  w.character={ais:[{id:"ledger",name:"Ledger",tier:"medium",job:{kind:"trading"}}]};
  const text="Build an advanced AI for research and continue my research on Assembly";
  const result=order(w,text);
  assert.ok(result?.recordChangeId);
  assert.equal(commitmentsOf(result.world,"P").length,2);
  assert.equal(order(result.world,text).world,result.world);
  assert.equal(commitmentsOf(undoRecordChange(result.world,"order").world,"P").length,0);
  const out=skip(reopen(result.world));
  const [old,built]=out.world.character.ais;
  assert.equal(old.job.kind,"trading");
  assert.equal(old.tier,"medium");
  assert.equal(built.job.kind,"research");
  assert.equal(built.permissions.spend,false);
  const handover=commitmentsOf(out.world,"P").find(row=>row.domain==="ai").ended;
  const first=skip(result.world,start,handover);
  const second=skip(reopen(first.world),handover,end);
  assert.equal(first.world.science.research[0].progress,skip(order(w,goal).world,start,handover).world.science.research[0].progress);
  assert.equal(second.world.science.research[0].progress,out.world.science.research[0].progress);
  assert.equal(settleCommitments(reopen(out.world),start,end,{player:"P"}).world.character.ais.length,2);
});

test("another player's goal cannot choose work, and explicit general automation stays independent",()=>{
  const w=order(make(),goal).world;
  assert.equal(settleResearch(w,"Other",start,end).spent,0);
  const a=order(w,"Let my research team carry on","general").world;
  const result=skip(a);
  assert.deepEqual(names(result),["Circuits","Controls","Assembly","Poetry","Engines"]);
  assert.equal(result.world.science.settings.carryOn,true);
  assert.equal(commitmentsOf(result.world,"P").filter(row=>row.status==="active").length,1);
  const automated=make();
  automated.science.settings.auto=true;
  assert.equal(names(skip(order(automated,goal).world)).length,5);
});

test("a specialist can be cancelled before delivery without losing or duplicating other work",()=>{
  const draft=order(make(),"Build an advanced AI for research").world;
  const row=commitmentsOf(draft,"P")[0];
  const revoked=withCommitmentCancelled(draft,"P",row.id,start);
  assert.ok(!skip(reopen(revoked)).world.character?.ais?.length);
  const w=make();
  w.character={ais:Array.from({length:30},(_,i)=>({id:"id"+i,name:"AI"+i,tier:"advanced"}))};
  assert.equal(order(w,"Build an advanced AI for research").world,w);
  const full={...draft,character:w.character};
  const delayed=skip(full).world;
  assert.equal(commitmentsOf(delayed,"P")[0].status,"active");
  delayed.character.ais.pop();
  const released=skip(reopen(delayed),end,"2016-08-01").world;
  assert.equal(released.character.ais.length,30);
  assert.equal(commitmentsOf(released,"P")[0].ended,"2016-07-02");
});

test("the forecast uses the real research handover date and keeps its copy private",()=>{
  const w=make();
  w.science.settings.baseDays=Array(10).fill(120);
  const a=order(w,"Build an advanced AI for research and continue my research on Assembly").world;
  const initial=structuredClone(a);
  const forecast=researchForecastText(a,"P",{origin:start,to:end});
  assert.deepEqual(a,initial);
  const out=skip(a);
  assert.ok(out.discovered.length>0);
  for(const row of out.discovered) assert.ok(forecast.includes(row.date+": "+row.name));
});
