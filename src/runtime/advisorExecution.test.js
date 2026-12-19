import test from "node:test";
import assert from "node:assert/strict";
import {advisorIntent,executeAdvisorCommand} from "./advisorCommands.js";
import {commitmentsOf,settleCommitments} from "./commitments.js";
import {undoRecordChange} from "./recordChanges.js";
import {fortuneOf} from "./character.js";
const date = "2016-12-23";
const demo = "Jax, establish a robotics business, invest £20 million, appoint the best available CEO and have Sophie organise a public launch next month.";
const seed = () => ({
  countryStats:{P1:{customStats:{fortune:50000000}}},
  household:{mirrors:[{name:"Sophie Sterling",age:31}],contacts:[{id:"p1",name:"Maya",age:43}]},
  deals:{deals:[{id:"job",with:"Maya",signed:date,status:"accepted",
    terms:[["Employer","Northgate Robotics"],["Role","CEO"],["Annual salary","£36500"]].map(([point,his])=>({point,his,theirs:his}))}]}
});
const run = (world,text,id="message") => executeAdvisorCommand(world,text,{chief:true,player:"P1",date,id,round:1});
const orders = w => commitmentsOf(w,"P1");

test("four-part message posts real changes, one receipt, one undo",()=>{
  const {world,text} = run(seed(),demo);
  const firm = world.character.businesses[0];
  assert.equal(firm.bank,20000000,text);
  assert.equal(fortuneOf(world,"P1"),30000000);
  assert.equal(firm.directors[0]?.name,"Maya",text);
  assert.equal(orders(world).at(-1).companyId,firm.id);
  assert.equal(world.schedule.plans[0].date,"2017-01-01");
  assert.equal(world.advisorOrders.receipts.length,1);
  assert.equal(run(world,demo).world,world);
  const back = undoRecordChange(world,"message").world;
  assert.equal(fortuneOf(back,"P1"),50000000);
  assert.equal(back.character?.businesses?.length || 0,0);
  assert.equal(back.schedule?.plans?.length || 0,0);
  assert.equal(run(back,demo).world,back);
});

test("partial retry preserves target and never repeats the transfer or event",()=>{
  const {deals,...w} = seed();
  const first = run(w,demo);
  assert.match(first.text,/No eligible CEO/);
  assert.equal(first.world.advisorOrders.receipts[0].pending.length,1);
  const second = run({...first.world,deals},"retry","second");
  assert.equal(second.world.character.businesses[0].directors[0].name,"Maya");
  assert.equal(fortuneOf(second.world,"P1"),30000000);
  assert.equal(second.world.schedule.plans.length,1);
  assert.match(run(second.world,"that company's balance?","q").text,/20000000/);
  assert.equal(run(second.world,"establish a company called Northgate Robotics, invest £5m","duplicate").world,second.world);
});

test("custom address, correction, cancellation and calendar settlement",()=>{
  const w = seed();
  w.ventures = {settings:{manager:"Atlas"}};
  const order = run(w,demo.replace("Jax","Atlas"));
  const move = run(order.world,"move the previous project to Friday afternoon","move");
  assert.equal(move.world.schedule.plans.length,1);
  assert.notEqual(move.world.schedule.plans[0].date,"2017-01-01",move.text);
  const cancel = run(move.world,"cancel the previous project","cancel");
  assert.equal(cancel.world.schedule.plans.length,0,cancel.text);
  const month = settleCommitments(order.world,date,"2017-01-31",{player:"P1"});
  assert.equal(orders(month.world).find(i=>i.launch).status,"done");
  assert.doesNotMatch(JSON.stringify(month.report),/raised|undefined/);
});

test("discussion and roleplay do not post orders",()=>{
  for (const phrase of ["What if I "+demo,"Pretend to "+demo,"Should we invest £20 million?","Imagine we invest £20m","Do not invest £20m"])
    assert.equal(advisorIntent(phrase),null,phrase);
});
