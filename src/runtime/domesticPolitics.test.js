import test from "node:test";
import assert from "node:assert/strict";
import {normalizeWorldState} from "./gameState.js";
import {fortuneOf} from "./character.js";
import {certifyDomesticReturn,applyDomesticAction as act, domesticView as view, domesticPermission as can, advanceDomesticPolitics as skip} from "./domesticPolitics.js";

const polity="United Kingdom";
const world={countryStats:{Alex:{customStats:{fortune:3000}}},character:{},politicalActors:{byPolity:{
  [polity]:{polityKey:polity,government:{legislatureSeats:20},parties:[{id:"a",name:"A",seats:11},{id:"b",name:"B",seats:9}]}
}}};
const people=["Alex","Sarah"].map(id=>({id,name:id,eligible:true,polity,district:"Hackney",consent:"accept",support:90,reputation:85}));
const c={campaignId:"game",player:"Alex",playerId:"Alex",polity,people,date:"2016-01-01",elections:{council:"2016-03-01",commons:"2016-04-01"}};
const stand={id:"s",kind:"stand",personId:"Sarah",officeId:"council",limit:0};
const later={...c,date:"2016-05-01"};
test("no-spend follower election, calendar, save, split skip and private authority",()=>{
  const w=act(world,c,stand).world;
  assert.equal(w.schedule.plans.length,3);
  assert.equal(act(w,c,stand).world,w);
  const mid=skip(w,{...c,date:"2016-02-01"});
  assert.equal(view(mid,c).careers[0].stage,"candidate");
  const end=skip(w,later);
  assert.deepEqual(skip(mid,later),end);
  assert.equal(skip(end,later),end);
  const reopened=normalizeWorldState(JSON.parse(JSON.stringify(end)));
  const v=view(reopened,later);
  assert.equal(v.results.length,1);
  assert.equal(v.terms.length,1);
  assert.equal(fortuneOf(reopened,"Alex"),3000);
  assert.ok(can(reopened,later,"Sarah","motion","Hackney"));
  assert.ok(!can(reopened,later,"Alex","motion","Hackney"));
  assert.ok(!can(reopened,later,"Sarah","enact",polity));
});

const myself={...stand,personId:"Alex"};
test("known party, personal campaign and local motion only until departure",()=>{
  const ctx={...c,people:people.map(p=>({...p,membershipAllowed:true}))};
  let w=act(world,ctx,{id:"join",kind:"join",personId:"Alex",partyId:"a"}).world;
  w=act(w,c,myself).world;
  assert.equal(view(w,c).careers[0].partyId,"a");
  assert.ok(!can(w,c,"Alex","motion","Hackney"));
  w=skip(w,later);
  const motion={id:"m",kind:"motion",personId:"Alex",title:"Extend library hours",jurisdiction:"Hackney"};
  assert.equal(act(w,later,{...motion,jurisdiction:polity}).world,w);
  w=act(w,later,motion).world;
  assert.equal(view(w,later).motions.length,1);
  assert.ok(!can(w,later,"Alex","enact",polity));
  const gone=act(w,later,{id:"r",kind:"resign",personId:"Alex"}).world;
  assert.ok(!can(gone,later,"Alex","motion","Hackney"));
  const end={...later,date:"2021-01-01"};
  assert.equal(view(skip(w,end),end).terms[0].departure,"expired");
});
test("missing facts, different residence, refusal, no transfer of loyalty",()=>{
  for(const patch of [{eligible:null},{district:""},{polity:"Elsewhere"}]){
    const ctx={...c,people:[{...people[1],...patch}]};
    assert.equal(act(world,ctx,stand).world,world);
  }
  for(const consent of ["decline",undefined]){
    const ctx={...c,people:[{...people[1],consent,loyalty:100}]};
    const w=act(world,ctx,stand).world;
    assert.equal(view(w,c).careers[0].stage,consent?"declined":"deferred");
    assert.equal(skip(w,later),w);
  }
});
test("budget ceiling, atomic ledger, retry and withdrawal",()=>{
  const pay={kind:"fund",id:"pay",personId:"Sarah",amount:80,source:"personal"};
  const free=act(world,c,stand).world;
  assert.equal(act(free,c,pay).world,free);
  let w=act(world,c,{...stand,limit:4000}).world;
  assert.equal(act(w,c,{...pay,amount:3500}).world,w);
  w=act(w,c,pay).world;
  assert.equal(act(w,c,pay).world,w);
  assert.equal(fortuneOf(w,"Alex"),2920);
  assert.equal(w.character.ledger.length,1);
  w=act(w,{...c,decisions:[{actionId:"stop",campaignId:c.campaignId,personId:"Sarah",kind:"withdraw",date:c.date,polity,decision:"accept"}]},{id:"stop",kind:"withdraw",personId:"Sarah"}).world;
  assert.equal(w.schedule.plans.length,0);
  assert.equal(act(w,c,stand).world,w);
  assert.equal(skip(w,later),w);
});
test("controlled loss, rejected nomination and removal",()=>{
  for(const patch of [{support:0,reputation:0},{selected:false},{nominated:false}]){
    const ctx={...c,people:[{...people[1],...patch}]};
    const w=skip(act(world,ctx,stand).world,{...ctx,date:later.date});
    const v=view(w,later);
    assert.equal(v.terms.length,0);
    assert.equal(v.results.length,patch.support===0?1:0);
    assert.equal(fortuneOf(w,"Alex"),3000);
  }
  const w=skip(act(world,c,stand).world,later);
  const moved={...later,people:[{...people[1],district:"Westminster"}]};
  assert.equal(view(skip(w,moved),moved).terms[0].departure,"removed");
});

test("appointed career needs evidence and a live institution, no UK fallback",()=>{
  const ctx={...c,polity:"Island",people:[{...people[0],polity:"Island"}]};
  assert.deepEqual(view(world,ctx).offices,[]);
  const role={id:"envoy",name:"Envoy",institution:"Council",route:"appointment",months:12,powers:["brief"]};
  ctx.offices=[role];
  const appointment={kind:"appoint",officeId:"envoy",personId:"Alex",id:"job"};
  const base={...world,government:{institutions:[{name:"Council",status:"active"}]}};
  assert.equal(act(base,ctx,appointment).world,base);
  ctx.appointments=[{...appointment,actionId:"job",approved:true,date:c.date,polity:ctx.polity}];
  const w=act(base,ctx,appointment).world;
  assert.ok(can(w,ctx,"Alex","brief","Island"));
  assert.ok(!can({...w,government:{institutions:[{name:"Council",status:"suspended"}]}},ctx,"Alex","brief","Island"));
});
function parliament(){
  const base=structuredClone(world);
  base.politicalActors.byPolity[polity].politicalSystem={type:"parliamentary_republic"};
  const ctx={...c,people:people.map(p=>({...p,membershipAllowed:true}))};
  let w=act(base,ctx,{kind:"join",id:"j",partyId:"a",personId:"Alex"}).world;
  w=act(w,ctx,{...myself,officeId:"commons"}).world;
  return skip(w,later);
}
test("national mandate, party majority and independent appointment before executive power",()=>{
  const w=parliament();
  const action={kind:"appoint",personId:"Alex",officeId:"pm",id:"form"};
  assert.equal(act(w,later,action).world,w);
  assert.ok(!can(w,later,"Alex","government",polity));
  const ctx={...later,appointments:[{...action,actionId:"form",date:later.date,polity,coalition:["a"],approved:true}]};
  const result=act(w,ctx,action);
  assert.equal(result.outcome,"saved",result.reason);
  assert.ok(can(result.world,ctx,"Alex","government",polity));
  assert.equal(view(result.world,ctx).government.headOfGovernment,"Alex");
  assert.equal(view(w,ctx).government.headOfGovernment,undefined);
  const gone=act(result.world,ctx,{kind:"resign",personId:"Alex",id:"quit"}).world;
  assert.ok(!can(gone,ctx,"Alex","government",polity));
  assert.ok(!view(gone,ctx).government.headOfGovernment);
});
test("proposals, duplicate votes, official division, assent, amendment and repeal share one law",()=>{
  let w=parliament(), lawId;
  for(const change of ["enact","amend","repeal"]){
    const bill={personId:"Alex",kind:"bill",id:change,title:"Transit",text:change+" provision",lawId,change};
    const before=w.laws;
    w=act(w,later,bill).world;
    assert.equal(w.laws,before);
    const vote={kind:"vote",personId:"Alex",billId:change,id:"vote-"+change,choice:"yes"};
    w=act(w,later,vote).world;
    assert.equal(act(w,later,{...vote,id:"other"}).world,w);
    const resolve={...vote,kind:"resolve",id:"close-"+change};
    assert.equal(act(w,later,resolve).world,w);
    const ctx={...later,round:2,divisions:[{billId:change,polity,date:later.date,yes:12,no:8,assent:true}]};
    const result=act(w,ctx,resolve);
    assert.equal(result.outcome,"saved",result.reason);
    w=result.world;
    assert.equal(act(w,ctx,resolve).world,w);
    const v=view(w,later);
    assert.equal(v.bills.at(-1).votes.length,1);
    assert.equal(v.laws.length,1);
    lawId=v.laws[0].id;
    assert.equal(v.laws[0].country,polity);
  }
  assert.equal(w.laws[0].status,"repealed");
  assert.equal(w.laws[0].text,"amend provision");
});

test("London archive, exact home profile, no inferred seats and an autonomous follower without orders",async()=>{
  const {default:JSZip}=await import("jszip");
  const {readFile}=await import("node:fs/promises");
  const zip=await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-6.0-Scenario.zip",import.meta.url)));
  const {data}=JSON.parse(await zip.file("scenario.json").async("string"));
  const w=normalizeWorldState(data.world);
  const ctx={...c,elections:{},people:[people[0],{...people[1],consent:null,ambition:{date:"2016-02-01",id:"goal",officeId:"council",proceed:true}}]};
  const before=view(w,ctx);
  assert.ok(before.parties.some(x=>x.id==="conservative-party"));
  assert.equal(before.chamber.status,"unknown");
  const stop={...ctx,date:"2019-01-01"};
  const first=skip(w,{...ctx,date:"2016-03-01"});
  const end=skip(w,stop);
  const after=view(end,stop);
  assert.equal(after.results[0].date,"2018-05-03");
  assert.equal(after.terms[0].personId,"Sarah");
  assert.equal(after.careers[0].approval,null);
  assert.deepEqual(view(skip(first,stop),stop),after);
  assert.equal(skip(end,stop),end);
  assert.equal(w.character,end.character);
});
test("two named candidates compete for one seat and do not inherit each other's offices",()=>{
  const ctx={...c,people:[{...people[0],support:70},people[1]]};
  const one=act(world,ctx,{...myself,id:"p"}).world;
  const both=act(one,ctx,stand).world;
  const v=view(skip(both,{...ctx,date:later.date}),later);
  assert.equal(v.results.length,2);
  assert.equal(v.terms.length,1);
  assert.equal(v.terms[0].personId,"Sarah");
});

test("aggregate return reconciles named winner exactly once without inventing seats from polling",()=>{
  const w=parliament();
  const report={id:"return",officeId:"commons",polity,poll:"2016-04-01",parties:[{id:"a",seats:9},{id:"b",seats:9}],independent:0,vacancies:1};
  const a={id:"declare",kind:"certify",returnId:"return",personId:"Alex"};
  const ctx={...later,returns:[report]};
  assert.equal(act(w,ctx,{...a,internal:true}).world,w);
  const next=certifyDomesticReturn(w,ctx,a).world;
  assert.deepEqual(view(next,ctx).parties.map(p=>p.seats),[10,9]);
  assert.deepEqual(view(w,ctx).parties.map(p=>p.seats),[11,9]);
  assert.equal(view(next,ctx).chamber.vacantSeats,1);
  assert.equal(certifyDomesticReturn(next,ctx,{...a,id:"second"}).world,next);
  assert.equal(certifyDomesticReturn(w,{...ctx,returns:[{...report,vacancies:3}]},a).world,w);
});

test("standing consent cannot be reused to withdraw, resign or switch parties",()=>{
  const candidate=act(world,c,stand).world;
  const win=skip(candidate,later);
  for(const [state,ctx,kind] of [[candidate,c,"withdraw"],[win,later,"resign"],[world,c,"join"]]){
    const action={personId:"Sarah",kind,id:"choice",partyId:"a"};
    const ask={...ctx,people:[{...people[1],membershipAllowed:true}]};
    const consent={personId:"Sarah",kind,actionId:"choice",campaignId:c.campaignId,polity,date:ctx.date,
      partyId:kind==="join"?"a":null,decision:"accept"};
    assert.equal(act(state,ask,action).outcome,"pending");
    for(const wrong of [{decision:"decline"},{kind:"stand"},{actionId:"old"},{date:"2015-12-31"},{campaignId:"other"},{personId:"Alex"}]){
      assert.equal(act(state,{...ask,decisions:[{...consent,...wrong}]},action).world,state);
    }
    const changed=act(state,{...ask,decisions:[consent]},action);
    assert.equal(changed.outcome,"saved",changed.reason);
    if(kind==="join") assert.equal(act(changed.world,ask,{...action,id:"leave",kind:"leave"}).world,changed.world);
  }
});
test("malformed legacy saves do not provide mandates or crash advancement",()=>{
  const junk={polity,careers:[null,{personId:"Alex",stage:"candidate",due:c.date}],terms:[{},null],bills:[null],news:"oops"};
  for(const countries of [[junk],null,[null,junk,junk],{}]){
    const w={...world,domesticPolitics:{campaignId:"game",countries}};
    assert.deepEqual(view(w,c).terms,[]);
    assert.ok(!can(w,c,"Alex","motion","Hackney"));
    assert.doesNotThrow(()=>skip(w,later));
    assert.doesNotThrow(()=>act(w,c,myself));
  }
});
test("simulation assumptions are visible even on a no-order skip",()=>{
  const ctx={...c,people:[{...people[0],support:null,reputation:null}]};
  const end=skip(act(world,ctx,myself).world,{...ctx,date:later.date});
  const v=view(JSON.parse(JSON.stringify(end)),ctx);
  assert.equal(v.results[0].inputs.baseline.support,30);
  assert.equal(v.results[0].inputs.baseline.reputation,40);
  assert.equal(v.careers[0].approval,null);
});
