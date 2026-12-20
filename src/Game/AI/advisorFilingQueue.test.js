import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import JSZip from "jszip";
import {createAdvisorFiler,prepareHouseholdFiling,fileHouseholdReply} from "./householdFiling.js";
import {JSON_URLS,setRuntimeAssetEndpoints} from "../../runtime/assets.js";
import {normalizeWorldState,readWorldState} from "../../runtime/gameState.js";
import {normalizeStartForm,startFormLines,withPlayerName} from "../../runtime/startForm.js";
import {fortuneOf} from "../../runtime/character.js";
import {undoRecordChange} from "../../runtime/recordChanges.js";

for (const version of ["5.4.1","6.0"]) test(version+" completed London form, real world queue and mocked local JSON transport",async t=>{
  const zip=await JSZip.loadAsync(await readFile(new URL("../../../scenarios/Fate-London-Roboticist-"+version+"-Scenario.zip",import.meta.url)));
  const {world,game}=JSON.parse(await zip.file("scenario.json").async("string")).data;
  game.country="P1";
  game.round=1;
  const original=normalizeWorldState(world);
  const form=withPlayerName(normalizeStartForm(original.startForm),"Alex Rivers");
  const lines=startFormLines(form,{start:"london"});
  const apply=await prepareHouseholdFiling(lines.join("\n"),{advisor:true},game);
  let stored=JSON.stringify(apply(original).world);
  assert.equal(fortuneOf(JSON.parse(stored),"P1"),2940);
  assert.equal(JSON.parse(stored).character.cash,60);
  const url=x=>new URL(x,"http://localhost");
  const prior=globalThis.fetch;
  const calls=[];
  t.after(()=>{globalThis.fetch=prior;});
  setRuntimeAssetEndpoints({token:"queue-"+version});
  globalThis.fetch=async (input,init={})=>{
    const u=url(input);
    const isWorld=u.pathname===url(JSON_URLS.world).pathname;
    if (init.method==="PUT"){
      calls.push(u);
      assert.ok(isWorld);
      stored=init.body;
    }
    if (!isWorld && u.pathname!==url(JSON_URLS.game).pathname) return new Response("",{status:404});
    return new Response(isWorld ? stored : JSON.stringify(game),{headers:{"Content-Type":"application/json"}});
  };
  const file=createAdvisorFiler({campaign:()=>"disposable"});
  const text="I buy a navy winter coat for £80 and put it on.";
  const line="[CHARACTER] item add | name: Navy winter coat | category: Wardrobe | slot: coat | price: 80";
  const request={turnId:"receipt",messageId:"chat",threadId:"chief",speaker:"chief",asked:text,player:"P1",
    date:game.gameDate,round:1,campaign:"disposable",steps:[{id:"receipt-1",text,lines:[line]}],guard:()=>true};
  const outcome=await file(request);
  assert.equal(outcome.saved,true,JSON.stringify(outcome));
  assert.equal(calls[0].searchParams.get("expectedGameId"),"disposable");
  assert.equal(JSON.parse(calls[0].searchParams.get("expectedActor")).country,"P1");
  setRuntimeAssetEndpoints({token:"reopen-"+version});
  const loaded=await readWorldState({force:true});
  assert.equal(fortuneOf(loaded,"P1")+loaded.character.cash,2920);
  assert.equal(loaded.character.possessions.filter(i=>i.name==="Navy winter coat" && i.wearing).length,1);
  assert.equal((await file(request)).duplicate,true);
  await fileHouseholdReply(line,{advisor:true,journalId:"check",messageId:"chat"});
  assert.equal(calls.length,1);
  const back=undoRecordChange(loaded,"receipt").world;
  assert.equal(fortuneOf(back,"P1")+back.character.cash,3000);
  assert.equal(back.character.possessions.some(i=>i.name==="Navy winter coat"),false);
});

// Astra 1's retest (2026-12-20): through the wrapper the game calls, on a real 6.2 save. He types the watch; the
// Advisor's reply repeats it (as it is, or with a detail added); the purchase is charged once and nothing is held.
import {recordLinesOf,proposalsOf} from "../../runtime/advisorProposals.js";
for (const echoed of ["", " | wearing: yes"]) test("a typed purchase is charged once through the game's filing, however the Advisor repeats it"+(echoed?" (with a detail)":""),async t=>{
  const zip=await JSZip.loadAsync(await readFile(new URL("../../../scenarios/Fate-London-Roboticist-6.2-Scenario.zip",import.meta.url)));
  const {world,game}=JSON.parse(await zip.file("scenario.json").async("string")).data;
  game.country="P1"; game.round=1;
  const original=normalizeWorldState(world);
  const lines=startFormLines(withPlayerName(normalizeStartForm(original.startForm),"Alex Rivers"),{start:"london"});
  let stored=JSON.stringify((await prepareHouseholdFiling(lines.join("\n"),{advisor:true},game))(original).world);
  const start=fortuneOf(JSON.parse(stored),"P1");
  const url=x=>new URL(x,"http://localhost");
  const prior=globalThis.fetch;
  t.after(()=>{globalThis.fetch=prior;});
  setRuntimeAssetEndpoints({token:"watch"+echoed.length});
  globalThis.fetch=async (input,init={})=>{
    const u=url(input);
    const isWorld=u.pathname===url(JSON_URLS.world).pathname;
    if (init.method==="PUT") stored=init.body;
    if (!isWorld && u.pathname!==url(JSON_URLS.game).pathname) return new Response("",{status:404});
    return new Response(isWorld ? stored : JSON.stringify(game),{headers:{"Content-Type":"application/json"}});
  };
  const line="[CHARACTER] item add | name: Watch | category: Accessories | price: 900";
  const said="I'm buying the watch.\n"+line;
  // main.jsx: his typed lines under the message's entry, then the reply under the message's own.
  await fileHouseholdReply(said,{advisor:true,source:"You (typed in the chat)",journalId:"change-w-typed"});
  assert.equal(fortuneOf(JSON.parse(stored),"P1"),start-900);
  await fileHouseholdReply("A fine watch. Say do it if you want me to record it.\n[RECORDS]\n"+line+echoed,{advisor:true,journalId:"change-w",asked:said,typed:recordLinesOf(said)});
  const saved=JSON.parse(stored);
  assert.equal(fortuneOf(saved,"P1"),start-900);
  assert.equal(saved.character.possessions.filter(x=>/watch/i.test(x.name)).length,1);
  assert.equal(proposalsOf(saved,"P1").filter(x=>x.status==="held").length,0,"nothing for \"do it\" to buy again");
  assert.equal((saved.character.ledger||[]).filter(x=>Number(x.amount)===-900).length,1,"one £900 line in the ledger");
});
