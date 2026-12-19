import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCircle,withPerson } from "./circle.js";
import { withRenamed } from "./people.js";
import { normalizeHousehold } from "./household.js";
import { shadowLedgerOf,fileAffairSkipLines } from "./affairs.js";
import { relationshipUpdate } from "./relationshipUpdate.js";
import { relationshipContext } from "./relationshipDecisions.js";
import { textsForNextDay,withSceneLeft } from "./sceneHer.js";
import { privateAction } from "./privateContinuity.js";
import { withRecordChange,undoRecordChange } from "./recordChanges.js";

const date="2016-01-02";
const participant={id:"r",name:"Ren Bell",born:"1990-05-02"};
const viewer={id:"k",name:"Kim Hart",born:"1988-01-01"};
const scope={date,campaignId:"test",playerId:"player",sceneId:"s",turnId:"turn-1"};
const event={...scope,sourceId:"close",kind:"encounter",participant,participantCount:1,accepted:true,completed:true,mutual:true};
function make(terms="exclusive") {
  return {
    circle:normalizeCircle({people:[{...participant,partner:"Kim Hart, "+terms},viewer]}),
    character:{born:"1989-04-06"},
    household:normalizeHousehold({brides:[{name:"Lee",notes:"terms: exclusive",id:"primary"}]}),
  };
}
const reload = w => JSON.parse(JSON.stringify(w));

test("confirmation links both commitments once, independent of recap or group attribution",()=>{
  for (const bad of [{campaignId:"other"},{sceneId:"stale"},{turnId:"later"},{withdrawn:true},{participantCount:2},{kind:"chat"},{accepted:false}])
    assert.equal(relationshipUpdate(make(),{...event,...bad},scope).applied,false);
  const first=relationshipUpdate(make(),event,scope);
  const affair=first.world.household.lovers[0];
  assert.equal(affair.cheatingOn,viewer.name);
  assert.equal(affair.deceiving,"Lee");
  assert.equal(affair.partnerKnows,"nothing");
  const again=relationshipUpdate(reload(first.world),{...event,sourceId:"retry"},{...scope,receipts:reload(first.receipts)});
  assert.equal(again.applied,false);
  assert.deepEqual(again.world,first.world);
  const open=relationshipUpdate(make("open relationship"),event,scope);
  assert.equal(open.world.household.lovers[0].cheatingOn,"");
  assert.equal(open.world.household.lovers[0].deceiving,"Lee");
  const proposed=make("open relationship");
  proposed.household.brides=[];
  assert.equal(relationshipUpdate(proposed,event,scope).world.household.lovers.length,0);
});

test("failed recap and same-name contexts never assign another person's text",()=>{
  assert.deepEqual(textsForNextDay({with:[participant.name]},[]),[]);
  assert.deepEqual(textsForNextDay({with:[participant.name,"Ren Sage"]},[{name:"Ren",nextText:"Wrong"}]),[]);
  assert.deepEqual(textsForNextDay({with:[participant.name]},[{name:"Ren",nextText:"Coffee?"}]),[{name:participant.name,text:"Coffee?"}]);
});

test("live correction route, second scene on same day and undo preserve the one link",()=>{
  let w=make();
  for (const id of ["s1","s2"]) {
    const scene={id,with:[participant.name],started:date,beats:[{acts:["dance"]}]};
    w=withSceneLeft({...w,sceneNights:[{id,date,with:scene.with}]},scene,[],{happened:true});
    if (id==="s1") assert.equal(w.household.lovers.length,0);
    const confirm={type:"confirm",source:id,mutual:true};
    const after=privateAction(w,"r",confirm,date);
    assert.equal(after.household.lovers.length,1);
    assert.equal(after.household.lovers[0].cheatingOn,viewer.name);
    assert.deepEqual(privateAction(reload(after),"r",confirm,date),after);
    const undone=undoRecordChange(withRecordChange(w,after,{id}),id).world;
    assert.deepEqual(undone.household,w.household);
    w=after;
  }
  assert.equal(w.household.personal[0].familiarity,2);
});

test("paused, resumed, witnessed, disclosed and ended remain distinct through rename and reload",()=>{
  let w=make();
  w.household=normalizeHousehold({
    lovers:[{name:participant.name,id:"link",voice:"architect",cheatingOn:viewer.name,reach:["money"]}],
    children:[{name:"Jo",mother:participant.name,secret:true,affair:"link"}],
    pregnancies:[{mother:participant.name,affair:"link",kind:"secret"}],
  });
  const ledger=shadowLedgerOf(w.household,{date});
  let receipts=[];
  function change(kind,extra={}) {
    const fact={campaignId:"test",sourceId:kind,kind,participant,affairId:"link",accepted:true,date,...extra};
    const result=fileAffairSkipLines(w,[],{...scope,receipts,facts:[fact,fact]});
    w=reload(result.world);
    receipts=reload(result.receipts);
    return w.household.lovers[0];
  }
  assert.equal(change("pause",{decisionBy:"r"}).status,"paused");
  assert.equal(change("resume",{decisionBy:"r"}).status,"paused");
  assert.equal(change("resume",{decisionBy:"r",mutual:true}).status,"ongoing");
  assert.equal(change("disclosure",{viewer,confirmed:true}).partnerKnows,"nothing");
  assert.equal(change("witness",{viewer,evidenceId:"e",witnessed:true}).partnerKnows,"suspects");
  assert.match(relationshipContext(w,participant,viewer,{date}),/no confirmation/);
  assert.equal(change("disclosure",{viewer,evidenceId:"told",confirmed:true}).partnerKnows,"knows");
  assert.equal(change("end",{decisionBy:"player"}).status,"ended");
  assert.equal(receipts.length,5);
  const renamed={...w.circle.people[0],name:"Ren West"};
  w=withRenamed({...w,circle:withPerson(w.circle,renamed)},participant.name,renamed.name);
  assert.equal(w.household.lovers[0].id,"link");
  assert.equal(w.household.lovers[0].partnerKnows,"knows");
  assert.equal(w.household.pregnancies[0].affair,"link");
  assert.equal(w.household.children[0].affair,"link");
  assert.equal(shadowLedgerOf(w.household,{date}).children,ledger.children);
  assert.equal(relationshipUpdate(w,event,scope).applied,false);
  assert.equal(relationshipUpdate(w,{...event,participant:renamed},scope).receipt.existingId,"link");
});
