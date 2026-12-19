// Standing protection stays on the command board. No rival action or spending.
import {addGameDays,compareGameDates,isGameDate} from "./gameDates.js";
import {agentsOf,commandOf,issuePath,pathsOf} from "./pathOrders.js";

const fold=s=>String(s||"").trim().toLowerCase();
const same=(a,b)=>fold(a)===fold(b);
const authorised=p=>/\b(security|protection|guard)\b/i.test([p.deal,p.orders].filter(Boolean).join(" ")) &&
  !/\b(no|never|without|stop|cancel)\s+(security|protection|guard)\b/i.test([p.deal,p.orders].join(" "));
const later=(a,b)=>isGameDate(b)&&compareGameDates(b,a)>0?b:a;
export function standingWatch(world,from,to){
  const sites=world.character?.turf?.filter(t=>t.id && t.name && t.status==="held" && !t.contestedBy &&
    /factory|plant|lab\b|facility|office|depot|warehouse|hospital|campus|headquarters/i.test(t.kind+" "+t.name));

  const people=world.circle?.people || [];
  const mirror=world.household?.mirrors?.find(m=>m.form==="warlord" && m.back && m.knows==="yes");
  // Revocation also applies to work started before an interrupted skip.
  const cancelled=new Set();
  for(const o of pathsOf(world).orders){
    if(o.kind!=="command" || o.id!=="watch/"+o.turf || !["active","complete"].includes(o.status)) continue;
    const site=sites?.find(t=>t.id===o.turf);
    const owner=site?.runBy || mirror?.name;
    const contacts=people.filter(p=>same(p.name,owner));
    const actor=contacts[0];
    if(!site || contacts.length!==1 || actor.status!=="active" || !same(owner,o.name) ||
        (o.agent==="mirror:warlord" ? !same(mirror?.name,owner) :
          o.agent!=="circle:"+actor.id || !authorised(actor))) cancelled.add(o.id);
  }
  if(cancelled.size){
    const paths=world.paths, command=commandOf(world);
    world={...world,paths:{...paths,orders:paths.orders.map(o=>cancelled.has(o.id)?{...o,status:"recalled",ended:from}:o),
      command:{...command,posts:command.posts.filter(p=>!cancelled.has(p.id))}}};
  }
  for(const site of sites||[]){
    const paths=pathsOf(world);
    if(commandOf(world).posts.some(p=>p.turf===site.id || same(p.target,site.name)) ||
        paths.orders.some(o=>o.kind==="command" && (o.turf===site.id || same(o.target,site.name)) &&
          o.task!=="escort")) continue;
    // Named site managers need a recorded security remit. An unrelated
    // manager's position is never silently reassigned to a Mirror.
    const owner=site.runBy || mirror?.name;
    if(!owner) continue;
    const matches=people.filter(p=>same(p.name,owner));
    if(matches.length!==1 || matches[0].status!=="active") continue;
    const person=matches[0], returned=mirror && same(mirror.name,owner);
    if(!returned && !authorised(person)) continue;
    const agent=returned?"mirror:warlord":"circle:"+person.id;

    const life=world.household?.personal?.find(r=>r.id===person.id && same(r.name,owner));
    let date=later(from,returned && mirror.since);
    date=later(date,site.stages?.at(-1)?.date);
    for(const o of paths.orders){
      if(o.kind==="command" && o.status==="active" && !o.id.startsWith("watch/") &&
          (o.agent===agent || same(o.target,site.name))) date=later(date,o.due);
    }
    if(isGameDate(life?.busyUntil)) date=later(date,addGameDays(life.busyUntil,1));
    if(compareGameDates(date,to)>=0 || !agentsOf(world,date,"warlord").some(a=>a.id===agent)) continue;
    const id="watch/"+site.id;
    if(id.length<=120) world=issuePath(world,{id,agent,kind:"command",task:"secure",turf:site.id},date);
  }
  return world;
}
