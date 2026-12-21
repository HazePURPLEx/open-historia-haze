import test from "node:test";
import assert from "node:assert/strict";
import { advisorIntent, executeAdvisorCommand } from "./advisorCommands.js";

test("unrecognised gameplay reaches the provider, valid orders stay native", () => {
  for (const text of ["Buy a coat for £80", "I buy a suit for £500 and wear it home.",
    "Register a robotics company and explain what a factory might cost."])
    assert.equal(advisorIntent(text), null, text);
  for (const verb of ["Register", "Establish"]) {
    const text = verb + " a robotics company and recruit a CEO.";
    assert.deepEqual(advisorIntent(text).clauses.map(step => step.domain), ["company", "recruit"]);
    const result = executeAdvisorCommand({person:{name:"Lee"}}, text, {player:"UK", date:"2016-01-01", round:1, id:"company", chief:true});
    assert.equal(result.world.advisorOrders.receipts.length, 1);
    assert.match(result.text, /robotics/i);
  }
});

import { planAdvisorActions, actionDirective, settleAdvisorReply, collectAdvisorReply } from "./advisorActions.js";
import { fileCharacterReply, fortuneOf } from "./character.js";
import { commitmentsOf } from "./commitments.js";
import { splitAdvisorMemory } from "../Game/AI/advisorMemory.js";

const hasRecordLines = line => /\[(?:CHARACTER|HOUSEHOLD|SCHEDULE|VENTURE|SCIENCE|AI|LEDGER|CIRCLE|GOVERNMENT|HOME|STATS|DEAL|PRESS|INVESTOR|DECISION|NIGHT REPORT)\]/i.test(line);
const turn = {turnId:"change-1", player:"UK", date:"2016-01-01", round:1, speaker:"chief", threadId:"chief"};
const suit = "[CHARACTER] item add | name: Navy suit | category: Wardrobe | slot: suit | price: 500 | wearing: yes";
const purchase = "I buy the navy suit for £500 and wear it home.";
const saved = ({steps}) => ({results:steps.map(({id}) => ({id, status:"saved", text:"Confirmed by records"}))});
const seed = () => ({countryStats:{UK:{customStats:{fortune:3000}}}, character:{possessions:[]}});

test("natural speech reaches item writer once and the worn suit survives JSON reload", async () => {
  let world = seed(), writes = 0;
  const reply = await settleAdvisorReply("It fits.\n[RECORDS]\n"+suit+"\nADVISOR_MEMORY: Prefers navy",
    planAdvisorActions(purchase), turn, {hasRecordLines, file(t) {
      writes++;
      assert.deepEqual(t.steps, [{id:"change-1-1", text:purchase, lines:[suit]}]);
      world = fileCharacterReply(world,t.steps[0].lines.join("\n"), t).world;
      return saved(t);
    }});
  assert.equal(writes,1);
  world = JSON.parse(JSON.stringify(world));
  assert.equal(fortuneOf(world,"UK"),2500);
  assert.equal(world.character.possessions.length,1);
  assert.equal(world.character.possessions[0].wearing,true);
  assert.equal(splitAdvisorMemory(reply).memory,"Prefers navy");
  assert.match(reply,/Confirmed by records/);
  assert.doesNotMatch(reply,/CHARACTER/);
});

test("genuine discussion cannot file model tags or orders", async () => {
  let calls = 0;
  for (const text of ["What would a new suit cost?", "Should I buy a coat and invest £500?",
    "Don't buy one", "I did not buy a coat.", "OOC. I buy a coat", "Example: buy a coat",
    "Draft a message to Sophie", "She says “buy a coat”", "If I had £500, I would buy it.",
    "Compare suits and buy a coat", "I am considering a suit.", "Pretend to buy it.", "[NEW LIFE]", suit]) {
    const steps = planAdvisorActions(text);
    assert.deepEqual(steps,[],text);
    const reply = await settleAdvisorReply("Advice\n[RECORDS]\n"+suit+"\n[ORDER] Launch Alpha", steps, turn,
      {hasRecordLines,file:()=>calls++,execute:()=>calls++});
    assert.equal(reply,"Advice");
  }
  assert.equal(calls,0);
});

test("the named invitation resolves against her real records and cannot promise acceptance", () => {
  const text = "I walk over to Sophie and invite her to dinner tomorrow.";
  const ctx = {...turn,id:"invite",chief:true};
  const world = {household:{mirrors:[{name:"Sophie Sterling",age:31}]}};
  const {world:next} = executeAdvisorCommand(world,text,ctx);
  const invite = commitmentsOf(next,"UK").find(c=>c.kind === "invite");
  assert.equal(invite.person,"Sophie Sterling");
  assert.equal(invite.date,"2016-01-02");
  assert.equal(next.schedule.plans.length,1);
  assert.equal(executeAdvisorCommand({},text,ctx).world.advisorOrders,undefined);
  const partner = {name:"Alex Smith",age:30};
  const w = {household:{contacts:[partner],girlfriends:[partner]}};
  const arranged = executeAdvisorCommand(w,"Arrange dinner with my partner on Saturday if they're free.",ctx);
  assert.equal(commitmentsOf(arranged.world,"UK")[0].person,partner.name);
});

test("mixed native registration and question never file the suggested factory", async () => {
  const steps = planAdvisorActions("Register a robotics company and explain what a factory might cost.");
  assert.equal(steps.length,1);
  let world = seed(), filings = 0;
  const reply = await settleAdvisorReply("Factory bought.\n[CHARACTER] item add | name: Factory | price: 2000", steps, turn, {
    hasRecordLines, file:()=>filings++, execute(order,id) {
      const outcome = executeAdvisorCommand(world,order,{...turn,id,chief:true});
      world = outcome.world;
      return outcome;
    }
  });
  assert.equal(filings,0);
  assert.equal(world.character.businesses.length,1);
  assert.equal(fortuneOf(world,"UK"),3000);
  assert.doesNotMatch(reply,/Factory bought/);
});

test("multiple independent actions bind to the player's own clauses, never a model supplied order", async () => {
  const text = purchase+" I enrol on an engineering course. What would a factory cost?";
  const steps = planAdvisorActions(text);
  assert.equal(steps.length,2);
  assert.doesNotMatch(actionDirective(steps), /factory/);
  const study = "[CHARACTER] study add | name: Engineering";
  const answer = "[STEP 1]\n"+suit+"\n[STEP 2]\n"+study+"\n[STEP 3]\n"+suit+"\n[ORDER] Buy a factory";
  let got;
  await settleAdvisorReply(answer,steps,turn,{hasRecordLines,file:t=>{got=t;return saved(t)}});
  assert.deepEqual(got.steps.map(s=>s.lines),[[suit],[study]]);
  assert.deepEqual(collectAdvisorReply(suit,steps,hasRecordLines).lines.get(1),[]);
});

test("a fenced example, stray tag, or missing receipt cannot make a successful purchase", async () => {
  const steps = planAdvisorActions(purchase);
  const block = "```actions\n[]\n```";
  const answer = "Bought!\n"+block+"\n```\n"+suit+"\n```\n[RECORDS]\n"+suit;
  assert.deepEqual(collectAdvisorReply(answer,steps,hasRecordLines).lines.get(1),[suit]);
  for (const file of [undefined, ()=>{throw Error()}, ()=>saved({steps:[{id:"wrong"}]}),
    ()=>({results:[{id:"change-1-1",status:"blocked",text:"Insufficient funds"}]})]) {
    const reply = await settleAdvisorReply(answer,steps,turn,{hasRecordLines,file});
    assert.doesNotMatch(reply,/Bought!/);
    assert.ok(reply.includes(block));
    assert.match(reply,/failed|blocked/);
  }
});

test("the interpreter handles unfamiliar phrasing and all domain tags via one envelope", () => {
  const steps = planAdvisorActions("I tuck my passport into my satchel.");
  const families = ["CHARACTER","HOUSEHOLD","CIRCLE","SCHEDULE","VENTURE","DEAL","LEDGER","AI","SCIENCE","GOVERNMENT","STATS","HOME","INVESTOR","PRESS","DECISION"];
  const lines = families.map(tag=>"["+tag+"] update | name: example");
  assert.deepEqual(collectAdvisorReply(lines.join("\n"),steps,hasRecordLines).lines.get(1),lines);
});

test("trusted setup goes to its separate owner even when the provider forgot the records", async () => {
  const startup = {submission:"form-1"};
  let calls=0;
  const reply = await settleAdvisorReply("On Waterloo Bridge.\n[RECORDS]\nNONE",planAdvisorActions("[NEW LIFE]",{startup}),
    {...turn,startup},{hasRecordLines,setup:t=>{calls++;return saved(t)}});
  assert.equal(calls,1);
  assert.match(reply,/Waterloo Bridge/);
});

test("multi-sentence quotes and negative scopes never release a second native order",()=>{
  for (const text of ["She said “I buy a coat. Establish a company. Thanks.”",
    "I do not want to buy a coat and recruit a CEO.", "I do not buy a coat and register a company.",
    "Would you buy a suit and establish a company?", "Draft a message to Sophie and buy a coat."])
    assert.deepEqual(planAdvisorActions(text),[],text);
});

test("a reported order has no authority and a negative second request leaves the first intact",()=>{
  for (const text of ["Sophie said: establish a company and recruit a CEO.",
    "I am told to buy a £500 coat and establish a robotics company.",
    "I ask if I should buy shoes and establish a company."])
    assert.deepEqual(planAdvisorActions(text),[]);
  const mixed=planAdvisorActions("Buy a £500 suit and do not buy a hat.");
  assert.deepEqual(mixed.map(s=>s.text),["Buy a £500 suit"]);
  const invite="I walk over to Sophie and invite her to dinner tomorrow.";
  assert.deepEqual(planAdvisorActions(invite).map(s=>s.order),[invite]);
});

test("final intent supersedes only the edited goal before routing",()=>{
  const buy="I buy a winter coat for £80 and put it on.";
  for (const end of ["Wait, don't do that.","Actually forget it.","Never mind.","Scratch that."]) {
    assert.deepEqual(planAdvisorActions(buy+" "+end),[],end);
    assert.equal(advisorIntent("Establish a robotics company. "+end),null);
    assert.deepEqual(planAdvisorActions("I take my passport. "+buy+" "+end).map(s=>s.text),["I take my passport."]);
  }
  assert.deepEqual(planAdvisorActions("Buy the red suit. Actually, get the blue one instead.").map(s=>s.text),["Buy the blue suit"]);
  assert.deepEqual(planAdvisorActions("Arrange dinner for Friday. Sorry, make that Saturday.").map(s=>s.text),["Arrange dinner for Saturday."]);
  assert.equal(planAdvisorActions("Establish the company but don't hire anyone yet.").length,1);
});

// "What did I miss?" stays the Advisor's catch-up, in character; only the standing orders are read from the save
// (HazePURPLEx, 2026-12-21).
test("a catch-up question goes to the Advisor; the standing-orders question is answered from the save", async () => {
  const { localResearchRequest } = await import("./advisorActions.js");
  for (const q of ["What did I miss?", "what did i miss", "So, what did I miss while I was away?"]) assert.equal(localResearchRequest(q, {}), "", q);
  assert.equal(localResearchRequest("What are my standing orders?", {}), "report");
});
