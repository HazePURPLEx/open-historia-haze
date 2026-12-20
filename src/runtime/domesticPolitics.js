/*! Open Historia — solo domestic careers. AGPL-3.0-or-later. */
import {diffGameDays,addGameDays,addGameMonths,compareGameDates as compare,isCanonicalGameDate as date} from "./gameDates.js";
import {getPoliticalProfile} from "./politicalActors.js";
import {assessPoliticalLegislativeCoverage} from "./politicalLegislature.js";
import {electionDateWindow} from "./electionSchedule.js";
import {withMoneyOut,fortuneOf} from "./character.js";
import {withPlan,withoutPlan,withPlanDone} from "./schedule.js";
import {applyPoliticalActorOperation,POLITICAL_ACTOR_OPS} from "./politicalActorOps.js";
import {isParliamentarySystem} from "./politicalActors.js";
import {lawsOf,withProclaimedLaw,withRepealedLaw,withAmendedLaw} from "./laws.js";
import {findInstitution} from "./government.js";

function governmentPatch(w,c,patch){
  const next={...w,politicalActors:{...w.politicalActors,byPolity:{...w.politicalActors.byPolity}}};
  const result=applyPoliticalActorOperation(next,{op:POLITICAL_ACTOR_OPS.SET_GOVERNMENT,polityKey:c.polity,patch});
  return result.applied?next:null;
}
function leads(w,c,k){
  const holder=getPoliticalProfile(w,c.polity)?.government?.headOfGovernment;
  return (holder?.name||holder)===k.name;
}
function release(w,c,k){
  if(offices(c).some(o=>o.id===k.officeId&&o.route==="confidence")&&leads(w,c,k))
    return governmentPatch(w,c,{headOfGovernment:null})||w;
  return w;
}

const uk=[
  {id:"council",name:"Councillor",local:true,route:"election",months:48,powers:["motion"]},
  {id:"commons",name:"Member of Parliament",route:"election",months:60,powers:["bill","vote"]},
  {id:"pm",name:"Prime Minister",route:"confidence",requires:"commons",months:60,powers:["government"]}
];
const clean=x=>typeof x==="string" && x.trim()===x && x.length>0 && x.length<=150;
const score=x=>Number.isFinite(x)?Math.min(100,Math.max(0,x)):null;
const active=r=>["selection","nomination","candidate"].includes(r.stage);
const person=(c,id)=> {
  const matches=c.people?.filter(p=>p.id===id);
  return matches?.length===1?matches[0]:null;
};
const valid=(w,c)=>clean(c.polity)&&clean(c.campaignId)&&clean(c.playerId)&&date(c.date)&&
  !c.shared && (!w.domesticPolitics || w.domesticPolitics.campaignId===c.campaignId);
const records=(w,c)=>w.domesticPolitics?.countries.find(r=>r.polity===c.polity);
const empty=polity=>({polity,careers:[],terms:[],results:[],news:[],bills:[],receipts:[],motions:[]});
const save=(w,c,r)=>({...w,domesticPolitics:{campaignId:c.campaignId,
  countries:[...(w.domesticPolitics?.countries||[]).filter(x=>x.polity!==c.polity),r]}});
const news=(r,date,text)=>{r.news=[{date,text},...r.news].slice(0,80);};
const offices=c=>c.offices??(c.polity==="United Kingdom" && /^20[0-9]{2}-/.test(c.date)?uk:[]);
const open=(w,c,o)=>!o.institution || findInstitution(w.government,o.institution,{polity:c.polity})?.status==="active";
const current=(t,c)=>!t.departure && compare(t.start,c.date)<=0 && compare(t.end,c.date)>0;
const qualified=(p,c,o)=>p?.polity===c.polity && p.eligible===true && (!o.local || clean(p.district)) &&
  (!o.minAge || p.age>=o.minAge) && (!o.qualification || p.qualifications?.includes(o.qualification));
function deadline(actor,c,o,p) {
  const fixed=c.elections?.[o.id]??o.date;
  if(fixed) return fixed;
  const next=actor?.government?.nextElection;
  if(o.id==="commons" && c.polity==="United Kingdom"){
    if(typeof next==="string"){
      const range=electionDateWindow(next);
      if(range?.precision==="day") return range.earliestDate;
    }
    if(next?.kind==="legislative" && next.status==="scheduled" && next.earliestDate===next.latestDate) return next.earliestDate;
  }
  // The London scenario's first ordinary borough contest. No guessed future cycle.
  if(c.polity==="United Kingdom" && o.id==="council" && p.district==="Hackney" &&
      c.date>="2016-01-01" && c.date<"2018-05-03") return "2018-05-03";
}

export function domesticView(w,c){
  const ok=valid(w,c);
  const actor=ok?getPoliticalProfile(w,c.polity):null;
  const r=(ok&&records(w,c))||empty(c.polity);
  const {receipts,...view}=r;
  return {...view,parties:actor?.parties||[],government:actor?.government||null,
    chamber:assessPoliticalLegislativeCoverage(actor),laws:ok?lawsOf(w.laws,c.polity):[],
    offices:ok?offices(c).map(o=>({...o,available:open(w,c,o)})):[],
    terms:r.terms.map(t=>({...t,active:current(t,c)}))};
}

export function domesticPermission(w,c,id,power,jurisdiction){
  if(!valid(w,c)) return false;
  const r=records(w,c);
  const p=person(c,id);
  return !!r?.terms.some(t=>{
    const o=offices(c).find(x=>x.id===t.officeId);
    return o && t.personId===id && current(t,c) && qualified(p,c,o) && open(w,c,o) &&
      t.jurisdiction===jurisdiction && (!o.local || p.district===jurisdiction) &&
      (o.route!=="confidence" || leads(w,c,p)) && t.powers.includes(power) && o.powers.includes(power) &&
      (!o.requires || r.terms.some(base=>base.officeId===o.requires && base.personId===id && current(base,c)));
  });
}

function closePlans(w,career){
  for(const id of career.plans||[]) w={...w,schedule:withoutPlan(w.schedule,id)};
  career.due=null;
  return w;
}
function seat(r,k,o,date){
  const term={id:k.id,officeId:o.id,personId:k.personId,partyId:k.partyId,jurisdiction:k.jurisdiction,
    start:date,end:addGameMonths(date,o.months),powers:[...o.powers]};
  r.terms.push(term);
  k.stage="serving";
  k.due=term.end;
}

// Context and evidence are supplied by the engine, never taken from a model proposal.
export function applyDomesticAction(world,c,a){
  const fail=(reason,outcome="blocked")=>({world,outcome,reason,ids:[],due:null,next:reason});
  if(!valid(world,c)||!clean(a.id)||!clean(a.personId)) return fail("Check the campaign, person and country.");
  const r=structuredClone(records(world,c)||empty(c.polity));
  const prior=r.receipts.find(x=>x.id===a.id);
  if(prior) return {...prior,world,outcome:"replay"};
  if(r.date && compare(r.date,c.date)>0) return fail("This request is out of date.");
  const p=person(c,a.personId);
  if(!p || p.polity!==c.polity) return fail("Confirm the person's country and identity.","pending");
  let w=world;
  let k=r.careers.find(x=>x.personId===p.id);
  if(!k){
    k={personId:p.id,name:p.name,partyId:null,stage:"interested",reputation:score(p.reputation)};
    r.careers.push(k);
  }
  const done=reason=>{
    r.date=c.date;
    const receipt={id:a.id,reason,ids:[a.id,p.id],due:k.due||null,next:k.due?k.stage:null};
    r.receipts.push(receipt);
    news(r,c.date,reason);
    return {...receipt,world:save(w,c,r),outcome:"saved"};
  };
  const actor=getPoliticalProfile(w,c.polity);
  const own=p.id===c.playerId;
  if(!own && a.kind!=="fund"){
    if(p.consent!=="accept"){
      if(a.kind!=="stand" || active(k) || k.stage==="serving") return fail("Ask for their agreement first.","pending");
      k.stage=p.consent==="decline"?"declined":"deferred";
      k.requestedOffice=a.officeId;
      return done(p.name+" "+k.stage+" the invitation.");
    }
  }
  if(a.kind==="join"||a.kind==="leave"){
    if(active(k)) return fail("Withdraw before changing affiliation.");
    const party=actor?.parties?.find(x=>x.id===a.partyId);
    if(a.kind==="join" && (!party || k.partyId || p.membershipAllowed!==true)) return fail("Confirm party admission and current membership.","pending");
    if(a.kind==="leave" && !k.partyId) return fail("No membership to end.");
    k.partyId=a.kind==="join"?party.id:null;
    return done(p.name+(k.partyId?" joined "+party.name: " left the party."));
  }
  if(a.kind==="appoint"){
    const o=offices(c).find(x=>x.id===a.officeId);
    const approval=c.appointments?.find(x=>x.personId===p.id && x.officeId===a.officeId &&
      x.polity===c.polity && x.date===c.date && x.actionId===a.id && x.approved===true);
    if(!o||!["appointment","confidence"].includes(o.route)||!open(w,c,o)||!qualified(p,c,o)||
       !Number.isInteger(o.months)||o.months<1||!approval) return fail("A current appointment decision is required.","pending");
    if(active(k)||r.terms.some(t=>t.officeId===o.id&&current(t,c))) return fail("Office or applicant unavailable.");
    const base=r.terms.find(t=>t.personId===p.id&&t.officeId===o.requires&&current(t,c));
    if(o.requires && !base) return fail("The required mandate is missing.");
    if(o.route==="confidence"){
      const chamber=assessPoliticalLegislativeCoverage(actor);
      const ids=approval.coalition||[];
      const parties=actor?.parties?.filter(x=>ids.includes(x.id))||[];
      if(!base||!isParliamentarySystem(actor?.politicalSystem)||!ids.includes(k.partyId)||
        parties.length!==ids.length||chamber.status!=="accounted"||chamber.unknownPartyIds.length||
        parties.reduce((s,x)=>s+x.seats,0)<=chamber.capacity/2) return fail("No verified parliamentary majority.");
      w=governmentPatch(w,c,{headOfGovernment:p.name,rulingPartyIds:[k.partyId],coalitionPartyIds:ids,
        coalitionName:parties.map(x=>x.name).join(" / ")});
      if(!w) return fail("Government formation was rejected.");
    }else if(k.stage==="serving") return fail("Check the existing appointment first.");
    Object.assign(k,{id:a.id,officeId:o.id,jurisdiction:o.local?p.district:c.polity});
    seat(r,k,o,c.date);
    if(base){
      const term=r.terms.at(-1);
      term.end=base.end;
      term.parent=base.id;
      k.due=term.end;
    }
    return done(p.name+" took office as "+o.name+".");
  }
  if(a.kind==="bill"){
    if(!own||!domesticPermission(w,c,p.id,"bill",c.polity)||!clean(a.title)||!clean(a.text))
      return fail("A current legislative mandate and bill text are required.");
    const change=a.change??"enact";
    const target=lawsOf(w.laws,c.polity).find(x=>x.id===a.lawId&&x.status==="in force");
    if(!["enact","amend","repeal"].includes(change)||(change!=="enact"&&!target))
      return fail("Check the law and its jurisdiction.");
    r.bills.push({id:a.id,sponsor:p.id,date:c.date,title:a.title,text:a.text,change,stage:"proposed",
      target:change==="enact"?null:target,votes:[]});
    return done("Bill introduced. It has no legal effect yet.");
  }
  if(a.kind==="vote"||a.kind==="resolve"){
    const b=r.bills.find(b=>b.id===a.billId && b.stage==="proposed");
    if(!b||!own||!domesticPermission(w,c,p.id,"vote",c.polity)) return fail("No open vote or mandate.");
    if(a.kind==="vote"){
      if(!["yes","no"].includes(a.choice)||b.votes.some(v=>v.personId===p.id)) return fail("Check your vote.");
      b.votes.push({personId:p.id,choice:a.choice});
      return done("Vote recorded.");
    }
    // Only an independently attested division can close a bill. No poll-to-seat conversion.
    const tally=c.divisions?.find(x=>x.billId===b.id&&x.date===c.date&&x.polity===c.polity);
    const chamber=assessPoliticalLegislativeCoverage(actor);
    if(chamber.status!=="accounted"||!tally||!["yes","no"].every(v=>Number.isSafeInteger(tally[v])&&
        tally[v]>=b.votes.filter(x=>x.choice===v).length) ||
        tally.yes+tally.no>chamber.capacity-(chamber.vacantSeats||0)) return fail("Check the official division.","pending");
    b.division={yes:tally.yes,no:tally.no,date:c.date};
    if(tally.yes<=tally.no){
      b.stage="defeated";
      return done("The bill was defeated.");
    }
    if(tally.assent!==true) return fail("Final approval is outstanding.","pending");
    const currentLaw=lawsOf(w.laws,c.polity).find(x=>x.id===b.target?.id);
    if(b.target && JSON.stringify(currentLaw)!==JSON.stringify(b.target)) return fail("The underlying law changed.");
    const change=b.change==="enact"?withProclaimedLaw(w.laws,{country:c.polity,title:b.title,text:b.text,
      enacted:c.date,enactedRound:c.round,now:b.id}):b.change==="amend"?withAmendedLaw(w.laws,b.target.id,
      {text:b.text,amended:c.date,amendedRound:c.round}):withRepealedLaw(w.laws,b.target.id,{repealed:c.date,repealedRound:c.round});
    if(change.error) return fail(change.error);
    b.stage="passed";
    b.lawId=change.law?.id??b.target.id;
    w={...w,laws:change.laws};
    return done("The recorded division and approval changed the law.");
  }
  if(a.kind==="stand"){
    if(active(k)||k.stage==="serving") return fail("A career is already in progress.");
    const o=offices(c).find(x=>x.id===a.officeId);
    if(!o || !open(w,c,o) || !Number.isInteger(o.months) || o.months<1) return fail("Check office rules and status.");
    if(o.local && !clean(p.district)) return fail("Which district do they live in?","pending");
    if(!qualified(p,c,o)) return fail("Check eligibility for this office.",p.eligible===false?"blocked":"pending");
    const limit=a.limit??0;
    if(!Number.isSafeInteger(limit)||limit<0) return fail("Confirm the spending ceiling.");
    const jurisdiction=o.local?p.district:c.polity;
    if(o.route!=="election") return fail("This office requires appointment.");
    const poll=deadline(actor,c,o,p);
    if(!date(poll)) return fail("Confirm the election date.","pending");
    if(compare(addGameDays(c.date,14),poll)>=0) return fail("Nominations are closed.");
    if(r.results.some(x=>x.personId===p.id&&x.date===poll)) return fail("Already contested.");
    if(r.careers.some(x=>active(x)&&x.officeId===o.id&&x.poll===poll&&x.jurisdiction===jurisdiction&&x.partyId&&x.partyId===k.partyId))
      return fail("The party already has a candidate here.");
    const deadlines=[addGameDays(c.date,7),addGameDays(c.date,14),poll];
    const plans=deadlines.map((day,i)=>"politics-"+r.receipts.length+"-"+i+"-"+c.polity.slice(0,30));
    for(const [i,day] of deadlines.entries()){
      if(w.schedule?.plans?.some(x=>x.id===plans[i])) return fail("Calendar conflict.");
      const schedule=withPlan(w.schedule,{id:plans[i],date:day,where:jurisdiction,
        what:p.name+" · "+o.name+" · "+["Selection","Nomination","Election"][i]});
      if(!schedule.plans.some(x=>x.id===plans[i])) return fail("Calendar is full.");
      w={...w,schedule};
    }
    Object.assign(k,{id:a.id,officeId:o.id,jurisdiction,stage:"selection",poll,plans,deadlines,
      due:deadlines[0],started:c.date,limit,spent:0,work:0});
    return done(p.name+" applied for "+o.name+".");
  }
  if(a.kind==="withdraw" && active(k)){
    w=closePlans(w,k);
    k.stage="withdrawn";
    return done(p.name+" withdrew.");
  }
  if(a.kind==="resign" && k.stage==="serving"){
    for(const t of r.terms.filter(t=>t.personId===p.id&&current(t,c))) Object.assign(t,{departure:"resigned",left:c.date});
    w=release(w,c,k);
    k.stage="resigned";
    k.due=null;
    return done(p.name+" resigned.");
  }
  if(a.kind==="motion" && own && clean(a.title) && domesticPermission(w,c,p.id,"motion",a.jurisdiction)){
    r.motions.push({id:a.id,title:a.title,personId:p.id,jurisdiction:a.jurisdiction,date:c.date,status:"tabled"});
    return done("Motion tabled by "+p.name+".");
  }
  if(!active(k)||compare(c.date,k.poll)>=0) return fail("No open campaign for that action.");
  if(a.kind==="campaign"){
    if(k.lastWork===c.date) return fail("Today's canvassing is already recorded.");
    k.work++;
    k.lastWork=c.date;
    return done(p.name+" canvassed in "+k.jurisdiction+".");
  }
  if(a.kind==="fund"){
    if(a.source!=="personal" || !Number.isSafeInteger(a.amount)||a.amount<=0 || k.spent+a.amount>k.limit ||
        !clean(c.player)||!(fortuneOf(w,c.player)>=a.amount)) return fail("Check funding source, ceiling and available balance.");
    const payment=withMoneyOut(w,c.player,{amount:a.amount,date:c.date,text:"Campaign for "+p.name});
    if(payment.paid!==a.amount) return fail("Funding failed.");
    k.spent+=payment.paid;
    w=payment.world;
    return done("Campaign funding recorded for "+p.name+".");
  }
  return fail("No authority for that action.");
}

// Resolve named races in calendar order. No daily population loop or AI calls.
function settle(r,k,p,o,c,actor){
  const party=actor?.parties?.find(x=>x.id===k.partyId);
  const inputs={support:score(p.support)??30,reputation:score(k.reputation)??40,
    organisation:score(party?.support?.percent)??0,work:k.work,spent:k.spent,
    events:Math.max(-25,Math.min(25,Number(p.campaignImpact)||0)),
    routine:Math.min(12,Math.floor(diffGameDays(k.started,k.poll)/7))};
  const total=score(Math.round(inputs.support*.55+inputs.reputation*.3+inputs.organisation*.12+
    inputs.routine+Math.min(18,k.work*3)+Math.min(10,Math.sqrt(k.spent)/3)+inputs.events));
  const contest=JSON.stringify([c.polity,o.id,k.jurisdiction,k.poll]);
  const seats=Number.isSafeInteger(o.seats)&&o.seats>0?o.seats:1;
  const won=total>=50 && r.results.filter(x=>x.contest===contest&&x.won).length<seats;
  r.results.push({id:k.id,contest,personId:k.personId,partyId:k.partyId,date:k.poll,inputs,total,won});
  k.reputation=score(inputs.reputation+(won?8:2));
  k.due=null;
  if(won) seat(r,k,o,k.poll);
  else k.stage="lost";
  news(r,k.poll,p.name+(won?" won ":" lost ")+o.name+" in "+k.jurisdiction+".");
}

export function advanceDomesticPolitics(world,c){
  if(!valid(world,c)) return world;
  const prior=records(world,c);
  if(!prior || compare(prior.date,c.date)>0) return world;
  const r=structuredClone(prior);
  let w=world,changed=false;
  for(const k of r.careers){
    if(!active(k)&&k.stage!=="serving") continue;
    const p=person(c,k.personId);
    const o=offices(c).find(o=>o.id===k.officeId);
    if(!o||!p) continue;
    if(p.eligible===false || (p.polity&&p.polity!==c.polity) || (o.local && p.district&&p.district!==k.jurisdiction) ||
       p.removed===true || (active(k)&&p.consent==="decline")){
      if(active(k)) w=closePlans(w,k);
      for(const t of r.terms.filter(t=>t.personId===p.id&&!t.departure)) Object.assign(t,{departure:"removed",left:c.date});
      w=release(w,c,k);
      k.stage="removed";
      k.due=null;
      news(r,c.date,p.name+" left the political role.");
      changed=true;
    }
  }
  const due=r.careers.filter(k=>k.due && compare(k.due,c.date)<=0);
  while(due.length){
    due.sort((a,b)=>compare(a.due,b.due));
    const k=due.shift();
    const p=person(c,k.personId);
    const o=offices(c).find(x=>x.id===k.officeId);
    if(k.stage==="serving"){
      for(const t of r.terms.filter(t=>t.personId===k.personId&&!t.departure)) Object.assign(t,{departure:"expired",left:k.due});
      w=release(w,c,k);
      k.stage="expired";
      news(r,k.due,k.name+" finished the term.");
      k.due=null;
    }else{
      if(!o||!qualified(p,c,o)||!open(w,c,o)) continue;
      const i=["selection","nomination","candidate"].indexOf(k.stage);
      if(i<0) continue;
      w={...w,schedule:withPlanDone(w.schedule,k.plans[i])};
      if(i===2) settle(r,k,p,o,c,getPoliticalProfile(w,c.polity));
      else if((i===0 && p.selected===false)||(i===1 && p.nominated===false)){
        k.stage=i===0?"not selected":"nomination rejected";
        news(r,k.due,k.name+" · "+k.stage);
        for(const id of k.plans.slice(i+1)) w={...w,schedule:withoutPlan(w.schedule,id)};
        k.due=null;
      }else{
        k.stage=i===0?"nomination":"candidate";
        news(r,k.due,k.name+(i===0?" passed selection.":" was nominated."));
        k.due=k.deadlines[i+1];
      }
    }
    changed=true;
    if(k.due && compare(k.due,c.date)<=0) due.push(k);
  }
  if(!changed) return world;
  r.date=c.date;
  return save(w,c,r);
}
