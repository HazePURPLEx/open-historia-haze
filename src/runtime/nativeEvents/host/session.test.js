// Integration (Agent 4): events 1 to 3 of the Roboticist pack through the game's side, with no AI at all.
import test from "node:test";
import assert from "node:assert/strict";
import { addGameDays } from "../../gameDates.js";
import { normalizeSchedule } from "../../schedule.js";
import { normalizeWorldState } from "../../gameState.js";
import { activateNativeEvents, chooseNativeEvent, landNativeEvents, nativeEventCards, nativeEventsOn, refusalText, roboticsTechs } from "./session.js";

const opts = { campaignId: "native-events-baseline" };
const player = "Rowan Marsh";
// A Fate: London world as the 6.5 start leaves it, cut to what these events read.
const startWorld = () => ({
  character: { looks: 10, powers: [{ name: "Absolute Mind" }, { name: "The Talent Eye" }, { name: "Master Roboticist" }] },
  science: {
    tree: [
      { id: "tech-31", name: "Engineering", field: "Craft", tier: 2, requires: [] },
      { id: "tech-32", name: "Robotics", field: "Craft", tier: 3, requires: ["Engineering"] },
      { id: "tech-33", name: "Androids", field: "Craft", tier: 4, requires: ["Robotics"] },
    ],
    research: [{ id: "res-robotics", tech: "Robotics", funding: "standard", progress: 5, started: "2016-01-01" }],
  },
  schedule: { settings: { home: "London" }, plans: [] },
  circle: { people: [] },
});

function play() {
  let game = { country: player, gameDate: "2016-01-01" };
  let world = activateNativeEvents(startWorld(), game, opts);
  let date = game.gameDate;
  const land = (to) => { const r = landNativeEvents(world, { ...game, gameDate: to }, date, opts); assert.equal(r.refused, undefined); world = r.world; date = to; game = { ...game, gameDate: to }; };
  const cards = () => nativeEventCards(world, game, opts).cards;
  const pending = () => cards().find((c) => c.status === "pending");
  const take = (optionId) => { const r = chooseNativeEvent(world, game, { occurrenceId: pending().occurrenceId, optionId }, opts); assert.ok(r.ok, r.reason); world = r.world; };
  const plans = () => normalizeSchedule(world.schedule).plans;
  return { get world() { return world; }, set world(w) { world = w; }, get game() { return game; }, get date() { return date; }, land, cards, pending, take, plans };
}

test("off by default: a game not switched on is never touched", () => {
  const world = startWorld();
  const game = { country: player, gameDate: "2016-03-01" };
  assert.equal(nativeEventsOn(world), false);
  assert.equal(landNativeEvents(world, game, "2016-01-01", opts).world, world);
  assert.deepEqual(nativeEventCards(world, game, opts).cards, []);
});

test("Robotics research is told by the science tree's links, not by names", () => {
  assert.deepEqual([...roboticsTechs(startWorld())].sort(), ["Androids", "Robotics"]);
});

test("events 1 to 3: a test booked once, passed when done, then a private viewing", () => {
  const p = play();
  for (let i = 0; i < 40 && !p.pending(); i++) p.land(addGameDays(p.date, 7));
  const first = p.pending();
  assert.equal(first.title.english, "An elegant solution");
  assert.equal(first.options.find((o) => o.id === "review").reason, "noReviewer");

  p.take("test");
  assert.equal(p.plans().length, 1);
  const booked = p.plans()[0];
  assert.deepEqual([booked.what, booked.where, booked.part, booked.status], ["Workshop calibration", "London", "morning", "planned"]);
  const again = chooseNativeEvent(p.world, p.game, { occurrenceId: first.occurrenceId, optionId: "test" }, opts);
  assert.deepEqual([again.ok, again.reason, p.plans().length], [false, "resolved", 1]);

  // Booked, not yet done: no result, so no cold-start card.
  p.land(booked.date);
  assert.equal(p.pending(), undefined);
  p.world = { ...p.world, schedule: { ...p.world.schedule, plans: p.world.schedule.plans.map((x) => (x.id === booked.id ? { ...x, status: "done" } : x)) } };
  p.land(addGameDays(p.date, 1));
  assert.equal(p.pending().title.english, "The cold-start test");
  assert.deepEqual(p.pending().options.map((o) => o.id), ["noted"]);

  p.take("noted");
  p.land(addGameDays(p.date, 1));
  assert.equal(p.pending().title.english, "An audience for the prototype");
  assert.deepEqual(p.pending().options.map((o) => o.id), ["publicDemo", "privateViewing", "secrecy"]);
  p.take("privateViewing");
  assert.deepEqual(p.plans().map((x) => x.what), ["Workshop calibration", "Private prototype viewing"]);

  // Reopened through the game's own loader: the same cards.
  const reloaded = normalizeWorldState(JSON.parse(JSON.stringify(p.world)));
  assert.deepEqual(nativeEventCards(reloaded, p.game, opts).cards.map((c) => [c.occurrenceId, c.status]), p.cards().map((c) => [c.occurrenceId, c.status]));
});

test("the same days give the same events, whether skipped weekly or in one go", () => {
  const weekly = play();
  for (let i = 0; i < 12; i++) weekly.land(addGameDays(weekly.date, 7));
  const once = play();
  once.land(addGameDays(once.date, 84));
  assert.deepEqual(once.cards().map((c) => c.occurrenceId), weekly.cards().map((c) => c.occurrenceId));
});

test("a game whose player lacks the pack's powers is never switched on", () => {
  const game = { country: player, gameDate: "2016-01-01" };
  const world = { ...startWorld(), character: { powers: [{ name: "Absolute Mind" }] } };
  assert.equal(nativeEventsOn(activateNativeEvents(world, game, opts)), false);
});

test("a shared game is refused", () => {
  const game = { country: player, gameDate: "2016-01-01" };
  const world = activateNativeEvents(startWorld(), game, { ...opts, shared: true });
  assert.equal(nativeEventsOn(world), false);
});

test("research finished inside one long skip keeps the weeks it earned, the same as weekly skips", () => {
  // Androids (needs Robotics) researched from 1 January and discovered on 25 January.
  const researching = () => ({ ...startWorld(), science: { ...startWorld().science, research: [{ id: "res-androids", tech: "Androids", funding: "standard", progress: 5, started: "2016-01-01" }] } });
  const discovered = (world) => ({ ...world, science: { ...world.science, research: [], discoveries: [{ name: "Androids", field: "Craft", tier: 4, date: "2016-01-25" }] } });
  const run = (campaignId, long) => {
    const o = { campaignId };
    let game = { country: player, gameDate: "2016-01-01" };
    let world = activateNativeEvents(researching(), game, o);
    if (long) {
      const before = world;
      const after = discovered(world);
      world = landNativeEvents(after, { ...game, gameDate: "2016-03-01" }, "2016-01-01", { ...o, before }).world;
      game = { ...game, gameDate: "2016-03-01" };
    } else {
      let date = "2016-01-01";
      for (const to of ["2016-01-08", "2016-01-15", "2016-01-22", "2016-01-25"]) { world = landNativeEvents(world, { ...game, gameDate: to }, date, o).world; date = to; }
      const before = world;
      world = landNativeEvents(discovered(world), { ...game, gameDate: "2016-03-01" }, date, { ...o, before }).world;
      game = { ...game, gameDate: "2016-03-01" };
    }
    return world.nativeEvents.pending.map((p) => [p.definitionId, p.date]);
  };
  // A campaign whose weekly rolls offer event 1 before the discovery (found by search, then fixed).
  let campaignId = "";
  for (let i = 0; i < 200 && !campaignId; i++) if (run(`long-skip-${i}`, false).length) campaignId = `long-skip-${i}`;
  assert.ok(campaignId);
  const weekly = run(campaignId, false);
  assert.ok(weekly.every(([, date]) => date <= "2016-01-25"));
  assert.deepEqual(run(campaignId, true), weekly);
});

test("a missing research row alone never counts as finished", () => {
  const game = { country: player, gameDate: "2016-01-01" };
  for (let i = 0; i < 30; i++) {
    const o = { campaignId: `missing-${i}` };
    const b = activateNativeEvents(startWorld(), game, o);
    const landed = landNativeEvents({ ...b, science: { ...b.science, research: [] } }, { ...game, gameDate: "2016-06-01" }, "2016-01-01", { ...o, before: b });
    assert.equal(landed.world.nativeEvents.pending.length, 0);
  }
});

test("no home city in the diary: the test choice says why, not 'no free time'", () => {
  const p = play();
  for (let i = 0; i < 40 && !p.pending(); i++) p.land(addGameDays(p.date, 7));
  p.world = { ...p.world, schedule: { ...p.world.schedule, settings: { ...p.world.schedule.settings, home: "" } } };
  const test = p.pending().options.find((o) => o.id === "test");
  assert.equal(test.enabled, false);
  assert.match(test.reasonText.english, /no home set/);
});

test("a refusal at save time has the player's words, and an unknown one the general words", () => {
  assert.match(refusalText("resolved"), /already decided/);
  assert.match(refusalText("slot"), /no free time/);
  assert.match(refusalText("projectPaused"), /paused/);
  assert.match(refusalText("something new"), /cannot be done right now/);
});

test("once the game is shared, its cards are not shown and a choice is refused", () => {
  const p = play();
  for (let i = 0; i < 40 && !p.pending(); i++) p.land(addGameDays(p.date, 7));
  const occurrenceId = p.pending().occurrenceId;
  assert.deepEqual(nativeEventCards(p.world, p.game, { ...opts, shared: true }).cards, []);
  assert.equal(chooseNativeEvent(p.world, p.game, { occurrenceId, optionId: "defer" }, { ...opts, shared: true }).ok, false);
});

test("resume after disabled turns skips the gap, preserves choices and refuses a foreign game", () => {
  const p = play();
  const game = { ...p.game, gameDate:"2016-07-07" };
  const resume = landNativeEvents(p.world,game,"2016-07-05",opts);
  assert.equal(resume.world.nativeEvents.through,game.gameDate);
  assert.deepEqual(resume.world.nativeEvents.pending.map(o=>o.subjectId),["ukNewPrimeMinister"]);
  assert.equal(landNativeEvents(p.world,game,"2016-07-05",{campaignId:"elsewhere"}).world,p.world);
  assert.equal(landNativeEvents(resume.world,game,"2016-07-05",opts).refused,"stale");
});

test("paused funding prevents a roll and blocks a pending booking", () => {
  const p=play();
  p.world.science.research[0].funding="paused";
  p.land("2016-05-31");
  assert.equal(p.pending(),undefined);
  const q=play();
  q.land("2016-05-31");
  assert.ok(q.pending());
  q.world.science.research[0].funding="paused";
  assert.equal(q.pending().options.find(o=>o.id==="test").reason,"projectPaused");
});

test("only a settled UK checkpoint supplies July, preserved through a later government and reload", () => {
  const run = date => {
    const p=play();
    p.world.politicalActors={byPolity:{"United Kingdom":{government:{headOfGovernment:"David Cameron"}}}};
    p.land(date);
    return p;
  };
  const p=run("2016-07-13");
  assert.equal(p.world.nativeEvents.memories["uk.succession"].status,"diverged");
  assert.equal(p.world.nativeEvents.memories["uk.referendum"].status,"unresolved");
  p.world.politicalActors.byPolity["United Kingdom"].government.headOfGovernment="Theresa May";
  p.land("2016-08-01");
  p.world=normalizeWorldState(JSON.parse(JSON.stringify(p.world)));
  assert.equal(p.world.nativeEvents.pending.find(o=>o.subjectId==="ukJuly2016").comparison.current,"David Cameron");
  assert.equal(run("2016-07-14").world.nativeEvents.memories["uk.succession"].status,"unresolved");
});

const colleague=()=>({id:"colleague",group:"friend",name:"Alex Reed",status:"active",since:"2016-01-01",born:"1984-01-01"});
function takeCard(p,template,optionId) {
  const offer=p.world.nativeEvents.pending.find(o=>o.template===template);
  assert.ok(offer,template);
  const click={occurrenceId:offer.occurrenceId,optionId};
  const result=chooseNativeEvent(p.world,p.game,click,opts);
  assert.ok(result.ok,template+" "+result.reason);
  p.world=normalizeWorldState(JSON.parse(JSON.stringify(result.world)));
  assert.equal(chooseNativeEvent(p.world,p.game,click,opts).ok,false);
}
function seeded(i) {
  const p=play();
  p.world.nativeEvents.seed="local-"+i;
  p.world.circle.people=[colleague()];
  return p;
}
// The owner's decision: nobody can be asked to review yet (2026-12-21), even a working scientist he knows.
test("no reviewers: asking a colleague stays unavailable, even with a working scientist in his circle",()=>{
  let seen=false;
  for(let i=0;i<50 && !seen;i++) {
    const p=seeded(i);
    p.world.science.scientists=[{id:"s",name:"Alex Reed",status:"working"}];
    p.land("2016-04-01");
    if(!p.pending()) continue;
    seen=true;
    const review=p.pending().options.find(o=>o.id==="review");
    assert.equal(review.enabled,false);
    assert.equal(review.reason,"noReviewer");
  }
  assert.ok(seen);
});

test("weekly skill checks respect known adults and exclude secret or unavailable contacts",()=>{
  const p=seeded(2);
  const who={...colleague(),talent:"Precision optics"};
  p.world.circle.people=[who,{...who,id:"b",name:"B",group:"secret"},{...who,id:"c",name:"C",born:"2001-01-01"},{...who,id:"d",name:"D",status:"missing"}];
  p.land("2017-02-01");
  assert.deepEqual(p.world.nativeEvents.pending.filter(o=>o.template==="overlookedEngineer").map(o=>o.subjectId),[who.id]);
  takeCard(p,"overlookedEngineer","interview");
  assert.equal(p.plans().at(-1).with,who.name);
});

test("only a completed public demonstration can lead to an existing investor",()=>{
  let found=false;
  for(let i=0;i<50 && !found;i++){
    const p=seeded(i);
    p.world.deals={offers:[{id:"deal",kind:"slice",who:"Alex Reed",what:"Lab",date:"2016-01-02",percent:5,money:100,status:"accepted"}]};
    p.land("2016-04-01");
    if(!p.pending()) continue;
    takeCard(p,"sensorDrift","test");
    const finish=()=>{p.world.schedule.plans.at(-1).status="done";};
    finish();
    p.land("2016-04-04");
    takeCard(p,"coldStart","noted");
    p.land("2016-04-05");
    const original=p.world;
    for(const option of ["privateViewing","publicDemo"]){
      const q=seeded(i);
      q.land(p.date); q.world=original;
      takeCard(q,"prototypeAudience",option);
      q.world.schedule.plans.at(-1).status="done";
      q.land("2016-04-09");
      const offered=q.world.nativeEvents.pending.some(o=>o.template==="fundingIntroduction");
      if(option==="privateViewing") assert.equal(offered,false);
      if(offered){
        takeCard(q,"fundingIntroduction","meet");
        assert.equal(q.plans().at(-1).with,"Alex Reed");
        found=true;
      }
    }
  }
  assert.ok(found);
});

test("an interview can prompt an outlet follow-up, without adding a person or making a second press item",()=>{
  let offered=false;
  for(let i=0;i<25 && !offered;i++) {
    const p=seeded(i);
    p.world.deals={press:[{id:"story",kind:"interview",outlet:"City News",status:"out",date:"2016-01-02"}]};
    p.land("2016-01-03");
    if(!p.pending()) continue;
    takeCard(p,"journalistCalls","interview");
    assert.equal(p.plans()[0].with,"City News");
    assert.equal(p.world.circle.people.length,1);
    assert.equal(p.world.deals.press.length,1);
    offered=true;
  }
  assert.ok(offered);
});

test("a dated relationship can lead to a free evening. Attention alone cannot",()=>{
  let offered=false;
  for(let i=0;i<25 && !offered;i++){
    const p=seeded(i);
    p.world.character.born="1985-05-12";
    const c=p.world.circle.people[0];
    c.feels="interested";
    p.land("2016-01-02");
    assert.equal(p.pending(),undefined);
    c.stage="dating";
    c.stages=[{stage:"dating",date:"2016-01-02"}];
    p.land("2016-01-04");
    if(!p.pending()) continue;
    takeCard(p,"invitationForTwo","accept");
    assert.deepEqual(p.plans().map(t=>[t.with,t.date,t.part]),[["Alex Reed","2016-01-10","evening"]]);
    offered=true;
  }
  assert.ok(offered);
});

test("a public show under cover stays anonymous. Only a watched repeat and a recorded attendee can lead to a private witness",()=>{
  for(const meeting of [false,true]){
    const p=seeded(1);
    const show={kind:"show",outlet:"Expo",size:"stage",build:"Arm",mark:1,status:"out"};
    p.world.character.identities=[{id:"mask",name:"The Emperor",status:"active",exposure:"unidentified"}];
    if(meeting)p.world.schedule.plans=[{id:"attend",status:"done",date:"2016-01-02",where:"Expo",what:"Meet",with:"Alex Reed",part:"morning"}];
    p.world.deals={press:[{...show,id:"one",date:"2016-01-02"}]};
    p.land("2016-01-02");
    takeCard(p,"photoCirculates","ignore");
    p.world.character.wearing="mask";
    p.world.deals.press.push({...show,id:"two",date:"2016-01-03"});
    p.land("2016-01-03");
    assert.deepEqual(p.cards().map(c=>c.definitionId),["roboticist.wrongSilhouette"]);
    assert.ok(!JSON.stringify(p.cards()).includes(player));
    takeCard(p,"wrongSilhouette","watch");
    p.land("2016-01-04");
    assert.equal(p.world.nativeEvents.pending.some(o=>o.template==="witnessDetail"),meeting);
    if (meeting) takeCard(p,"witnessDetail","watch");
    assert.equal(p.world.character.identities[0].knownBy,"");
    assert.equal(p.world.deals.press.length,2);
  }
});

test("resuming a project credits the partial week it earned before the pause",()=>{
  let found=false;
  for(let i=0;i<50 && !found;i++){
    const p=seeded(i);
    p.land("2016-01-04");
    p.world.science.research[0].funding="paused";
    p.land("2016-01-14");
    p.world=normalizeWorldState(JSON.parse(JSON.stringify(p.world)));
    p.world.science.research[0].funding="standard";
    p.land("2016-01-17");
    assert.equal(p.pending(),undefined);
    p.land("2016-01-18");
    found=!!p.pending();
  }
  assert.ok(found);
});

// "how do i make this go away" (HazePURPLEx, 2026-12-21): an answered card stays only on the day it was answered.
test("an answered card shows on the day it was answered and is gone after the next skip; a waiting one stays", () => {
  const p = play();
  for (let i = 0; i < 40 && !p.pending(); i++) p.land(addGameDays(p.date, 7));
  const waiting = p.pending();
  assert.ok(waiting);
  p.land(addGameDays(p.date, 1));
  assert.ok(p.cards().some((c) => c.occurrenceId === waiting.occurrenceId && c.status === "pending"), "still waiting: still shown");
  p.take("defer");
  assert.ok(p.cards().some((c) => c.occurrenceId === waiting.occurrenceId && c.status === "resolved"), "answered today: shown");
  p.land(addGameDays(p.date, 1));
  assert.ok(!p.cards().some((c) => c.occurrenceId === waiting.occurrenceId), "next skip: gone");
  assert.ok(p.world.nativeEvents.receipts.some((r) => r.occurrenceId === waiting.occurrenceId), "the outcome is still on record");
});

test("the reminder of a date goes by itself once that day is past, seen at each step or skipped over", () => {
  const of = (p) => p.world.nativeEvents.pending.filter((offer) => offer.subjectId === "ukEuReferendum");
  const seen = play();
  seen.land("2016-06-17");
  assert.equal(of(seen).length, 1);
  seen.land("2016-06-23");
  assert.equal(of(seen).length, 1, "still there on the day itself");
  assert.ok(seen.cards().some((card) => card.occurrenceId === of(seen)[0].occurrenceId));
  // A game saved with one that has already passed doesn't show it, before any skip.
  const kept = structuredClone(seen.world);
  assert.ok(!nativeEventCards({ ...kept, nativeEvents: { ...kept.nativeEvents, through: "2016-07-01" } }, { ...seen.game, gameDate: "2016-07-01" }, opts).cards.some((card) => card.occurrenceId === of(seen)[0].occurrenceId));
  seen.land("2016-06-30");
  assert.equal(of(seen).length, 0);
  seen.land("2016-07-07");
  assert.equal(of(seen).length, 0, "and it doesn't come back");
  const over = play();
  over.land("2016-06-30");
  assert.equal(of(over).length, 0);
  // One he would first see on the very day, above that day's result, and a July nobody could tell of any more (BUGS.md B-548).
  const late = play();
  late.land("2016-06-23");
  assert.equal(of(late).length, 0);
  late.land("2017-06-23");
  assert.equal(late.world.nativeEvents.pending.filter((offer) => offer.subjectId === "ukJuly2016").length, 0);
});

test("with a press officer, a journalist never calls him: no card of it in any of the worlds that offered one",()=>{
  let offered=0;
  for(let i=0;i<25;i++) {
    const cardIn=officer=>{
      const p=seeded(i);
      p.world.deals={press:[{id:"story",kind:"interview",outlet:"City News",status:"out",date:"2016-01-02"}],...officer};
      p.land("2016-01-03");
      return JSON.stringify(p.pending()??null).includes("journalistCalls");
    };
    if(!cardIn({})) continue;
    offered++;
    assert.equal(cardIn({pressOfficer:{name:"Priya Shah",salary:40000,since:"2016-01-01",paidThrough:"2016-01-01"}}),false);
  }
  assert.ok(offered>0);
});
