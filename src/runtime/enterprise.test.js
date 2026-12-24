import test from "node:test";
import assert from "node:assert/strict";
import { settleVentures, venturesOwners } from "./ventures.js";
import { withMoneyIn, companyAccountOf, fortuneOf } from "./character.js";
import { addGameDays } from "./gameDates.js";
const start = "2016-01-01", day = n => addGameDays(start,n);
const reload = w => JSON.parse(JSON.stringify(w));
test("fractional orders reconcile to the penny after each JSON reload", () => {
  for (const step of [30,7,1]) {
    let w = {character:{businesses:[{name:"North Ltd",account:true,bank:0,status:"running"}]},
      ventures:{ventures:[{owner:"North Ltd",name:"Kit",stage:"launched",kind:"business",audience:1000,orders:1,capacity:1,price:100,rate:0}]}};
    for (let i=0;i<30;i+=step) {
      const to = day(Math.min(30,i+step));
      const s = settleVentures(w.ventures,day(i),to,{owners:venturesOwners(w,"A")});
      w.ventures = s.ventures;
      for (const e of s.payments) w = withMoneyIn(w,"A",{...e,text:"sale",date:to}).world;
      w = reload(w);
    }
    assert.equal(companyAccountOf(w.character,"North Ltd").bank,428.57);
  }
});
import {businessCommand,enterpriseOf,backlog,receivable,settleEnterprise} from "./enterprise.js";
import {settleInvestors} from "./investors.js";
const initial = (fortune=3000000)=>({countryStats:{A:{customStats:{fortune}}}});
const firm=w=>enterpriseOf(w).firms[0];
const bank=w=>companyAccountOf(w.character,"North Ltd").bank;
const act=(w,n,type,extra={})=>businessCommand(w,"A",day(n),{type,id:type+n,firm:enterpriseOf(w)?.firms[0]?.id,...extra});
const found=(w=initial())=>act(w,0,"found",{name:"North Ltd",capital:200000000});
const skip=(w,a,b)=>reload(settleInvestors(w,day(a),day(b)).world);
const open=()=>act(skip(found(),0,14),14,"launch");
const order=(w,units=440,terms=30)=>act(w,14,"order",{units,terms,price:1000000});
test("atomic formation, founder identity, replay and explicit launch",()=>{
  const poor=initial(100);
  assert.throws(()=>found(poor),/That costs 2,000,000, and you have 100/);
  assert.deepEqual(poor,initial(100));
  const w=found();
  assert.equal(found(w),w);
  assert.equal(fortuneOf(w,"A"),1000000);
  assert.equal(bank(w),2000000);
  assert.throws(()=>act(w,0,"found",{id:"other",name:"North Limited",capital:1}));
  assert.throws(()=>act(w,0,"launch"));
  assert.equal(firm(skip(w,0,3)).stage,"building");
  assert.equal(firm(skip(w,0,7)).stage,"prototype");
  assert.equal(firm(skip(w,0,90)).stage,"pilot");
  assert.equal(bank(open()),1925000);
});
test("dated production, partial delivery and delayed collection run once across split skips",()=>{
  const w=order(open());
  assert.equal(bank(w),1925000);
  const before=skip(w,14,43);
  assert.equal(backlog(firm(before)),440);
  const partial=skip(before,43,44);
  assert.equal(backlog(firm(partial)),60);
  assert.equal(receivable(firm(partial)),380000000);
  const later=skip(partial,44,74);
  assert.equal(firm(later).totals.collected,380000000);
  assert.equal(receivable(firm(later)),60000000);
  assert.equal(bank(later),bank(skip(w,14,74)));
  assert.equal(settleEnterprise(later,day(14),day(74)),later);
  assert.equal(firm(skip(later,74,104)).totals.collected,440000000);
});
test("an expansion is reserved once, commissioned only at its date and cannot partially buy capacity",()=>{
  const w=act(order(open()),14,"expand");
  assert.equal(bank(w),1925000);
  assert.equal(firm(skip(w,14,27)).capacity,400);
  assert.equal(bank(skip(w,14,28)),1575000);
  const poor=reload(w);
  poor.character.businesses[0].bank=0.01;
  const after=skip(poor,14,44);
  assert.equal(bank(after),0.01);
  assert.equal(firm(after).capacity,400);
  assert.equal(backlog(firm(after)),440);
});
import {qualifies,productionPlan,holdingValue} from "./enterprise.js";
const hire=(w,n,role)=>{
  const search=act(w,n,"search",{role});
  const offer=skip(search,n,n+3);
  return act(offer,n+3,"hire",{candidate:firm(offer).candidate.id});
};
test("CEO starts after acceptance, payroll reconciles, replacement revokes policy and phases aggregate",()=>{
  const pending=hire(open(),14,"CEO");
  assert.equal(firm(pending).executives.length,0);
  const hired=skip(pending,17,24);
  assert.ok(productionPlan(hired,firm(hired)).demand>440);
  const delegated=act(hired,24,"delegate",{limit:50000000,reserve:100});
  assert.ok(qualifies([49999900],50000000));
  assert.ok(!qualifies([50000000],50000000));
  assert.ok(!qualifies([30000000,30000000],50000000));
  const after=skip(hire(delegated,24,"CEO"),27,34);
  assert.equal(firm(after).policy,null);
  const poor=reload(delegated);
  poor.character.businesses[0].bank=0.01;
  const unpaid=skip(poor,24,54);
  assert.ok(firm(unpaid).arrears>0);
  assert.equal(bank(unpaid),0);
  assert.equal(productionPlan(unpaid,firm(unpaid)).demand,440);
});
test("one powered specialist replaces JAX and pays compute once",()=>{
  const w=order(open());
  w.character.ais=[{id:"line",name:"Line",good:"Robotics",tier:"advanced",job:{kind:"company",company:"North Ltd"}}];
  const auto=act(w,14,"automate",{operator:"line"});
  const plain=order(open());
  const special=firm(skip(auto,14,44)),normal=firm(skip(plain,14,44));
  assert.equal(special.run.delivered,392);
  assert.equal(normal.run.delivered,380);
  assert.equal(special.run.compute,50000);
  assert.equal(special.run.waste,8);
  assert.throws(()=>act(w,14,"automate",{operator:"missing"}));
});
test("dividend, partial sale, realised and remaining loss, stale quotes, limits and insufficient cash",()=>{
  const buy={issuer:"northstar",side:"buy",units:100,date:day(11),price:1000};
  const w=act(initial(2000),11,"market",buy);
  assert.equal(fortuneOf(w,"A"),1000);
  assert.throws(()=>act(initial(980),11,"market",buy));
  const pending=act(initial(2000),11,"market",{...buy,limit:850});
  assert.equal(fortuneOf(pending,"A"),2000);
  assert.equal(fortuneOf(skip(pending,11,41),"A"),1200);
  const paid=skip(w,11,41);
  assert.equal(fortuneOf(paid,"A"),1020);
  assert.throws(()=>act(paid,41,"market",buy));
  const sell={...buy,side:"sell",price:800,date:day(41),units:40};
  assert.throws(()=>act(paid,41,"market",{...sell,units:101}));
  const result=act(paid,41,"market",sell);
  const m=enterpriseOf(result).market[0];
  assert.equal(m.realised,-8000);
  assert.equal(holdingValue(m)-m.basis,-12000);
  assert.equal(fortuneOf(result,"A"),1340);
  assert.equal(fortuneOf(result,"A")+holdingValue(m)/100,1820);
  assert.equal(act(result,41,"market",sell),result);
});
test("full normalized saves retain ownership, order balances and undo through record history",async()=>{
  const {normalizeWorldState}=await import("./gameState.js");
  const {withRecordChange,undoRecordChange}=await import("./recordChanges.js");
  const before=normalizeWorldState(initial());
  const filed=withRecordChange(before,found(before),{id:"founder",player:"A",date:start,round:1});
  const after=normalizeWorldState(reload(filed));
  assert.equal(bank(after),2000000);
  assert.equal(firm(after).stage,"building");
  const undone=undoRecordChange(after,"founder");
  assert.equal(undone.blocked,"");
  assert.equal(fortuneOf(undone.world,"A"),3000000);
  assert.equal(enterpriseOf(undone.world),undefined);
  assert.equal(companyAccountOf(undone.world.character,"North Ltd"),null);
  const later=normalizeWorldState(reload(skip(order(open()),14,44)));
  assert.equal(receivable(firm(later)),380000000);
});
test("ninety daily settlements and three monthly settlements agree with one long skip",()=>{
  const seed=act(open(),14,"contract");
  const results=[1,30,90].map(step=>{
    let w=seed;
    for(let n=14;n<104;n+=step) w=skip(w,n,n+step);
    return [bank(w),firm(w).totals,backlog(firm(w)),receivable(firm(w))];
  });
  assert.deepEqual(results[0],results[1]);
  assert.deepEqual(results[0],results[2]);
});
test("boundaries on the character's Fortune cannot create unfunded capital",()=>{
  const w={person:{stats:[{key:"fortune",kind:"currency",label:"Fortune",minimum:500}],values:{fortune:1000}}};
  assert.throws(()=>act(w,0,"found",{capital:80000,name:"Clamped"}),/exact amount/);
  assert.equal(fortuneOf(w,"A"),1000);
});
test("quarter books reconcile 1.84m with dated expenses, materials, equipment and immediate sales",()=>{
  let w=open();
  // Commissioning is day zero of the operating quarter. Equipment was paid at launch.
  for(const [n,sum] of [[30,100000],[60,192000],[90,189000]]) {
    w=act(w,14,"expense",{id:"bill"+n,due:day(14+n),sum:sum*100});
  }
  for(const [n,units] of [[60,26],[90,42]]) {
    w=act(w,14,"order",{id:"delivery"+n,units,price:1000000,terms:0,delivery:day(14+n)});
  }
  const long=skip(w,14,104);
  const first=skip(w,14,44);
  assert.equal(bank(first),1825000);
  const second=skip(first,44,74);
  assert.equal(bank(second),1785000);
  const final=skip(second,74,104);
  assert.equal(bank(final),1840000);
  assert.equal(bank(long),bank(final));
  assert.equal(firm(final).period.sales-firm(final).period.costs,5500000);
  assert.equal(firm(long).totals.sales-firm(long).totals.costs,-8500000);
  for(let i=14;i<104;i++) w=skip(w,i,i+1);
  assert.equal(bank(w),bank(final));
});
test("a signed commitment blocks another expansion, a revoked policy blocks the next one",()=>{
  const employed=skip(hire(open(),14,"CEO"),17,24);
  // The CEO signed the standing distribution contract as soon as she started (runFor).
  assert.equal(firm(employed).contract,true);
  const recurring=act(employed,24,"invest",{sum:10000000});
  const delegated=act(recurring,24,"delegate",{limit:50000000,reserve:1000});
  const blocked=act(delegated,24,"expense",{due:day(80),sum:170000000,label:"Maintenance"});
  assert.equal(firm(skip(blocked,24,44)).expansion,undefined);
  const signed=skip(delegated,24,44);
  assert.equal(firm(signed).expansion.cost,35000000);
  const revoked=act(signed,44,"delegate",{limit:0});
  assert.ok(firm(revoked).expansion);
  assert.equal(firm(skip(revoked,44,58)).capacity,800);
  const before=act(delegated,24,"delegate",{id:"revoke",limit:0});
  assert.equal(firm(skip(before,24,44)).expansion,undefined);
});
test("a partially paid supplier remains named until the remaining amount is paid",()=>{
  const w=act(open(),14,"expense",{label:"Parts",sum:200000000,due:day(15)});
  const short=skip(w,14,15);
  assert.equal(bank(short),0);
  assert.equal(firm(short).bills[0].sum,7500000);
  assert.equal(firm(short).bills[0].label,"Parts");
  const topped=act(short,15,"invest",{sum:7500000});
  const cleared=skip(topped,15,22);
  assert.equal(firm(cleared).bills.length,0);
  assert.equal(bank(cleared),0);
});
test("settling two accounts never replaces unrelated characters, ledgers or the other company's funds",()=>{
  const a=order(open(),3,0);
  const w=act(a,14,"found",{id:"second",name:"West",capital:1000000});
  const snapshot=reload(w);
  const after=skip(w,14,44);
  assert.deepEqual(w,snapshot);
  assert.equal(companyAccountOf(after.character,"West").bank,10000);
  assert.equal(bank(after),1943000);
  assert.deepEqual(after.character.ledger,w.character.ledger);
});

import {portfolio, valuation} from "./enterprise.js";
test("manufacturing waits for the actual discovery date and keeps launch authority",()=>{
  const science={tree:[{name:"Robotics",tier:3,field:"Engineering"}]};
  const blocked=skip(found({...initial(),science}),0,30);
  assert.equal(firm(blocked).stage,"research");
  assert.throws(()=>act(blocked,30,"launch"),/pilot/);
  blocked.science.discoveries=[{name:"Robotics",date:day(35)}];
  const before=skip(blocked,30,34);
  assert.equal(firm(before).stage,"research");
  const proto=skip(before,34,42);
  assert.equal(firm(proto).stage,"prototype");
  const pilot=skip(proto,42,49);
  assert.equal(firm(pilot).stage,"pilot");
  assert.equal(bank(pilot),2000000);
  assert.equal(firm(act(pilot,49,"launch")).capacity,400);
});
test("company equity counts cash once, adjusts for debt and keeps receivables on collection",()=>{
  const w=open();
  assert.equal(portfolio(w,"A").total,300000000);
  const owed=act(w,14,"expense",{sum:1,label:"Parts",due:day(15)});
  assert.equal(portfolio(owed,"A").total,299999999);
  assert.equal(portfolio(skip(owed,14,15),"A").total,299999999);
  const delivery=skip(order(w,3),14,44);
  const paid=skip(delivery,44,74);
  assert.equal(valuation(delivery,firm(delivery)).total,valuation(paid,firm(paid)).total);
  assert.equal(portfolio(paid,"A").total,301800000);
  const listed=act(paid,74,"market",{issuer:"northstar",side:"buy",units:100,date:day(74),price:1000});
  assert.equal(portfolio(listed,"A").total,portfolio(paid,"A").total);
});
test("leaving executives lose authority and receive only earned final pay",()=>{
  const w=skip(hire(open(),14,"CEO"),17,24);
  const d=act(w,24,"delegate",{limit:50000000});
  const later=skip(d,24,29);
  const x=firm(later).executives[0];
  const gone=act(later,29,"dismiss",{executive:x.id});
  assert.equal(firm(gone).policy,null);
  assert.equal(firm(gone).executives.length,0);
  assert.equal(firm(gone).totals.costs,Math.round(x.salary*500/365));
  // Gone, nobody commits his money: no expansion and no new line, though the contract she signed goes on selling.
  const after=firm(skip(gone,29,90));
  assert.equal(after.expansion,undefined);
  assert.equal(after.capacity,firm(gone).capacity);
  assert.equal(after.executives.length,0);
});
test("commissioning cannot consume reserved money even by one penny",()=>{
  const pilot=skip(found(),0,14);
  const reserved=act(pilot,14,"expense",{sum:192500001,due:day(60)});
  assert.throws(()=>act(reserved,14,"launch"),/committed/);
  assert.equal(bank(reserved),2000000);
});
import {settleResearch} from "./science.js";
import {operatingStatus} from "./enterprise.js";
test("the real science settlement catches up only milestones after a long early discovery",()=>{
  const w=found({...initial(),science:{
    settings:{moneyStat:"fortune",baseDays:[3],yearlyCost:[365],tierFrom:100,grantedFrom:6,auto:false},
    tree:[{name:"Robotics",tier:1}],research:[{tech:"Robotics",progress:99,funding:"standard",started:start}]}});
  const held=skip(w,0,40);
  const settled=settleResearch(held,"A",start,day(40));
  assert.equal(settled.discovered.length,1);
  assert.equal(firm(settled.world).stage,"pilot");
  assert.equal(firm(settled.world).project.prototype,addGameDays(settled.discovered[0].date,7));
  assert.equal(bank(settled.world),2000000);
  assert.equal(firm(held).stage,"research");
});
test("private blocks require current terms, a separate acceptance and enough personal funds",()=>{
  const request={issuer:"orbit-private",side:"buy",units:10};
  const w=act(initial(1000),0,"privateOffer",request);
  const accept={issuer:request.issuer,offer:"privateOffer0"};
  assert.equal(fortuneOf(w,"A"),1000);
  assert.throws(()=>act(skip(w,0,8),8,"acceptPrivate",accept));
  assert.throws(()=>act(act(initial(249),0,"privateOffer",request),0,"acceptPrivate",accept));
  const bought=act(w,0,"acceptPrivate",accept);
  assert.equal(fortuneOf(bought,"A"),750);
  assert.equal(portfolio(bought,"A").total,100000);
  assert.equal(act(bought,0,"acceptPrivate",accept),bought);
  const sell=act(bought,0,"privateOffer",{...request,id:"sell",side:"sell"});
  assert.equal(fortuneOf(act(sell,0,"acceptPrivate",{...accept,id:"close",offer:"sell"}),"A"),1000);
});
test("capability affects every executive role and progression reverses with lost orders",()=>{
  const w=order(open());
  assert.equal(operatingStatus(w,firm(w)),"Capacity constrained");
  const cancelled=act(w,14,"cancel",{order:"order14"});
  assert.equal(operatingStatus(cancelled,firm(cancelled)),"Awaiting orders");
  for(const [role,field,direction] of [["CEO","demand",1],["CMO","demand",1],["CFO","unitCost",-1],["COO","capacity",1],["CTO","defects",-1]]){
    const plan=rating=>productionPlan(w,{...firm(w),executives:[{name:"Morgan",role,rating,salary:1000}]});
    assert.ok((plan(5)[field]-plan(1)[field])*direction>0,role);
  }
});
test("stock consumes cash once and its cost moves to operations only at delivery",()=>{
  const w=order(open(),3,0);
  const stocked=act(w,14,"stock",{units:3});
  assert.equal(bank(stocked),bank(w)-12000);
  assert.equal(portfolio(stocked,"A").total,portfolio(w,"A").total);
  const filled=skip(reload(stocked),14,44);
  assert.equal(bank(filled),bank(skip(w,14,44)));
  assert.equal(firm(filled).stockCost,0);
  assert.equal(firm(filled).period.costs,1200000);
  assert.throws(()=>act(w,14,"stock",{units:999999}));
});
test("supplier debt is expensed once even on a one-penny short payment",()=>{
  const billed=act(open(),14,"expense",{label:"Parts",sum:192500001,due:day(15)});
  const short=skip(billed,14,15);
  assert.equal(firm(short).period.costs,192500001);
  assert.equal(firm(short).bills[0].sum,1);
  const funded=act(short,15,"invest",{sum:1});
  const clear=skip(funded,15,22);
  assert.equal(firm(clear).period.costs,0);
  assert.equal(bank(clear),0);
  assert.equal(firm(clear).bills.length,0);
});
test("annual maintenance and supplier quotes survive split periods without duplicate charges",()=>{
  const w=open(),long=skip(w,14,374);
  assert.equal(bank(long),bank(w)-1500);
  assert.equal(bank(skip(skip(w,14,373),373,374)),bank(long));
  assert.equal(firm(long).cycles,12);
});
test("three profitable runs build company value and losing the customer removes goodwill",()=>{
  const funded=act(open(),14,"invest",{sum:80000000});
  const contracted=act(funded,14,"contract");
  const active=skip(contracted,14,104);
  const peak=valuation(active,firm(active));
  assert.ok(peak.goodwill>0);
  assert.equal(companyAccountOf(active.character,"North Ltd").value,peak.net/100);
  const stopped=act(active,104,"stopContract");
  const quiet=skip(stopped,104,254);
  assert.equal(valuation(quiet,firm(quiet)).goodwill,0);
  assert.equal(operatingStatus(quiet,firm(quiet)),"Awaiting orders");
  assert.equal(companyAccountOf(quiet.character,"North Ltd").value,75000);
});
test("the value of a non-controlling stake excludes cash and equipment held by others",()=>{
  const w=open();
  w.character.businesses[0].stake=25;
  assert.equal(portfolio(w,"A").total,150000000);
});
test("legacy launched firms continue without a retroactive research gate",()=>{
  const w=order(open(),3,0);
  w.science={tree:[{name:"Robotics",tier:3}]};
  const later=skip(w,14,44);
  assert.equal(firm(later).stage,"launched");
  assert.equal(firm(later).run.delivered,3);
});

// The event-intelligence rework: a six-month skip used to leave a firm waiting on his approval, its CEO and its AI idle.
test("whoever runs the firm for him launches it and signs distribution while time passes; his hold and his own choices stand",()=>{
  const pilot=skip(found(),0,14);
  assert.equal(firm(pilot).stage,"pilot");
  // Nobody runs it: it waits for him, as before.
  const alone=skip(pilot,14,120);
  assert.equal(firm(alone).stage,"pilot");
  assert.equal(bank(alone),bank(pilot));
  // A powered Advanced AI he set to run it: launched from the period's first day, contracted, and it runs the line.
  const withAi=reload(pilot);
  withAi.character.ais=[{id:"atlas",name:"ATLAS",good:"engineering",tier:"advanced",job:{kind:"company",company:"North Ltd"}}];
  const run=firm(skip(withAi,14,120));
  assert.equal(run.stage,"launched");
  assert.equal(run.contract,true);
  assert.ok(run.events.some(e=>/ATLAS approved the launch/.test(e.text??e)));
  assert.ok(run.cycles>=3 && run.run.operator==="ATLAS");
  // A Minor AI does not run a firm.
  const minor=reload(pilot);
  minor.character.ais=[{id:"m",name:"Bit",good:"engineering",tier:"minor",job:{kind:"company",company:"North Ltd"}}];
  assert.equal(firm(skip(minor,14,120)).stage,"pilot");
  // On hold: nobody launches it.
  const held=act(withAi,14,"defer");
  assert.equal(firm(skip(held,14,120)).stage,"pilot");
  // Handed back, it is launched again for him.
  assert.equal(firm(skip(act(held,14,"resume"),14,120)).stage,"launched");
  // A contract he ended himself is never signed again for him.
  const launched=skip(withAi,14,20);
  const ended=act(launched,20,"stopContract");
  assert.equal(firm(skip(ended,20,120)).contract,false);
  // Never his own money: a firm that cannot cover the line from its own free cash waits.
  const poor=reload(withAi);
  const account=poor.character.businesses.find(b=>b.name==="North Ltd");
  const reserveAll=act(poor,14,"delegate",{limit:0,reserve:account.bank*100});
  assert.equal(firm(skip(reserveAll,14,120)).stage,"pilot");
});
