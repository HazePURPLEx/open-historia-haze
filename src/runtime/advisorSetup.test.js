import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeWorldState, mutateWorldState, readWorldState } from "./gameState.js";
import { setRuntimeAssetEndpoints, JSON_URLS } from "./assets.js";
import { actorStamp } from "../../server/runtimeActorTransition.js";
import { prepareHouseholdFiling } from "../Game/AI/householdFiling.js";
import { normalizeStartForm, startFormLines } from "./startForm.js";
import { advisorMessagesFor, replaceAdvisorThread } from "./advisorThreads.js";
import { advisorRequest, installKit, finishKit, missingKit } from "./advisorSetup.js";
import { undoRecordChange } from "./recordChanges.js";
import { fortuneOf } from "./character.js";

const reopen=w=>normalizeWorldState(JSON.parse(JSON.stringify(w)));
for(const version of ["5.4.1","6.0"]) test(version+" London start persists through interrupted reply, recovery and queue reload",async t=>{
  const zip=await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-"+version+"-Scenario.zip",import.meta.url)));
  const {world,game}=JSON.parse(await zip.file("scenario.json").async("string")).data;
  game.country="Custom Name";
  game.round=1;
  const seed=reopen(world);
  const lines=startFormLines(normalizeStartForm(seed.startForm),{start:"london"});
  const apply=await prepareHouseholdFiling(lines.join("\n"),{advisor:true},game);
  const old=apply(seed).world;
  const before=old.character.possessions.length;
  let stored=JSON.stringify(seed);
  const prior=globalThis.fetch;
  t.after(()=>{globalThis.fetch=prior;});
  setRuntimeAssetEndpoints({token:"setup-"+version});
  const path=url=>new URL(url,"http://localhost").pathname;
  globalThis.fetch=async (input,init={})=>{
    const isWorld=path(input)===path(JSON_URLS.world);
    if(init.method==="PUT"){assert.ok(isWorld);stored=init.body;}
    if(!isWorld && path(input)!==path(JSON_URLS.game))return new Response("",{status:404});
    return new Response(isWorld?stored:JSON.stringify(game),{headers:{"Content-Type":"application/json"}});
  };
  await mutateWorldState(w=>installKit(apply(w).world,game,"first"),{expectedGameId:"test",expectedActor:actorStamp(game)});
  setRuntimeAssetEndpoints({token:"reload-"+version});
  const fresh=await readWorldState({force:true});
  assert.equal(fresh.advisorSetup.initial,"first");
  assert.equal(fresh.character.possessions.length,before+11);
  const items=fresh.character.possessions.filter(i=>i.id.startsWith("london-"));
  assert.equal(items.filter(i=>i.wearing).length,4);
  assert.deepEqual(items.filter(i=>i.carried).map(i=>i.name),["Bank card","Mobile phone"]);
  assert.equal(items.filter(i=>i.category==="Documents" && i.notes===game.country).length,5);
  assert.equal(fortuneOf(fresh,game.country)+fresh.character.cash,3000);
  assert.equal(installKit(fresh,game,"again"),fresh);
  assert.equal(finishKit(fresh,"wrong",[]),fresh);
  const done=reopen(finishKit(fresh,"first",[
    "[CHARACTER] item add | name: Navy coat | category: Wardrobe | slot: coat",
    "[CHARACTER] item add | name: Stolen boots | category: Wardrobe | slot: shoes | price: 100",
    "[CHARACTER] spend | amount: 80 | on: coat"]));
  assert.ok(done.character.possessions.some(i=>i.name==="Navy coat"));
  assert.ok(!done.character.possessions.some(i=>i.name==="Stolen boots"));
  assert.equal(fortuneOf(done,game.country)+done.character.cash,3000);
  assert.equal(finishKit(done,"first",[]),done);
  const recovered=reopen(installKit(old,game,"repair",["passport","coat"]));
  assert.equal(recovered.character.possessions.length,before+2);
  assert.equal(recovered.character.possessions.find(i=>i.name==="Dark wool coat").wearing,false);
  assert.equal(installKit(recovered,game,"twice",["phone"]),recovered);
  const undone=reopen(undoRecordChange(recovered,"repair").world);
  assert.equal(undone.character.possessions.length,before);
  assert.equal(missingKit(undone).length,11);
  const partial={...old,character:{...old.character,possessions:[...old.character.possessions,{name:"UK passport"}]}};
  assert.equal(missingKit(partial).length,10);
  assert.equal(installKit(partial,game,"none",["passport"]),partial);
  assert.deepEqual(missingKit({...old,chatRules:""}),[]);
});
test("provider retry carries the original ID through thread persistence and refuses stale actors",()=>{
  const game={country:"P1",round:1,gameDate:"2016-01-01"};
  const request=advisorRequest(null,game,"game","request-1");
  const rows=replaceAdvisorThread([],"chief",[{role:"user",text:"Buy a coat",advisorRequest:request}]);
  const [question]=advisorMessagesFor(JSON.parse(JSON.stringify(rows)),"chief");
  assert.deepEqual(advisorRequest(question,game,"game"),request);
  assert.throws(()=>advisorRequest(question,game,"other"));
  assert.throws(()=>advisorRequest(question,{...game,round:2},"game"));
  assert.throws(()=>advisorRequest({text:"[NEW LIFE]"},game,"game"));
});
