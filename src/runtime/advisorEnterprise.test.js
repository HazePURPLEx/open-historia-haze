import test from "node:test";
import assert from "node:assert/strict";
import { executeAdvisorCommand } from "./advisorCommands.js";
import { businessCommand, enterpriseOf } from "./enterprise.js";
import { settleInvestors } from "./investors.js";
import { fortuneOf, companyAccountOf } from "./character.js";
import { undoRecordChange } from "./recordChanges.js";
const date = "2016-01-15";
const start = "2016-01-01";
const run = (world, input, id="check") => executeAdvisorCommand(world,input,{player:"A",chief:true,id,date,round:1});
const seed = (fortune=2000) => ({countryStats:{A:{customStats:{fortune}}}});
const market = w => enterpriseOf(w).market[0];
const buy = "Buy 100 Northstar shares at £10";
const reload = w => JSON.parse(JSON.stringify(w));

test("Ventures purchase is visible to chief, sale and undo use the same position",()=>{
  const w = businessCommand(seed(),"A",date,{type:"market",id:"ui",issuer:"northstar",date,price:1000,units:100,side:"buy"});
  assert.match(run(w,"my portfolio").text,/Northstar × 100/);
  const sold = run(w,"Sell 40 Northstar shares at least £10").world;
  assert.equal(market(sold).units,60);
  assert.equal(fortuneOf(sold,"A"),1400);
  const back=undoRecordChange(reload(sold),"check").world;
  assert.equal(market(back).units,100);
  assert.equal(fortuneOf(back,"A"),1000);
});

test("mixed chief order and replay never book a second purchase",()=>{
  const mixed=buy+" and launch Missing now";
  const w=reload(run(seed(),mixed).world);
  assert.equal(market(w).units,100);
  assert.equal(fortuneOf(w,"A"),1000);
  assert.equal(run(w,mixed).world,w);
  assert.equal(run(w,"retry","again").world,w);
  const original=seed();
  assert.equal(run(original,mixed+". Both or neither.").world,original);
});

test("insufficient funds, failed price checks and overselling leave the world untouched",()=>{
  const w=seed(999);
  for(const input of [buy,"Buy 10 Northstar at £9","Sell 10 Northstar at £10"]) {
    assert.equal(run(w,input).world,w);
    assert.equal(fortuneOf(w,"A"),999);
  }
});

test("chief uses the same pilot gate, company funding and commissioning as Ventures",()=>{
  const w=businessCommand(seed(3000000),"A",start,{type:"found",name:"North Ltd",id:"found",capital:200000000});
  const launch="Launch North Ltd now";
  assert.equal(run(w,launch).world,w);
  const pilot=settleInvestors(w,start,date).world;
  const funded=run(pilot,"Fund North Ltd with £200","fund").world;
  assert.equal(companyAccountOf(funded.character,"North Ltd").bank,2000200);
  const active=run(funded,launch).world;
  assert.equal(enterpriseOf(active).firms[0].stage,"launched");
  assert.equal(companyAccountOf(active.character,"North Ltd").bank,1925200);
  assert.equal(run(reload(active),launch,"another").world.character.businesses[0].bank,1925200);
});

test("factory CEO shows in Advisor before and after start and cannot be hired twice",()=>{
  let w=businessCommand(seed(3000000),"A",start,{type:"found",name:"North Ltd",id:"found",capital:200000000});
  const firm="plant-found";
  w=businessCommand(w,"A",start,{type:"search",id:"search",firm,role:"CEO"});
  w=settleInvestors(w,start,"2016-01-04").world;
  const candidate=enterpriseOf(w).firms[0].candidate;
  const hire={type:"hire",id:"hire",firm,candidate:candidate.id};
  const reserved={...w,advisorOrders:{appointments:[{firm,op:{role:"CEO"}}]}};
  assert.throws(()=>businessCommand(reserved,"A","2016-01-04",hire),/pending appointment/);
  w=businessCommand(w,"A","2016-01-04",hire);
  const query="Who is the CEO of North Ltd?";
  assert.match(run(w,query).text,/Scheduled/);
  w=settleInvestors(w,"2016-01-04",date).world;
  assert.ok(run(w,query).text.includes(candidate.name));
  assert.match(run(w,"Appoint Maya as CEO of North Ltd").text,/managed in Ventures/);
});

test("world normalization preserves both books and undo removes a chief purchase once", async ()=>{
  const { normalizeWorldState }=await import("./gameState.js");
  const w=normalizeWorldState(seed());
  const saved=normalizeWorldState(reload(run(w,buy).world));
  assert.equal(market(saved).units,100);
  assert.equal(run(saved,buy).world,saved);
  assert.match(run(saved,"my portfolio","query").text,/Northstar × 100/);
  const back=undoRecordChange(saved,"check");
  assert.equal(back.blocked,"");
  assert.equal(fortuneOf(back.world,"A"),2000);
  assert.equal(enterpriseOf(back.world),undefined);
  assert.equal(run(back.world,buy).world,back.world);
});
