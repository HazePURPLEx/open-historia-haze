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
