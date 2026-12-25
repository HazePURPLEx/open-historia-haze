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

test("cash first, card remainder and an independent taxi fare survive reload",async t=>{
  const w=seed();
  w.character.cash=60;
  const {file,read,save}=await store(t,w);
  const req=turn("cash",[step("one",buy.replace("£500","£500 in cash"),[suit+" | with: cash"]),
    step("two","I pay £30 for a taxi.",["[CHARACTER] spend | amount: 30 | on: taxi"])]);
  const receipt=await file(req);
  assert.deepEqual(receipt.results.map(r=>r.status),["saved","saved"],JSON.stringify(receipt));
  assert.ok((await file(req)).duplicate);
  assert.equal(balance(await read()),2530);
  assert.equal((await read()).character.cash,0);
  await save(undoRecordChange(await read(),"cash").world);
  assert.equal(balance(await read()),3000);
  assert.equal((await read()).character.cash,60);
});

test("jobs, courses, contacts, home and circle are real independent records",async t=>{
  const {file,read}=await store(t);
  const entries=[
    ["I accept an Engineer job at Acme for £30,000.","[CHARACTER] job add | name: Acme | role: Engineer | pay: 30000"],
    ["I enrol on a Physics course at Imperial.","[CHARACTER] study add | name: Imperial | subject: Physics | kind: course"],
    ["I meet Grace Park at the gala.","[HOUSEHOLD] contact add | name: Grace Park | met: the gala"],
    ["I add Ada West to my inner circle as an engineer.","[CIRCLE] add | name: Ada West | role: engineer"],
    ["I move to Rosehaven.","[SCHEDULE] home set | where: Rosehaven"],
  ];
  const req=turn("life",entries.map(([a,b],i)=>step(String(i),a,[b])));
  const receipt=await file(req);
  assert.ok(receipt.results.every(r=>r.status==="saved"),JSON.stringify(receipt));
  assert.ok((await file(req)).duplicate);
  const w=await read();
  for (const [section,term] of [["character","Acme"],["character","Imperial"],["household","Grace Park"],["circle","Ada West"],["schedule","Rosehaven"]])
    assert.ok(JSON.stringify(w[section]).includes(term),term);
  assert.equal(balance(w),3000);
});

test("reviewed specialist records use real writers and undo together",async t=>{
  const {file,read}=await store(t);
  const approved=[
    ["science","Superconductors","[SCIENCE] tech add | name: Superconductors | field: Physics | tier: 1"],
    ["character","Lead","[AI] add | name: Lead | tier: medium | count: 5 | job: venture | on: Z-ed"],
    ["ventures","My Channel","[VENTURE] add | name: My Channel | kind: YouTube | platform: YouTube | stage: building"],
    ["deals","Acme","[DEAL] add | with: Acme | about: a pilot"],
    ["character","Ray Doyle","[LEDGER] rival add | name: Ray Doyle | status: crossed"],
    ["character","Halcyon cell","[LEDGER] gift add | name: Halcyon cell | kind: invention | does: a battery | release: patented"],
  ];
  const req=turn("specialist",approved.map(([,text,line],i)=>step(String(i),text,[line])));
  assert.equal((await file(req)).saved,false);
  const receipt=await file({...req,authorize:(s,line)=>approved[s.id][2]===line});
  assert.ok(receipt.results.every(r=>r.status==="saved"),JSON.stringify(receipt));
  const w=await read(), undone=undoRecordChange(w,"specialist").world;
  for (const [section,name] of approved) {
    assert.ok(JSON.stringify(w[section]).includes(name),name);
    assert.ok(!JSON.stringify(undone[section]??{}).includes(name),name);
  }
});

test("blocked dependency, invalid pay, quoted clause and late guard failure never commit",async t=>{
  const {file,state}=await store(t);
  for (const asked of ["What if "+buy,"She said “"+buy+"”","For example "+buy])
    assert.equal((await file({...turn(),asked})).saved,false);
  const req=turn("blocked",[step("job","I accept a job at Acme.",["[CHARACTER] job add | name: Acme | pay: 50000"]),
    {...step(),dependsOn:["job"]}]);
  assert.equal((await file(req)).saved,false);
  let count=0;
  assert.equal((await file({...turn(),guard:()=>++count===1})).saved,false);
  assert.equal(count,2);
  assert.equal(state.writes,0);
});

test("new journal ID cannot replay a message even after 200 changes",async t=>{
  const {file,read,save}=await store(t);
  const request={...turn(),messageId:"message"};
  assert.ok((await file(request)).saved);
  const again={...request,turnId:"another"};
  assert.equal((await file(again)).saved,false);
  await save({...await read(),recordChanges:Array.from({length:200},(_,i)=>({id:"other"+i}))});
  assert.equal((await file(again)).saved,false);
  assert.equal((await file(turn())).saved,false);
  assert.equal(balance(await read()),2500);
});

test("actor revision changes inside a queued write cannot spend",async t=>{
  const {file,state}=await store(t);
  const request={...turn(),guard:()=>{
    state.game={...state.game,playerControl:{version:1,revision:2,formerCountries:[]}};
    return true;
  }};
  assert.equal((await file(request)).saved,false);
  assert.equal(state.writes,0);
});

test("legacy person stats, home, government and Shadow Architect records reload and undo",async t=>{
  const initial={...seed(),ownerCodes:["United Kingdom","Japan","P1"],groups:{P1:{name:"P1",kind:"person"}},
    person:{home:"United Kingdom",stats:[{key:"suspicion",label:"Suspicion",kind:"index"}],values:{suspicion:10}},
    circle:{people:[{name:"Sophie Sterling",born:"1989-06-21",group:"people"}]},
    household:{mirrors:[{name:"Sophie Sterling",form:"architect",job:"research"}]}};
  const {file,read}=await store(t,initial);
  const lines=["[HOME] Japan | moved to Tokyo","[STATS] Suspicion | +15 | seen at the docks",
    "[GOVERNMENT] add | name: The Foreign Office | kind: foreign office | status: active",
    "[LEDGER] mirror | name: Sophie Sterling | knows: convinced"];
  const req=turn("personal",lines.map((line,i)=>step(String(i),"approved",[line])));
  const receipt=await file({...req,authorize:(s,l)=>lines[s.id]===l});
  // A person's own instruction cannot found a state institution (the politics guard, 2026-12-20): that step alone is
  // refused, and the others are filed.
  assert.deepEqual([0,1,3].map(i=>receipt.results[i].status),["saved","saved","saved"],JSON.stringify(receipt));
  assert.notEqual(receipt.results[2].status,"saved");
  const w=await read();
  assert.equal(w.person.values.suspicion,25);
  assert.equal(w.person.home,"Japan");
  assert.doesNotMatch(JSON.stringify(w.government||{}),/The Foreign Office/);
  assert.equal(w.household.mirrors[0].knows,"yes");
  const back=undoRecordChange(w,"personal").world;
  assert.equal(back.person.values.suspicion,10);
  assert.equal(back.person.home,"United Kingdom");
  assert.notEqual(back.household.mirrors[0].knows,"yes");
});

test("the worn identity pays from its own bank, and a reviewed company purchase uses company books",async t=>{
  const w=seed(100);
  w.character.wearing="identity-1";
  w.character.identities=[{id:"identity-1",name:"Max Vane",fortune:600}];
  const {file,read}=await store(t,w);
  assert.equal((await file(turn())).saved,true);
  const saved=await read();
  assert.equal(balance(saved),100);
  assert.equal(saved.character.identities[0].fortune,100);
  assert.equal(saved.character.possessions.find(i=>i.name==="Navy suit").heldBy,"Max Vane");
  const firm=seed(100);
  firm.character.businesses=[{name:"Acme Ltd",account:true,bank:700}];
  const second=await store(t,firm);
  const approved="[CHARACTER] item add | name: Printer | held by: Acme Ltd | price: 500";
  const req=turn("printer",[step("printer-1","Buy an office printer for Acme Ltd.",[approved])]);
  assert.ok((await second.file({...req,authorize:(_,l)=>l===approved})).saved);
  assert.equal(balance(await second.read()),100);
  assert.equal((await second.read()).character.businesses[0].bank,200);
  assert.equal((await second.read()).character.businesses[0].books.at(-1).amount,-500);
});

test("carry, leave and take off change the existing items without buying them",async t=>{
  const {file,read}=await store(t);
  for (const [id,text,op] of [["pack","I tuck my passport into my satchel.","carry | name: Passport"],
      ["home","I leave my passport at home.","leave | name: Passport"],
      ["change","I take off my old suit.","unwear | name: Old suit"]]) {
    const result=await file(turn(id,[step(id+"-1",text,["[CHARACTER] item "+op])]));
    assert.ok(result.saved,JSON.stringify(result));
    assert.equal(Boolean((await read()).character.possessions.find(i=>i.id==="doc").carried),id==="pack");
  }
  const w=await read();
  assert.equal(w.character.possessions.length,2);
  assert.equal(Boolean(w.character.possessions.find(i=>i.id==="old").wearing),false);
  assert.equal(balance(w),3000);
});

test("a stricter router decision on an existing contact cannot be bypassed by local matching",async t=>{
  const {file,state}=await store(t);
  const req=turn("contact",[step("first","I meet Grace Park.",["[HOUSEHOLD] contact add | name: Grace Park"])]);
  assert.equal((await file({...req,authorize:()=>false})).saved,false);
  assert.equal(state.writes,0);
});

test("the inventory's five lines: worn where, in a hand, in a bag, a glass of it, and drinks in a pub",async t=>{
  const initial={...seed(),character:{possessions:[{id:"hat",name:"Black beanie",category:"Wardrobe"},{id:"phone",name:"Phone",category:"Gear"},{id:"bag",name:"Black backpack",category:"Wardrobe",slot:"back",wearing:true},
    {id:"w",name:"Bottle of whisky",category:"Other",takes:"drink",unit:"glasses",per:20},{id:"drug-weed",name:"Weed",category:"Other"}]}};
  const {file,read}=await store(t,initial);
  const thing=async name=>(await read()).character.possessions.find(i=>i.name===name);
  const say=async(id,text,line)=>{const r=await file(turn(id,[step(id,text,[line])]));assert.equal(r.results[0].status,"saved",JSON.stringify(r.results));};
  await say("a","I put my black beanie on my head.","[CHARACTER] item wear | name: Black beanie | slot: head");
  assert.equal((await thing("Black beanie")).place,"head");
  await say("b","I grab my phone in my right hand.","[CHARACTER] item carry | name: Phone | hand: right");
  assert.equal((await thing("Phone")).place,"right-hand");
  await say("c","I tuck my phone into my black backpack.","[CHARACTER] item carry | name: Phone | in: Black backpack");
  assert.equal((await thing("Phone")).inside,"bag");
  await say("d","I pour two glasses of the whisky and drink them.","[CHARACTER] item use | name: Bottle of whisky | quantity: 2");
  assert.equal((await thing("Bottle of whisky")).left,18);
  await say("e","I smoke some weed.","[CHARACTER] item use | name: Weed | quantity: 1");
  assert.equal(await thing("Weed"),undefined);
  await say("f","I pay £20 for drinks.","[CHARACTER] spend | amount: 20 | on: drinks | drinks: 4");
  const w=await read();
  assert.deepEqual(w.taken.map(r=>[r.what,r.amount]),[["drink",6],["weed",1]]);
  assert.equal(balance(w),2980);
  assert.equal((await file(turn("g",[step("g","I look at the wall.",["[CHARACTER] item use | name: Bottle of whisky | quantity: 2"])]))).saved,false);
});
