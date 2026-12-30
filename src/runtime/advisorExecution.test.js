import test from "node:test";
import assert from "node:assert/strict";
import {advisorIntent,applyOrderLines,executeAdvisorCommand} from "./advisorCommands.js";
import {commitmentsOf,forecastRecruitment,settleCommitments} from "./commitments.js";
import {undoRecordChange} from "./recordChanges.js";
import {fortuneOf,withMoneyIn} from "./character.js";
import {readFile} from "node:fs/promises";
import JSZip from "jszip";
import {normalizeWorldState} from "./gameState.js";
import {settleSchedule} from "./schedule.js";
import {policyOf} from "./companyDesk.js";
import {vetAdvisorReply} from "./advisorProposals.js";
import {observeAdvisorCampaign} from "./advisorCampaign.js";
import {businessCommand,enterpriseOf,firmsForecastText,settleEnterprise} from "./enterprise.js";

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
  assert.match(run(second.world,"that company's balance?","q").text,/£20,000,000/);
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

const reload = w => normalizeWorldState(JSON.parse(JSON.stringify(w)));
const advance = (world,to,from=date) => settleCommitments(world,from,to,{player:"P1"});
const rule = "Every month, if that company's balance is below £25 million, switch it to conserve mode";

async function scenario() {
  const zip = await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip",import.meta.url)));
  return JSON.parse(await zip.file("scenario.json").async("string")).data;
}

test("5.4.1 fresh game declines unavailable steps, retries after real funds and availability",async()=>{
  const {world,game} = await scenario();
  const ctx = {chief:true,date:game.gameDate,player:"P1",round:1};
  const first = executeAdvisorCommand(reload(world),demo,{...ctx,id:"first"});
  assert.match(first.text,/Insufficient/);
  assert.match(first.text,/away/);
  assert.equal(first.world.advisorOrders.receipts.at(-1).pending.length,3);
  const funded = withMoneyIn(reload(first.world),"P1",{amount:30000000,date:ctx.date,text:"Test capital"}).world;
  funded.household.mirrors.find(m=>m.name.startsWith("Sophie")).back = true;
  const second = executeAdvisorCommand(reload(funded),"retry",{...ctx,id:"second"});
  assert.equal(fortuneOf(second.world,"P1"),10000000,second.text);
  assert.equal(second.world.advisorOrders.receipts.at(-1).pending.length,1);
  assert.equal(orders(reload(second.world)).find(i=>i.launch).eventDate,"2016-02-01");
  assert.equal(executeAdvisorCommand(second.world,"retry",{...ctx,id:"second"}).world,second.world);
});

test("conditional conservation survives reload, runs only when due and cancels",()=>{
  const base = run(seed(),demo).world;
  const watched = run(base,rule,"policy");
  assert.equal(run(watched.world,rule,"dup").world,watched.world);
  assert.equal(applyOrderLines(base,[rule],{date,player:"P1",id:"model"}).done,0);
  const mode = w => policyOf(w,"P1","Northgate Robotics").mode;
  const before = advance(reload(watched.world),"2017-01-22");
  assert.equal(mode(before.world),"grow");
  const after = advance(before.world,"2017-01-23","2017-01-22");
  assert.equal(mode(after.world),"conserve",watched.text);
  assert.equal(orders(after.world).find(i=>i.kind==="watch").at,"2017-02-23");
  assert.equal(advance(after.world,"2017-01-23","2017-01-22").report.length,0);
  const cancelled = run(watched.world,"cancel the balance check","cancel");
  assert.equal(mode(advance(cancelled.world,"2026-01-01").world),"grow",cancelled.text);
  const enough = run(base,rule.replace("25","20"),"equal");
  assert.equal(mode(advance(enough.world,"2026-01-01").world),"grow");
  const sold = reload(watched.world);
  sold.character.businesses[0].id="new-owner";
  assert.equal(mode(advance(sold,"2026-01-01").world),"grow");
});

test("weekly alerts coalesce a long skip and leave policy alone",()=>{
  const base = run(seed(),demo).world;
  const watch = run(base,"Every week if that company's balance drops below £21m alert me","weekly");
  const result = advance(watch.world,"2020-12-31");
  assert.equal(result.report.filter(i=>i.text.includes("below")).length,1,watch.text);
  assert.equal(policyOf(result.world,"P1","Northgate Robotics").mode,"grow");
  assert.equal(orders(result.world).find(i=>i.kind==="watch").at,"2021-01-01");
});

test("configured custom intelligence accelerates real work",()=>{
  function progress(tier) {
    const w = seed();
    w.ventures = {settings:{manager:"Atlas"}};
    w.character = {ais:[{name:"Atlas",id:"a",tier,count:1,job:{kind:"research"}}]};
    const ordered = run(w,"Atlas, establish a robotics business");
    return orders(advance(ordered.world,"2016-12-24").world)[0].progress;
  }
  assert.ok(progress("core") > progress("advanced"));
});

test("her refers to a known organiser, ambiguous first names cannot book",()=>{
  const w = seed();
  const asked = run(w,"Have Sophie organise a dinner");
  const next = run(asked.world,"Have her organise a public launch next month","follow");
  assert.equal(orders(next.world).at(-1).assignee.name,"Sophie Sterling");
  assert.equal(orders(next.world).at(-1).launch,true,next.text);
  w.household.contacts.push({name:"Sophie Reed",id:"p2",age:30});
  assert.equal(run(w,"Have Sophie organise a public launch next month").world,w);
});

test("chat undo reverses only the last order, duplicate undo cannot reach the previous one",()=>{
  const a = run(seed(),"establish a robotics business","a");
  const b = run(a.world,"invest £1.5 million in that company","b");
  assert.equal(fortuneOf(b.world,"P1"),48500000);
  const back = run(b.world,"undo the last order","c");
  assert.equal(fortuneOf(back.world,"P1"),50000000,back.text);
  assert.equal(back.world.character.businesses.length,1);
  assert.equal(run(reload(back.world),"undo that","c").world.character.businesses.length,1);
  assert.equal(run(back.world,"invest £1.5 million in that company","b").world,back.world);
});

test("model replies to suggestions, roleplay or withdrawn instructions stay proposals",()=>{
  const line = "[ORDER] Establish a company";
  for (const asked of ["Roleplay. Establish a company.","Establish a company. Actually, cancel that.","Maybe establish a company.","If I had capital, would you establish a company?"]) {
    // The Advisor marks what he only talked of (BUGS.md B-41); the executor of a game with no records reads his words.
    assert.deepEqual(vetAdvisorReply("[ONLY ASKED]\n"+line,{asked}).held,[line]);
    assert.equal(advisorIntent(asked),null);
  }
});

test("recruit for that company cannot replace a later signed hire",()=>{
  const a = run(seed(),"establish a robotics business","a");
  const b = run(a.world,"recruit an excellent CEO for that company","b");
  const c = run(b.world,"appoint Maya as CEO of that company","c");
  const final = advance(c.world,"2017-03-01");
  assert.equal(final.world.character.businesses[0].directors[0].name,"Maya",c.text);
  assert.equal(orders(final.world).find(i=>i.domain==="recruit").status,"cancelled");
});

test("pending request stays stale after opening B and returning to A",async()=>{
  const ref = {current:0};
  let activeGameId = "A", changed;
  const dispose = observeAdvisorCampaign(ref,()=>({activeGameId}),listener=>{
    changed = listener;
    return ()=>{changed=null;};
  });
  const started = ref.current;
  changed();
  assert.equal(started,ref.current);
  const reply = Promise.resolve().then(()=>started===ref.current);
  activeGameId="B"; changed();
  activeGameId="A"; changed();
  assert.equal(await reply,false);
  dispose();
  assert.equal(changed,null);
});

test("Ventures recruitment uses a real candidate and waits for their start date",()=>{
  let w = businessCommand(seed(),"P1",date,{type:"found",name:"Aster",id:"plant",capital:200000000});
  const firm = enterpriseOf(w).firms[0].id;
  w = businessCommand(w,"P1",date,{type:"search",role:"CEO",firm,id:"search"});
  const start = "2016-12-26";
  w = settleEnterprise(w,date,start);
  const candidate = enterpriseOf(w).firms[0].candidate;
  const result = executeAdvisorCommand(w,"Appoint the best available CEO at Aster",{chief:true,player:"P1",date:start,id:"appoint",round:1});
  const plant = enterpriseOf(result.world).firms[0];
  assert.equal(plant.appointment?.name,candidate.name,result.text);
  assert.equal(plant.executives.length,0);
  assert.equal(enterpriseOf(settleEnterprise(result.world,start,"2017-01-02")).firms[0].executives[0].name,candidate.name);
});

test("5.4.1 business, launch, recruitment and standing instructions settle together",async()=>{
  const {world,game} = await scenario();
  const date = game.gameDate, player = "P1", to = "2016-02-05";
  const funded = withMoneyIn(reload(world),player,{amount:30000000,date,text:"Fixture"}).world;
  funded.household.mirrors.find(m=>m.name.startsWith("Sophie")).back = true;
  const command = (w,text,id) => executeAdvisorCommand(w,text,{chief:true,player,date,id,round:1});
  const first = command(funded,demo,"first");
  const second = command(first.world,"Recruit an excellent CEO for that company","second");
  const third = command(second.world,rule,"third");
  const settled = settleCommitments(reload(third.world),date,to,{player});
  const scheduled = settleSchedule(settled.world,date,to,{player}).world;
  const final = settleEnterprise(scheduled,date,to);
  const forecast = firmsForecastText(forecastRecruitment(third.world,date,to),{origin:date,to});
  assert.match(forecast,/19,925,000/);
  assert.equal(enterpriseOf(third.world).firms[0].stage,"building");
  assert.equal(enterpriseOf(final).firms[0].stage,"launched");
  assert.equal(enterpriseOf(final).firms[0].totals.equipment,7500000);
  const firm = final.character.businesses.find(f=>f.id===first.world.advisorOrders.receipts.at(-1).companyId);
  const launch = orders(final).find(i=>i.launch);
  assert.equal(firm.status,"running");
  assert.equal(firm.directors.filter(d=>d.role==="CEO").length,1);
  assert.equal(firm.bank,19925000);
  assert.equal(fortuneOf(final,player),10000000);
  assert.equal(policyOf(final,player,firm.name).mode,"conserve");
  assert.equal(final.schedule.plans.find(p=>p.id===launch.eventPlanId).status,"done");
  assert.equal(launch.status,"done");
});
