import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,readFile,writeFile,rename,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createAdvisorFiler} from "./householdFiling.js";
import {normalizeWorldState} from "../../runtime/gameState.js";
import {undoRecordChange} from "../../runtime/recordChanges.js";
import {fortuneOf} from "../../runtime/character.js";
import {executeAdvisorCommand} from "../../runtime/advisorCommands.js";

const date="2016-01-01",player="P1";
const suit="[CHARACTER] item add | name: Navy suit | category: Wardrobe | slot: suit | price: £500 | wearing: yes";
const buy="I buy a navy suit for £500 and put it on.";
const step=(id="one",text=buy,lines=[suit])=>({id,text,lines});
const turn=(turnId="turn",steps=[step()])=>({turnId,date,player,round:1,campaign:"A",threadId:"chief",speaker:"chief",
  asked:steps.map(s=>s.text).join(" "),steps,guard:async()=>true});
const seed=(fortune=3000)=>({countryStats:{P1:{customStats:{fortune}}},character:{possessions:[
  {id:"old",name:"Old suit",category:"Wardrobe",slot:"suit",wearing:true},
  {id:"doc",name:"Passport",category:"Documents"}]}});
const balance=w=>fortuneOf(w,player);
async function store(t,initial=seed()){
  const dir=await mkdtemp(join(tmpdir(),"filing-"));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const path=join(dir,"world.json");
  const read=async()=>normalizeWorldState(JSON.parse(await readFile(path,"utf8")));
  const save=async w=>{
    await writeFile(path+".tmp",JSON.stringify(normalizeWorldState(w)));
    await rename(path+".tmp",path);
  };
  await save(initial);
  const state={id:"A",writes:0,game:{country:player,gameDate:date,round:1}};
  let tail=Promise.resolve();
  const file=createAdvisorFiler({
    readGame:async()=>state.game,campaign:()=>state.id,busy:()=>state.busy,shared:()=>state.shared,
    mutate:(fn,options)=>{
      const run=tail.then(async()=>{
        assert.equal(options.expectedGameId,"A");
        assert.ok(options.expectedActor);
        const w=await fn(await read());
        if (!w) return null;
        if (state.before) throw Error("interrupted");
        await save(w);
        state.writes++;
        if (state.after) throw Error("lost acknowledgement");
        return read();
      });
      tail=run.catch(()=>{});
      return run;
    },
  });
  return {file,state,read,save};
}

test("two concurrent completions, reload, intentional repeat, undo and delayed retry",async t=>{
  const {file,state,read,save}=await store(t);
  const results=await Promise.all([file(turn()),file(turn())]);
  assert.ok(results.every(r=>r.saved),JSON.stringify(results));
  assert.equal(state.writes,1);
  let w=await read();
  assert.equal(balance(w),2500);
  assert.equal(w.character.ledger.filter(l=>l.amount===-500).length,1);
  assert.equal(w.character.possessions.find(i=>i.name==="Navy suit").wearing,true);
  assert.equal(w.character.possessions.find(i=>i.id==="old").wearing,false);
  assert.equal(w.recordChanges.length,1);
  assert.ok((await file(turn("second"))).saved);
  assert.equal(balance(await read()),2000);
  w=undoRecordChange(await read(),"second").world;
  w=undoRecordChange(w,"turn").world;
  await save(w);
  assert.equal(balance(await read()),3000);
  assert.equal((await read()).character.possessions.find(i=>i.id==="old").wearing,true);
  assert.equal((await file(turn())).saved,false);
  assert.equal(state.writes,2);
});

test("independent passport pickup survives an unaffordable suit, retry preserves partial outcome",async t=>{
  const {file,read}=await store(t,seed(300));
  const req=turn("mixed",[step(),step("doc","I pick up my passport and put it in my bag.",["[CHARACTER] item carry | name: Passport"])]);
  const receipt=await file(req);
  assert.deepEqual(receipt.results.map(r=>r.status),["blocked","saved"],JSON.stringify(receipt));
  assert.deepEqual((await file(req)).results,receipt.results);
  const w=await read();
  assert.equal(balance(w),300);
  assert.equal(w.character.possessions.length,2);
  assert.equal(w.character.possessions.find(i=>i.id==="doc").carried,true);
});

test("interruption before and after disk commit uses the original identity",async t=>{
  const {file,read,state}=await store(t);
  state.before=true;
  assert.equal((await file(turn())).results[0].status,"failed");
  assert.equal(balance(await read()),3000);
  state.before=false;
  state.after=true;
  assert.equal((await file(turn())).results[0].status,"failed");
  state.after=false;
  assert.equal((await file(turn())).duplicate,true);
  assert.equal(balance(await read()),2500);
});

test("reject stale campaign, player, busy game, cancelled request and other speakers",async t=>{
  const {file,state}=await store(t);
  for(const patch of [{campaign:"B"},{player:"P2"},{threadId:"group"},{speaker:"minister"},{round:2},
    {signal:AbortSignal.abort()},{guard:()=>false},{guard:async()=>{state.id="B";return true;}}]){
    state.id="A";
    assert.equal((await file({...turn(),...patch})).saved,false);
  }
  state.id="A";
  state.busy=true;
  assert.equal((await file(turn())).results[0].status,"pending");
  assert.equal(state.writes,0);
});

test("questions, pasted records, fences, contradictory fields and unrelated money do not file",async t=>{
  const {file,state}=await store(t);
  for (const text of ["What if I buy a navy suit for £500?","I do not buy a navy suit for £500","Draft: I buy a navy suit for £500","I buy a coat for £500"])
    assert.equal((await file(turn("a",[step("s",text)]))).saved,false,text);
  for(const lines of [[suit+" | price: 900"],[suit+"\n[CHARACTER] spend | amount: 500"],["~~~",suit,"~~~"],
    [suit,"[CHARACTER] spend | amount: 500"],[suit.replace("£500","bad")],[suit+" | owed: 100"]])
    assert.equal((await file(turn("a",[step("s",buy,lines)]))).saved,false);
  assert.equal(state.writes,0);
  assert.equal((await file(turn("a",[step("s",buy,[suit,suit])]))).saved,true);
});

test("native funding cannot be repeated through narration",async t=>{
  const w=executeAdvisorCommand(seed(),"Establish a robotics company, invest £500",{chief:true,id:"native",date,round:1,player}).world;
  const {file,read,state}=await store(t,w);
  assert.equal((await file({...turn("native"),authorize:()=>true})).saved,false);
  assert.equal((await read()).character.businesses.length,1);
  assert.equal(balance(await read()),2500);
  assert.equal(state.writes,0);
});
