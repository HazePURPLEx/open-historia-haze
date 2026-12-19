import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import {readFile} from "node:fs/promises";
import {normalizeWorldState} from "./gameState.js";
import {withRegistry} from "./marketRegistry.js";
import {settleMirrors} from "./mirrors.js";
import {settleCults} from "./threeForms.js";
import {settleSchedule} from "./schedule.js";
import {personalAction} from "./personalLife.js";
import {addGameDays} from "./gameDates.js";
import {revisePath} from "./pathOrders.js";

const day=n=>addGameDays("2016-01-01",n);
const zip=await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip",import.meta.url)));
const raw=await zip.file("scenario.json").async("string");
function campaign(recruited=true){
  const w=normalizeWorldState(JSON.parse(raw).data.world);
  w.character.born="1997-03-19";
  if(recruited) for(const m of w.household.mirrors) Object.assign(m,{back:true,knows:"yes",since:day(0)});
  w.character.turf=[{id:"lab",name:"Assembly plant",kind:"factory",status:"held"}];
  w.ventures={...w.ventures,enterprise:withRegistry({version:1,player:"P1",date:day(0),firms:[],receipts:[],market:[]},{date:day(0),seed:"demo"})};
  return w;
}
function skip(w,a,b){
  w=settleSchedule(w,day(a),day(b)).world;
  w=settleCults(w,day(a),day(b)).world;
  return settleMirrors(w,day(a),day(b)).world;
}
const projects=w=>(w.household.personal||[]).flatMap(r=>r.projects).filter(p=>["benefit","acquisition"].includes(p.form));
test("real 5.4.1 recruitment unlocks a benefit, a listed acquisition lead and a real security post",()=>{
  const idle=skip(campaign(false),0,30);
  assert.deepEqual(projects(idle),[]);
  assert.equal(idle.paths?.command?.posts?.length||0,0);
  const w=campaign(), month=skip(w,0,30);
  const benefit=projects(month).find(p=>p.form==="benefit");
  assert.match(benefit.result,/£15,000 raised for charity/);
  const lead=projects(month).find(p=>p.form==="acquisition");
  assert.ok(w.ventures.enterprise.registry.issuers.some(i=>lead.key==="acquisition/"+i.id && lead.title.includes(i.name)));
  assert.match(lead.result,/share/);
  assert.deepEqual(month.ventures,w.ventures);
  assert.equal(month.paths.command.posts[0].turf,"lab");
  assert.equal(month.paths.command.authority,1);
  assert.equal(month.schedule?.plans?.length||0,0);
  const partial=skip(w,0,3);
  assert.equal(projects(partial).length,0);
  const invited=skip(w,0,9);
  const actor=invited.household.personal.find(r=>r.projects.some(p=>p.form==="benefit"));
  const analyst=invited.household.personal.find(r=>r.projects.some(p=>p.form==="acquisition"));
  const review=personalAction(invited,analyst.id,{type:"join",key:lead.key},day(9));
  assert.equal(review.schedule.plans[0].what,"Private business review");
  const joined=personalAction(invited,actor.id,{type:"join",key:benefit.key},day(9));
  assert.match(projects(skip(joined,9,30)).find(p=>p.form==="benefit").result,/together/);
  let daily=w;
  for(let i=0;i<30;i++) daily=skip(daily,i,i+1);
  for(const v of [daily,skip(normalizeWorldState(JSON.parse(JSON.stringify(partial))),3,30),skip(month,0,30)]){
    assert.deepEqual(projects(v),projects(month));
    assert.deepEqual(v.paths.command,month.paths.command);
    assert.deepEqual(v.circle.people.map(c=>c.deeds),month.circle.people.map(c=>c.deeds));
  }
  const recalled=revisePath(month,month.paths.command.posts[0].id,day(30));
  assert.equal(skip(recalled,30,60).paths.command.posts.length,0);
});

test("only the assigned security contact can post a watch, and recall or losing control stands",()=>{
  const w=campaign(false);
  const c={id:"lead",status:"active",name:"Pat",born:"1985-02-01",group:"secret",deal:"Security at the factory"};
  w.circle.people.push(c);
  const site=w.character.turf[0];
  site.runBy=c.name;
  const waiting=settleCults(w,day(0),day(1)).world;
  assert.equal(waiting.paths.orders[0].status,"active");
  const done=settleCults(waiting,day(1),day(4)).world;
  assert.equal(done.paths.command.posts[0].agent,"circle:lead");
  const lost=structuredClone(done);
  lost.character.turf[0].status="lost";
  assert.equal(settleCults(lost,day(4),day(10)).world.paths.command.posts.length,0);
  c.deal="Events only";
  assert.equal(settleCults(waiting,day(1),day(4)).world.paths.orders[0].status,"recalled");
  assert.equal(settleCults(done,day(4),day(10)).world.paths.command.posts.length,0);
  assert.equal(settleCults(w,day(0),day(4)).world.paths?.command,undefined);
});

test("quiet years exhaust authored deeds instead of recycling them, and muted phones stay quiet",()=>{
  const w=campaign();
  w.phone={settings:{often:"never"},threads:[]};
  const year=skip(w,0,365);
  const later=skip(year,365,730);
  for(const m of year.household.mirrors){
    const deeds=s=>s.circle.people.find(c=>c.name===m.name).deeds;
    assert.equal(deeds(year).length,m.doings.length);
    assert.equal(new Set(deeds(year).map(d=>d.text)).size,m.doings.length);
    assert.deepEqual(deeds(later),deeds(year));
  }
  assert.equal(later.phone.threads.length,0);
  assert.deepEqual(projects(later),projects(year));
});
