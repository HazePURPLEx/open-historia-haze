import test from "node:test";
import assert from "node:assert/strict";
import {privateAction,privateContext,rememberEncounter} from "./privateContinuity.js";
import {normalizeHousehold} from "./household.js";
import {detailOfBeat,ledgerText} from "./sceneLedger.js";
import {withSceneLeft} from "./sceneHer.js";
import {withRecordChange,undoRecordChange} from "./recordChanges.js";
import {sizeText} from "./sizeImpact.js";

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
test("a partner's own inscription stays with its owner",()=>{
  const w=paint(seed(),{owner:"contact",kind:"inscription"});
  assert.match(cue(w,scene()).line,/Sam West.*inscription/);
  assert.equal(cue(w,scene("Pat Lee")),null);
});
