// Synthetic, disposable save only. Run from the repository root with Node.
// Pass "join", "pass" or "unrecruited" to change one choice or fact.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import JSZip from "jszip";
import {normalizeWorldState} from "../../src/runtime/gameState.js";
import {normalizeCircle} from "../../src/runtime/circle.js";
import {normalizeHousehold} from "../../src/runtime/household.js";
import {settleMirrors,mirrorsBlock} from "../../src/runtime/mirrors.js";
import {issuePath,briefFor} from "../../src/runtime/pathOrders.js";
import {settleCults} from "../../src/runtime/threeForms.js";
import {executeAdvisorCommand} from "../../src/runtime/advisorCommands.js";
import {settleCommitments} from "../../src/runtime/commitments.js";
import {settleSchedule} from "../../src/runtime/schedule.js";
import {personalAction} from "../../src/runtime/personalLife.js";
import {withRegistry} from "../../src/runtime/marketRegistry.js";
import {addGameDays} from "../../src/runtime/gameDates.js";
import {run} from "../stress/delegationStress.mjs";

const zip=await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip",import.meta.url)));
const scenario=JSON.parse(await zip.file("scenario.json").async("string")).data;
const day=n=>addGameDays(scenario.game.gameDate,n);
const choice=process.argv[2];
const player="P1";
function start(recruit){
  const w=normalizeWorldState(structuredClone(scenario.world));
  w.character.born="1997-03-19";
  if(recruit) for(const m of w.household.mirrors) Object.assign(m,{back:true,knows:"yes",since:day(0)});
  w.character.turf=[{id:"lab",name:"Assembly plant",kind:"factory",status:"held"}];
  w.phone={threads:[]};
  w.circle=normalizeCircle({...w.circle,people:[...w.circle.people,
    {id:"ally",name:"Lee Park",born:"1987-02-01",group:"secret",deal:"Introductions"},
    {id:"partner",name:"Rae Bell",born:"1991-06-12",stage:"girlfriend",standing:"close"}]});
  w.household=normalizeHousehold({...w.household,profiles:[...w.household.profiles,{name:"Rae Bell",likes:"Travel"}]});
  const enterprise=withRegistry({version:1,player,date:day(0),firms:[],receipts:[],market:[]},{date:day(0),seed:"demo"});
  w.ventures={...w.ventures,enterprise};
  const target=enterprise.registry.issuers.find(i=>!i.model).name;
  const ordered=executeAdvisorCommand(w,"Keep my evenings free for family",{id:"evenings",chief:true,player,date:day(0),round:1});
  assert.ok(ordered?.world);
  return issuePath(ordered.world,{id:"intro",agent:"circle:ally",kind:"network",task:"access",target},day(0));
}
function skip(world,a,b){
  const from=day(a),to=day(b);
  world=settleCommitments(world,from,to,{player}).world;
  world=settleSchedule(world,from,to,{player}).world;
  world=settleCults(world,from,to).world;
  return settleMirrors(world,from,to).world;
}
const snapshot=w=>({
  projects:w.household.personal.flatMap(r=>r.projects.map(p=>({person:r.name,due:p.due,activity:p.title,outcome:p.result}))),
  reports:briefFor(w,"player").map(o=>o.result),
  posts:w.paths.command?.posts||[],
  family:w.household.routines?.find(r=>r.kind==="family")?.kept,
});
const w=start(choice!=="unrecruited");
const initial=skip(w,0,1);
const invite=initial.household.personal.find(r=>r.id==="partner")?.projects[0];
console.log("Partner proposal",invite?.title,invite?.due);
const chosen=["join","pass"].includes(choice)?personalAction(initial,"partner",{type:choice,key:invite.key},day(1)):initial;
const month=skip(chosen,1,30);
if(choice==="benchmark"){
  let daily=w;
  for(let d=0;d<30;d++) daily=skip(daily,d,d+1);
  assert.deepEqual(snapshot(daily),snapshot(month));
  assert.deepEqual(snapshot(skip(w,0,30)),snapshot(month));
}
const paused=skip(chosen,1,3);
const resumed=skip(normalizeWorldState(JSON.parse(JSON.stringify(paused))),3,30);
assert.deepEqual(snapshot(resumed),snapshot(month));
assert.deepEqual(briefFor(month,"unrelated"),[]);
console.table(snapshot(month).projects);
console.log("Private report",snapshot(month).reports,"Protection",snapshot(month).posts,"Family evenings",snapshot(month).family);
if(choice==="benchmark"){
  for(const days of [30,365]){
    const quiet=normalizeWorldState(structuredClone(scenario.world));
    const samples=[];
    let result;
    for(let i=0;i<6;i++){
      const start=performance.now();
      result=skip(quiet,0,days);
      if(i) samples.push(performance.now()-start);
    }
    console.log("Quiet days",days,"median ms",samples.sort((a,b)=>a-b)[2].toFixed(2),
      "save growth bytes",Buffer.byteLength(JSON.stringify(result))-Buffer.byteLength(JSON.stringify(quiet)),
      "Mirror prompt chars",mirrorsBlock(result,{date:day(days),skip:true}).length);
  }
  const x=run(6,{monthly:true}).snapshots.at(-1),y=run(6,{monthly:false}).snapshots.at(-1);
  for(const key of ["sites","staff","audience"]) assert.equal(x.cafe[key],y.cafe[key]);
  console.log("Six months",x.cafe.sites,"sites",x.cafe.staff,"staff","bank",x.firmBank);
}
