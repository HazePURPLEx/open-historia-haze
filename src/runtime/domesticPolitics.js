/*! Open Historia — solo domestic careers. AGPL-3.0-or-later. */
import {diffGameDays,addGameDays,addGameMonths,compareGameDates as compare,isCanonicalGameDate as date} from "./gameDates.js";
import {buildPublicPoliticalView} from "./politicalKnowledge.js";
import {getPoliticalProfile,getPoliticalProfileKey} from "./politicalActors.js";
import {assessPoliticalLegislativeCoverage} from "./politicalLegislature.js";
import {electionDateWindow} from "./electionSchedule.js";
import {withMoneyOut,fortuneOf} from "./character.js";
import {withPlan,withoutPlan,withPlanDone} from "./schedule.js";
import {applyPoliticalActorOperation,POLITICAL_ACTOR_OPS} from "./politicalActorOps.js";
import {isParliamentarySystem} from "./politicalActors.js";
import {lawsOf,withProclaimedLaw,withRepealedLaw,withAmendedLaw} from "./laws.js";
import {liveFact,withDomesticEvidence} from "./domesticFacts.js";
import {findInstitution,normalizeGovernment,applyGovernmentOps} from "./government.js";
import {withResigned} from "./hisOffice.js";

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
  const matches=c.people?.filter(p=>p?.id===id);
  return matches?.length===1?matches[0]:null;
};
const valid=(w,c)=>clean(c?.player)&&clean(c?.polity)&&clean(c.campaignId)&&clean(c.playerId)&&date(c.date)&&
  !c.shared && c.life!==false && c.player!==c.polity && (!w.domesticPolitics || w.domesticPolitics.campaignId===c.campaignId);
// Keep legacy partial countries readable. Reject ambiguous authority and
// retain receipts even when a balance or calendar entry has been undone.
const rows=x=>Array.isArray(x)?x.filter(r=>r && typeof r==="object"&&!Array.isArray(r)):[];
function unique(list,key="id",rejectDuplicates=false){
  const byId=new Map();
  for(const item of rows(list)){
    const id=item[key];
    if(!clean(id)) continue;
    if(!byId.has(id)) byId.set(id,item);
    else if(rejectDuplicates) byId.set(id,null);
  }
  return [...byId.values()].filter(Boolean);
}
function normalizeCountry(raw){
  const r={...raw};
  r.careers=unique(raw.careers,"personId",true).filter(k=>k.stage==="serving"?clean(k.id)&&date(k.due):!active(k) ||
    (clean(k.id)&&date(k.started)&&date(k.due)&&date(k.poll)&&
     k.deadlines?.length===3&&Array.isArray(k.deadlines)&&k.deadlines.every(date)&&k.deadlines[2]===k.poll&&
     k.due===k.deadlines[["selection","nomination","candidate"].indexOf(k.stage)]&&
     Array.isArray(k.plans)&&k.plans.length===3&&k.plans.every(clean)&&
     [k.spent,k.work,k.limit].every(n=>Number.isSafeInteger(n)&&n>=0)));
  r.terms=unique(raw.terms,"id",true).filter(t=>clean(t.personId)&&clean(t.jurisdiction)&&
    clean(t.officeId)&&date(t.start)&&date(t.end)&&compare(t.start,t.end)<0&&
    Array.isArray(t.powers)&&t.powers.every(clean));
  r.bills=unique(raw.bills,"id",true).filter(b=>clean(b.title)&&clean(b.text)&&["enact","amend","repeal"].includes(b.change)).map(b=>({...b,votes:unique(b.votes,"personId")}));
  for(const key of ["receipts","motions","results","certifications"]) r[key]=unique(raw[key]);
  r.news=rows(raw.news).filter(n=>date(n.date)&&clean(n.text)).slice(0,80);
  return r;
}
export function normalizeDomesticPolitics(raw){
  if(!clean(raw?.campaignId)) return null;
  return {campaignId:raw.campaignId,countries:unique(raw.countries,"polity",true).map(normalizeCountry)};
}
const records=(w,c)=>{
  const country=unique(w.domesticPolitics?.countries,"polity",true).find(x=>x.polity===c.polity);
  return country?normalizeCountry(country):null;
};

const empty=polity=>({polity,careers:[],terms:[],results:[],news:[],bills:[],receipts:[],motions:[]});
const save=(w,c,r)=>({...w,domesticPolitics:{campaignId:c.campaignId,
  countries:[...rows(w.domesticPolitics?.countries).filter(x=>x.polity!==c.polity),r]}});
const news=(r,date,text)=>{r.news=[{date,text},...r.news].slice(0,80);};
const offices=c=>c.offices??(c.polity==="United Kingdom" && /^20[0-9]{2}-/.test(c.date)?uk:[]);
const open=(w,c,o)=>!o.institution || findInstitution(w.government,o.institution,{polity:c.polity})?.status==="active";
const current=(t,c)=>!t.departure && compare(t.start,c.date)<=0 && compare(t.end,c.date)>0;
const qualified=(p,c,o)=>p?.polity===c.polity && !p.removed && liveFact(p,c) && (!p.officeId || p.officeId===o.id) && p.eligible===true && (!o.local || clean(p.district)) &&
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

// A returning officer's aggregate excludes all individually simulated wins.
// Never take counts from the Advisor, polls or percentages. Resolve the
// national election clock separately in the existing Political World runner.
function certify(w,c,r,actor,report){
  const capacity=actor?.government?.legislatureSeats;
  if(!report || !clean(report.id) || !Number.isSafeInteger(capacity) || capacity<1 || !date(report.poll) ||
     compare(report.poll,c.date)>0 || !Array.isArray(report.parties) ||
     report.parties.some(p=>!clean(p?.id)) || r.certifications?.some(x=>x.poll===report.poll || x.id===report.id || compare(x.poll,report.poll)>0)) return null;
  const races=r.results.filter(x=>x.officeId===report.officeId && x.date===report.poll);
  if(!races.length || r.careers.some(k=>active(k)&&k.officeId===report.officeId&&k.poll===report.poll)) return null;
  const winners=races.filter(x=>x.won);
  const counts=new Map(report.parties.map(p=>[p.id,p.seats]));
  const known=n=>Number.isSafeInteger(n)&&n>=0;
  if(counts.size!==report.parties.length || counts.size!==actor.parties.length ||
     !actor.parties.every(p=>known(counts.get(p.id))) || !known(report.vacancies) || !known(report.independent)) return null;
  let independent=report.independent;
  for(const winner of winners){
    if(!winner.partyId) independent++;
    else if(counts.has(winner.partyId)) counts.set(winner.partyId,counts.get(winner.partyId)+1);
    else return null;
  }
  const parties=actor.parties.map(p=>({...p,seats:counts.get(p.id)}));
  const government={...actor.government,legislatureVacancies:report.vacancies,legislatureIndependentSeats:independent};
  const after={...actor,parties,government};
  if(assessPoliticalLegislativeCoverage(after).status!=="accounted") return null;
  const key=getPoliticalProfileKey(w,c.polity);
  if(!key) return null;
  r.certifications=[...(r.certifications||[]),{poll:report.poll,officeId:report.officeId,id:report.id,
    named:winners.map(x=>x.id),parties:parties.map(({id,seats})=>({id,seats})),independent,vacancies:report.vacancies}];
  return {...w,politicalActors:{...w.politicalActors,byPolity:{...w.politicalActors.byPolity,[key]:after}}};
}

export function domesticView(w,c){
  c=withDomesticEvidence(w,c);
  const ok=valid(w,c);
  const actor=ok?buildPublicPoliticalView(w,c.polity):null;
  const r=(ok&&records(w,c))||empty(c.polity);
  const {receipts,...view}=r;
  return {...view,careers:r.careers.map(k=>({...k,approval:score(person(c,k.personId)?.approval)})),parties:actor?.parties||[],government:actor?.government||null,
    chamber:assessPoliticalLegislativeCoverage(actor),laws:ok?lawsOf(w.laws,c.polity):[],
    offices:ok?offices(c).map(o=>({...o,available:open(w,c,o)})):[],
    terms:r.terms.map(t=>({...t,active:current(t,c),availablePowers:!current(t,c)?[]:t.powers.filter(power=>
      permitted(w,c,r,t.personId,power,t.jurisdiction))}))};
}

export function domesticPermission(w,c,id,power,jurisdiction){
  c=withDomesticEvidence(w,c);
  if(!valid(w,c)) return false;
  return permitted(w,c,records(w,c),id,power,jurisdiction);
}
function permitted(w,c,r,id,power,jurisdiction){
  const p=person(c,id);
  return !!r?.terms.some(t=>{
    const o=offices(c).find(x=>x.id===t.officeId);
    return o && t.personId===id && r.careers.some(k=>k.personId===id&&k.stage==="serving") && current(t,c) && qualified(p,c,o) && open(w,c,o) &&
      t.jurisdiction===jurisdiction && (!o.local || p.district===jurisdiction) &&
      (o.route!=="confidence" || leads(w,c,p)) && t.powers.includes(power) && o.powers.includes(power) &&
      (!o.requires || r.terms.some(base=>base.officeId===o.requires && base.personId===id && current(base,c)));
  });
}

// Solo life only. This checks an actor's own action, never a third-party
// office. Independent events use their own validation outside this gate.
// Neither a chamber seat nor an executive title permits a direct law write.
export function domesticWriteAllowed(w,c,kind,jurisdiction){
  const power=new Map([["institution","government"],["motion","motion"],["bill","bill"],
    ["vote","vote"],["resolve","vote"],["certify","certify"]]).get(kind);
  return !!power && !!c && domesticPermission(w,c,c.playerId,power,jurisdiction);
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

// Only a declared ambition with permission to proceed can stand in for
// explicit agreement. Loyalty, spending power and party support never do.
export function followerDecision(p,officeId){
  if(["accept","decline","defer"].includes(p.consent)) return p.consent;
  if(p.politicalInterest===false) return "decline";
  if(p.unavailable || !officeId || p.ambition?.officeId!==officeId) return "defer";
  return p.ambition.proceed===true?"accept":"defer";
}

// Context and evidence are supplied by the engine, never taken from a model proposal.
// This entry point is for the engine election runner only. Keeping the
// capability outside action/context data prevents a copied tag from using it.
export function certifyDomesticReturn(world,c,a){
  return dispatch(world,c,{...a,kind:"certify"},true);
}
export function applyDomesticAction(world,c,a){
  return dispatch(world,c,a,false);
}
function dispatch(world,c,a,internal){
  c=withDomesticEvidence(world,c);
  const fail=(reason,outcome="blocked")=>({world,outcome,reason,ids:[],due:null,next:reason});
  if(!valid(world,c)||!clean(a?.id)||!clean(a.personId)) return fail("Check the campaign, person and country.");
  if(rows(world.domesticPolitics?.countries).filter(x=>x.polity===c.polity).length>1)
    return fail("Reconcile duplicate country records.");
  const r=structuredClone(records(world,c)||empty(c.polity));
  const prior=rows(world.domesticPolitics?.countries).map(country=>rows(country.receipts).find(x=>x.id===a.id)).find(Boolean);
  if(prior) return {...prior,world,outcome:"replay"};
  if(world.recordChanges?.some?.(change=>change?.id===a.id && change.undone))
    return fail("Already undone.","replay");
  if(date(r.date) && compare(r.date,c.date)>0) return fail("This request is out of date.");
  const p=person(c,a.personId);
  if(!p || p.polity!==c.polity) return fail("Confirm the person's country and identity.","pending");
  if(p.invalidEvidence||!liveFact(p,c)) return fail("Recheck current eligibility.","pending");
  if(a.kind==="certify" && !internal && !domesticWriteAllowed(world,c,"certify",c.polity))
    return fail("Only the returning authority may certify an election.");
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
  if(!own && ["bill","vote","resolve","motion","institution"].includes(a.kind))
    return fail("Only the officeholder may take that decision.");
  if(a.kind==="certify"){
    const reports=rows(c.returns).filter(x=>x.id===a.returnId && x.polity===c.polity && liveFact(x,c));
    const report=reports.length===1?reports[0]:null;
    const office=offices(c).find(o=>o.id===report?.officeId);
    if(!own || !office || office.local || !office.powers.includes("vote")) return fail("Check the returning officer's report.");
    w=certify(w,c,r,actor,report);
    if(!w) return fail("No complete, unprocessed return matches this election.");
    return done("Parliamentary seats reconciled with the declared results.");
  }
  if(!own && a.kind!=="fund"){
    const specific=["withdraw","resign","join","leave","appoint"].includes(a.kind);
    const target=a.kind==="join"?a.partyId:a.kind==="leave"?k.partyId:null;
    const decisions=rows(c.decisions).filter(d=>d.round===c.round && d.actionId===a.id && d.personId===p.id &&
      d.campaignId===c.campaignId && d.polity===c.polity && d.kind===a.kind &&
      d.date===c.date && (d.partyId??null)===target && liveFact(d,c));
    const decision=specific?(decisions.length===1?decisions[0].decision:"defer"):followerDecision(p,a.officeId);
    if(specific && decision==="decline") return fail(p.name+" declined this change.");
    if(decision!=="accept"){
      if(a.kind!=="stand" || active(k) || k.stage==="serving") return fail("Ask for their agreement first.","pending");
      k.stage=decision==="decline"?"declined":"deferred";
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
    const approvals=rows(c.appointments).filter(x=>x.personId===p.id && x.officeId===a.officeId &&
      x.polity===c.polity && x.date===c.date && x.actionId===a.id && liveFact(x,c));
    const approval=approvals.length===1 && approvals[0].approved===true?approvals[0]:null;
    if(!o||!["appointment","confidence"].includes(o.route)||!open(w,c,o)||!qualified(p,c,o)||
       !Number.isInteger(o.months)||o.months<1||!approval) return fail("A current appointment decision is required.","pending");
    if(active(k)||r.terms.some(t=>t.officeId===o.id&&current(t,c))) return fail("Office or applicant unavailable.");
    const base=r.terms.find(t=>t.personId===p.id&&t.officeId===o.requires&&current(t,c));
    if(o.requires && !base) return fail("The required mandate is missing.");
    if(o.route==="confidence"){
      const chamber=assessPoliticalLegislativeCoverage(actor);
      const ids=Array.isArray(approval.coalition)?approval.coalition:[];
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
  if(a.kind==="institution"){
    // Review stores exactly one canonical operation. Never forward a free-form
    // reply with extra government lines, including on a missed-record check.
    if(!own || a.jurisdiction!==c.polity || !domesticWriteAllowed(w,c,"institution",c.polity))
      return fail("This office cannot change that institution.");
    const reviews=rows(c.institutionReviews).filter(x=>x.actionId===a.id && x.personId===p.id &&
      x.polity===c.polity && x.campaignId===c.campaignId && x.date===c.date && x.round===c.round &&
      x.confirmed===true && x.approved===true && liveFact(x,c));
    const op=reviews.length===1?reviews[0].operation:null;
    if(!["add","update","remove"].includes(op?.op) || !clean(op.fields?.name) ||
       JSON.stringify(op)!==JSON.stringify(a.operation)) return fail("Confirm the exact institution change.","pending");
    const before=normalizeGovernment(w.government);
    const existing=findInstitution(before,op.fields.name,{polity:c.polity});
    if(op.op==="add"?existing:!existing || existing.id!==reviews[0].institutionId)
      return fail("The institution changed. Check the current record.");
    const next=applyGovernmentOps(before,[op],{date:c.date,polity:c.polity});
    if(!next.changed || JSON.stringify(next.government)===JSON.stringify(before))
      return fail("No institution change was recorded.");
    w={...w,government:next.government};
    return done(next.notes[0]);
  }
  if(a.kind==="bill"){
    if(!own||!domesticWriteAllowed(w,c,"bill",c.polity)||!clean(a.title)||!clean(a.text))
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
    if(!b||!own||!domesticWriteAllowed(w,c,"vote",c.polity)) return fail("No open vote or mandate.");
    if(a.kind==="vote"){
      if(!["yes","no"].includes(a.choice)||b.votes.some(v=>v.personId===p.id)) return fail("Check your vote.");
      b.votes.push({personId:p.id,choice:a.choice});
      return done("Vote recorded.");
    }
    // Only an independently attested division can close a bill. No poll-to-seat conversion.
    const divisions=rows(c.divisions).filter(x=>x.billId===b.id&&x.date===c.date&&x.polity===c.polity&&liveFact(x,c));
    const tally=divisions.length===1?divisions[0]:null;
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
    const constituency=o.local?p.district:(p.constituency||p.district);
    if(!clean(constituency)) return fail("Which constituency?","pending");
    if(r.results.some(x=>x.personId===p.id&&x.date===poll)) return fail("Already contested.");
    if(r.careers.some(x=>active(x)&&x.officeId===o.id&&x.poll===poll&&x.constituency===constituency&&x.partyId&&x.partyId===k.partyId))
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
    Object.assign(k,{id:a.id,officeId:o.id,jurisdiction,stage:"selection",constituency,poll,plans,deadlines,
      due:deadlines[0],started:c.date,limit,spent:0,work:0});
    return done(p.name+" applied for "+o.name+".");
  }
  if(a.kind==="withdraw" && active(k)){
    w=closePlans(w,k);
    k.stage="withdrawn";
    return done(p.name+" withdrew.");
  }
  if(a.kind==="resign" && a.country && own){
    // An office his country's own record gives him (hisOffice.js).
    w=withResigned(w,c.playerId,a.country);
    if(w===world) return fail("The office could not be given up.");
    // (Won through Parliament, it is his career's office too.)
    if(k.stage==="serving" && a.country===c.polity && offices(c).some(o=>o.id===k.officeId&&o.route==="confidence")){
      for(const t of r.terms.filter(t=>t.personId===p.id&&t.officeId===k.officeId&&current(t,c))) Object.assign(t,{departure:"resigned",left:c.date});
      k.stage="resigned";
      k.due=null;
    }
    return done(p.name+" resigned.");
  }
  if(a.kind==="resign" && k.stage==="serving"){
    for(const t of r.terms.filter(t=>t.personId===p.id&&current(t,c))) Object.assign(t,{departure:"resigned",left:c.date});
    w=release(w,c,k);
    k.stage="resigned";
    k.due=null;
    return done(p.name+" resigned.");
  }
  if(a.kind==="motion" && own && clean(a.title) && domesticWriteAllowed(w,c,"motion",a.jurisdiction)){
    r.motions.push({id:a.id,title:a.title,personId:p.id,jurisdiction:a.jurisdiction,date:c.date,status:"tabled"});
    return done("Motion tabled by "+p.name+".");
  }
  if(active(k) && (!qualified(p,c,offices(c).find(o=>o.id===k.officeId)||{}) ||
      (k.jurisdiction!==c.polity && p.district!==k.jurisdiction))) return fail("Recheck the candidate's eligibility.");
  if(!active(k)||compare(c.date,k.poll)>=0) return fail("No open campaign for that action.");
  if(a.kind==="campaign"){
    if(k.lastWork===c.date) return fail("Today's canvassing is already recorded.");
    k.work++;
    k.lastWork=c.date;
    return done(p.name+" canvassed in "+k.jurisdiction+".");
  }
  if(a.kind==="fund"){
    if(!Array.isArray(rows(world.domesticPolitics?.countries).find(x=>x.polity===c.polity)?.receipts))
      return fail("Check earlier campaign payments before paying again.");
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
function raceScore(k,p,actor){
  const party=actor?.parties?.find(x=>x.id===k.partyId);
  const baseline={};
  if(score(p.support)===null) baseline.support=30;
  if(score(k.reputation)===null) baseline.reputation=40;
  if(k.partyId && score(party?.support?.percent)===null) baseline.organisation=0;
  const inputs={baseline,basis:Object.keys(baseline).length?"Simulation defaults (not polling)":"Campaign records",support:score(p.support)??30,reputation:score(k.reputation)??40,
    organisation:score(party?.support?.percent)??0,work:k.work,spent:k.spent,
    events:Math.max(-25,Math.min(25,Number(p.campaignImpact)||0)),
    routine:Math.min(12,Math.floor(diffGameDays(k.started,k.poll)/7))};
  const total=score(Math.round(inputs.support*.55+inputs.reputation*.3+inputs.organisation*.12+
    inputs.routine+Math.min(18,k.work*3)+Math.min(10,Math.sqrt(k.spent)/3)+inputs.events));
  return {inputs,total};
}
function settle(r,k,p,o,c,actor){
  const {inputs,total}=raceScore(k,p,actor);
  const contest=JSON.stringify([c.polity,o.id,k.constituency,k.poll]);
  const seats=Number.isSafeInteger(o.seats)&&o.seats>0?o.seats:1;
  const won=total>=50 && r.results.filter(x=>x.contest===contest&&x.won).length<seats;
  r.results.push({id:k.id,contest,officeId:o.id,constituency:k.constituency,personId:k.personId,partyId:k.partyId,date:k.poll,inputs,total,won});
  k.reputation=score(inputs.reputation+(won?8:2));
  k.reputationBasis="Simulated campaign outcome";
  k.due=null;
  if(won) seat(r,k,o,k.poll);
  else k.stage="lost";
  news(r,k.poll,p.name+(won?" won ":" lost ")+o.name+" in "+k.jurisdiction+".");
}

export function advanceDomesticPolitics(world,c){
  const rawContext=c;
  c=withDomesticEvidence(world,c);
  if(!valid(world,c)) return world;
  // An already recorded independent ambition can mature without a pending
  // Advisor message. Bind it to its own date and ID, even across a long skip.
  const ambitions=(c.people||[]).filter(p=>p.id!==c.playerId && clean(p.ambition?.id) &&
    date(p.ambition.date) && p.ambition.proceed===true && p.polity===c.polity &&
    compare(p.ambition.date,c.date)<=0 && followerDecision(p,p.ambition.officeId)==="accept")
    .sort((a,b)=>compare(a.ambition.date,b.ambition.date));
  for(const p of ambitions){
    const a=p.ambition;
    const id="initiative-"+p.id+"-"+a.id;
    if(records(world,c)?.receipts.some(x=>x.id===id)) continue;
    world=applyDomesticAction(world,{...c,date:a.date},{id,kind:"stand",personId:p.id,officeId:a.officeId,limit:0}).world;
  }
  const prior=records(world,c);
  if(!prior || (date(prior.date)&&compare(prior.date,c.date)>0)) return world;
  if(!prior.careers.some(k=>active(k)||k.stage==="serving")) return world;
  const r=structuredClone(prior);
  let w=world,changed=false;
  for(const k of r.careers){
    if(!active(k)&&k.stage!=="serving") continue;
    const p=person(c,k.personId);
    const o=offices(c).find(o=>o.id===k.officeId);
    if(!o||!p||p.invalidEvidence) continue;
    // A successor ends executive power, not the underlying elected seat.
    if(k.stage==="serving" && o.route==="confidence" && !leads(w,c,p)){
      const term=r.terms.find(t=>t.id===k.id && !t.departure);
      if(term){
        Object.assign(term,{departure:"replaced",left:c.date});
        const base=r.terms.find(t=>t.id===term.parent && !t.departure);
        if(base) Object.assign(k,{id:base.id,officeId:base.officeId,due:base.end,jurisdiction:base.jurisdiction});
        else Object.assign(k,{stage:"replaced",due:null});
        news(r,c.date,p.name+" left executive office.");
        changed=true;
      }
    }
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
  const due=r.careers.filter(k=>date(k.due) && compare(k.due,c.date)<=0);
  const actor=getPoliticalProfile(w,c.polity);
  // Reuse a single fact projection for candidates sharing a deadline.
  const dates=new Map();
  const at=day=>{
    if(!dates.has(day)) dates.set(day,withDomesticEvidence(world,{...rawContext,date:day}));
    return dates.get(day);
  };
  const scores=new Map();
  const rank=k=>{
    if(k.stage!=="candidate") return 0;
    if(!scores.has(k)) scores.set(k,raceScore(k,person(at(k.due),k.personId)||{},actor).total);
    return scores.get(k);
  };
  const byDeadline=(a,b)=>compare(a.due,b.due)||rank(b)-rank(a)||
    (a.personId<b.personId?-1:a.personId>b.personId?1:0);
  due.sort(byDeadline);
  while(due.length){
    // A single-seat race must pick the strongest campaign, independent of
    // application order. Stable person IDs resolve an exact tie.

    const k=due.shift();
    const o=offices(c).find(x=>x.id===k.officeId);
    if(k.stage==="serving"){
      for(const t of r.terms.filter(t=>t.personId===k.personId&&!t.departure)) Object.assign(t,{departure:"expired",left:k.due});
      w=release(w,c,k);
      k.stage="expired";
      news(r,k.due,k.name+" finished the term.");
      k.due=null;
    }else{
      const milestone=at(k.due);
      const evidence=person(milestone,k.personId);
      if(!o||!qualified(evidence,milestone,o)||!open(w,c,o) ||
         (o.local && evidence.district!==k.jurisdiction)) continue;
      const i=["selection","nomination","candidate"].indexOf(k.stage);
      if(i<0) continue;
      w={...w,schedule:withPlanDone(w.schedule,k.plans[i])};
      if(i===2) settle(r,k,evidence,o,c,getPoliticalProfile(w,c.polity));
      else if((i===0 && evidence.selected===false)||(i===1 && evidence.nominated===false)){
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
    if(k.due && compare(k.due,c.date)<=0){
      let lo=0,hi=due.length;
      while(lo<hi){
        const mid=(lo+hi)>>1;
        if(byDeadline(due[mid],k)<0) lo=mid+1;
        else hi=mid;
      }
      due.splice(lo,0,k);
    }
  }
  // Settled through this date even when nothing fell due, so one long skip and the same days in smaller skips leave
  // the same record (the politics QA, 2026-12-20, P2). Never moved back.
  if(!changed && (!r.careers.length || (date(r.date) && compare(r.date,c.date)>=0))) return world;
  r.date=c.date;
  return save(w,c,r);
}
