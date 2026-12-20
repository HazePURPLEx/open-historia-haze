import test from "node:test";
import assert from "node:assert/strict";
import { normalizeWorldState } from "./gameState.js";
import { fortuneOf } from "./character.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { advanceDomesticTurn, commitDomesticDecision } from "./domesticPoliticsIntegration.js";
const polity = "United Kingdom";
const session = { activeId:"game", campaignId:"game", shared:false };
const game = { country:"Alex", gameDate:"2016-01-01", round:1 };
const reload = w => normalizeWorldState(JSON.parse(JSON.stringify(w)));
const start = () => reload({
  groups:{Alex:{kind:"person"}}, person:{home:polity},
  circle:{people:[{id:"s", name:"Sarah", group:"friend"}]},
  countryStats:{Alex:{customStats:{fortune:3000}}},
  domesticEligibility:["Alex","s"].map(personId=>({personId,polity,eligible:true,district:"Hackney",consent:"accept",support:90,reputation:90})),
});
const approval = { id:"apply", campaignId:"game", player:"Alex", name:"Alex", polity, confirmed:true,
  date:game.gameDate,round:1,action:{personId:"Alex",kind:"stand",officeId:"council",limit:100} };

test("a confirmed application, payment, reload, retry and linked undo",()=>{
  const applied = commitDomesticDecision(start(), game, session, approval);
  assert.equal(applied.outcome,"saved",applied.reason);
  const pay = {...approval,id:"pay",action:{kind:"fund",source:"personal",amount:80,personId:"Alex"}};
  const paid = commitDomesticDecision(reload(applied.world),game,session,pay);
  assert.equal(paid.outcome,"saved",paid.reason);
  const saved = reload(paid.world);
  assert.equal(fortuneOf(saved,"Alex"),2920);
  assert.equal(commitDomesticDecision(saved,game,session,pay).world,saved);
  const undo = undoRecordChange(saved,"apply");
  assert.deepEqual(undo.undone,["apply","pay"]);
  const back = reload(undo.world);
  assert.equal(fortuneOf(back,"Alex"),3000);
  assert.equal(back.schedule.plans.length,0);
  assert.ok(!back.domesticPolitics);
  assert.equal(commitDomesticDecision(back,game,session,pay).outcome,"replay");
  assert.equal(commitDomesticDecision(back,game,session,{...approval,id:"new"}).outcome,"saved");
});

test("no-order skip resolves a follower election once and protects rollback",()=>{
  const applied = commitDomesticDecision(start(),game,session,{...approval,name:"Sarah",
    action:{...approval.action,personId:"s",limit:0}});
  assert.equal(applied.outcome,"saved",applied.reason);
  const before=reload(applied.world), later={...game,gameDate:"2018-05-06"};
  assert.equal(advanceDomesticTurn(before,later,{...session,activeId:"different"}),before);
  const after=advanceDomesticTurn(before,later,session);
  const country=after.domesticPolitics.countries[0];
  assert.equal(country.results.length,1);
  assert.deepEqual(country.terms.map(t=>t.personId),["s"]);
  assert.equal(fortuneOf(after,"Alex"),3000);
  assert.equal(advanceDomesticTurn(after,later,session),after);
  const logged=withRecordChange(before,after,{source:"Time skip",undoable:false});
  assert.match(undoRecordChange(reload(logged),"apply").blocked,/roll the turn back/);
});

test("no write for expired, unconfirmed, ambiguous or cross-campaign instructions",()=>{
  const world=start();
  for (const patch of [{shared:true},{busy:true},{unseen:true},{activeId:"elsewhere"}])
    assert.equal(commitDomesticDecision(world,game,{...session,...patch},approval).world,world);
  for (const patch of [{confirmed:false},{round:2},{name:"Other"},{polity:"Elsewhere"}])
    assert.equal(commitDomesticDecision(world,game,session,{...approval,...patch}).world,world);
  const unknown={...world,domesticEligibility:[]};
  assert.equal(commitDomesticDecision(unknown,game,session,approval).outcome,"pending");
});
