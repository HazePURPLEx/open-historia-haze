import { diffGameDays, compareGameDates } from "../gameDates.js";
import { PLAN_PARTS } from "../schedule.js";
import { adult, free, pay, person, projectOf, putBooking, remember } from "./adapters/domain.js";
import { verifiedPass } from "./chains.js";
import { date, definition, id, later, only, rows } from "./state.js";

const meetings = {
  scheduleCalibration:["Workshop calibration","project"],
  schedulePublicDemo:["Public prototype demonstration","project","workingPrototype","calibrationPassed"],
  schedulePrivateDemo:["Private prototype viewing","project","workingPrototype","calibrationPassed"],
  scheduleFeedback:["Peer feedback","work","reviewerAccepted"],
  scheduleInterview:["Candidate interview","work","knownCandidate"],
  scheduleInvestorMeeting:["Funding discussion","work","verifiedDemo","suitableInvestor"],
  schedulePressInterview:["Press interview","work","publicCoverage"],
  scheduleResponse:["Competitive response","work","publicDemo","knownCompetitor"],
  acceptInvitation:["Time together","date","mutualInterest","boundariesClear"],
  rescheduleInvitation:["Time together","date","mutualInterest","boundariesClear"]
};
export const effectIds=Object.freeze([...Object.keys(meetings),"offerPeerReview","dismiss","acknowledge",
  "offerConversation","declineInvitation","writtenReply"]);

const data=(map,key)=>map && Object.hasOwn(map,key) ? map[key] : {};
export function liveFacts(s,o) {
  const d=definition(s,o.definitionId);
  const row=only(s.opportunities,r=>r && d?.subject && r.trigger===d.trigger && r[d.subject]===o.subjectId &&
    (r.campaignId===undefined || r.campaignId===s.campaignId) && (!r.date || r.date===o.date));
  const project=projectOf(s,o.subjectId);
  const facts={...row?.facts,...data(s.factsBySubject,o.subjectId)};
  if (project) {
    facts.workingPrototype=project.workingPrototype===true;
    facts.activeResearchTag=project.tag;
    facts.calibrationPassed=verifiedPass(s,project);
    if (project.calibration) facts.calibrationCompleted=only(s.world.schedule?.plans,p=>
      p.id===project.calibration.planId && !later(p.date,s.date))?.status==="done";
    const parent=o.parentId && only(s.world.nativeEvents.receipts,r=>r.occurrenceId===o.parentId);
    if (parent?.effect==="scheduleCalibration") {
      const plan=only(s.world.schedule?.plans,p=>p.id===parent.planId);
      facts.calibrationCompleted=plan?.status==="done" && !later(plan.date,s.date);
      facts.calibrationPassed=verifiedPass(s,project,parent.planId);
    }
  }
  if (o.parentId && o.contactId) {
    const decision=only(s.reviewDecisions,r=>r?.parentId===o.parentId && r.contactId===o.contactId &&
      r.campaignId===s.campaignId && r.subjectId===o.subjectId && date(r.date) && !later(r.date,s.date));
    facts.reviewerAccepted=decision?.accepted===true;
  }
  const start=project?.started || row?.eligibleFrom;
  const activeDays=date(start) ? diffGameDays(start,s.date)+(row?.priorActiveDays ?? 0) : project?.activeDays ?? row?.activeDays;
  return {facts,activeDays,project};
}

export function prerequisites(s,o,live) {
  for (const [k,v] of Object.entries(definition(s,o.definitionId).requires ?? {})) {
    if (k==="power") {
      if (!rows(s.world.character?.powers).some(p=>p?.name===v && p.active!==false &&
          String(p.setting).toLowerCase()!=="off")) return "requirements";
    } else if (k==="minimumActiveDays") {
      if (!Number.isSafeInteger(live.activeDays) || live.activeDays<v) return "requirements";
    } else if (k==="activeResearchTag") {
      if (live.project?.tag!==v) return "project";
    } else if (live.facts[k]!==v) return "requirements";
  }
}

// Planner IDs can exceed 60 characters. A compact, deterministic plan ID is
// only a lookup key. Collisions fail closed and never replace another plan.
function recordId(key) {
  let a=2166136261,b=5381;
  for (let i=0;i<key.length;i++) {
    a=Math.imul(a^key.charCodeAt(i),16777619);
    b=Math.imul(b,33)^key.charCodeAt(i);
  }
  return "native-"+(a>>>0).toString(36)+"-"+(b>>>0).toString(36);
}

export function buildEffects(s,o,effect) {
  if (!effectIds.includes(effect)) return {reason:"unavailable"};
  if (effect==="dismiss") return {operations:[]};
  const live=liveFacts(s,o);
  const reason=prerequisites(s,o,live);
  if (reason) return {reason};
  const {facts,project}=live;
  const spec=meetings[effect];
  const review=effect==="offerPeerReview" || effect==="scheduleFeedback";
  const social=["acceptInvitation","rescheduleInvitation","offerConversation","declineInvitation"].includes(effect);
  const workspace=spec?.[1]==="project";
  if ((workspace || review) && !project) return {reason:"project"};
  if (spec?.slice(2).some(k=>facts[k]!==true) || (effect==="writtenReply" && facts.publicCoverage!==true))
    return {reason:"requirements"};
  const binding=data(s.bindings,o.occurrenceId);
  const source=recordId(o.occurrenceId);
  const changes=[];
  let contact;
  if (review || social || (spec && !workspace && effect!=="scheduleResponse")) {
    const reviewer=review && only(s.reviewers,r=>r && (!r.projectId || r.projectId===o.subjectId) &&
      (!binding.contactId || binding.contactId===r.id) && (!o.contactId || o.contactId===r.id) && r.available===true);
    const key=review ? reviewer?.id : binding.contactId ?? o.subjectId;
    contact=id(key) && person(s,key);
    if (!contact || contact.c.group==="secret" || contact.life.paused ||
        (contact.life.busyUntil && !later(s.date,contact.life.busyUntil)) ||
        (social && (!adult(contact.c.born,s.date) || !adult(s.world.character?.born,s.date))) ||
        (!review && effect!=="declineInvitation" && facts.contactAvailable!==true)) return {reason:"contact"};
    if (social && effect!=="declineInvitation" && (facts.boundariesClear!==true ||
        ["hostile","cold"].includes(contact.c.standing))) return {reason:"contact"};
    if (effect==="offerConversation" && facts.sharedVenue!==true) return {reason:"requirements"};
  }
  if (!spec) {
    const text={offerPeerReview:"Requested a peer review",offerConversation:"Offered a conversation",
      declineInvitation:"Declined the invitation"}[effect];
    if (text) changes.push({type:"memory",contactId:contact.c.id,source,date:s.date,text});
    return {operations:changes};
  }
  const [what,kind]=spec;
  if (effect==="scheduleFeedback" && binding.planId) {
    const p=only(s.world.schedule?.plans,p=>p.id===binding.planId);
    if (p?.status!=="planned" || p.with!==contact.c.name || !later(p.date,s.date)) return {reason:"slot"};
    return {operations:[{type:"reuse",id:p.id,date:p.date,contactId:contact.c.id}]};
  }
  const slots=rows(workspace?s.workshopSlots:s.meetingSlots);
  const slot=slots.filter(t=>t && (!t.subjectId || t.subjectId===o.subjectId) &&
    (!t.contactId || t.contactId===contact?.c.id) && (!binding.slotId || binding.slotId===t.id) &&
    (!t.effect || t.effect===effect) && free(s,t,contact))
    .sort((a,b)=>compareGameDates(a.date,b.date) || PLAN_PARTS.indexOf(a.part)-PLAN_PARTS.indexOf(b.part) ||
      (a.id<b.id?-1:a.id>b.id?1:0))[0];
  if (!slot || !only(slots,t=>t?.id===slot.id)) return {reason:"slot"};
  const fee=slot.cost ?? 0;
  if (!Number.isSafeInteger(fee) || fee<0 || (fee && (binding.authorizedCost!==fee ||
      binding.slotId!==slot.id || binding.effect!==effect))) return {reason:"funds"};
  if (fee) changes.push({type:"pay",amount:fee,text:what,date:s.date});
  changes.push({type:"book",id:source,slotId:slot.id,date:slot.date,part:slot.part,where:slot.where,
    with:contact?.c.name ?? "",what,kind,source:"Planner"});
  if (contact) changes.push({type:"memory",contactId:contact.c.id,date:s.date,source,text:what,planId:source,due:slot.date});
  return {operations:changes};
}

export function applyEffects(s,operations) {
  let world=s.world;
  for (const op of operations) {
    switch(op.type) {
      case "pay": world=pay(world,s.player,op); if (!world) return {reason:"funds"}; break;
      case "book": world=putBooking(world,op); if (!world) return {reason:"capacity"}; break;
      case "memory": world=remember(world,op); if (!world) return {reason:"contact"}; break;
      case "reuse": break;
      default: return {reason:"unavailable"};
    }
  }
  return {world};
}
