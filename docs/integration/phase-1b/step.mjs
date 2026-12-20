// One operation per process. Launch with run.py in an isolated data directory.
// The fetch adapter maps the local desktop routes directly to their store calls.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import JSZip from 'jszip';
import * as db from '../../../server/libraryStore.js';
import {refreshLibraryCatalog} from '../../../src/runtime/library.js';
import {readGameStateBundle,normalizeWorldState,writeCanonicalTurnState} from '../../../src/runtime/gameState.js';
import {worldWithPlayerGroup} from '../../../src/runtime/newGameWorld.js';
import {normalizeStartForm,withPlayerName,startFormLines} from '../../../src/runtime/startForm.js';
import {prepareHouseholdFiling} from '../../../src/Game/AI/householdFiling.js';
import {simulateTimelineJump} from '../../../src/Game/AI/gameplay.js';
import {withAwayDay,withPlan} from '../../../src/runtime/schedule.js';
import {jumpTargetDate} from '../../../src/runtime/jumpDates.js';
import {planJumpSegments} from '../../../src/Game/AI/jumpSegments.js';
import {lifeFocusOn} from '../../../src/Game/AI/lifeFocus.js';
import {addGameDays} from '../../../src/runtime/gameDates.js';
assert.ok(process.env.OH_DATA_DIR?.includes('phase1b-'));
assert.equal(typeof globalThis.unexpected, 'function');
const [mode,version,id,param]=process.argv.slice(2);
const player='Morgan Finch', seed='base-'+version.replace('.',''), date=d=>addGameDays('2016-01-01',d-1);
let commits=0,calls=0,stopDate,targets=[];
const segmented=id.endsWith('-seg');
if(segmented)Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>k==='ai_chunk_long_jumps'?'1':null,setItem(){},removeItem(){}}});
const json=data=>Response.json(data??null);
globalThis.fetch=async(input,init={})=>{
 const url=new URL(input,'http://localhost'),p=url.pathname,m=init.method||'GET';
 if (url.origin!=='http://localhost')return unexpected(p);
 if(p==='/api/library')return json(db.getLibraryCatalog());
 if(p.startsWith('/api/scenarios/')&&m==='GET'){const a=db.resolveScenarioUploadAsset(p.split('/')[3],p.split('/')[5]);return new Response(fs.readFileSync(a.sourcePath),{headers:{'Content-Type':a.contentType}})}
 if(p.startsWith('/api/runtime/json/')){
  const k=p.split('/').at(-1);
  if(m==='GET')return json(db.readRuntimeJsonAsset(k).data);
  if(m==='PUT'){
    const minimal=init.headers?.Prefer==='return=minimal';
    const r=db.writeRuntimeJsonAsset(k,JSON.parse(init.body),{expectedGameId:url.searchParams.get('expectedGameId')??undefined,readBack:!minimal});
    return minimal?new Response(null,{status:204}):json(r.data);
  }
 }
 if(p==='/api/runtime/turn-commit'&&m==='PUT'){
  const payload=JSON.parse(init.body);
  assert.equal(payload.expectedGameId,id);
  if(mode==="jump"){assert.equal(payload.world.simulationHistory[0].source,"ai");assert.equal(payload.game.gameDate,stopDate);assert.equal(payload.game.round,Number(globalThis.beforeRound)+1);}
  const receipt=db.writeRuntimeTurnState(payload);
  assert.ok(receipt.transactionId);commits++;
  console.log('COMMIT',JSON.stringify({id,tx:receipt.transactionId,...summary(payload)}));
  return json(receipt);
 }
 if(p.endsWith('/parked-turn')&&m==='DELETE'){db.removeGameParkedTurn(id);return json({ok:true})}
 return unexpected(m+' '+p);
};
globalThis.provider=async(prompt,history,opts)=>{
 console.log("MOCK",opts.taskKey,opts.__debug,opts.tool?.schema?.required);
 if(opts.taskKey!=='jumpForward'||++calls>targets.length)return unexpected(opts.taskKey);
 const answer={events:[],stopDate:targets[calls-1],summary:"A quiet period in London.",clearActions:true,characterUpdates:[],scienceUpdates:[],lawUpdates:[]};
 return {toolInput:answer};
};
function summary({game,world:w,events}){
 let d=w.schedule?.diary||[];
 return {ana:w.household?.log?.rows?.find(r=>r.name==='Ana')||null,date:game.gameDate,round:game.round,events:events.length,diary:d.length,first:d[0]?.date,eighth:d.find(r=>r.date===date(8)),travel:w.schedule?.away?.map(r=>r.date),plans:w.schedule?.plans?.filter(p=>p.id.startsWith('plan-')).map(p=>[p.id,p.status]),nights:w.household?.log?.nights?.filter(n=>n.name==='Ana'&&n.arrangement==='weekly').map(n=>n.date)};
}
if(mode==='seed'){
 const zip=await JSZip.loadAsync(fs.readFileSync('scenarios/Fate-London-Roboticist-'+version+'-Scenario.zip'));
 const pack=JSON.parse(await zip.file('scenario.json').async('string'));
 for(const v of Object.values(pack.assets))if(v.mode==='file'){
   const file=zip.file(v.file);v.mode='embedded';
   if(v.format==='base64'){v.data=await file.async('base64');v.encoding='base64'}else v.data=JSON.parse(await file.async('string'));
 }
 const scenario=db.importScenarioBundle(pack);
 const saved=db.createGame({id,name:id,scenarioId:scenario.scenario.id,setActive:true,gamePatch:{country:player}});
 assert.equal(saved.game.id,id);
 await refreshLibraryCatalog({force:true});
 const bundle=await readGameStateBundle({force:true});
 const w=normalizeWorldState(worldWithPlayerGroup(bundle.world,{name:player,kind:'person'}).world);
 const form=withPlayerName(normalizeStartForm(w.startForm),player);
 const start=await prepareHouseholdFiling(startFormLines(form,{start:'london'}).join('\n'),{advisor:true},bundle.game);
 bundle.world=start(w).world;
 assert.ok(lifeFocusOn(bundle.world,player));assert.equal(bundle.game.gameDate,date(1));
 await writeCanonicalTurnState({...bundle,colors:db.readRuntimeJsonAsset('colors').data},{expectedGameId:id});
 console.log('START',bundle.world.schedule?.settings,bundle.world.person.home);
}else{
 if(mode==='case')db.createGame({id,name:id,seedGameId:seed,setActive:true});
 else db.setActiveGame(id);
 const library=await refreshLibraryCatalog({force:true});
 assert.equal(library.activeGameId,id);
 const b=await readGameStateBundle({force:true});
 assert.equal(b.game.country,player);
 const saved=db.getGameDetails(id).data;assert.deepEqual(summary(b),summary(saved));console.log("LOAD",JSON.stringify({id,...summary(b),last:b.world.simulationHistory?.[0]?.source,history:b.world.simulationHistory?.length,calendar:b.events.map(e=>[e.date,e.title])}));
 if(mode==='case'){
  const away=+param,once=away===2||away===0;
  let schedule={settings:{home:'London'}};
  if(away)schedule=withAwayDay(schedule,{id:'travel',date:date(away),where:'Paris'});
  if(!once)for(const d of [1,8,29])schedule=withPlan(schedule,{id:'plan-'+d,date:date(d),what:'Dinner '+d,part:'evening'});
  const timing=once?{every:'Saturday',from:date(2),until:date(2)}:{every:'Tuesday'};
  b.world.schedule=schedule;
  b.world.household={...b.world.household,arrangements:[{id:'weekly',with:'Ana',...timing}]};
  await writeCanonicalTurnState({...b,colors:db.readRuntimeJsonAsset('colors').data},{expectedGameId:id});
 }else if(mode==='jump'){
  globalThis.beforeRound=b.game.round;stopDate=jumpTargetDate(b.game.gameDate,+param);
  let cursor=b.game.gameDate;
  targets=(segmented?planJumpSegments(+param):[+param]).map(span=>cursor=jumpTargetDate(cursor,span));
  console.log('BEFORE',JSON.stringify(summary(b)),stopDate);
  await simulateTimelineJump({days:+param,cannedTurn:false});
  assert.equal(calls,targets.length);assert.equal(commits,1);
 }else{
  console.log("REOPEN",JSON.stringify({id,...summary(b)}));
 }
}
