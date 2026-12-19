// Player's private Household view only. Require both a current identity and a
// matching assignment. Do not send this projection to chat or public events.
import {revisePath} from "./pathOrders.js";
const same=(a,b)=>!!a && a.trim().toLowerCase()===b?.trim().toLowerCase();
export function assignmentsFor(world,person){
  const people=world?.circle?.people || [];
  if (!person?.id || people.filter(c=>c.id===person.id || same(c.name,person.name)).length!==1) return [];
  const mirror=world.household?.mirrors?.find(m=>same(m.name,person.name));
  const agent=mirror ? "mirror:"+mirror.form : "circle:"+person.id;
  return (world.paths?.orders || []).filter(o=>{
    if(!same(o.name,person.name)) return false;
    if(o.kind==="chapter") return o.agent===agent || world.household?.cults?.find(c=>c.id===o.scope)?.members
      .some(m=>"member:"+m.id===o.agent && same(m.name,person.name));
    return o.agent===agent && ((o.kind==="network" && o.intel) || (o.kind==="command" && o.id.startsWith("watch/")));
  }).map(o=>({id:o.id, date:o.intel?.date || o.ended || o.due, target:o.target,
    result:["cancelled","withdrawn","recalled"].includes(o.status)?o.status:o.result || o.status,
    recall:o.kind==="command" && (o.status==="active" || world.paths.command?.posts?.some(p=>p.id===o.id))}));
}

export function recallWatch(world,c,id,date){
  if(!assignmentsFor(world,c).some(row=>row.id===id && row.recall)) return world;
  return revisePath(world,id,date);
}
