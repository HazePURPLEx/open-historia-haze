import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import JSZip from "jszip";
import {privateAction,privateContext,rememberEncounter,closingParticipant} from "./privateContinuity.js";
import {normalizeHousehold} from "./household.js";
import {detailOfBeat,ledgerText} from "./sceneLedger.js";
import {withSceneLeft} from "./sceneHer.js";
import {withRecordChange,undoRecordChange} from "./recordChanges.js";
import {sizeText,comfortChoice} from "./sizeImpact.js";

const day="2016-01-03";
const seed=()=>({character:{born:"1990-01-01"},circle:{people:["Sam West","Pat Lee"].map((name,i)=>({name,id:"p"+i,born:"1991-04-05",status:"active"}))},household:normalizeHousehold({})});
const scene=(name="Sam West")=>({id:"night1",started:day,place:"Home",with:[name],beats:[{text:"They dance.",acts:["dancing"]}]});
const paint=(w,opts={})=>privateAction(w,"p0",{type:"appearance",label:"Blue river",kind:"tattoo",location:"wrist",visible:true,meaning:"Private promise",...opts},day);
const cue=(world,s)=>detailOfBeat(s,[],{world});
test("actual scene detail respects outfit, first sight, recall and separate witnesses",()=>{
  const w=paint(seed()),s=scene(),d=cue(w,s);
  assert.ok(d);
  assert.match(ledgerText(s,[],d),/Blue river.*wrist/);
  assert.doesNotMatch(d.line,/Private promise/);
  assert.equal(cue(paint(w,{visible:false}),s),null);
  assert.equal(cue(w,{...s,place:"Phone call"}),null);
  assert.equal(cue({...w,schedule:{plans:[{id:"a",outfit:"coat"}]}},{...s,plan:"a"}),null);
  const unused=rememberEncounter(w,{...s,beats:[{...s.beats[0],detail:d.id}]});
  assert.equal(unused.household.personal[0].seen.length,0);
  s.beats.push({detail:d.id,text:"Sam notices the Blue river design."});
  const after=rememberEncounter(w,s);
  assert.equal(cue(after,s),null);
  assert.match(cue(after,scene()).line,/recognition/i);
  assert.match(cue(after,scene("Pat Lee")).line,/first sight/i);
  const explained=privateAction(after,"p0",{type:"explain",label:"Blue river"},day);
  assert.match(privateContext(explained,w.circle.people[0]),/Private promise/);
  assert.doesNotMatch(privateContext(explained,w.circle.people[1]),/Private promise/);
});
test("a partner's own mark stays with its owner",()=>{
  for (const kind of ["inscription","piercing"]) {
    const w=paint(seed(),{owner:"contact",kind});
    assert.match(cue(w,scene()).line,new RegExp("Sam West.*"+kind));
    assert.equal(cue(w,scene("Pat Lee")),null);
  }
});
test("comfort and saved preferences change the next choice, with no invented measurements",()=>{
  const s=scene(),h={bedroom:{body:"Recorded build and girth"},profiles:[{name:s.with[0],ease:90}]};
  const w=seed();w.household=h;
  h.personal=[{id:"p0",name:s.with[0],preference:"slow pace",familiarity:4}];
  assert.match(sizeText(s,h,null,w),/slower|slow pace/i);
  assert.match(sizeText(s,h,null,w),/girth/);
  h.personal[0].preference="take the lead";
  assert.match(comfortChoice(s,h,w.circle).move,/lead/);
  h.personal[0].paused=true;
  assert.doesNotMatch(sizeText(s,h,null,w),/wants the rest|take the lead/);
  assert.equal(sizeText(s,{},null),"");
});
test("one direct close, lost recap, reload, duplicate close, second same-day meeting and undo",()=>{
  const w=privateAction(seed(),"p0",{type:"preferences",preference:"dancing"},day);
  const s={...scene(),mutualParticipant:closingParticipant(w,scene())};
  s.beats[0].liked="dancing";
  const first=withSceneLeft(w,s,[],{happened:true});
  const after=JSON.parse(JSON.stringify(first));
  const r=after.household.personal[0];
  assert.equal(r.familiarity,1);
  assert.equal(r.satisfaction,1);
  assert.equal(r.encounters[0].favourite,"dancing");
  assert.match(privateContext(after,w.circle.people[0]),/dancing/);
  const retry=withSceneLeft(after,s,[],{happened:true});
  assert.deepEqual(retry,after);
  assert.equal(retry.household.bests.places[0].count,1);
  const second=withSceneLeft(retry,{...s,id:"night2"},[],{happened:true});
  assert.equal(second.household.personal[0].familiarity,2);
  assert.equal(second.household.bests.places[0].count,2);
  const journal=withRecordChange(after,second,{date:day,id:"again"});
  const undo=undoRecordChange(JSON.parse(JSON.stringify(journal)),"again");
  assert.equal(undo.world.household.personal[0].familiarity,1);
  assert.equal(undo.world.household.bests.places[0].count,1);
});
test("identity mismatch, limits, group, unknown age and unconfirmed play never grant automatic progress",()=>{
  for (const mode of ["wrong","group","ambiguous","age","paused","limit","unknown"]) {
    let w=seed(),s={...scene(),mutualParticipant:"p0"};
    if(mode==="wrong")s.mutualParticipant="p1";
    if(mode==="unknown")delete s.mutualParticipant;
    if(mode==="group")s.with.push("Pat Lee");
    if(mode==="ambiguous")w.circle.people[1].name=s.with[0];
    if(mode==="age")delete w.character.born;
    if(mode==="paused"||mode==="limit")w=privateAction(w,"p0",{type:"preferences",paused:mode==="paused",limit:"dancing"},day);
    const result=rememberEncounter(w,s);
    assert.ok(!result.household.personal?.some(r=>r.familiarity||r.rapport),mode);
  }
});
test("Roboticist 5.4.1 with a named adult contact, player age and active versus disabled powers",async()=>{
  const bytes=await readFile(new URL("../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip",import.meta.url));
  const zip=await JSZip.loadAsync(bytes);
  const world=JSON.parse(await zip.file("scenario.json").async("string")).data.world;
  world.circle=seed().circle;
  world.household=normalizeHousehold(world.household);
  assert.equal(closingParticipant(world,scene()),"");
  world.character.born="1990-01-01";
  assert.equal(closingParticipant(world,scene()),"p0");
  const score=()=>withSceneLeft(world,{...scene(),mutualParticipant:"p0"},[],{happened:true}).household.personal.find(p=>p.id==="p0").rapport;
  const active=score();
  world.character.powers=world.character.powers.map(p=>({...p,setting:"off"}));
  assert.ok(active>score());
});

test("accepted slow pace becomes the next suggestion, without looping or carrying to another person",()=>{
  const w=seed(),s={...scene(),mutualParticipant:"p0"};
  s.beats[0].asked="Check in about a slower pace (pace: slow)";
  const after=JSON.parse(JSON.stringify(rememberEncounter(w,s)));
  const cue=comfortChoice(scene(),after.household,after.circle);
  assert.equal(cue.pace,"slow");
  assert.notEqual(comfortChoice(s,after.household,after.circle).move,cue.move);
  assert.equal(comfortChoice(scene("Pat Lee"),after.household,after.circle),null);
  assert.equal(after.household.personal[0].trust,1);
  assert.equal(after.household.personal[0].satisfaction,0);
});

test("live-scene decisions override a stale close receipt and cannot be reversed by a recap",()=>{
  for(const response of ["declines","pauses","stops","rests","private","together"]){
    const w=seed(),s={...scene(),mutualParticipant:"p0"};
    s.beats.push({turn:{response,sexual:false},text:"They stop."});
    assert.equal(closingParticipant(w,s),"");
    const ended=withSceneLeft(w,s,[{name:s.with[0],learned:"dancing"}],{happened:true});
    const after=privateAction(ended,"p0",{type:"confirm",source:s.id,mutual:true},day);
    assert.equal(after.household.personal[0].familiarity,0,response);
    assert.equal(after.household.personal[0].encounters[0].consent,false);
  }
});

test("engine acceptance of each requested move settles once on ordinary close without a receipt",()=>{
  const w=seed(),s=scene();
  Object.assign(s.beats[0],{asked:"Dance together",turn:{kind:"liked",response:"welcomes",sexual:true}});
  const close=sample=>withSceneLeft(w,sample,[],{happened:true}).household.personal[0];
  assert.equal(close(s).familiarity,1);
  for(const edit of [{asked:""},{turn:{kind:"begin",response:"welcomes",sexual:true}},
    {turn:{kind:"liked",response:"redirects",sexual:true}},{turn:null}]){
    const sample={...s,beats:[s.beats[0],{...s.beats[0],...edit}]};
    assert.equal(close(sample).familiarity,0);
  }
});
