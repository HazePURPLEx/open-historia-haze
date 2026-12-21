import test from "node:test";
import assert from "node:assert/strict";
import {settleVentures,normalizeVentures,skipVenturesReminder} from "./ventures.js";
const from="2016-01-08",to="2016-01-15";
const app={id:"v1",name:"Signal",kind:"app",stage:"launched",audience:2000,quality:89,subscription:5,paying:100,rate:0,started:"2016-01-01",staff:2,wage:36500,
  releases:[{id:"r1",what:"Edition",status:"planned",size:"big",date:"2016-01-10"},{id:"r2",what:"Patch",status:"planned",size:"fix",date:"2016-01-11"}]};
const run=(over={},opts={})=>settleVentures({ventures:[{...app,...over}]},from,to,opts);
const one=(over,opts)=>run(over,opts).ventures.ventures[0];
test("later releases preserve campaign growth",()=>{
  const a=one({marketing:"none"}), b=one({marketing:"heavy"});
  assert.deepEqual([a.quality,b.quality],[93,93]);
  assert.ok(a.audience<b.audience && b.audience<10000,JSON.stringify([a.audience,b.audience]));
});

import { withJoined } from "./ventureReach.js";
import { audienceFlow, trailingDaily } from "./ventures.js";

test("a true launch gets its crowd once, old live records never relaunch", () => {
  const fresh = one({stage:"building", launch:to, quality:100, audience:0, releases:[]});
  assert.ok(fresh.crowd && fresh.audience > 500000);
  assert.equal(fresh.last.revenue, 0);
  for (const crowd of [true, undefined]) {
    const saved = one({crowd, quality:99, releases:[], history:[{date:from, audience:2000, earned:1}]});
    assert.ok(saved.audience < 5000);
    assert.equal(saved.history[0].operatingResult, undefined);
  }
  const old = one({releases:[]});
  const next = settleVentures({ventures:[{...old, quality:100}]}, to, "2016-01-22").ventures.ventures[0];
  assert.ok(next.audience < 5000);
});

test("policy fields survive both skip edits and JAX, ceiling is not a debit", () => {
  const controls = {v1:{staff:{by:"ceo", target:41}, marketing:{by:"player", level:"light", maxSpend:30}}};
  const over = {auto:true, staff:40, marketing:"heavy"};
  const expected = one(over, {controls});
  const lines = ["venture update | name: Signal | staff: +1 | marketing: heavy | quality: 98"];
  const got = one(over, {controls, lines});
  assert.equal(got.staff, 41);
  assert.equal(got.last.wages, 28700);
  assert.equal(got.marketing, "light");
  assert.equal(got.quality, 100);
  assert.equal(got.last.promotion, 30);
  assert.equal(got.audience, expected.audience);
  assert.ok(skipVenturesReminder({ventures:[{...app,...over}]}, {controls,days:7,to}).includes(expected.audience.toLocaleString("en-GB")));
  controls.v1.marketing.maxSpend = 0;
  const zero = one(over, {controls});
  controls.v1.marketing.level = "none";
  assert.equal(zero.audience, one(over, {controls}).audience);
  assert.deepEqual([zero.last.promotion,zero.last.flow.campaign],[0,0]);
  controls.v1.marketing = {level:"light",maxSpend:10000};
  assert.ok(one(over,{controls}).last.promotion < 10000);
});

test("period survives reload and replay, receipts and costs carry identity", () => {
  const result = run({marketing:"heavy", rate:3, adFree:true, costs:300});
  const saved = normalizeVentures(JSON.parse(JSON.stringify(result.ventures)));
  assert.deepEqual(saved, result.ventures);
  assert.deepEqual([...result.payments,...result.costs].map(p=>p.ventureId),["v1","v1"]);
  const retry = settleVentures(saved,from,to,{lines:["venture update | name: Signal | audience: +900"]});
  assert.deepEqual(retry.ventures,saved);
  assert.deepEqual([...retry.payments,...retry.costs],[]);
  const v = saved.ventures[0];
  assert.equal(v.last.ads,0);
  assert.equal(v.last.flow.paying,v.audience);
  assert.equal(v.last.fixed,70);
  assert.equal(v.history.at(-1).operatingResult,Number((v.last.revenue-v.last.spent).toFixed(2)));
  const joined = withJoined(saved,"v1",100,{date:to}).ventures.ventures[0];
  const f = joined.last.flow;
  assert.ok(f.release && f.campaign);
  assert.equal(f.referrals,100);
  assert.equal(f.opening+f.organic+f.campaign+f.referrals+f.release+f.launch-f.departures,joined.audience);
  assert.equal(joined.history.at(-1).audience, f.closing);
  assert.equal(f.paying,f.closing);
  const mixed = one({tiers:[{name:"Free",price:0},{name:"Pro",price:12,share:25}]});
  assert.ok(mixed.last.flow.paying>0 && mixed.last.flow.paying<mixed.audience);
});

test("fixed shared week, growth and result only", () => {
  const flow = audienceFlow(100,{audience:110,subscription:5,paying:100},{campaign:0,launch:0,release:0,churn:2,adjustment:0});
  assert.deepEqual([flow.organic,flow.departures,flow.paying],[12,2,110]);
  assert.equal(trailingDaily([{from,date:to,days:7,operatingResult:350-140}]),30);
});

test("management contract holds headcount while accepting the new audience", () => {
  const controls = {v1:{staff:{by:"ceo",target:41}, marketing:{by:"player",level:"none",maxSpend:0}}};
  const v = one({staff:41, audience:205000, auto:true, releases:[], marketing:"none"}, {
    controls, lines:["venture update | name: Signal | staff: +1 | audience: 210000 | marketing: heavy"],
  });
  assert.deepEqual([v.audience,v.staff,v.last.wages,v.last.promotion],[210000,41,28700,0]);
});

test("two weeks replay exactly across a reload and do not ship an update twice", () => {
  const first = run().ventures;
  const advance = record => settleVentures(record,to,"2016-01-22").ventures;
  const second = advance(first);
  assert.deepEqual(advance(JSON.parse(JSON.stringify(first))), second);
  assert.equal(second.ventures[0].last.flow.release,0);
  const extra = {...app,id:"v2",name:"Two"};
  const mixed = settleVentures({ventures:[first.ventures[0],extra]},from,to);
  assert.deepEqual(mixed.payments.map(p=>p.ventureId),["v2"]);
  assert.deepEqual(mixed.ventures.ventures[0],first.ventures[0]);
});

test("automation improves quality without giving the app free staff, momentum or a release", () => {
  const seed = { quality:70, marketing:"none", releases:[], staff:0, momentum:"steady" };
  const controls = {v1:{staff:{target:0}}};
  const managed = one({...seed,auto:true}, {controls});
  assert.equal(managed.quality,71);
  assert.equal(managed.momentum,"steady");
  assert.equal(managed.last.flow.release,0);
  assert.equal(managed.audience,one({...seed,quality:71}, {controls}).audience);
  for (const options of [
    {controls:{v1:{staff:{target:4}}}},
    {controls, plans:[{date:"2016-01-10",what:"Work on Signal",status:"done"}]},
    {controls, routines:[{what:"Signal",times:3}]},
    {controls, routines:[{what:"Signal",ai:true,cap:3}]},
  ]) assert.ok(one({...seed,auto:true}, options).audience > managed.audience);
});
