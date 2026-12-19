// Standing protection stays on the command board. No rival action or spending.
import {addGameDays,compareGameDates,isGameDate} from "./gameDates.js";
import {agentsOf,commandOf,issuePath,pathsOf} from "./pathOrders.js";

const fold=s=>String(s||"").trim().toLowerCase();
const same=(a,b)=>fold(a)===fold(b);
const later=(a,b)=>isGameDate(b)&&compareGameDates(b,a)>0?b:a;
export function standingWatch(world,from,to){
  const sites=world.character?.turf?.filter(t=>t.id && t.name && t.status==="held" && !t.contestedBy &&
    /factory|plant|lab\b|facility|office|depot|warehouse|hospital|campus|headquarters/i.test(t.kind+" "+t.name));
  if(!sites?.length) return world;
  const people=world.circle?.people || [];
  const mirror=world.household?.mirrors?.find(m=>m.form==="warlord" && m.back && m.knows==="yes");
  for(const site of sites){
    const paths=pathsOf(world);
    if(commandOf(world).posts.some(p=>p.turf===site.id || same(p.target,site.name)) ||
        paths.orders.some(o=>o.kind==="command" && (o.turf===site.id || same(o.target,site.name)) &&
          (o.task!=="escort" || o.status==="active"))) continue;
    // Named site managers need a recorded security remit. An unrelated
    // manager's position is never silently reassigned to a Mirror.
    const owner=site.runBy || mirror?.name;
    if(!owner) continue;
    const matches=people.filter(p=>same(p.name,owner));
    if(matches.length!==1 || matches[0].status!=="active") continue;
    const person=matches[0], returned=mirror && same(mirror.name,owner);
    if(!returned && !/security|protection|guard/i.test(person.deal || person.orders || "")) continue;
    const agent=returned?"mirror:warlord":"circle:"+person.id;
    if(paths.orders.some(o=>o.kind==="command" && o.agent===agent && o.status==="active" && !o.id.startsWith("watch/"))) continue;
    const life=world.household?.personal?.find(r=>r.id===person.id && same(r.name,owner));
    let date=later(from,returned && mirror.since);
    date=later(date,site.stages?.at(-1)?.date);
    if(isGameDate(life?.busyUntil)) date=later(date,addGameDays(life.busyUntil,1));
    if(compareGameDates(date,to)>=0 || !agentsOf(world,date,"warlord").some(a=>a.id===agent)) continue;
    const id="watch/"+site.id;
    if(id.length<=120) world=issuePath(world,{id,agent,kind:"command",task:"secure",turf:site.id},date);
  }
  return world;
}
