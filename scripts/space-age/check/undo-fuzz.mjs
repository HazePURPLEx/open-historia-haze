// The same random plays, where each thing pressed or said is taken back: the world must be what it was, and of two things the first can go without the second.
//   UNDO=1 node scripts/space-age/check/undo-fuzz.mjs <first seed> <how many>
// Says nothing but a line of what was used when all is well; a line "seed N …" is a fault, and its world is kept in /tmp/fz/out. V=1 also counts what was refused.
// CO=<folder> runs it on another checkout. More: README.md here.
import { mkdirSync } from "node:fs"; mkdirSync("/tmp/fz/out", { recursive: true });
const R=(process.env.CO?process.env.CO+"/":new URL("../../../",import.meta.url).href)+"src/runtime/";
const {settleSpace}=await import(R+"space/program.js"); const {withOrders}=await import(R+"space/age/orders.js"); const {ageOf}=await import(R+"space/age/record.js");
const {TREE,withFound}=await import(R+"space/age/tree.js"); const {fortuneOf}=await import(R+"character.js"); const {addGameDays:add,diffGameDays:diff}=await import(R+"gameDates.js");
const {choicesOf,withChoice}=await import(R+"space/age/choices.js"); const {withAskAnswered}=await import(R+"space/age/asks.js"); const {asksOf}=await import(R+"space/age/./programmes.js");
const J=x=>JSON.stringify(x);const opt=async(p)=>{try{return await import(R+p)}catch{return {}}};
const LI=await import(R+"space/age/liss.js"),OT=await import(R+"space/age/others.js");
const G=await opt("space/age/governors.js"),GD=await opt("space/age/governed.js"),EC=await opt("space/age/economy.js"),PB=await opt("space/age/portBuilt.js"),BK=await opt("space/age/backers.js"),FA=await opt("space/age/factions.js"),TH=await opt("space/age/theirs.js"),ST=await opt("space/age/stopped.js"),{coloniesOf}=await import(R+"space/age/standing.js"),{LINES}=await import(R+"space/age/lines.js");
const WA=await opt("space/age/wares.js"),RL=await opt("space/age/relics.js"),SG=await opt("space/age/spareGoods.js"),CO=await opt("space/age/colony.js");
const actors = (his) => ({ byPolity: Object.fromEntries(["Brazil", "France", "Japan"].map((land) => { const name = his.includes(land) ? "Zed Smith" : `Somebody of ${land}`; return [land, { government: { headOfGovernment: name, headOfState: name, approval: 50, stability: 80 }, leader: { name, title: "President" }, parties: [] }]; })) });
const {withRecordChange,undoRecordChange}=await import(R+"recordChanges.js");const seenU={};const strip=v=>Array.isArray(v)?(v.length?v.map(strip):undefined):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,strip(x)]).filter(([,x])=>x!==undefined&&x!==""&&x!==null&&!(typeof x==="object"&&!Array.isArray(x)&&!Object.keys(x).length))):v;const clean=w=>{const {recordChanges,person,...x}=JSON.parse(J(w));return strip({...x,f:fortuneOf(w,HIM)})};let chain=[];
const tryUndo=(seed,was,now,label)=>{const kept=withRecordChange(was,now,{source:"You (Space)",date:"2030-01-01",round:1,player:HIM}),id=kept.recordChanges?.at(-1)?.id;if(J(was)===J(now))return;let u;try{u=undoRecordChange(kept,id)}catch(e){console.log("UNDO THREW",label,e.message);return}const d=diffAt(clean(was),clean(u?.world||u));const k=label.split("|")[0]+(/do: ([\w ]+)/.exec(label)?.[1]||"")+(/what: (\w+)/.exec(label)?.[1]||"");used["undone"]=(used["undone"]||0)+1;if(d.length&&!((seenU[k]=(seenU[k]||0)+1)>2))console.log(`seed ${seed} UNDO ${label} : ${u?.problem||""} ${d.length} differ ${d.slice(0,4).join(" ; ")}`)};
let prev=null;const two=(seed,was,now,label,redo)=>{const p=prev;prev={was,now,label,redo};if(!p||J(p.now)!==J(was)||!redo||J(was)===J(now))return;
 const a=withRecordChange(p.was,p.now,{source:"You (Space)",date:"2030-01-01",round:1,player:HIM}),ida=a.recordChanges.at(-1).id,rb=redo(a);if(!rb)return;const b=withRecordChange(a,rb,{source:"You (Space)",date:"2030-01-01",round:1,player:HIM});let u;try{u=undoRecordChange(b,ida)}catch(e){console.log("UNDO2 THREW",e.message);return}
 if(u?.problem||J(clean(u?.world||u))===J(clean(b))){used["2 refused"]=(used["2 refused"]||0)+1;return}const alone=redo(p.was);if(!alone)return;used["2 undone"]=(used["2 undone"]||0)+1;const d=diffAt(clean(alone),clean(u?.world||u));const K=x=>x.split("|")[0]+(/do: ([\w ]+)/.exec(x)?.[1]||"")+(/what: (\w+)/.exec(x)?.[1]||""),k="2"+K(p.label)+K(label);if(d.length){used["2 differ"]=(used["2 differ"]||0)+1;if((seenU[k]=(seenU[k]||0)+1)<2)console.log(`seed ${seed} UNDO-FIRST ${p.label} THEN ${label}: ${d.length} differ (alone | undone) ${d.slice(0,4).join(" ; ")}`)}};
const SPACE_ONLY=process.env.ONLY==="1";
const SR=await import(R+"space/age/stars.js"),FAR=SR.worldsRound("tau-ceti").find(x=>["green","sea","rock"].includes(x.kind))?.key||SR.worldsRound("tau-ceti")[0].key;console.log("far",FAR);
const HIM="Zed Smith",[s0,n]=process.argv.slice(2).map(Number); 
import {createHash} from "node:crypto";const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const diffAt=(a,b,p="")=>{if(J(a)===J(b))return[];if(a&&b&&typeof a==="object"&&typeof b==="object"){return[...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>diffAt(a[k],b[k],p+"."+k))}return[`${p}: ${J(a)?.slice(0,90)} | ${J(b)?.slice(0,90)}`]};
const COUNTRIES=["United Kingdom","France","China","India","Germany","Japan","Brazil"].map(x=>[x,x]);
const used={},refused={};
for(let seed=s0;seed<s0+n;seed++){const r=rng(seed),pick=a=>a[Math.floor(r()*a.length)],int=(a,b)=>a+Math.floor(r()*(b-a+1));
 let on=add("2024-01-01",int(0,3000)); const level=pick([2,3,4,5,6,7,8,9,10,10]),rich=pick([3e6,2e8,5e10,4e13,4e13,4e13,4e14]);
 const names=TREE.filter(t=>t.level<=level||r()<0.25||["Orbital Dock","Domes"].includes(t.name)).map(t=>t.name);
 let w={politicalActors:actors(r()<.6?["Brazil","France"]:[]),person:{name:HIM,home:"United Kingdom",stats:[{key:"fortune",label:"Fortune",kind:"currency",decimals:2,minimum:0}],values:{fortune:rich}},circle:{people:[{id:"mia",name:"Mia Reed",group:"people",stage:"dating",born:"1994-04-05"},{id:"sam",name:"Sam Hart",group:"people",stage:"met",born:"1950-01-01"},{id:"ana",name:"Ana Cole",group:"people",stage:"met",born:"1991-04-05"}]},character:{born:"1990-01-01",settings:{fortuneStat:"fortune"}},science:{discoveries:["Rocketry","Life Support"].map(name=>({name,date:"2020-01-01"}))},hisSpace:{on,site:{name:"Unst",lng:0,lat:60,own:true},bases:[["moon","Halley"],["mars","Ares"],["venus","Hesper"],["mercury","Kraken"]].filter((_,i)=>i===0||r()<.7).map(([place,name],i)=>({id:"base-"+(i+1),name,place,site:"",left:add(on,-300),since:add(on,-100),people:pick([4,20,200,3000,60000]),engine:"rocket",adds:[]}))}};
 try{w=withFound(w,names,add(on,-50))}catch(e){console.log(seed,"withFound",e.message);continue}
 if(w.world)w=w.world;
 if(level>3&&r()<.8)w={...w,hisSpace:{...w.hisSpace,age:{...w.hisSpace.age,on,fleets:[{id:"fleet-1",name:"First Fleet",ships:{freighter:int(1,6),scout:int(0,2),builder:int(0,4)},at:"earth",since:on},{id:"fleet-2",name:"Second Fleet",ships:{cruiser:int(1,6),ark:int(0,2)},at:"earth",since:on}],colonies:[...(w.hisSpace.age.colonies||[]),...(r()<.7?[{id:"colony-9",name:"Tarn",place:FAR,people:pick([50,5000,80000]),since:add(on,-90)}]:[])]}}};
 const log=[]; const say=(text)=>{const d=withOrders(w,HIM,text,{date:on,round:1},{countries:COUNTRIES});const a=d.answers[0],k=text.split("|")[0].slice(8).trim()+(/what: (\w+)/.exec(text)?.[1]?" "+/what: (\w+)/.exec(text)[1]:"")+(/do: ([\w ]+)/.exec(text)?.[1]||"");(a.done?used:refused)[k]=((a.done?used:refused)[k]||0)+1;if(!a.done)refused[k+" e.g."]=a.says;log.push(on+" "+text+" => "+a.says);if(process.env.UNDO&&a.done)tryUndo(seed,w,d.world,text);w=d.world};
 const doit=(label,fn)=>{let d;try{d=fn()}catch(e){throw e}if(!d)return;const ok=!d.problem&&d.world;(ok?used:refused)["* "+label]=((ok?used:refused)["* "+label]||0)+1;if(!ok)refused["* "+label+" e.g."]=d.problem;log.push(on+" * "+label+" => "+(ok?"done":d.problem));if(ok){if(process.env.UNDO)tryUndo(seed,w,d.world,"* "+label);w=d.world}};
 const when=()=>({date:on,round:1}),posts=()=>{const p=[...new Set(coloniesOf(w,on).map(c=>c.place))];return[...p,"s:sun","r"+(GD.chainOf?.("mars")[2]||"r0").slice(1)]};
 const relicStar=()=>RL.relicPlaces(w,on)[0];
 // (The rare goods: he is given some of each now and then, so that all of them are used.)
 const rare=[()=>doit("rare goods in store",()=>({world:{...w,hisSpace:{...w.hisSpace,age:{...ageOf(w),wares:{seeds:9,crystals:9,feast:4,fuel:7}}}}})),
  ()=>doit("seeds",()=>WA.withSown(w,pick(["mars","venus"]),int(1,5),when())),()=>doit("crystal works",()=>{const h=WA.holesNear(w);return h.length?WA.withCrystalWorks(w,HIM,pick(h).hole.key,when()):null}),
  ()=>doit("crystals",()=>WA.withCrystals(w,HIM,int(1,4),when())),()=>doit("chart",()=>RL.withChart(w,HIM,when())),
  ()=>doit("people at relics",()=>{const x=relicStar();return x?{world:CO.withColony(w,{name:"Digs",place:x.place,people:400},on).world}:null}),
  ()=>doit("relic sold",()=>{const x=RL.relicsOf(w)[0];return x?RL.withRelicSold(w,HIM,x.id,RL.bidsFor(w,x.id,on)[0]?.key,when()):null}),
  ()=>doit("make",()=>SG.withMade(w,pick(["feast","fuel"]),int(1,3),when())),()=>doit("feast",()=>{const f=TH.factionsOf(w);return f.length?SG.withFeast(w,pick(f).id,when()):null}),
  ()=>doit("fuel sold",()=>SG.withFuelSold(w,pick(["Japan","India","China","France"]),when())),()=>doit("fuel stopped",()=>{const f=SG.fuelBuyers(w,on);return f.length?SG.withFuelStopped(w,pick(f).country,when()):null})];
 // (The Liss: met now and then before their time, so that dealing with them is used.)
 const liss=()=>{if(!OT.hasMet(w,"liss",on))w=OT.withKnown(w,"liss","met",on)},goods=()=>pick(["people","building","ships"]);
 const theirs=[()=>doit("liss trade",()=>{liss();return LI.withLissTrade(w,HIM,{want:goods(),give:goods()},when())}),()=>doit("liss present",()=>{liss();return LI.withLissPresent(w,HIM,when())}),()=>doit("liss treaty",()=>{liss();return LI.withLissTreaty(w,when())}),()=>doit("liss end",()=>LI.withoutLissTreaty(w,when()))];
 const more=[...rare,...theirs,()=>doit("governor",()=>{const key=pick(posts()),all=G.whoCanGovern(w,key,on);return G.withGovernor(w,key,r()<.15?"":r()<.3||!all.length?"robots":pick(all).id,when())}),
  ()=>doit("rule",()=>G.withRule(w,pick(posts()),{mode:pick(["auto","auto","help","hand",null]),goal:pick(GD.GOALS.map(g=>g.key)),spend:pick([null,1e6,1e9,1e12]),more:pick([null,2,10])},when())),
  ()=>doit("route",()=>EC.withRoute(w,{from:pick(["sun","tau-ceti","proxima",...coloniesOf(w,on).map(c=>EC.starAt(c.place))]),to:pick(["sun",...coloniesOf(w,on).map(c=>EC.starAt(c.place))]),line:pick(LINES).key},on)),
  ()=>doit("close route",()=>{const x=EC.routesOf(w);return x.length?EC.withoutRoute(w,pick(x).id):null}),
  ()=>doit("port",()=>PB.withPort(w,HIM,pick([{name:"Lisbon",lng:-9.14,lat:38.7,country:"Portugal"},{name:"Osaka",lng:135.5,lat:34.7,country:"Japan"}]),when())),
  ()=>doit("backer",()=>BK.withBacker(w,HIM,pick(["Brazil","France","Japan"]),pick(["people","works"]),when())),
  ()=>doit("faction answer",()=>{const f=TH.factionsOf(w);return f.length?FA.withFactionAnswer(w,HIM,pick(f).id,pick(["give","trade","no"]),when()):null}),
  ()=>doit("faction gift",()=>{const f=TH.factionsOf(w);return f.length?FA.withGift(w,HIM,pick(f).id,when()):null}),
  ()=>doit("win back",()=>{const f=TH.factionsOf(w).filter(x=>x.left);return f.length?FA.withWonBack(w,HIM,pick(f).id,when()):null})];
 const homes=()=>["Halley","Ares","Hesper","Kraken","Tarn"],fl=()=>ageOf(w).fleets.map(f=>f.name);
 const acts=[()=>`research | tech: ${pick(TREE).name}`,()=>`research | tech: ${pick(TREE).name} | spend: ${pick(["little","normal","full","stopped","full"])}`,
  ()=>`build | what: ${pick(["Freighter","Builder","Cruiser","Ark","Scout","Flagship"])} | count: ${int(1,6)}`,()=>`build | what: ${pick(["Homes","Farm","Water","Power","Works","Mine","Laboratory","Air works","Port","Shipyard","Park","Garrison"])} | where: ${pick(homes())} | count: ${int(1,4)}`,
  ()=>`build | what: ${pick(["gate","door"])} | where: ${pick(["sun","Tau Ceti","the centre"])}`,()=>`settle | world: ${pick(["Mars","Venus","The Moon","Jupiter","Proxima Centauri","Tau Ceti","Sirius"])}`,
  ()=>`people | to: ${pick(homes())} | count: ${int(5,60)}`,()=>`run by | what: ${pick(homes())} | who: robots`,()=>`calling | colony: ${pick(homes())} | for: ${pick(["factory","farm","science","fortress","paradise","trade"])}`,
  ()=>`sell | to: ${pick(COUNTRIES)[0]} | what: ${pick(["power","metal"])} | count: ${int(1,5)}`,()=>`spread | towards: ${pick(["everywhere","stop","the centre"])}`,
  ()=>`green | world: ${pick(["Mars","Venus"])}`,...["go","trade","trade","guard","carry people","stand over","carry help","come home","make green","fight"].map(d=>()=>`fleet | name: ${pick(fl())||"First Fleet"} | do: ${d} | from: ${pick(["earth",...homes()])} | to: ${d==="stand over"||d==="carry help"?pick(COUNTRIES)[0]:pick([...homes(),"Mars","Jupiter","Tau Ceti"])}${d==="stand over"?" | war: yes":""}`),
  ()=>`split | fleet: ${pick(fl())||"First Fleet"} | ships: 1 Freighter`];
 const cuts=pick([[1],[7],[30],[17,3,90],[31,28,1,365]]); let bad=false;
 say("[SPACE] build | what: Freighter | count: 3");say("[SPACE] build | what: "+pick(["Ark","Builder","Cruiser","Scout"])+" | count: 4");for(const h of homes())if(r()<.7)say(`[SPACE] build | what: ${pick(["Homes","Farm","Power","Water"])} | where: ${h} | count: 2`);
 const steps=int(2,5);for(let step=0;step<steps&&!bad;step++){
  for(let i=0,m=int(5,14);i<m;i++){try{if(r()<.35)pick(more)();else say("[SPACE] "+pick(acts)())}catch(e){console.log(`seed ${seed} ORDER THREW ${e.message} ${log.at(-1)}`,e.stack.split("\n")[1]);bad=true}}
  for(const c of choicesOf(w).open.slice(0,2))if(r()<.6&&c.finds){const d=withChoice(w,HIM,c.id,pick([...c.finds,""]),{date:on,round:1});if(!d.problem&&d.world)w=d.world}
  for(const c of asksOf(w).slice(0,2))if(r()<.6){const d=withAskAnswered(w,HIM,c.id,pick(["sell","give","no"]),{date:on,round:1});if(!d.problem&&d.world)w=d.world}
  const end=add(on,pick(cuts[0]===1?[30,61,91,200]:[30,31,91,365,365*3,3653])),T0=Date.now(); let end2=end;const before=J(w); let once,cut=w,at=on;
  const frozen=J(w); try{end2=end;const run=SPACE_ONLY?(x,a,b)=>{const d=ST.settleSpaceOnly(x,HIM,a,b,{round:1});return d}:(x,a,b)=>({...settleSpace(x,HIM,a,b,{round:1}),to:b});{const d=run(w,on,end);once=d.world;end2=d.to}if(J(w)!==frozen){console.log(`seed ${seed} INPUT WORLD CHANGED by skip`);bad=true}
   let i=0;while(at<end2&&!process.env.UNDO){const d=add(at,Math.min(cuts[i++%cuts.length],diff(at,end2)));const x=run(cut,at,d);cut=x.world;if(x.to<=at){throw Error("no way on from "+at)}at=x.to}}catch(e){console.log(`seed ${seed} SKIP THREW ${e.message}`,e.stack.split("\n")[1]);bad=true;break}
  const ms=Date.now()-T0;if(ms>8000)console.log(`seed ${seed} slow ${ms} ms for ${on}..${end} cuts ${cuts}`);const A=JSON.parse(J(once.hisSpace)),B=JSON.parse(J(cut.hisSpace));if(fortuneOf(w,HIM)>1e13){delete A.age.pence;delete B.age.pence}const d=diffAt(A,B),fa=fortuneOf(once,HIM),fb=fortuneOf(cut,HIM);
  if(!process.env.UNDO&&(d.length||Math.abs(fa-fb)>Math.max(1,1e-8*Math.abs(fa)))){bad=true;(await import("node:fs")).writeFileSync(`/tmp/fz/out/w-${SPACE_ONLY?1:0}-${seed}.json`,J({w,on,end:end2,cuts}));console.log(`seed ${seed} step ${step} ${on}..${end} cuts ${cuts} rich ${rich}: ${d.length} differ; money ${fa} | ${fb}\n   `+d.slice(0,5).join("\n   ")+"\n   "+log.slice(-4).join("\n   "))}
  if(!Number.isFinite(fa)||fa<0){console.log(`seed ${seed} money ${fa}`);bad=true}
  w=JSON.parse(J(once));on=end2}
}
console.log("used",J(used));if(process.env.V)console.log("refused",J(refused));
