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
  assert.throws(()=>found(poor),/Insufficient/);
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
