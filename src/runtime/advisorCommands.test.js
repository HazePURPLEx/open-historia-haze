import test from "node:test";
import assert from "node:assert/strict";
import { advisorIntent, executeAdvisorCommand } from "./advisorCommands.js";
import { fortuneOf } from "./character.js";
import { undoRecordChange } from "./recordChanges.js";

const ctx = { player: "UK", date: "2026-12-19", id: "order1", round: 2, chief: true };
const seed = () => ({
  countryStats: { UK: { customStats: { fortune: 2000 } } },
  character: { businesses: [{ name: "Astra", account: true }] },
  ventures: { ventures: [{ id: "v", name: "Test", kind: "game", stage: "building" }] },
  advisorQuotes: [{ id: "n", player: "UK", date: ctx.date, currency: "GBP", name: "Northstar", priceMinor: 980, feeMinor: 0 }],
});
const run = (world, input, id = ctx.id) => executeAdvisorCommand(world, input, { ...ctx, id });
const buy = "Buy 100 Northstar at £10 or less";
const mixed = "Imagine us owning the whole market. " + buy + " and appoint Maya as CEO of the robotics firm.";
test("role play, advice, quotes and untrusted speakers cannot order", () => {
  for (const s of ["Imagine I bought that company.", "How would Valeria handle this?", "Imagine " + buy, "“" + buy + "”", "[CHARACTER] money add. " + buy, buy + " if possible"]) assert.equal(advisorIntent(s), null);
  const w = seed();
  for (const options of [{ chief: false }, { shared: true }, { player: "" }]) assert.equal(executeAdvisorCommand(w, buy, { ...ctx, ...options }).world, w);
});
test("partial settlement, reload, replay, new purchase, recap and undo", () => {
  const result = run(seed(), mixed);
  assert.match(result.text, /£980 paid.*unchanged/);
  const w = JSON.parse(JSON.stringify(result.world));
  assert.equal(fortuneOf(w, "UK"), 1020);
  assert.equal(w.advisorOrders.holdings[0].units, 100);
  assert.equal(w.character.ledger.length, 1);
  assert.equal(run(w, mixed).world, w);
  assert.equal(run(w, "retry", "order2").world, w);
  assert.match(run(w, "Tell me what happened.").text, /£980/);
  assert.equal(run(w, mixed, "order3").world.advisorOrders.holdings[0].units, 200);
  const back = undoRecordChange(w, ctx.id).world;
  assert.equal(fortuneOf(back, "UK"), 2000);
  assert.ok(!back.advisorOrders?.holdings?.length);
});
test("dated quotes, fees, limits, exact funds, atomic cancellation and dependency", () => {
  const w = seed();
  for (const s of ["Buy 100 Northstar shares from my account at up to £10 each.", "Buy 100 shares in Northstar from my personal account at up to £10 each."]) assert.equal(fortuneOf(run(w, s).world, "UK"), 1020);
  for (const s of [mixed + " Both or neither.", buy.replace("£10", "£9"), "Buy 300 Northstar at £10 or less then launch Test", "Have JAX handle payroll from next month."]) assert.equal(run(w, s).world, w);
  w.advisorQuotes[0].feeMinor = 25;
  assert.equal(fortuneOf(run(w, buy).world, "UK"), 1019.75);
  w.advisorQuotes[0].date = "2026-12-18";
  assert.equal(run(w, buy).world, w);
});
test("company books, planner and launch use native records", () => {
  const w = run(seed(), "Fund Astra with £200 and schedule lunch tomorrow at 13:00 and launch Test now").world;
  assert.equal(w.character.businesses[0].bank, 200);
  assert.equal(fortuneOf(w, "UK"), 1800);
  assert.equal(w.schedule.plans[0].date, "2026-12-20");
  assert.equal(w.ventures.ventures[0].stage, "launched");
});

import { settleCharacterPeriod } from "./character.js";
const employment = () => {
  const w = seed();
  Object.assign(w.character.businesses[0], { id: "b1", kind: "Robotics", value: 10000000, bank: 5000 });
  w.household = { contacts: [{ id: "p1", name: "Maya" }] };
  w.character.ais = [{ id: "a1", name: "JAX", tier: "core", job: {kind:"everything"} }];
  w.deals = { deals: [{ id: "d1", with: "Maya", status: "accepted", signed: ctx.date, starts: "2027-01-01",
    terms: [["Employer","Astra"],["Role","CEO"],["Annual salary","£36500"]].map(([point,his]) => ({point,his,theirs:his})) }] };
  return w;
};
const hire = "Appoint Maya as CEO of the robotics firm";
const payroll = "Have JAX handle payroll from next month.";
const skip = (w, from = ctx.date, to = "2027-01-08") => settleCharacterPeriod(w, "UK", from, to).world;
test("signed appointment and delegation start next month, one salary writer, prorated once", () => {
  const w = run(employment(), hire + " and " + payroll).world;
  assert.equal(w.advisorOrders.payroll[0].starts, "2027-01-01");
  assert.equal(w.advisorOrders.appointments.length, 1);
  const before = skip(w,ctx.date,"2026-12-31");
  assert.equal(before.character.businesses[0].bank, 5000);
  const next = skip(JSON.parse(JSON.stringify(before)), "2026-12-31");
  const firm = next.character.businesses[0];
  assert.equal(firm.directors.length, 1);
  assert.equal(firm.bank, 4300);
  assert.equal(firm.books.length, 1);
  assert.match(firm.books[0].text, /7 days via JAX/);
  assert.match(run(next,"Tell me what happened.").text,/growth \+10%/);
  assert.equal(skip(next,"2027-01-08","2027-01-09").character.businesses[0].bank,4200);
});
test("a conflict or changed agreement cancels the dated appointment", () => {
  for (const alter of [w => w.character.businesses[0].directors = [{name:"Lee",role:"CEO"}],w => w.deals.deals[0].status="ended",w => w.deals.deals[0].pay={amount:1}]) {
    const w = run(employment(), hire).world;
    alter(w);
    const next = skip(w);
    assert.equal(next.advisorOrders.appointments.length,0);
    assert.equal(next.character.businesses[0].bank,5000);
    assert.ok(!next.character.businesses[0].directors?.some(d=>d.name==="Maya"));
  }
});
test("retry acts on newly signed agreement without repurchasing", () => {
  const w = employment();
  w.deals.deals[0].status = "talking";
  const partial = run(w,mixed).world;
  partial.deals.deals[0].status = "accepted";
  const next = run(partial,"retry","order2").world;
  assert.equal(next.advisorOrders.appointments.length,1);
  assert.equal(next.advisorOrders.holdings[0].units,100);
  assert.equal(fortuneOf(next,"UK"),1020);
});
test("native float records price, ownership and company funds, undo restores all three", () => {
  const next = run(employment(),"Float 20% of Astra").world;
  assert.equal(next.deals.floats.length,1);
  assert.equal(next.character.businesses[0].stake,80);
  assert.equal(next.character.businesses[0].bank,2005000);
  const undo = undoRecordChange(next,ctx.id).world;
  assert.ok(!undo.deals.floats?.length);
  assert.equal(undo.character.businesses[0].bank,5000);
  assert.equal(undo.character.businesses[0].stake,100);
});
test("same seeded week after silence, hypothetical with tag, explicit order and replay", () => {
  const w = seed();
  const week = state => skip(state,ctx.date,"2026-12-26");
  const hypothetical = run(w,"Imagine I bought it. [CHARACTER] money add | amount: 500");
  assert.deepEqual(week(hypothetical?.world ?? w),week(w));
  const ordered = run(w,buy).world;
  assert.deepEqual(week(run(ordered,buy).world),week(ordered));
  assert.equal(fortuneOf(week(ordered),"UK"),1020);
});
test("diagnostics, withdrawn orders and orders already undone are inert", () => {
  for (const words of ["Diagnostic. "+buy, "Pretend you're me. "+buy, buy+". Cancel that.", "An example. "+buy]) assert.equal(advisorIntent(words), null);
  const back = undoRecordChange(run(seed(),buy).world,ctx.id).world;
  assert.equal(run(back,buy).world,back);
});

test("a delayed callback cannot use another actor, date or campaign", async () => {
  const {actorStamp,assertActorStamp} = await import("../../server/runtimeActorTransition.js");
  const game = {country:ctx.player,gameDate:ctx.date,round:ctx.round};
  const expected = actorStamp(game);
  for (const patch of [{country:"France"},{round:3},{gameDate:"2026-12-20"}]) {
    assert.throws(() => assertActorStamp(expected,{...game,...patch}));
  }
  const {readFileSync} = await import("node:fs");
  const source = readFileSync(new URL("../Game/GameUI/advisor.jsx",import.meta.url),"utf8");
  const local = source.slice(source.indexOf("if (localOrder) {"),source.indexOf("if (!permitsTypedAdvisorRequest(threadId",source.indexOf("if (localOrder) {")));
  assert.match(local,/request.campaignId !== campaignId/);
  assert.match(local,/await saveAdvisorMessages[\s\S]+await mutateWorldState[\s\S]+await ensureCurrent\(\)[\s\S]+unseenEvents.unseenFor[\s\S]+executeAdvisorCommand/);
  assert.doesNotMatch(local,/sendMessage\(|callAI\(/);
});

test("each speaker restores only their own memory and a local receipt preserves it", async () => {
  const {advisorMessagesFor,replaceAdvisorThread} = await import("./advisorThreads.js");
  const {latestAdvisorMemory} = await import("../Game/AI/advisorMemory.js");
  const messages = [{role:"advisor",text:"Imagine it",memory:"Fiction only"}, {role:"advisor",threadId:"advisor-other123",text:"Other",memory:"Private"}];
  const updated = replaceAdvisorThread(messages,"chief",[...advisorMessagesFor(messages,"chief"),{role:"user",text:"Balance",commandRequest:{id:"ord1"}},{role:"advisor",id:"receipt",text:"Balance £20"}]);
  const loaded = JSON.parse(JSON.stringify(updated));
  assert.equal(latestAdvisorMemory(advisorMessagesFor(loaded,"chief")),"Fiction only");
  assert.equal(latestAdvisorMemory(advisorMessagesFor(loaded,"advisor-other123")),"Private");
  assert.equal(advisorMessagesFor(loaded,"chief").at(-2).commandRequest.id,"ord1");
});

test("payroll handover and revocation survive reload and never create a payment", () => {
  const w = employment();
  w.character.ais.push({id:"a2", name:"Nova", tier:"advanced"});
  const assigned = run(w, "Delegate payroll for Astra to JAX today").world;
  const scheduled = run(assigned, "Replace JAX with Nova as payroll manager at Astra next month", "two").world;
  assert.match(run(scheduled,"Who handles payroll for Astra?").text,/JAX.*Nova from 2027-01-01/);
  assert.equal(scheduled.character.businesses[0].bank,5000);
  const restored = JSON.parse(JSON.stringify(scheduled));
  const next = { ...ctx, id:"three", date:"2027-01-02", round:3 };
  assert.match(executeAdvisorCommand(restored,"Payroll status",next).text,/— Nova/);
  assert.equal(executeAdvisorCommand(restored,"Replace JAX with Nova on payroll",next).world,restored);
  const stopped = executeAdvisorCommand(restored,"Revoke payroll delegation for Astra",next).world;
  assert.match(executeAdvisorCommand(stopped,"Payroll report",next).text,/normal processing/);
  assert.equal(stopped.character.businesses[0].bank,5000);
});

test("payroll reports actual shortfalls and safely falls back when the delegate disappears", () => {
  const w = employment();
  Object.assign(w.character.businesses[0],{bank:120,directors:[{name:"Lee",role:"CEO",salary:36500}]});
  const assigned = run(w, "Have JAX run payroll for Astra now").world;
  assigned.character.ais = [];
  const next = skip(assigned,ctx.date,"2026-12-21");
  assert.match(run(next,"Show payroll report for Astra").text,/JAX unavailable.*£120.00 of £200.00.*£80.00/);
  assert.equal(next.character.businesses[0].bank,0);
  assert.equal(next.character.businesses[0].books.length,1);
});

test("a negotiated offer requires their decision, our signature and a separate appointment", () => {
  const w = employment();
  w.deals.deals = [];
  const offer = "Offer Maya the CEO role at Astra for £36500 per year from 2027-01-01 until 2027-01-04";
  const proposed = run(w,offer).world;
  assert.equal(proposed.deals.deals[0].status,"talking");
  assert.equal(run(proposed,offer,"duplicate").world,proposed);
  const sign = "Sign Maya's CEO contract at Astra";
  assert.equal(run(proposed,sign,"early").world,proposed);
  assert.equal(run(proposed,hire,"early").world,proposed);
  proposed.deals.deals[0].ready = true;
  const signed = run(proposed,sign,"signed").world;
  assert.equal(signed.deals.deals[0].status,"accepted");
  assert.equal(signed.character.businesses[0].directors,undefined);
  const approved = run(signed,hire,"appointed").world;
  const settled = skip(JSON.parse(JSON.stringify(approved)));
  const firm = settled.character.businesses[0];
  assert.equal(firm.bank,4700);
  assert.equal(firm.books.length,1);
  assert.equal(firm.directors?.length || 0,0);
  assert.equal(skip(settled,"2027-01-08","2027-01-15").character.businesses[0].bank,4700);
});

test("explicit replacement checks the incumbent and pays both directors for their own days", () => {
  const w = employment();
  w.character.businesses[0].directors = [{name:"Lee",role:"CEO",salary:18250}];
  const command = "Replace Lee with Maya as CEO at Astra";
  assert.equal(run(w,hire).world,w);
  assert.equal(run(w,command.replace("Lee","Bob")).world,w);
  const queued = run(w,command).world;
  assert.equal(queued.character.businesses[0].directors[0].name,"Lee");
  const changed = structuredClone(queued);
  changed.character.businesses[0].directors[0].name = "Morgan";
  assert.equal(skip(changed).character.businesses[0].directors[0].name,"Morgan");
  const next = skip(queued);
  const firm = next.character.businesses[0];
  assert.deepEqual(firm.directors.map(d=>d.name),["Maya"]);
  assert.deepEqual(firm.books.map(b=>b.amount),[-650,-700]);
  assert.equal(firm.bank,3650);
  assert.equal(skip(next,"2027-01-08","2027-01-09").character.businesses[0].bank,3550);
});

test("changed end date cancels a scheduled appointment, own payment streams are rejected", () => {
  const w = employment();
  const queued = run(w,hire).world;
  queued.deals.deals[0].ends = "2027-02-01";
  assert.equal(skip(queued).character.businesses[0].bank,5000);
  w.deals.deals[0].pay = {amount:100};
  assert.equal(run(w,hire).world,w);
});

test("natural wording, thousands separators, job titles and context queries", () => {
  for (const phrase of ["Please put JAX in charge of payroll for Astra starting next month","Assign JAX to manage payroll at Astra from next month","Delegate payroll to JAX for Astra next month"]) {
    assert.equal(run(employment(),phrase).world.advisorOrders.payroll[0].starts,"2027-01-01");
  }
  for (const phrase of ["I'd like you to invest £1,250.50 in Astra","Please transfer GBP 1250.50 to Astra from my account","Chief, fund Astra with £1,250.50 please"]) {
    const funded = run(employment(),phrase).world;
    assert.equal(fortuneOf(funded,"UK"),749.5);
    assert.match(run(funded,"Show Astra's balance").text,/£6,250\.50/);
  }
  const scheduled = run(employment(),"Appoint Maya as chief executive officer at Astra").world;
  assert.match(run(scheduled,"Who's the CEO of Astra?").text,/vacant.*2027-01-01.*Maya/);
  assert.match(run(skip(scheduled),"Who is CEO at Astra?").text,/CEO — Maya/);
  assert.equal(run(seed(),"Buy 100 Northstar shares for no more than £10 each").world.advisorOrders.holdings[0].units,100);
  assert.match(run(seed(),"What's my balance?").text,/£2,000/);
});

test("ordinary questions, ambiguous amounts, qualifications and dependent sentences", () => {
  for (const chat of ["Have a look at this","Have you paid payroll yet","Please don’t fund Astra with £10","Imagine I bought shares","What if I offered Maya the job?","Would you buy 100 Northstar at £10?"]) assert.equal(advisorIntent(chat), null);
  const w = seed();
  for (const s of ["Fund Astra with £1,20", "Fund Astra with £5000. Then launch Test.", "Fund Astra with £0"]) assert.equal(run(w,s).world,w);
  assert.equal(run(w,"Fund Astra with £5000. Launch Test.").world.ventures.ventures[0].stage,"launched");
});
