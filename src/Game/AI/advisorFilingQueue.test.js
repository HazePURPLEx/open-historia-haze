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
