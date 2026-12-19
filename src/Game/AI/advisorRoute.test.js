// Run the actual async sendMessage function body from the JSX module with a
// disposable game, mock transport and the production filing module when present.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { observeAdvisorCampaign } from "../../runtime/advisorCampaign.js";
import * as actions from "../../runtime/advisorActions.js";
import { executeAdvisorCommand } from "../../runtime/advisorCommands.js";
import * as filing from "./householdFiling.js";
import { recordCheckScope, recordCheckMatches } from "./recordCheckScope.js";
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
const code = section("const discussionReply =", "export async function sendAdvisorGroupMessage") +
  section("export async function sendMessage", '// "Check this message for records"');
const item = "[CHARACTER] item add | name: Navy suit | category: Wardrobe | slot: suit | price: 500 | wearing: yes";
const buy = "I buy the navy suit for £500 and wear it home.";
const yes = "It fits.\n[RECORDS]\n"+item+"\nADVISOR_MEMORY: Likes navy";

function route() {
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
    ...actions, observeAdvisorCampaign, recordCheckScope, recordCheckMatches, executeAdvisorCommand,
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
      return {systemPrompt:actions.actionDirective(steps),actionContext:!recipient && actionRequest && {world:x.world,game:x.game,steps}};
    },
    callAI:async (prompt,history,options)=>{
      x.calls++;
      x.options=options;
      options.onChunk?.("It","It");
      x.during?.();
      return x.answer;
    },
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
  const group=await x.group([{speakerId:"other",text:yes+"\n[ORDER] Buy shares"}]);
  assert.doesNotMatch(group[0].text,/CHARACTER|ORDER/);
  assert.equal(turn,null);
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
