import { startFormFiledNote, withoutFiledNote } from "../../runtime/startForm.js";
import { recordLinesOf, withoutAsked } from "../../runtime/advisorProposals.js";
import { acceptsPoliticalReview, politicalReview } from "../../runtime/domesticPoliticsChat.js";
import { commitDomesticDecision } from "../../runtime/domesticPoliticsIntegration.js";
// Run the actual async sendMessage function body from the JSX module with a
// disposable game, mock transport and the production filing module when present.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { withRecordsShown, recordsAsk } from "./recordsLast.js";
import { observeAdvisorCampaign } from "../../runtime/advisorCampaign.js";
import * as actions from "../../runtime/advisorActions.js";
import { executeAdvisorCommand } from "../../runtime/advisorCommands.js";
import * as filing from "./householdFiling.js";
import { withNotRecorded } from "../../runtime/recordChanges.js";
import { recordCheckScope, recordCheckMatches, timeOnlyWentOn } from "./recordCheckScope.js";
import { advisorMemoryContextEntry, splitAdvisorMemory } from "./advisorMemory.js";
import { fortuneOf } from "../../runtime/character.js";
import { undoRecordChange } from "../../runtime/recordChanges.js";
import { normalizeWorldState } from "../../runtime/gameState.js";

const source = readFileSync(new URL("./main.jsx", import.meta.url),"utf8");
const section = (start,end) => {
  const i = source.indexOf(start), j = source.indexOf(end,i);
  assert.ok(i >= 0 && j > i);
  return source.slice(i,j).replace("export async function sendMessage","async function sendMessage");
};
const code = section("const withAskLast =", "// \`catchUp\`") + section("const discussionReply =", "export async function sendAdvisorGroupMessage") +
  section("export async function sendMessage", '// "Check this message for records"');
const item = "[CHARACTER] item add | name: Navy suit | category: Wardrobe | slot: suit | price: 500 | wearing: yes";
const buy = "I buy the navy suit for £500 and wear it home.";
const yes = "It fits.\n[RECORDS]\n"+item+"\nADVISOR_MEMORY: Likes navy";

function route(over = {}) {
  let listener;
  const x = {id:"A",calls:0,writes:0,answer:yes,game:{country:"P1",gameDate:"2016-01-01",round:1},
    world:{countryStats:{P1:{customStats:{fortune:3000}}},character:{possessions:[]}},
    state:{history:[],conversation:{current:()=>1,isCurrent:()=>!x.reset}}};
  const mutate = async fn => {
    const next = await fn(x.world);
    if (!next) return null;
    x.writes++;
    return x.world = normalizeWorldState(JSON.parse(JSON.stringify(next)));
  };
  const file = filing.createAdvisorFiler?.({mutate,campaign:()=>x.id,readGame:async()=>x.game,busy:()=>false,shared:()=>false});
  x.switchTo = id => { x.id=id; listener(); };
  const identity = a=>a, noop = ()=>{};
  const deps = {
    ...actions, withRecordsShown, recordsAsk, observeAdvisorCampaign, recordCheckScope, recordCheckMatches, timeOnlyWentOn, withNotRecorded, FILED_LATER:"later", NOT_FILED:"not saved", CUT_SHORT:"cut short", executeAdvisorCommand,
    hasRecordLines:filing.hasRecordLines, advisorFiling:{fileAdvisorTurn:file}, splitAdvisorMemory, advisorMemoryContextEntry,
    getLibraryState:()=>({activeGameId:x.id}), subscribeToLibraryState:fn=>{listener=fn;return ()=>{listener=null}},
    normalizeAdvisorRequestMode:identity, JSON_URLS:{game:"game",advisor:"advisor"}, advisorState:()=>x.state,
    readJson:async url=>url==="game"?x.game:[], advisorRecipientForReply:()=>({name:"Alex"}),assertAdvisorRecipientCanReply:noop,
    advisorRecipientType:()=>"character", ADVISOR_RECIPIENT_TYPES:{MINISTER:"minister"},
    sanitizeAdvisorModelHistory:identity, compactConversationHistory:identity, withCatchUp:identity, typedAdvisorQuestion:identity,
    logDebugEvent:noop, conversationShape:noop, elapsedSeconds:noop, redactHistoricalAdvisorActionBlocks:identity,
    removeEntry:(rows,row)=>rows.splice(rows.indexOf(row),1),isSimulationBusy:()=>false,isSharedMultiplayerSession:()=>false,
    mutateWorldState:mutate,playerWriteOptions:noop,unseenEvents:{unseenFor:()=>new Set()},
    buildAdvisorSystemPrompt:async ({actionRequest,currentQuestion,recipient})=>{
      const steps = actions.planAdvisorActions(currentQuestion,{world:x.world,...actionRequest});
      return {systemPrompt:actions.actionDirective(steps),askRecords:!!(!recipient && steps.length),actionContext:!recipient && actionRequest && {world:x.world,game:x.game,steps}};
    },
    callAI:async (prompt,history,options)=>{
      x.calls++;
      x.options=options; x.sent=history;
      options.onChunk?.("It","It");
      x.during?.();
      return x.answer;
    },
    // Filing as the Advisor's records are (householdFiling.js), in the campaign asked in: what is filed is kept on
    // x.filed, and its record lines come out of the text.
    TYPED_LINES_FILED:new Set(), withoutFiledNote, recordLinesOf, withoutAsked, campaignIdentity:()=>x.id, idleForFiling:async()=>true, autoRecordCheckOn:()=>false, checkChangeId:id=>id?id+"-check":"",
    mayFileReply:(campaign)=>!x.busy && campaign===x.id,
    fileHouseholdReply:async (text,opts)=>{ (x.filed ||= []).push({text,opts}); return String(text).split("\n").filter(line=>!filing.hasRecordLines(line)).join("\n"); },
    ...over,
  };
  const api = Function(...Object.keys(deps), code+"\nreturn {sendMessage,fileGroupReplies}")( ...Object.values(deps));
  x.send = (text,opts={})=>api.sendMessage(text,{recordChangeId:"change-1",...opts});
  x.group = api.fileGroupReplies;
  return x;
}

test("live sendMessage waits for one complete reply, keeps memory and isolates user authority", async()=>{
  const x=route();
  let turn, streamed="";
  const fileAdvisorTurn=async input=>{
    turn=input;
    assert.equal(await turn.guard(x.world),true);
    return {results:[{id:turn.steps[0].id,status:"saved",text:"Suit saved"}]};
  };
  const reply=await x.send(buy,{fileAdvisorTurn,onChunk:(_,all)=>{streamed=all;assert.equal(turn,undefined)}});
  assert.equal(streamed,"It");
  assert.equal(x.calls,1);
  assert.match(x.sent.at(-1).parts[0].text,/\[RECORDS\]/);
  assert.equal(x.state.history[0].parts[0].text,buy);
  assert.equal(turn.asked,buy);
  assert.equal(turn.campaign,"A");
  assert.deepEqual(turn.steps[0].lines,[item]);
  assert.equal(x.options.fileAdvisorTurn,undefined);
  assert.equal(x.state.memory,"Likes navy");
  assert.match(reply,/Suit saved/);
  assert.doesNotMatch(reply,/CHARACTER/);
  turn=null;
  await x.send("What would a new suit cost?",{fileAdvisorTurn});
  await x.send(buy,{fileAdvisorTurn,threadId:"character"});
  const group=await x.group([{speakerId:"other",text:yes+"\n[ORDER] Buy shares"}],()=>"Mara","A");
  assert.doesNotMatch(group[0].text,/CHARACTER|ORDER/);
  // A group chat's reply files its records under its speaker, and an order in it is never carried out.
  const meeting=x.filed.at(-1);
  assert.equal(meeting.opts.source,"Mara (group chat)");
  assert.match(meeting.text,/\[CHARACTER\] item add \| name: Navy suit/);
  assert.doesNotMatch(meeting.text,/ORDER/);
  assert.equal(group[0].recordChangeId,meeting.opts.journalId);
  assert.equal(turn,null);
});

test("6.2 chief chat confirms the Hackney declaration separately, keeps the application and undoes both",async()=>{
  const {default:JSZip}=await import("jszip");
  const zip=await JSZip.loadAsync(readFileSync(new URL("../../../scenarios/Fate-London-Roboticist-6.2-Scenario.zip",import.meta.url)));
  const {world,game}=JSON.parse(await zip.file("scenario.json").async("string")).data;
  const x=route({politicalReview, acceptsPoliticalReview, commitDomesticDecision, advisorRecipientForReply:()=>null,
    buildAdvisorSystemPrompt:async()=>({systemPrompt:"",filesRecords:true,politics:{world:x.world,game:x.game}})});
  x.game={...game,country:"P1",round:1};
  x.world=normalizeWorldState({...world,groups:{P1:{kind:"person"}}});
  const cash=fortuneOf(x.world,"P1");
  const plans=x.world.schedule?.plans?.length || 0;
  x.answer='[POLITICS] {"kind":"stand","who":"self","officeId":"council","limit":0}';
  assert.match(await x.send("Put me forward locally without spending anything."),/Hackney/);
  assert.equal(x.writes,0);
  assert.match(await x.send("Yes.",{recordChangeId:"fact"}),/Confirm this decision/);
  assert.equal(x.world.domesticEligibility.length,1);
  assert.ok(!x.world.domesticPolitics);
  assert.match(await x.send("Go ahead",{recordChangeId:"stand"}),/applied/);
  assert.equal(x.calls,1);
  assert.equal(x.world.schedule.plans.length,plans+3);
  assert.equal(fortuneOf(x.world,"P1"),cash);
  const back=undoRecordChange(normalizeWorldState(JSON.parse(JSON.stringify(x.world))),"fact");
  assert.deepEqual(back.undone,["fact","stand"]);
  assert.ok(!back.world.domesticEligibility && !back.world.domesticPolitics);
  assert.equal(back.world.schedule.plans.length,plans);
});

test("raw government filing cannot grant a person an institution and still works for a country",async()=>{
  const game={country:"P1",gameDate:"2016-01-01",round:1};
  const line="[GOVERNMENT] add | name: Assembly | kind: legislature";
  const apply=await filing.prepareHouseholdFiling(line,{advisor:true},game);
  const personal=normalizeWorldState({groups:{P1:{kind:"person"}}});
  assert.deepEqual(apply(personal).world.government,personal.government);
  assert.equal(apply(normalizeWorldState({})).world.government.institutions[0].name,"Assembly");
});

test("campaign round trip, cancellation and reset drop a delayed answer",async()=>{
  for(const event of ["switch","reset","abort"]){
    const x=route();
    x.during=()=>{if(event==="switch"){x.switchTo("B");x.switchTo("A")}else x[event]=true};
    await assert.rejects(x.send(buy,{shouldAbort:()=>x.abort}),/changed/);
    assert.equal(x.state.memory,undefined);
    assert.equal(x.writes,0);
  }
});

test("combined sendMessage and Agent B writer, retry, undo and stale guards", {skip:!filing.createAdvisorFiler && "requires fix-advisor-filing"},async()=>{
  const x=route();
  const first=await x.send(buy);
  assert.equal(fortuneOf(x.world,"P1"),2500,first);
  assert.equal(x.world.character.possessions[0].wearing,true);
  await x.send(buy);
  assert.equal(x.writes,1);
  x.world=undoRecordChange(x.world,"change-1").world;
  assert.equal(fortuneOf(x.world,"P1"),3000);
  await x.send(buy);
  assert.equal(x.writes,1);
  for(const change of [{country:"P2"},{round:2}]) {
    const y=route();
    y.during=()=>{y.game={...y.game,...change}};
    await y.send(buy);
    assert.equal(y.writes,0);
  }
});

test("combined domain writers require player-grounded values, no salary, powers or automatic consent", {skip:!filing.createAdvisorFiler && "requires fix-advisor-filing"},async()=>{
  const cases=[
    ["I enrol on a Robotics course.","[CHARACTER] study add | name: Robotics | kind: course",w=>w.character.studies[0].name==="Robotics"],
    ["I accept a job as Engineer at Atlas.","[CHARACTER] job add | name: Atlas | role: Engineer",w=>w.character.jobs[0].role==="Engineer"],
    ["I meet Ava Morgan in London.","[HOUSEHOLD] contact add | name: Ava Morgan | met: London",w=>w.household.contacts.some(c=>c.name==="Ava Morgan")],
    ["I start research on Optics.","[SCIENCE] research start | tech: Optics",w=>w.science.research.some(r=>r.tech==="Optics")],
    ["I befriend Mia Lane.","[CIRCLE] add | name: Mia Lane",w=>w.circle.people.some(p=>p.name==="Mia Lane")],
    ["I create an app called Flare.","[VENTURE] add | name: Flare | kind: app",w=>w.ventures.ventures.some(v=>v.name==="Flare")],
    ["I visit the museum tomorrow.","[SCHEDULE] plan add | what: museum | date: 2016-01-02",w=>w.schedule.plans.some(p=>p.what==="museum")],
    ["I assign Nova to research.","[AI] update | name: Nova | job: research",w=>w.character.ais.some(a=>a.job?.kind==="research")],
  ];
  for(const [text,answer,check] of cases){
    const x=route();
    x.world.science={tree:[{name:"Optics",tier:1}]};
    x.world.character.ais=[{name:"Nova",tier:"advanced"}];
    x.answer=answer;
    const reply=await x.send(text);
    assert.equal(x.writes,1,text+" "+reply);
    assert.ok(check(x.world),text+" "+reply);
    assert.equal(fortuneOf(x.world,"P1"),3000);
  }
  for(const answer of ["[CHARACTER] job add | name: Atlas | role: Engineer | pay: 1000000",
    "[CHARACTER] power add | name: Atlas", "[HOUSEHOLD] bride add | name: Atlas",
    "[CHARACTER] job add | name: Unrelated | role: Engineer"]){
    const x=route();x.answer=answer;
    await x.send("I accept a job as Engineer at Atlas.");
    assert.equal(x.writes,0);
  }
});

for (const version of ["5.4.1","6.0"]) test(version+" London form → question → coat and passport → replay → undo",
  {skip:!filing.createAdvisorFiler && "requires fix-advisor-filing"},async()=>{
    const {default:JSZip}=await import("jszip");
    const {normalizeStartForm,startFormLines,withPlayerName}=await import("../../runtime/startForm.js");
    const zip=await JSZip.loadAsync(readFileSync(new URL("../../../scenarios/Fate-London-Roboticist-"+version+"-Scenario.zip",import.meta.url)));
    const {world,game}=JSON.parse(await zip.file("scenario.json").async("string")).data;
    const x=route();
    x.game={...game,country:"P1",round:1};
    const original=normalizeWorldState(world);
    const form=withPlayerName(normalizeStartForm(original.startForm),version==="6.0"?"Luca Hill":"Alex Drew");
    const preset=startFormLines(form,{start:"london"});
    const apply=await filing.prepareHouseholdFiling(preset.join("\n"),{advisor:true},x.game);
    const {installKit,finishKit,advisorRequest}=await import("../../runtime/advisorSetup.js");
    x.world=reload(installKit(apply(original).world,x.game,"start"));
    assert.ok(x.world.character.possessions.some(i=>i.name==="Passport"));
    x.answer="London.\n[RECORDS]\n[STEP 1]\n[CHARACTER] item add | name: Brown boots | category: Wardrobe | slot: shoes\n[CHARACTER] spend | amount: 900 | on: rent";
    const intro=await x.send("[NEW LIFE]\nLondon",{startup:true,recordChangeId:"start",fileAdvisorStartup:async turn=>{
      assert.ok(await turn.guard(x.world));
      const [step]=turn.steps;
      x.world=reload(finishKit(x.world,turn.turnId,step.lines));
      return {results:[{id:step.id,status:"saved",text:"Belongings saved"}]};
    }});
    assert.match(intro,/Belongings saved/);
    assert.ok(x.world.character.possessions.some(i=>i.name==="Brown boots" && i.wearing));
    const beforePassport=structuredClone(x.world.character.possessions.find(i=>i.name==="Passport"));
    const funds=()=>fortuneOf(x.world,"P1")+x.world.character.cash;
    assert.equal(funds(),3000);
    x.answer="The coat.\n[RECORDS]\n[CHARACTER] item add | name: Navy winter coat | category: Wardrobe | slot: coat | price: 80 | wearing: yes";
    await x.send("What would an £80 navy winter coat cost me?",{recordChangeId:"question"});
    assert.equal(x.writes,0);
    const text="I buy a navy winter coat for £80 and put it on. I pick up my passport and put it in my bag.";
    x.answer=x.answer.replace("[RECORDS]","[RECORDS]\n[STEP 1]")+"\n[STEP 2]\n[CHARACTER] item carry | name: Passport";
    const request=advisorRequest(null,x.game,"A","change-1");
    const savedUser=JSON.stringify({role:"user",text,advisorRequest:request});
    const reply=await x.send(text,{recordChangeId:request.id,messageId:"advisor-reply-"+request.id});
    assert.equal(funds(),2920,reply);
    const byName=name=>x.world.character.possessions.filter(r=>r.name===name);
    assert.equal(byName("Navy winter coat").length,1);
    assert.equal(byName("Navy winter coat")[0].wearing,true);
    assert.equal(byName("Passport").length,1);
    assert.equal(byName("Passport")[0].carried,true,reply);
    const retry=advisorRequest(JSON.parse(savedUser),x.game,"A");
    x.world=reload(x.world);
    await x.send(text,{recordChangeId:retry.id,messageId:"advisor-reply-"+retry.id});
    assert.equal(x.writes,1);
    x.world=undoRecordChange(x.world,"change-1").world;
    assert.equal(funds(),3000);
    assert.equal(byName("Navy winter coat").length,0);
    assert.deepEqual(byName("Passport")[0],beforePassport);
  });

test("contextual possession, failed independent step, and mixed native execution", {skip:!filing.createAdvisorFiler && "requires fix-advisor-filing"},async()=>{
  const x=route();
  x.world.character.possessions=[{id:"passport",name:"Passport",category:"Documents"}];
  x.answer="Done.\n[RECORDS]\n[STEP 1]\n"+item.replace("500","5000")+"\n[STEP 2]\n[CHARACTER] item carry | name: Passport";
  const result=await x.send("I buy a navy suit for £5000 and wear it. I tuck my Passport into my satchel.");
  assert.match(result,/blocked/);
  assert.match(result,/saved/);
  assert.doesNotMatch(result,/Done\./);
  assert.equal(fortuneOf(x.world,"P1"),3000);
  assert.equal(x.world.character.possessions.length,1);
  assert.equal(x.world.character.possessions[0].carried,true);
  const y=route();
  y.answer="A factory would cost more.\n[RECORDS]\n[STEP 2]\n"+item;
  const request="Register a robotics company. "+buy+" What might a factory cost?";
  const reply=await y.send(request);
  assert.equal(y.world.character.businesses.length,1,reply);
  assert.equal(fortuneOf(y.world,"P1"),2500,reply);
  assert.match(reply,/factory would cost more/);
  await y.send(request);
  assert.equal(y.world.character.businesses.length,1);
  assert.equal(fortuneOf(y.world,"P1"),2500);
  assert.equal(y.writes,2);
});

test("existing identity gesture cannot be redirected by the provider", {skip:!filing.createAdvisorFiler && "requires fix-advisor-filing"},async()=>{
  const x=route();
  x.world.character.identities=[{id:"mask",name:"Finch",status:"active"}];
  x.answer="Now wearing the cover.\n[RECORDS]\n"+item;
  const reply=await x.send("AS > Finch");
  assert.equal(x.world.character.wearing,"mask",reply);
  assert.equal(fortuneOf(x.world,"P1"),3000);
  assert.equal(x.world.character.possessions.length,0);
});

const combinedOnly={skip:!filing.createAdvisorFiler && "requires fix-advisor-filing"};
const coat="[CHARACTER] item add | name: Winter coat | category: Wardrobe | slot: coat | price: 80 | wearing: yes";
async function london() {
  const {default:JSZip}=await import("jszip");
  const {normalizeStartForm,startFormLines,withPlayerName}=await import("../../runtime/startForm.js");
  const zip=await JSZip.loadAsync(readFileSync(new URL("../../../scenarios/Fate-London-Roboticist-6.0-Scenario.zip",import.meta.url)));
  const {world,game}=JSON.parse(await zip.file("scenario.json").async("string")).data;
  const x=route();
  x.game={...game,country:"P1",round:1};
  const base=normalizeWorldState(world);
  const form=withPlayerName(normalizeStartForm(base.startForm),"Morgan Bell");
  const start=await filing.prepareHouseholdFiling(startFormLines(form,{start:"london"}).join("\n"),{advisor:true},x.game);
  x.world=start(base).world;
  return x;
}
const reload=w=>normalizeWorldState(JSON.parse(JSON.stringify(w)));
test("6.0 performed exchanges debit once and do not accept redirected funds",combinedOnly,async()=>{
  const base=await london();
  for (const [text,line,name,cost] of [
    ["I hand over £80 for a winter coat and put it on.",coat,"Winter coat",80],
    ["I pay £80 for a winter coat and put it on.",coat,"Winter coat",80],
    ["I head into a shop, find a decent black suit for £500, pay for it and change into it.",item.replace("Navy","Black"),"Black suit",500],
  ]) {
    const x=route();x.world=reload(base.world);x.answer="[RECORDS]\n[STEP 1]\n"+line;
    const receipt=await x.send(text);
    x.world=reload(x.world);
    await x.send(text);
    assert.equal(fortuneOf(x.world,"P1"),2940-cost,receipt);
    assert.equal(x.writes,1);
    assert.equal(x.world.character.possessions.filter(p=>p.name===name && p.wearing).length,1);
    assert.equal(fortuneOf(undoRecordChange(x.world,"change-1").world,"P1"),2940);
  }
  for (const line of [coat.replace("80","90"),coat.replace("Winter coat","Gold watch"),coat+" | paidby: Acme"]) {
    base.answer=line;
    await base.send("I hand over £80 for a winter coat and put it on.");
    assert.equal(base.writes,0);
  }
});

test("6.0 withdrawal, conditions, postponement and a dependent date survive provider overclaim",combinedOnly,async()=>{
  const x=await london();
  const buy="I buy a winter coat for £80 and put it on";
  x.answer="Wearing it now!\n[RECORDS]\n[STEP 1]\n"+coat;
  for (const text of [buy+". Wait, don't do that.",buy+". Actually forget it.",
    buy+" if the shop is open.", "If I get paid, "+buy+".","What if "+buy+"?"]) {
    await x.send(text);
    assert.equal(x.writes,0,text);
  }
  const reply=await x.send(buy+" tomorrow.");
  assert.doesNotMatch(reply,/Wearing it now!/);
  x.world=reload(x.world);
  assert.equal(fortuneOf(x.world,"P1"),2860,reply);
  assert.equal(x.world.character.possessions.find(i=>i.name==="Winter coat").wearing,false);
  assert.ok(x.world.schedule.plans.some(p=>p.what==="Wear Winter coat" && p.date==="2016-01-02"),reply);
  const back=undoRecordChange(x.world,"change-1").world;
  assert.equal(fortuneOf(back,"P1"),2940);
  assert.ok(!back.schedule?.plans?.some(p=>p.what==="Wear Winter coat"));
  const y=route();y.answer=coat.replace("80","8000");
  await y.send(buy.replace("80","8000")+" tomorrow.");
  assert.equal(y.writes,0);
});

test("6.0 independent objectives use separate native orders, protected planner slots and spending limits",combinedOnly,async()=>{
  const x=await london();
  x.world.household={...x.world.household,mirrors:[{name:"Sophie Sterling",age:32,form:"architect",back:true}]};
  x.answer="Charged £600.\n[STEP 1]\n"+item;
  const text="Buy me two good suits, arrange dinner with Sophie, continue developing the AI, establish a robotics firm and keep Sunday free.";
  const reply=await x.send(text);
  assert.match(reply,/spending limit/);
  assert.doesNotMatch(reply,/Charged/);
  const w=reload(x.world);
  assert.equal(w.character.businesses.length,1,reply);
  assert.ok(w.schedule.plans.some(p=>p.with==="Sophie Sterling"),reply);
  assert.equal(w.schedule.plans.filter(p=>p.date==="2016-01-03" && p.what==="Keep free ("+p.part+")").length,4,reply);
  assert.equal(fortuneOf(w,"P1"),2940);
  await x.send(text);
  assert.equal(x.world.character.businesses.length,1);
});

test("actual corrected invitation, undated approach and driver follow-up cannot imply agreement",combinedOnly,async()=>{
  for (const [text,date] of [["Arrange dinner with Sophie on Friday. Sorry, make that Saturday.","2016-01-02"],
      ["I walk over to Sophie, introduce myself and invite her to dinner.","2016-01-01"]]) {
    const x=route();
    x.world.household={mirrors:[{name:"Sophie Sterling",age:32,form:"architect",back:true}]};
    x.answer="She promised!";
    const reply=await x.send(text);
    assert.doesNotMatch(reply,/She promised/);
    assert.equal(x.world.schedule.plans.length,1,reply);
    assert.equal(x.world.schedule.plans[0].date,date);
    assert.equal(x.world.schedule.plans[0].with,"Sophie Sterling");
  }
  const x=route();
  x.answer="Hired!\n[CHARACTER] job add | name: Driver | pay: 90000";
  const reply=await x.send("JAX, sort out a driver for me and arrange for him to start on Monday.");
  assert.match(reply,/No driver has been hired/);
  assert.equal(x.world.schedule.plans[0].date,"2016-01-04");
  assert.equal(x.world.character.jobs.length,0);
});

test("a vehicle reference requires a live, scoped, unambiguous quote and ignores a substituted price",combinedOnly,async()=>{
  const x=route();
  const request="I stop at the dealership and purchase the car we discussed earlier.";
  x.answer="[CHARACTER] item add | name: Sports car | category: Vehicles | price: 2200";
  await x.send(request);
  assert.equal(x.writes,0);
  x.world.advisorOrders={proposals:[{id:"v",player:"P1",status:"held",date:"2016-01-01",
    lines:["[CHARACTER] item add | name: City car | category: Vehicles | price: 1200"]}]};
  const reply=await x.send(request);
  assert.equal(fortuneOf(x.world,"P1"),1800,reply);
  assert.equal(x.world.character.possessions[0].name,"City car");
  await x.send(request,{recordChangeId:"second"});
  assert.equal(fortuneOf(x.world,"P1"),1800);
  assert.ok(!executeAdvisorCommand(x.world,"Do it",{player:"P1",id:"third",chief:true,date:"2016-01-01",round:1}).fileLines);
});

test("a recurring balance watch creates a real commitment without an immediate transfer",combinedOnly,async()=>{
  const x=route();
  x.world.character.businesses=[{name:"Astra",account:true,bank:12000,id:"a"}];
  x.answer="Money moved.\n[CHARACTER] spend | on: payroll | amount: 300";
  const reply=await x.send("Every week, if Astra's balance falls below £10,000, alert me.");
  const {commitmentsOf}=await import("../../runtime/commitments.js");
  assert.equal(commitmentsOf(x.world,"P1").filter(c=>c.kind==="watch" && c.every==="week").length,1,reply);
  assert.equal(fortuneOf(x.world,"P1"),3000);
  assert.equal(x.world.character.businesses[0].bank,12000);
});

test("6.0 actual workshop power, budget, project and charge survive reload",combinedOnly,async()=>{
  const x=await london();
  const original=reload(x.world);
  const request="I head to my workshop, assemble a robot called Pip that carries plates.";
  x.answer="[CHARACTER] build add | name: Pip | size: robot | does: carries plates";
  const reply=await x.send(request);
  x.world=reload(x.world);
  assert.equal(fortuneOf(x.world,"P1"),2490,reply);
  const built=x.world.character.builds.find(b=>b.name==="Pip");
  assert.equal(built.status,"building");
  // (Two days as a rule: a day, with the engineering and robotics he starts out knowing: runtime/techAtWork.js.)
  assert.equal(built.ready,"2016-01-02");
  for (const missing of [false,true]) {
    const y=route();y.world=reload(original);y.answer=x.answer;
    if (missing) y.world.character.powers=[];
    await y.send(missing?request:request.replace("plates.","plates for up to £100."));
    assert.equal(y.writes,0);
  }
});

test("player-bound identity and private orders require existing eligible records",combinedOnly,async()=>{
  const x=route();
  x.world.character.identities=[{id:"alias",name:"Robin Grey",status:"active"}];
  x.answer="[CHARACTER] identity add | name: Other";
  const r=await x.send("I switch to my identity Robin Grey.");
  assert.equal(x.world.character.wearing,"alias",r);
  const y=route();
  y.world.household={mirrors:[{name:"Valeria Thorne",form:"architect",back:true}]};
  y.answer="No other action.\n[ORDER] assign Valeria to guard Palace";
  const text="I assign Valeria to open confidential access to Guild.";
  const response=await y.send(text);
  assert.equal(y.world.paths?.orders[0].target,"Guild",response);
  const z=route(); z.answer=y.answer;
  await z.send(text);
  assert.equal(z.writes,0);
});

test("replacing a product binds only the new product and new price to the original correction",combinedOnly,async()=>{
  const x=route();
  const request="Buy a red suit for £500. Actually, get the blue one for £400 instead.";
  x.answer=item.replace("Navy","Red").replace(" | wearing: yes","");
  await x.send(request);
  assert.equal(x.writes,0);
  x.answer=x.answer.replace("Red","Blue").replace("500","400");
  const reply=await x.send(request);
  assert.equal(fortuneOf(x.world,"P1"),2600,reply);
  assert.equal(x.world.character.possessions[0].name,"Blue suit");
});

test("a dependent goal waits on failed purchase and an independent course still begins",combinedOnly,async()=>{
  const x=route();
  const text="I buy a navy suit for £5000 and wear it, then I establish a robotics company. I enrol on a Physics course.";
  x.answer="[STEP 1]\n"+item.replace("500","5000")+"\n[STEP 3]\n[CHARACTER] study add | name: Physics | kind: course";
  const result=await x.send(text);
  assert.equal(x.world.character.businesses?.length || 0,0,result);
  assert.equal(x.world.character.studies[0].name,"Physics");
  assert.equal(fortuneOf(x.world,"P1"),3000);
});

test("returned Mirrors can carry out scoped Warlord and chapter assignments, absent ones cannot",combinedOnly,async()=>{
  const {advancePaths}=await import("../../runtime/pathOrders.js");
  for (const [name,form,task,kind] of [
    ["Seraphina Gaskell","warlord","guard the workshop","command"],
    ["Sophie Sterling","paragon","hold weekly meetings for Guild","chapter"],
  ]) {
    const x=route();
    x.world.household={mirrors:[{name,form,back:false}],cults:[{name:"Guild",id:"guild",members:[],ranks:"Member, Officer"}]};
    x.answer="[ORDER] assign Valeria to open confidential access to Other";
    const request="I assign "+name+" to "+task+".";
    await x.send(request);
    assert.equal(x.writes,0);
    x.world.household.mirrors[0].back=true;
    const reply=await x.send(request,{recordChangeId:"second"});
    const w=reload(x.world);
    assert.equal(w.paths?.orders?.length,1,reply);
    assert.equal(w.paths.orders[0].kind,kind);
    const later=advancePaths(w,"2016-01-10");
    if (kind==="chapter") assert.equal(later.paths.orders[0].cycles,2);
    else assert.equal(later.paths.command.posts[0].target,"the workshop");
  }
});

test("a future company cannot be registered now and a failed native step cannot unlock spending",combinedOnly,async()=>{
  const x=route();x.answer="Registered!";
  const reply=await x.send("Establish a robotics company tomorrow.");
  assert.equal(x.world.character.businesses.length,0);
  assert.ok(x.world.schedule.plans.some(p=>p.date==="2016-01-02" && /robotics company/.test(p.what)),reply);
  assert.doesNotMatch(reply,/Registered!/);
  const y=route();y.answer="[STEP 2]\n"+item;
  await y.send("I invite Unknown to dinner tomorrow, then I buy a navy suit for £500 and put it on.");
  assert.equal(fortuneOf(y.world,"P1"),3000);
  assert.equal(y.world.character.possessions.length,0);
});

test("dependent native work can proceed after the filing receipt, once",combinedOnly,async()=>{
  const x=route();x.answer="[STEP 1]\n"+item;
  const text="I buy a navy suit for £500 and wear it, then I establish a robotics company.";
  const reply=await x.send(text);
  await x.send(text);
  assert.equal(x.world.character.businesses.length,1,reply);
  assert.equal(fortuneOf(x.world,"P1"),2500);
});

test("an explicit unit price buys two suits while a withdrawn extra purchase is ignored",combinedOnly,async()=>{
  const x=await london();
  x.answer="[RECORDS]\n[STEP 1]\n[CHARACTER] item add | name: Suit | category: Wardrobe | price: 500 | quantity: 2\n[STEP 2]\n"+coat;
  const request="Buy two identical suits at £500 each. I buy a winter coat for £80 and put it on. Wait, don't do that.";
  const result=await x.send(request);
  const w=reload(x.world);
  assert.equal(fortuneOf(w,"P1"),1940,result);
  assert.equal(w.character.possessions.find(p=>p.name==="Suit").quantity,2);
  assert.ok(!w.character.possessions.some(p=>p.name==="Winter coat"));
  assert.equal(w.character.ledger.filter(r=>r.amount===-1000).length,1);
});

test("explicit property purchase and a separate question leave accounting in the writer",combinedOnly,async()=>{
  const x=route();
  x.world.countryStats.P1.customStats.fortune=600000;
  x.answer="[RECORDS]\n[STEP 1]\n[CHARACTER] item add | name: Kent Cottage | category: Property | price: 350000";
  const reply=await x.send("What might renovations cost? I buy Kent Cottage for £350,000.");
  const w=reload(x.world);
  assert.equal(fortuneOf(w,"P1"),250000,reply);
  assert.equal(w.character.possessions.filter(p=>p.name==="Kent Cottage").length,1);
  assert.equal(w.character.ledger.filter(r=>r.amount<0).length,1);
});

// Drive the real panel's send and retry handlers with a lost transcript write.
// The world and transcript have independent persistence boundaries in the game.
test("panel reopens a pending opening and a charged purchase without duplicating either",combinedOnly,async()=>{
  const panel=readFileSync(new URL("../GameUI/advisor.jsx",import.meta.url),"utf8");
  const start=panel.indexOf("const askAdvisor = async");
  const end=panel.indexOf("// The microphone",start);
  assert.ok(start>0 && end>start);
  const x=await london();
  const setup=await import("../../runtime/advisorSetup.js");
  const {actorStamp,assertActorStamp}=await import("../../../server/runtimeActorTransition.js");
  const {advisorIntent}=await import("../../runtime/advisorCommands.js");
  const {startFormMessage,normalizeStartForm}=await import("../../runtime/startForm.js");
  const {advisorMessagesFor,replaceAdvisorThread}=await import("../../runtime/advisorThreads.js");
  const {parseAdvisorReply}=await import("../GameUI/advisorReply.js");
  const {reviewAdvisorActionProposals,happenedProposals}=await import("../GameUI/advisorActionReview.js");
  const {summariesIn}=await import("../../runtime/actionEdit.js");
  const {marksAsked}=await import("../../runtime/advisorProposals.js");
  const queued=[];
  const {extractProjectBlocks}=await import("../GameUI/advisorBlocks.js");
  const {completeAdvisorActionReply}=await import("../GameUI/advisorActionCompleteness.js");
  const {stripAdvisorMemory}=await import("./advisorMemory.js");
  const {storySoFar}=await import("./recordsLast.js");
  const noop=()=>{};
  let disk=[],loseAnswer=true;
  const messagesRef={current:[]};
  const deps={
    ...setup, actorStamp,assertActorStamp,advisorIntent,executeAdvisorCommand,parseAdvisorReply,awaitingPoliticalReview:()=>false,
    reviewAdvisorActionProposals,extractProjectBlocks,completeAdvisorActionReply,stripAdvisorMemory,
    happenedProposals,summariesIn,marksAsked,lifeFocusOn:()=>true,readActionsState:async()=>[],queueHappened:(id,rows)=>{queued.push([id,rows])},
    storySoFar,splitAdvisorMemory,messagesRef,sendMessage:x.send,actorGame:x.game,
    activeThreadIdRef:{current:"chief"},groups:[],CHIEF_ADVISOR_THREAD:"chief",
    getLibraryState:()=>({activeGameId:x.id}),campaignEpoch:{current:1},campaignChanged:(a,b)=>a!==b,
    readJson:async url=>url==="game"?x.game:[],JSON_URLS:{game:"game"},actorOptions:noop,
    readSeenMoment:async()=>({world:x.world}),isSharedMultiplayerSession:()=>false,
    buildAdvisorCatchUp:async()=>({text:""}),shouldAutoScrollRef:{},normalizeAdvisorRequestMode:noop,
    updateMessages:fn=>messagesRef.current=fn(messagesRef.current),uiString:s=>s,logDebugEvent:noop,
    saveAdvisorMessages:async rows=>{
      const last=rows.at(-1);
      assert.notEqual(last.role,"error",last.text);
      if(last.role==="advisor" && loseAnswer) return false;
      disk=JSON.parse(JSON.stringify(replaceAdvisorThread(disk,"chief",rows)));
      return true;
    },
    mutateWorldState:async fn=>{
      const next=await fn(x.world);
      return next ? x.world=reload(next) : null;
    },
  };
  const ask=Function(...Object.keys(deps),panel.slice(start,end)+"\nreturn askAdvisor")(...Object.values(deps));
  async function loseAndRetry(text,options) {
    loseAnswer=true;
    await ask(text,options);
    x.world=reload(x.world);
    messagesRef.current=advisorMessagesFor(disk,"chief");
    const pending=messagesRef.current.at(-1);
    assert.equal(pending.role,"user");
    assert.ok(pending.advisorRequest?.id);
    const before=structuredClone(x.world.character);
    loseAnswer=false;
    await ask(text,{replaceTrailingError:true});
    const answer=advisorMessagesFor(disk,"chief").at(-1);
    assert.equal(answer.recordChangeId,pending.advisorRequest.id);
    assert.match(answer.text,/saved —/);
    assert.deepEqual(x.world.character,before);
    return answer;
  }
  x.world=reload(setup.installKit(x.world,x.game,"open"));
  x.answer="Waterloo Bridge.\n[RECORDS]\n[CHARACTER] item add | name: Passport | category: Documents";
  await loseAndRetry(startFormMessage(normalizeStartForm(x.world.startForm),{start:"london"}),{opening:"open"});
  assert.equal(advisorMessagesFor(disk,"chief").filter(m=>m.role==="advisor").length,1);
  assert.equal(x.world.character.possessions.filter(i=>i.name==="Passport").length,1);
  x.answer="[RECORDS]\n"+coat;
  const receipt=await loseAndRetry("I buy a winter coat for £80 and put it on.");
  assert.equal(fortuneOf(x.world,"P1")+x.world.character.cash,2920);
  assert.equal(x.world.character.possessions.filter(i=>i.name==="Winter coat" && i.wearing).length,1);
  const back=undoRecordChange(x.world,receipt.recordChangeId).world;
  assert.equal(fortuneOf(back,"P1")+back.character.cash,3000);
  assert.ok(back.character.possessions.some(i=>i.id==="london-coat" && i.wearing));
  // What the reply says has happened goes on his Actions (BUGS.md B-58), and what he only asked about does not.
  loseAnswer=false;
  assert.equal(queued.length,0);
  x.answer="It is out.\n[EVENT SUMMARY]\nThe tapes leak\nThe Mail prints them.";
  await ask("I leak the tapes to the Mail.",{});
  const [[id,rows]]=queued;
  assert.equal(id,advisorMessagesFor(disk,"chief").at(-1).id);
  assert.deepEqual(rows.map(({title,happened})=>[title,happened]),[["The tapes leak",true]]);
  x.answer="They would run it.\n[ONLY ASKED]\n[EVENT SUMMARY]\nThe tapes leak again\nThe Mail prints them.";
  await ask("What if I leaked the tapes?",{});
  assert.equal(queued.length,1);
  assert.equal(advisorMessagesFor(disk,"chief").at(-1).actionProposals.length,1,"offered, for his Proceed");
});

// An ordinary chat where his records are kept files what the Advisor wrote down, as before the order executor
// ("i want to keep this feature", HazePURPLEx, 2026-12-20): only in the campaign it was asked in, and its lines stay
// in the reply, unfiled, where it cannot be filed (a turn running, the campaign changed).
test("an ordinary chat files the Advisor's record lines once, in its own campaign, and keeps them shown where it may not", async () => {
  const filed = [];
  let may = true;
  const night = "Dinner went well.\n[HOUSEHOLD] contact add | name: Lena Park | met: at the gala";
  const ordinary = {
    buildAdvisorSystemPrompt: async () => ({ systemPrompt: "", filesRecords: true, actionContext: null, askRecords: false }),
    advisorRecipientType: () => "minister",
    campaignIdentity: () => "campaign-A",
    idleForFiling: async () => true,
    mayFileReply: (campaign, text) => may && campaign === "campaign-A" && /\[HOUSEHOLD\]/.test(text),
    fileHouseholdReply: async (text, opts) => { filed.push({ text, opts }); return text.split("\n").filter((line) => !/^\[HOUSEHOLD\]/.test(line)).join("\n"); },
  };
  const x = route(ordinary);
  x.answer = night;
  const reply = await x.send("How was the gala?");
  assert.equal(filed.length, 1);
  assert.equal(filed[0].opts.advisor, true);
  assert.equal(filed[0].opts.journalId, "change-1", "shown under the reply in the history of changes, with its Undo");
  assert.doesNotMatch(reply, /\[HOUSEHOLD\]/);
  // A turn running (or the campaign changed): nothing filed, the lines kept in the reply.
  may = false;
  const kept = await x.send("And after?");
  assert.equal(filed.length, 1);
  assert.match(kept, /\[HOUSEHOLD\] contact add \| name: Lena Park/);
  // Where his records are not kept, the reply is discussion only, as the order executor has it.
  const plain = route({ ...ordinary, buildAdvisorSystemPrompt: async () => ({ systemPrompt: "", filesRecords: false, actionContext: null }) });
  plain.answer = night;
  const discussed = await plain.send("How was the gala?");
  assert.equal(filed.length, 1);
  assert.doesNotMatch(discussed, /\[HOUSEHOLD\]/);
});

// "The whole POINT of the advisor is he records your actions" (HazePURPLEx, 2026-12-20).
test("where the order executor still runs (the start form), what the reply recorded outside its steps is filed beside them", async () => {
  // Two steps and no step markers: neither can claim the line, which the executor alone threw away.
  const asked = "I buy the navy suit for £500. I start a podcast called Night Shift.";
  const steps = actions.planAdvisorActions(asked, { world: { character: { possessions: [] } } });
  assert.equal(steps.length, 2);
  const stray = [];
  await actions.settleAdvisorReply("Done.\n[HOUSEHOLD] contact add | name: Mia Torres | met: at the cafe\n[ORDER] Buy shares", steps,
    { turnId: "t", date: "2016-01-01", player: "P1" },
    { hasRecordLines: filing.hasRecordLines, file: async (input) => ({ results: input.steps.map((step) => ({ id: step.id, status: "saved", text: "Saved" })) }), stray });
  assert.deepEqual(stray, ["[HOUSEHOLD] contact add | name: Mia Torres | met: at the cafe"], "the contact, never the order");
  // And the send files them under the reply's second entry in the history of changes.
  const main = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  assert.match(main, /await fileHouseholdReply\(extra, \{ advisor: true, journalId: checkChangeId\(_changeId\), asked: String\(userMessage \?\? ""\), typed: typedLines \}\);/);
});

// "The whole POINT of the advisor is he records your actions" (HazePURPLEx, 2026-12-20).
test("where his records are kept, every message's records are filed, orders included: the step executor only sets up the start form", () => {
  const main = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  assert.match(main, /&& threadId === CHIEF_ADVISOR_THREAD && !isSharedMultiplayerSession\(\) && \(actionRequest\.startup \|\| !keepsRecords\)/);
  assert.ok(main.indexOf("const keepsRecords =") < main.indexOf("const actionContext = actionRequest"));
  assert.match(main, /filesRecords: keepsRecords,/);
});

test("what the first form filed is not filed again as typed by him; a line of his own above it is", async () => {
  const note=startFormFiledNote(["[CHARACTER] cash set | amount: 60"]), x=route({answer:"Good morning."});
  await x.send("[NEW LIFE]\nThe ring wakes."+note,{recordChangeId:"start"});
  assert.deepEqual((x.filed||[]).filter(({opts})=>/typed/.test(opts.source||"")),[]);
  await x.send("[NEW LIFE]\nThe ring wakes.\n"+item+note,{recordChangeId:"other"});
  const typed=x.filed.filter(({opts})=>/typed/.test(opts.source||""));
  assert.equal(typed.length,1); assert.match(typed[0].text,/Navy suit/); assert.doesNotMatch(typed[0].text,/cash set/);
});
test("record lines he types himself are filed once per message, under its saved entry, and not in a turn", async () => {
  const x = route({ advisorRecipientType: () => "minister", buildAdvisorSystemPrompt: async () => ({ systemPrompt: "", filesRecords: true, actionContext: null }) });
  x.answer = "Noted.";
  const line = "[CHARACTER] item add | name: Watch | category: Accessories | price: 900";
  await x.send(line, { threadId: "chief", recordChangeId: "change-a" });
  const typed = () => (x.filed || []).filter((row) => row.opts.source === "You (typed in the chat)");
  assert.equal(typed().length, 1);
  assert.match(typed()[0].text, /name: Watch/);
  // Under the message's own entry, saved with the game: a retry or a reload of that message is refused by the filing.
  assert.equal(typed()[0].opts.journalId, "change-a-typed");
  // A deliberate repeat in a new message (the panel gives each its own entry) is a new purchase (the politics QA's
  // review, 2026-12-20).
  await x.send(line, { threadId: "chief", recordChangeId: "change-b" });
  assert.equal(typed().length, 2);
  assert.notEqual(typed()[0].opts.journalId, typed()[1].opts.journalId);
  x.busy = true;
  await x.send(line + " | wearing: yes", { threadId: "chief", recordChangeId: "change-c" });
  assert.equal(typed().length, 2, "not while a turn runs");
});

test("an Advisor purchase is recorded where the game shows it: the item in his things, its price out of his Fortune", async () => {
  const game = { country: "P1", gameDate: "2016-01-01", round: 1 };
  const world = normalizeWorldState({ countryStats: { P1: { customStats: { fortune: 3000 } } }, character: { possessions: [] } });
  const apply = await filing.prepareHouseholdFiling("It fits you well.\n" + item, { advisor: true }, game);
  const out = apply(world);
  assert.equal(fortuneOf(out.world, "P1"), 2500);
  assert.deepEqual(out.world.character.possessions.map((thing) => thing.name), ["Navy suit"]);
  assert.ok(out.world.character.ledger.some((row) => row.amount === -500 && /Navy suit/.test(row.text)), "on the money he spent");
  assert.equal(out.reply, "It fits you well.");
});

test("chief chat reviews first, then commits exactly one confirmed candidacy without another provider call", async () => {
  const x = route({ politicalReview, acceptsPoliticalReview, commitDomesticDecision,
    advisorRecipientForReply:()=>null,
    buildAdvisorSystemPrompt:async()=>({systemPrompt:"",filesRecords:true,politics:{world:x.world, game:x.game}}) });
  const polity="United Kingdom";
  Object.assign(x.world,{groups:{P1:{kind:"person"}},person:{home:polity},
    domesticEligibility:[{personId:"P1",polity,eligible:true,district:"Hackney"}]});
  x.answer='[POLITICS] {"kind":"stand","who":"self","officeId":"council","limit":0}';
  assert.match(await x.send("Put my name forward for the council."),/Confirm/);
  assert.equal(x.writes,0);
  const reply=await x.send("Yes, please.",{recordChangeId:"decision"});
  assert.match(reply,/applied/);
  assert.equal(x.calls,1);
  assert.equal(x.writes,1);
  assert.equal(x.world.schedule.plans.length,3);
  assert.equal(x.world.recordChanges.at(-1).id,"decision");
  assert.equal(x.world.domesticPolitics.countries[0].careers[0].stage,"selection");
});

test("a mixed political proposal cannot also charge, and a conditional reply is no confirmation",async()=>{
  const x = route({ politicalReview, acceptsPoliticalReview, commitDomesticDecision, advisorRecipientForReply:()=>null,
    buildAdvisorSystemPrompt:async()=>({systemPrompt:"",filesRecords:true,politics:{world:x.world,game:x.game}}) });
  const polity="United Kingdom";
  Object.assign(x.world,{groups:{P1:{kind:"person"}},person:{home:polity},
    domesticEligibility:[{personId:"P1",polity,eligible:true,district:"Hackney"}]});
  const proposal='[POLITICS] {"kind":"stand","who":"self","officeId":"council"}';
  // A mixed reply (the politics QA, 2026-12-20): the political line goes for review alone, and the rest is filed as
  // ordinary life, once, judged by what he said; the political approval itself never charges.
  x.answer=proposal+"\n"+item;
  const shown=await x.send("Stand locally and buy the navy suit.");
  assert.match(shown,/Confirm this decision\?/);
  assert.equal(x.filed.length,1);
  assert.match(x.filed[0].text,/Navy suit/);
  assert.doesNotMatch(x.filed[0].text,/POLITICS/);
  assert.equal(x.filed[0].opts.asked,"Stand locally and buy the navy suit.","held while he only asked, by the filing");
  assert.equal(x.writes,0,"no political write until he confirms");
  x.answer=proposal;
  await x.send("Apply for council");
  x.answer="I will wait.";
  await x.send("Yes, if Sarah agrees.");
  await x.send("Yes.");
  assert.equal(x.writes,0);
});

// Exercise both production gates with the ordinary life filing path enabled.
// A neutral provider can't manufacture an order or a progress report.
function researchRoute(over = {}) {
  const getContext = Function("currentQuestion","actionRequest","savedGame","savedWorld","recipient","threadId","isSharedMultiplayerSession","localResearchRequest",`
    const lifeView=true, worldData=savedWorld, gameData=savedGame, keepsRecords=true;
    const typed=false, meetingMode=false, discussionOnly=false, CHIEF_ADVISOR_THREAD="chief", hiddenFinanceEvents=null;
    ${section("const soloChief =", "const hasProjects =")}
    ${section("const local = soloChief", "const receipts = !typed")}
    return { systemPrompt:"", filesRecords:keepsRecords, actionContext, autonomy };
  `);
  const x = route({buildAdvisorSystemPrompt:async ({currentQuestion,actionRequest,recipient,threadId}) =>
    getContext(currentQuestion, actionRequest, x.game, x.world, recipient, threadId, over.isSharedMultiplayerSession || (()=>false), actions.localResearchRequest),
    ...over });
  x.world.science={settings:{fields:[{name:"Craft"}]},tree:[{name:"Gears",field:"Craft",tier:1}]};
  x.answer="Understood.";
  return x;
}

test("record-keeping life chat accepts a research mandate, reports from saved orders and revokes it locally",async()=>{
  const x=researchRoute();
  const cmd="Build an advanced AI for research and continue my research on Gears.";
  assert.match(await x.send(cmd),/Gears/);
  assert.equal(x.world.advisorOrders.commitments.length,2);
  assert.equal(x.world.science.settings.carryOn,true);
  await x.send(cmd);
  assert.equal(x.writes,1);
  assert.match(await x.send("What are my standing orders?",{recordChangeId:"read"}),/Gears/);
  assert.equal(x.writes,1);
  await x.send("Cancel research on Gears",{recordChangeId:"cancel"});
  assert.ok(!x.world.science.settings.carryOn);
  assert.equal(x.world.advisorOrders.commitments.find(row=>row.domain==="ai").status,"active");
  assert.equal(x.calls,0);
  assert.equal(x.writes,2);
});

test("questions, quoted orders, ordinary life filing and other speakers stay outside local research",async()=>{
  const x=researchRoute();
  for(const words of ["Could I build an advanced AI for research?",'She said "Continue my research on Gears".',"Don't continue my research on Gears.", "Continue my research on Gears and buy a coat for £80."])
    await x.send(words);
  assert.equal(x.filed.length,4);
  await x.send("Continue my research on Gears",{threadId:"other"});
  assert.equal(x.calls,5);
  assert.equal(x.writes,0);
  for(const over of [{isSimulationBusy:()=>true},{isSharedMultiplayerSession:()=>true},{unseenEvents:{unseenFor:()=>new Set(["later"])}}]){
    const y=researchRoute(over);
    await y.send("Let my research team carry on with Gears.");
    assert.equal(y.writes,0);
  }
});

test("a delayed command cannot move into a new turn or restore an undone research mandate", async()=>{
  const x=researchRoute({readJson: async()=>({country:"P",gameDate:"2016-01-02",round:2})});
  await x.send("Let my research team carry on with Gears.");
  assert.equal(x.writes,0);
  const y=researchRoute();
  await y.send("Let my research team carry on with Gears.");
  assert.equal(y.world.advisorOrders.commitments.length,1);
  y.world=normalizeWorldState(undoRecordChange(y.world,"change-1").world);
  await y.send("Let my research team carry on with Gears.");
  assert.equal(y.writes,1);
  assert.ok(!y.world.advisorOrders?.commitments?.length);
  assert.ok(!y.world.science.settings.carryOn);
});

test("ordinary business replies cannot fund a company after a turn change or undo, even with the record checker on", async () => {
  for (const mode of ["turn", "undo", "same"]) for (const check of [false, true]) {
    let checkedScope;
    const x = route({
      buildAdvisorSystemPrompt: async () => ({ systemPrompt: "", filesRecords: true, actionContext: null,
        filingScope: recordCheckScope(x.game, x.world) }),
      autoRecordCheckOn: () => check, looksLikeAChange: () => true, spendsWithoutFiling: () => true,
      autoCheckRecords: (...args) => { checkedScope = args[4]; },
      fileHouseholdReply: async (text, options) => {
        if (options.guard && !await options.guard(x.world)) return text;
        const file = await filing.prepareHouseholdFiling(text, options, x.game);
        const result = file(x.world);
        x.world = result.world;
        return result.reply;
      },
    });
    x.world.character.businesses = [{ id: "c1", name: "Nova Ltd", account: true, bank: 0 }];
    x.answer = "[CHARACTER] business money | name: Nova Ltd | amount: 200 | from: him";
    x.during = () => {
      if (mode === "turn") x.game = { ...x.game, round: 2 };
      if (mode === "undo") x.world.recordChanges = [{ id: "earlier", undone: true, undoneAt: "today" }];
    };
    await x.send("I put £200 into Nova Ltd.");
    assert.equal(x.world.character.businesses[0].bank, mode === "same" ? 200 : 0);
    assert.equal(fortuneOf(x.world, "P1"), mode === "same" ? 2800 : 3000);
    if (check) assert.equal(recordCheckMatches(checkedScope, x.game, x.world), mode === "same");
  }
});

// BUGS.md B-51 (his own game, 2026-12-23): leaflets for a vote, told seventeen seconds into a time skip, counted for nothing.
const told = (over = {}) => {
  const x = route({
    buildAdvisorSystemPrompt: async () => ({ systemPrompt: "", filesRecords: true, actionContext: null, filingScope: recordCheckScope(x.game, x.world) }),
    isSimulationBusy: () => Boolean(x.busy), looksLikeAChange: () => false, spendsWithoutFiling: () => false,
    fileHouseholdReply: async (text, options) => {
      if (options.guard && !await options.guard(x.world)) return text;
      if (x.world.recordChanges?.some((entry) => entry.id === options.journalId)) return text;
      const out = (await filing.prepareHouseholdFiling(text, options, x.game))(x.world);
      x.world = { ...out.world, recordChanges: [...(out.world.recordChanges || []), { id: options.journalId }] };
      return out.reply;
    }, ...over,
  });
  x.world = { ...x.world, simulationHistory: [{ round: 1, fromDate: "2015-12-01", toDate: "2016-01-01", eventIds: ["e1"] }] };
  x.answer = "Hands full of leaflets.\n[CHARACTER] item add | name: Leaflets | price: 200";
  x.goOn = () => { x.game = { ...x.game, round: 2, gameDate: "2016-02-01" }; x.world = { ...x.world, simulationHistory: [{ round: 2, fromDate: "2016-01-01", toDate: "2016-02-01", eventIds: ["e2"] }, ...x.world.simulationHistory] }; };
  return x;
};
test("what he tells his Advisor while a time skip runs is filed when it is done, once; an undo still refuses it", async () => {
  const over = told();
  over.during = over.goOn;
  assert.equal(await over.send("I hand out leaflets."), "Hands full of leaflets.");
  assert.equal(fortuneOf(over.world, "P1"), 2800, "the reply came after the skip had ended");
  const back = told();
  back.during = () => { back.goOn(); back.world = { ...back.world, simulationHistory: back.world.simulationHistory.slice(0, 1) }; };
  assert.match(await back.send("I hand out leaflets."), /not saved/);
  assert.equal(fortuneOf(back.world, "P1"), 3000, "the turn he asked in is gone");
  const undone = told();
  undone.during = () => { undone.goOn(); undone.world = { ...undone.world, recordChanges: [{ id: "x", undone: true, undoneAt: "now" }] }; };
  await undone.send("I hand out leaflets.");
  assert.equal(fortuneOf(undone.world, "P1"), 3000);
});
test("a skip longer than the wait: he reads the reply, and its records are filed when it ends, or said not to be", async () => {
  for (const how of ["on", "back"]) {
    let turns = 0;
    const x = told({ idleForFiling: async () => { turns += 1; if (turns === 3) { x.goOn(); if (how === "back") x.world = { ...x.world, simulationHistory: x.world.simulationHistory.slice(0, 1) }; x.busy = false; } await new Promise((done) => setTimeout(done, 1)); return !x.busy; } });
    x.during = () => { x.busy = true; };
    assert.equal(await x.send("I hand out leaflets."), "Hands full of leaflets.\n\n(later)");
    assert.equal(fortuneOf(x.world, "P1"), 3000);
    await new Promise((done) => setTimeout(done, 40));
    assert.equal(fortuneOf(x.world, "P1"), how === "on" ? 2800 : 3000, how);
    if (how === "back") assert.match(x.world.recordChanges.at(-1).notes[0], /^Not saved, as the game went back: item add \| name: Leaflets/);
  }
});

// BUGS.md B-27 (2026-12-22): a move into a home he already has, through both ways a reply is filed. `kept`: a game that
// keeps his records, as every one-person game does; else the executor's steps, for a game that keeps none.
const homes = () => normalizeWorldState({
  countryStats: { P1: { customStats: { fortune: 3000 } } }, schedule: { settings: { home: "London" } },
  character: {
    places: [{ name: "Hackney flat", near: "London", lng: -0.055, lat: 51.545 }],
    possessions: [
      { id: "flat", name: "Hackney flat", category: "Properties", location: "Hackney flat" },
      { id: "old", name: "Camden house", category: "Properties", location: "Camden", home: true },
      { id: "his", name: "Marchbank Manor", category: "Properties", location: "Surrey", heldBy: "Julian Marchbank" },
    ],
  },
});
const moving = (kept, lines) => {
  const x = route(kept ? {
    buildAdvisorSystemPrompt: async () => ({ systemPrompt: "", filesRecords: true, actionContext: null }),
    fileHouseholdReply: async (text, options) => {
      const file = await filing.prepareHouseholdFiling(text, { ...options, proposalId: "m1" }, { country: "P1", gameDate: "2016-01-01", round: 1 });
      const out = file(x.world);
      x.world = normalizeWorldState(JSON.parse(JSON.stringify(out.world)));
      return out.reply;
    },
  } : {});
  x.world = homes();
  x.answer = ["The flat is ready.", "[RECORDS]", ...lines].join("\n");
  x.livesIn = () => [x.world.schedule.settings.home, ...x.world.character.possessions.filter((item) => item.home).map((item) => item.name)];
  return x;
};
const DIARY = "[SCHEDULE] home set | where: Hackney flat", SHEET = "[CHARACTER] item update | name: Hackney flat | home: yes";

test("he moves into a home he already has however he says it, on his diary and his sheet alike", async () => {
  for (const kept of [true, false]) for (const lines of [[DIARY], [SHEET], [SHEET, DIARY]]) for (const said of [
    "I move into the Hackney flat I already own today.", "I move to Hackney flat today.", "I'm moving into the Hackney flat.",
    "The Hackney flat is my home now.", "JAX, set the Hackney flat as my home.", "I move into the Hackney flat. What should I buy first?",
  ]) {
    const x = moving(kept, lines);
    await x.send(said);
    assert.deepEqual(x.livesIn(), ["Hackney flat", "Hackney flat"], `${said} ${lines} ${kept}`);
    assert.equal(fortuneOf(x.world, "P1"), 3000);
  }
  const x = moving(false, [DIARY]);
  assert.match(await x.send("I move into the Hackney flat I already own today."), /saved/);
  assert.equal(x.writes, 1);
  assert.deepEqual(undoRecordChange(x.world, "change-1").world.schedule.settings.home, "London");
});

test("asking about a move, or supposing one, never moves him; what he asked about waits for his do it", async () => {
  for (const kept of [true, false]) for (const lines of [[DIARY], [SHEET], ["[SCHEDULE] home set | where: Hackney"], ["[HOME] United States | in: New York"]]) for (const said of [
    "Could I move to another flat in Hackney?", "Could I move into the Hackney flat?", "Hey JAX. Could I move into the Hackney flat?",
    "What if I move into the Hackney flat?", "I don't move into the Hackney flat.", "How much is the Hackney flat worth?",
  ]) {
    // What is no question is the Advisor's to mark, where his records are kept (BUGS.md B-41).
    const x = moving(kept, kept && !said.endsWith("?") ? ["[ONLY ASKED]", ...lines] : lines);
    await x.send(said);
    assert.deepEqual(x.livesIn(), ["London", "Camden house"], `${said} ${lines} ${kept}`);
    if (kept) assert.deepEqual(x.world.advisorOrders.proposals.map((row) => [row.status, row.lines]), [["held", lines]]);
  }
  const x = moving(true, [SHEET]);
  assert.match(await x.send("Could I move into the Hackney flat?"), /Say "do it"/);
  const go = executeAdvisorCommand(x.world, "Do it", { player: "P1", date: "2016-01-01", round: 1, id: "go", chief: true });
  assert.deepEqual(go.fileLines, [SHEET]);
  const filed = (await filing.prepareHouseholdFiling(go.fileLines.join("\n"), { advisor: true }, { country: "P1", gameDate: "2016-01-01", round: 1 }))(go.world);
  assert.equal(filed.world.schedule.settings.home, "Hackney flat");
});

test("a move files nothing beside it, and never into a home that is not his", async () => {
  for (const [said, line] of [
    ["I move into Marchbank Manor.", "[CHARACTER] item update | name: Marchbank Manor | home: yes"],
    ["I move into the Hackney flat.", SHEET + " | value: 9000000"],
    ["I move into the Hackney flat.", "[CHARACTER] item update | name: Camden house | home: yes"],
    ["I move into the Hackney flat.", "[CHARACTER] item add | name: Hackney flat | home: yes"],
  ]) {
    const x = moving(false, [line]);
    await x.send(said);
    assert.equal(x.writes, 0, line);
  }
});

test("an answer cut off at its length files no half a line, and he is told", async()=>{
  const cut=(over={})=>{ const x=route({buildAdvisorSystemPrompt:async()=>({systemPrompt:"",filesRecords:true}),callAI:async(prompt,history,options)=>{ x.calls++; Object.assign(options.__metricsSink,{stoppedAtOutputLimit:over.cut!==false}); return over.answer; }}); return x; };
  const lamp="[CHARACTER] item add | name: Lamp | category: home | price: 10", half="[CHARACTER] item add | name: L";
  const x=cut({answer:`Both are yours.\n\n${lamp}\n${half}`}), said=await x.send("How is the flat looking?");
  assert.match(x.filed[0].text,/name: Lamp/);
  assert.doesNotMatch(x.filed[0].text,/name: L$/m);
  assert.match(said,/cut short/);
  const whole=cut({cut:false,answer:`Both are yours.\n\n${lamp}\n${half}`}), all=await whole.send("How is the flat looking?");
  assert.match(whole.filed[0].text,/name: L$/m);
  assert.doesNotMatch(all,/cut short/);
  const memory=cut({answer:"Fine, thank you.\nADVISOR_MEMORY: Likes na"}); memory.state.memory="Likes navy";
  assert.match(await memory.send("How is the flat looking?"),/Fine, thank you/);
  assert.equal(memory.state.memory,"Likes navy");
});
