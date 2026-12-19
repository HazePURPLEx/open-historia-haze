import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import JSZip from "jszip";
import {createAdvisorFiler,prepareHouseholdFiling} from "./householdFiling.js";
import {normalizeStartForm,startFormLines,withPlayerName} from "../../runtime/startForm.js";
import {normalizeWorldState} from "../../runtime/gameState.js";
import {fortuneOf} from "../../runtime/character.js";
import {undoRecordChange} from "../../runtime/recordChanges.js";

const zip=await JSZip.loadAsync(await readFile(new URL("../../../scenarios/Fate-London-Roboticist-6.0-Scenario.zip",import.meta.url)));
const {game,world}=JSON.parse(await zip.file("scenario.json").async("string")).data;
game.country="P1";
game.round=1;
const initial=normalizeWorldState(world);
const form=withPlayerName(normalizeStartForm(initial.startForm),"Lee Rivers");
const apply=await prepareHouseholdFiling(startFormLines(form,{start:"london"}).join("\n"),{advisor:true},game);
const london=apply(initial).world;
const reopen=w=>normalizeWorldState(JSON.parse(JSON.stringify(w)));
const step=(text,...lines)=>({text,lines});
function store(seed=london){
  let saved=reopen(seed);
  const read=()=>reopen(saved);
  const file=createAdvisorFiler({readGame:async()=>game,shared:()=>false,busy:()=>false,campaign:()=>"A",
    mutate:async fn=>{const next=await fn(read());if(next)saved=reopen(next);return read()}});
  const run=(steps,turnId="turn",opts={})=>file({turnId,threadId:"chief",speaker:"chief",player:game.country,
    date:game.gameDate,round:1,campaign:"A",guard:()=>true,asked:steps.map(s=>s.text).join(" "),
    steps:steps.map((s,i)=>({...s,id:turnId+"-"+(i+1)})),...opts});
  return {run,read,total:()=>fortuneOf(read(),"P1")+read().character.cash,
    item:name=>read().character.possessions.find(i=>i.name.toLowerCase()===name.toLowerCase()),
    undo:(id="turn")=>{saved=reopen(undoRecordChange(read(),id).world)}};
}

const coat="[CHARACTER] item add | name: Winter coat | category: Wardrobe | slot: coat | price: 80";
const pay="I pay £80 for a winter coat and put it on.";
test("6.0 spend alone cannot debit the price of an undelivered coat",async()=>{
  const s=store();
  const r=await s.run([step(pay,"[CHARACTER] spend | amount: 80 | on: winter coat")]);
  assert.equal(s.total(),3000,JSON.stringify(r));
  assert.equal(s.item("winter coat"),undefined);
  assert.equal(r.saved,false);
});
for(const text of [pay,"I hand over £80 for a winter coat and put it on.","I buy a winter coat for £80 and put it on."])
  test("6.0 receipt and delivery for "+text,async()=>{
    const s=store();
    const r=await s.run([step(text,coat)]);
    assert.equal(s.total(),2920,JSON.stringify(r));
    assert.equal(s.item("winter coat").wearing,true);
    s.undo();assert.equal(s.total(),3000);assert.equal(s.item("winter coat"),undefined);
  });
test("6.0 two distinct purchase clauses stack, provider duplicates do not",async()=>{
  const s=store();
  const order=[step("I buy a winter coat for £80.",coat,coat),step("I buy another winter coat for £80.",coat)];
  const r=await s.run(order);
  assert.equal(s.total(),2840,JSON.stringify(r));
  assert.equal(s.item("winter coat").quantity,2);
  await s.run(order);assert.equal(s.total(),2840);
  s.undo();assert.equal(s.total(),3000);assert.equal(s.item("winter coat"),undefined);
});

test("stack price is the full debit, quantity survives reopen, one sale credits once",async()=>{
  const s=store();
  const r=await s.run([step("Buy two identical suits at £500 each.","[CHARACTER] item add | name: Suit | price: 500 | quantity: 2")]);
  assert.equal(s.total(),2000,JSON.stringify(r));
  assert.equal(s.item("Suit").quantity,2);
  assert.equal(s.item("Suit").value,500);
  const sale=[step("I sell a suit for £200.","[CHARACTER] item sell | name: Suit | price: 200")];
  const sold=await s.run(sale,"sell");
  assert.equal(s.total(),2200,JSON.stringify(sold));
  assert.equal(s.item("Suit").quantity,1);
  await s.run(sale,"sell");assert.equal(s.total(),2200);
  s.undo("sell");assert.equal(s.item("Suit").quantity,2);assert.equal(s.total(),2000);
});
test("five vehicles need a verified quote when no price was specified",async()=>{
  const s=store();
  const buy=[step("Purchase five identical security vehicles.","[CHARACTER] item add | name: Security vehicle | category: Vehicles | quantity: 5 | price: 500")];
  assert.equal((await s.run(buy)).saved,false);
  assert.equal(s.total(),3000);
  const r=await s.run(buy,"quote",{resolveTransaction:()=>({kind:"purchase",name:"Security vehicle",quantity:5,totalMinor:250000})});
  assert.equal(s.total(),500,JSON.stringify(r));
  assert.equal(s.item("Security vehicle").quantity,5);
});
test("buy for two owners only after a verified quote and matching household recipient",async()=>{
  const seed=reopen(london);
  const buy=[step("Buy one laptop for me and another for Sophie.","[CHARACTER] item add | name: Laptop | price: 400 | quantity: 2")];
  const opts={resolveTransaction:()=>({kind:"purchase",name:"Laptop",quantity:2,recipient:"Sophie",totalMinor:80000})};
  const unknown=store(seed);
  assert.equal((await unknown.run(buy,"turn",opts)).saved,false);
  assert.equal(unknown.total(),3000);
  seed.household.mirrors.find(m=>m.name==="Sophie Sterling").knows="yes";
  const s=store(seed);
  const receipt=await s.run(buy,"turn",opts);
  assert.equal(s.total(),2200,JSON.stringify(receipt));
  assert.equal(s.item("Laptop").quantity,1);
  const gifts=()=>s.read().household.profiles.find(p=>p.name==="Sophie Sterling")?.gifts || [];
  assert.equal(gifts().at(-1).item,"Laptop");assert.equal(gifts().at(-1).quantity,1);
  const gift=await s.run([step("I give my laptop to Sophie.","[CHARACTER] item give | name: Laptop | to: Sophie")],"give");
  assert.equal(s.item("Laptop"),undefined,JSON.stringify(gift));assert.equal(gifts().length,2);
  s.undo("give");assert.equal(gifts().length,1);assert.equal(s.item("Laptop").quantity,1);
  s.undo();assert.equal(gifts().length,0);assert.equal(s.total(),3000);
});

test("a failed dependent filing rolls back its parent, retaining an independent fare and ordered receipt",async()=>{
  const s=store();
  const order=[step(pay,coat),step("I pay £20 for a taxi.","[CHARACTER] spend | amount: 20 | on: taxi"),
    {...step("I arrange a fitting."),dependsOn:["turn-1"]}];
  const r=await s.run(order);
  assert.equal(r.outcome,"partially_completed",JSON.stringify(r));
  assert.deepEqual(r.results.map(row=>row.outcome),["rolled_back","completed","pending"]);
  assert.equal(r.results[1].totalMinor,2000);
  assert.equal(s.total(),2980);assert.equal(s.item("Winter coat"),undefined);
  const retry=await s.run(order);
  assert.equal(retry.outcome,"already_processed");assert.deepEqual(retry.results,r.results);
  s.undo();assert.equal(s.total(),3000);
  assert.equal((await s.run(order)).outcome,"already_processed");
  assert.equal(s.total(),3000);
});

test("cash transfer must settle both sides for the full amount",async()=>{
  const s=store();
  const cash=(op,n)=>[step("I "+op+" £"+n+" in cash.","[CHARACTER] cash "+op+" | amount: "+n)];
  for (const [op,n] of [["deposit",100],["withdraw",3000]]) {
    assert.equal((await s.run(cash(op,n))).saved,false);
    assert.equal(s.read().character.cash,60);
  }
  const r=await s.run(cash("withdraw",100));
  assert.equal(s.read().character.cash,160,JSON.stringify(r));
  assert.equal(s.total(),3000);assert.equal(r.results[0].totalMinor,10000);
  await s.run(cash("deposit",150),"bank");
  assert.equal(s.read().character.cash,10);assert.equal(s.total(),3000);
  s.undo("bank");assert.equal(s.read().character.cash,160);
  s.undo();assert.equal(s.read().character.cash,60);
});
test("reviewed business acquisition and identity transfers verify ownership and balances",async()=>{
  const seed=reopen(london);
  seed.character.identities=[{id:"alpha",name:"Max Vane",fortune:50}];
  const s=store(seed);
  const acquire=step("I buy Alpha Ltd for £900.","[CHARACTER] business add | name: Alpha Ltd | price: 900");
  const move=step("I transfer £200 to Max Vane.","[CHARACTER] identity money | name: Max Vane | amount: 200 | from: him");
  const authorised={authorize:(st,line)=>[acquire,move].some(x=>x.text===st.text && x.lines[0]===line)};
  assert.equal((await s.run([acquire,move])).saved,false);
  const r=await s.run([acquire,move],"turn",authorised);
  assert.equal(s.total(),1900,JSON.stringify(r));
  assert.equal(s.read().character.identities[0].fortune,250);
  assert.equal(s.read().character.businesses.filter(b=>b.name==="Alpha Ltd").length,1);
  assert.equal((await s.run([acquire],"again",authorised)).saved,false);
  s.undo();assert.equal(s.total(),3000);assert.equal(s.read().character.identities[0].fortune,50);
});
test("an expense cannot stand in for a delivery, deposit, investment, payroll or funding",async()=>{
  const s=store();
  for(const target of ["taxi and a winter coat","deposit on a flat","company investment","salary","research funding","service vehicle"]) {
    const r=await s.run([step("I pay £80 for a "+target+".","[CHARACTER] spend | amount: 80 | on: "+target)]);
    assert.equal(r.saved,false,target);
    assert.equal(s.total(),3000);
  }
  for(const target of ["taxi","meal","service","water bill"]) {
    const r=await s.run([step("I pay £15 for a "+target+".","[CHARACTER] spend | amount: 15 | on: "+target)],target.replace(" ","-"));
    assert.equal(r.outcome,"completed",JSON.stringify(r));
    assert.equal(s.item(target),undefined);
  }
  assert.equal(s.total(),2940);
});

test("6.0 a service word in the product name cannot turn delivery into an expense",async()=>{
  const s=store();
  for(const name of ["coffee machine","dinner table","bus pass holder","repair kit"]){
    const receipt=await s.run([step("I pay £80 for a "+name+".","[CHARACTER] spend | amount: 80 | on: "+name)]);
    assert.equal(receipt.saved,false,name);
    assert.equal(s.total(),3000);
  }
});
test("6.0 a shortened item line cannot silently reduce the ordered quantity",async()=>{
  const s=store();
  const line="[CHARACTER] item add | name: Suit | price: 500";
  const sale=[step("Buy two navy suits at £500 each.",line)];
  const receipt=await s.run(sale);
  assert.equal(s.total(),2000,JSON.stringify(receipt));
  assert.equal(s.item("Suit").quantity,2);
  await s.run(sale);
  assert.equal(s.total(),2000);
  s.undo();
  assert.equal(s.total(),3000);
});
test("6.0 reject a partial product or a quote which contradicts an explicit count",async()=>{
  const s=store();
  const line="[CHARACTER] item add | name: Winter | price: 80";
  assert.equal((await s.run([step(pay,line)])).saved,false);
  const quote=()=>({kind:"purchase",name:"Winter coat",quantity:1,totalMinor:8000});
  const r=await s.run([step("Buy two winter coats at £80 each.",coat)],"quote",{resolveTransaction:quote});
  assert.equal(r.saved,false);
  assert.equal(s.total(),3000);
});
