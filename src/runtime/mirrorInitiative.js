// A project can lead to another real appointment. The project key is its
// receipt. Nothing here can buy shares, move player funds or certify attendance.
import {addGameDays, diffGameDays} from "./gameDates.js";
import {registryOf, isListedOn, priceOn} from "./marketRegistry.js";
import {isWaitingOnHim, withText} from "./phoneTexts.js";

const same=(a,b)=>a?.trim().toLowerCase()===b?.trim().toLowerCase();
const validIssuer=(e,i,date)=>i?.id && i.name && i.shares>0 && !i.model && isListedOn(i,date) &&
  !(e.acquisitions || []).some(a=>a.issuer===i.id);
const pounds=n=>"£"+Math.round(n).toLocaleString("en-GB");

function prospect(world,date) {
  const e=world.ventures?.enterprise;
  const registry=registryOf(e);
  if(!registry?.issuers?.length || (registry.created && diffGameDays(registry.created,date)<0)) return;
  // Prefer a company where an actual holding already gives the player a say.
  // Otherwise look for profitable growth with light debt, using current facts.
  const holdings=new Map((e.market || []).map(m=>[m.id,m.units]));
  let best,score=-Infinity;
  for(const i of registry.issuers){
    if(!validIssuer(e,i,date) || i.margin<=0 || i.growth<=0) continue;
    const stake=(holdings.get(i.id)||0)/i.shares;
    if(stake>=0.5) continue;
    const value=Number(stake>=0.1)+i.growth+i.margin-i.debt/4;
    if(value>score){ best=i; score=value; }
  }
  return best;
}

export function arrangeNext(world,c,m,r,source,free){
  if (!m.job || r.paused || source.answer==="Passed" || r.projects.some(q=>!q.result) ||
      (r.busyUntil && diffGameDays(source.due,r.busyUntil)>=0)) return world;
  const date=source.due;
  let form,key,title,line;
  if(m.form==="paragon" && /humanitarian|charit|foundation|relief/i.test(m.job)){
    if(world.advisorOrders?.commitments?.some(o=>o.domain==="event" && same(o.assignee?.name,c.name) &&
        ["active","scheduled","done"].includes(o.status) && (!o.eventDate || diffGameDays(date,o.eventDate)>=0))) return world;
    form="benefit";
    key="benefit/"+source.key;
    title="Foundation charity fundraiser";
    line="I’m bringing the open day volunteers together for a fundraiser. Will you join us?";
  } else if(m.form==="architect"){
    const issuer=prospect(world,date);
    if(!issuer) return world;
    form="acquisition";
    key="acquisition/"+issuer.id;
    title="Review a possible acquisition · "+issuer.name;
    line="I found a promising business on the market. Shall we review it privately?";
  } else return world;
  if(key.length>160 || r.projects.some(q=>q.key===key) || (r.boundary && title.toLowerCase().includes(r.boundary.toLowerCase()))) return world;
  let due=addGameDays(date,10);
  for(let i=0;i<7 && !free(world,due,"afternoon");i++) due=addGameDays(due,1);
  r.projects.push({form,key,title,initiated:date,due});
  const text=line+" "+due;
  r.memories.push({date,text,source:key});
  if(!world.phone || world.phone.settings?.often==="never" || isWaitingOnHim(world.phone,c.name,date)) return world;
  return {...world,phone:withText(world.phone,{author:c.name},{from:"them",date,text})};
}

export function finishInitiative(world,r,p,m){
  if(p.form==="benefit" && m.form==="paragon"){
    const open=r.projects.find(q=>"benefit/"+q.key===p.key);
    if(!open?.result) return "Postponed";
    // Match the game's gift of £250 per guest. Workshop places extend reach.
    const guests=60+(open.delivered||0)+10*Number(open.answer==="Joining" && open.result.endsWith("together"));
    return guests+" guests · "+pounds(guests*250)+" raised for charity";
  }
  if(p.form==="acquisition" && m.form==="architect"){
    const e=world.ventures?.enterprise;
    const registry=registryOf(e);
    const i=registry?.issuers?.find(row=>"acquisition/"+row.id===p.key);
    if(!validIssuer(e,i,p.due)) return "No longer available";
    const quote=priceOn(registry,i,p.due).price;
    const units=e.market?.find(row=>row.id===i.id)?.units||0;
    if(units>=i.shares/2) return "Control already secured";
    return i.name+" · £"+(quote/100).toFixed(2)+" per share · remaining shares at a 30% premium ≈ "+pounds((i.shares-units)*quote*1.3/100);
  }
}
