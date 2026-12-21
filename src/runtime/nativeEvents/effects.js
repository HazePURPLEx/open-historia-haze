import { diffGameDays, compareGameDates } from "../gameDates.js";
import { adultsEligible, relationshipOf } from "../relationshipDecisions.js";
import { MOMENT_SECTIONS, momentsToday } from "../rewind.js";
import { PLAN_PARTS } from "../schedule.js";
import { adult, free, pay, person, projectStatus, putBooking, remember, noteSkill } from "./adapters/domain.js";
import { publish, story } from "./adapters/publicity.js";
import { verifiedPass, recordedResult } from "./chains.js";
import { date, definition, id, later, only, rows } from "./state.js";

// i18n-ignore: planner record descriptions and domain identifiers.
const meetings = {
  scheduleCalibration:["Workshop calibration","project"],
  schedulePublicDemo:["Public prototype demonstration","project","workingPrototype","calibrationPassed"],
  schedulePrivateDemo:["Private prototype viewing","project","workingPrototype","calibrationPassed"],
  schedulePrivateViewing:["Private prototype viewing","project","workingPrototype","calibrationPassed"],
  scheduleFeedbackSession:["Peer feedback","work","reviewerAccepted"],
  scheduleFeedback:["Peer feedback","work","reviewerAccepted"],
  scheduleInterview:["Candidate interview","work","knownCandidate"],
  scheduleInvestorMeeting:["Funding discussion","work","verifiedDemo","suitableInvestor"],
  schedulePressInterview:["Press interview","work","publicCoverage"],
  scheduleResponse:["Competitive response","work","publicDemo","knownCompetitor"],
  acceptInvitation:["Time together","date","mutualInterest","boundariesClear"],
  rescheduleInvitation:["Time together","date","mutualInterest","boundariesClear"]
};
export const effectIds=Object.freeze([...Object.keys(meetings),"offerPeerReview","dismiss","acknowledge",
  "offerConversation","declineInvitation","writtenReply","keepPrototypeSecret","requestWrittenNotes",
  "withdrawReview","noteTalent","scheduleMeeting","watchContact","recordStatement","logConversation",
  "proposeOtherTime","recordPublicity","requestRemoval","watchStory","addDiaryReminder"]);

const data=(map,key)=>map && Object.hasOwn(map,key) ? map[key] : {};
export function liveFacts(s,o) {
  const d=definition(s,o.definitionId);
  const row=only(s.opportunities,r=>r && d?.subject && r.trigger===d.trigger && r[d.subject]===o.subjectId &&
    (r.campaignId===undefined || r.campaignId===s.campaignId) && (!r.date || r.date===o.date));
  const binding=data(s.bindings,o.occurrenceId);
  const parent=o.parentId && only(s.world.nativeEvents.receipts,r=>r.occurrenceId===o.parentId);
  const projectId=d?.subject==="projectId" ? o.subjectId : o.projectId ?? binding.projectId ?? o.subjectId;
  const {project,reason:projectReason}=projectStatus(s,projectId);
  const facts={...row?.facts,...data(s.factsBySubject,o.subjectId)};
  if (d?.trigger==="history.checkpointSettled" && o.comparison) Object.assign(facts,o.comparison);
  if (d?.trigger==="calendar.memoryApproaching") {
    const m=only(d.milestones,m=>m.id===o.subjectId);
    if (date(m?.date)) {
      facts.date=m.date;
      facts.milestone=m.id;
      facts.leadDays=diffGameDays(o.date,m.date);
    }
  }
  // Never fall back to the current civilian identity on anonymous footage.
  if (d?.trigger==="media.emperorFootage" || d?.requires?.civilianIdentityHidden) delete facts.identity;
  if (d?.subject==="contactId") {
    const c=person(s,o.subjectId)?.c;
    facts.contactAdult=!!c && adult(c.born,s.date);
    facts.playerAdult=adult(s.world.character?.born,s.date);
    facts.contactAvailable ??= facts.contactFree;
    facts.knownCandidate ??= facts.knownContact && facts.recordedSkill;
    facts.verifiedDemo ??= facts.demoVerified;
  }
  if (d?.recordedCalibration) delete facts.result;
  if (project) {
    facts.workingPrototype=project.workingPrototype===true;
    facts.activeResearchTag=project.tag;
    facts.calibrationPassed=verifiedPass(s,project);
    if (project.calibration) facts.calibrationCompleted=only(s.world.schedule?.plans,p=>
      p.id===project.calibration.planId && !later(p.date,s.date))?.status==="done";
    if (["schedulePublicDemo","schedulePrivateDemo","schedulePrivateViewing"].includes(parent?.effect)) {
      const p=only(s.world.schedule?.plans,p=>p.id===parent.planId);
      facts.verifiedDemo=p?.status==="done" && !later(p.date,s.date);
      facts.publicDemo=facts.verifiedDemo && parent.effect==="schedulePublicDemo";
      if (d.trigger === "event.demoHeld" && s.investors) {
        facts.demoVerified = facts.publicDemo;
        facts.suitableInvestor = rows(s.investors).some(i => i.id === o.subjectId && i.since <= p?.date);
        facts.contactAvailable = facts.suitableInvestor;
      }
    }
    if (parent?.effect==="scheduleCalibration") {
      const plan=only(s.world.schedule?.plans,p=>p.id===parent.planId);
      facts.calibrationCompleted=plan?.status==="done" && !later(plan.date,s.date);
      facts.calibrationPassed=verifiedPass(s,project,parent.planId);
      if (d.recordedCalibration) facts.result=recordedResult(s,project,parent.planId);
    }
  }
  if (o.parentId && o.contactId) {
    const decision=only(s.reviewDecisions,r=>r?.parentId===o.parentId && r.contactId===o.contactId &&
      r.campaignId===s.campaignId && r.subjectId===projectId && date(r.date) &&
      parent && !later(parent.date,r.date) && !later(r.date,s.date));
    facts.reviewerAccepted=decision?.accepted===true;
    if (parent?.effect==="offerPeerReview" && parent.contactId===o.contactId) {
      facts.reviewOffered=true;
      facts.contactAvailable=rows(s.reviewers).some(r=>r.id===o.contactId && r.available===true &&
        (!r.projectId || r.projectId===projectId));
    }
  }
  if (d?.subject==="bookingId") {
    if (parent?.planId===o.subjectId && parent.subjectId===projectId) facts.bookingEffect=parent.effect;
    facts.result=recordedResult(s,project,o.subjectId);
    facts.testResultRecorded=!!facts.result;
  }
  if (project?.calibration) facts.lastTestResult=facts.calibrationPassed?"passed":"failed";
  const start=project?.started || row?.eligibleFrom;
  const activeDays=date(start) ? diffGameDays(start,s.date)+(row?.priorActiveDays ?? 0) : project?.activeDays ?? row?.activeDays;
  return {facts,activeDays,project,projectReason};
}

export function prerequisites(s,o,live) {
  const needs=definition(s,o.definitionId).requires ?? {};
  if (needs.activeResearchTag && !live.project) return live.projectReason;
  for (const [k,v] of Object.entries(needs)) {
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

export function buildEffects(s,o,optionId) {
  const d=definition(s,o.definitionId);
  const choice=only(d.choices,c=>c.id===optionId);
  const effect=choice?.effect;
  if (!effectIds.includes(effect)) return {reason:"unavailable"};
  const live=liveFacts(s,o);
  if (Object.entries(choice.requires ?? {}).some(([k,v])=>live.facts[k]!==v)) return {reason:"requirements"};
  // Dismissals must still match the offered choice and any result guard.
  // Losing the underlying opportunity only blocks actions that depend on it.
  if (effect==="dismiss") return {operations:[]};
  const reason=prerequisites(s,o,live);
  if (reason) return {reason};
  const {facts,project}=live;
  const spec=meetings[effect];
  const feedback=["scheduleFeedback","scheduleFeedbackSession"].includes(effect);
  const review=effect==="offerPeerReview" || feedback;
  const request=["scheduleMeeting","watchContact","noteTalent","requestWrittenNotes","withdrawReview"].includes(effect);
  if (["requestWrittenNotes","withdrawReview"].includes(effect) && facts.reviewerAccepted!==true) return {reason:"contact"};
  if (effect==="keepPrototypeSecret" && !facts.calibrationPassed) return {reason:"project"};
  const social=["acceptInvitation","rescheduleInvitation","offerConversation","logConversation","proposeOtherTime","declineInvitation"].includes(effect);
  const workspace=spec?.[1]==="project";
  if ((workspace || review) && !project) return {reason:live.projectReason};
  if (spec?.slice(2).some(k=>facts[k]!==true) || (effect==="writtenReply" && facts.publicCoverage!==true))
    return {reason:"requirements"};
  const binding=data(s.bindings,o.occurrenceId);
  const source=recordId(o.occurrenceId);
  const changes=[];
  let contact;
  // An outlet can arrange a press slot without creating a fictional person in the Circle.
  const desk = effect === "schedulePressInterview" && d.trigger === "press.coverageRecorded" &&
    facts.publicCoverage && s.pressDesks?.get(o.subjectId);
  if (!desk && (request || review || social || (spec && !workspace && effect!=="scheduleResponse"))) {
    const reviewer=review && rows(s.reviewers).find(r=>r && (!r.projectId || r.projectId===project.id) &&
      (d.subject!=="contactId" || o.subjectId===r.id) && (!binding.contactId || binding.contactId===r.id) && (!o.contactId || o.contactId===r.id) && r.available===true);
    const key=review ? reviewer?.id : binding.contactId ?? o.subjectId;
    if (d.subject==="contactId" && key!==o.subjectId) return {reason:"contact"};
    contact=id(key) && person(s,key);
    if (!contact || contact.c.group==="secret" || contact.life.paused ||
        (contact.life.busyUntil && !later(s.date,contact.life.busyUntil)) ||
        (social && (!adult(contact.c.born,s.date) || !adult(s.world.character?.born,s.date))) ||
        (!request && !review && effect!=="declineInvitation" && facts.contactAvailable!==true)) return {reason:"contact"};
    if (social && effect!=="declineInvitation" && (!adultsEligible(s.world,contact.c,s.date) ||
        facts.boundariesClear!==true || facts.refused===true || facts.withdrawn===true ||
        ["paused","ended"].includes(relationshipOf(s.world,{id:key},s.date)?.status) ||
        ["hostile","cold"].includes(contact.c.standing))) return {reason:"contact"};
    if (["logConversation","offerConversation"].includes(effect) && facts.sharedVenue!==true) return {reason:"requirements"};
  }
  if (!spec) {
    if (effect==="noteTalent") changes.push({type:"skill",contactId:contact.c.id,skill:facts.skill});
    if (["recordStatement","recordPublicity"].includes(effect)) {
      const op=story(effect,facts,choice,source,s.date);
      if (!op) return {reason:"identity"};
      changes.push(op);
    }
    if (effect==="addDiaryReminder") {
      const milestone=only(d.milestones,m=>m.id===o.subjectId);
      if (!date(milestone?.date) || later(s.date,milestone.date)) return {reason:"stale"};
      changes.push({type:"reminder",date:milestone.date});
    }
    const text={scheduleMeeting:"Requested a meeting",requestWrittenNotes:"Requested written feedback",
      withdrawReview:"Withdrew the review request",logConversation:"Spoke in person",
      proposeOtherTime:"Suggested another time",offerPeerReview:"Requested a peer review",offerConversation:"Offered a conversation",
      declineInvitation:"Declined the invitation"}[effect];
    if (text) changes.push({type:"memory",contactId:contact.c.id,source,date:s.date,text});
    return {operations:changes};
  }
  const [what,kind]=spec;
  if (feedback && binding.planId) {
    const p=only(s.world.schedule?.plans,p=>p.id===binding.planId);
    if (p?.status!=="planned" || p.with!==contact.c.name || !later(p.date,s.date)) return {reason:"slot"};
    return {operations:[{type:"reuse",id:p.id,date:p.date,contactId:contact.c.id}]};
  }
  if (feedback && rows(s.world.nativeEvents.receipts).some(r=>r.contactId===contact.c.id &&
      ["scheduleFeedbackSession","scheduleFeedback"].includes(r.effect) &&
      rows(s.world.schedule?.plans).some(p=>p.id===r.planId && p.status==="planned"))) return {reason:"booked"};
  const slot=firstSlot(s,o,effect,contact,facts);
  if (!slot) return {reason:"slot"};
  const fee=slot.cost ?? 0;
  if (!Number.isSafeInteger(fee) || fee<0 || (fee && (binding.authorizedCost!==fee ||
      binding.slotId!==slot.id || binding.effect!==effect))) return {reason:"funds"};
  if (fee) changes.push({type:"pay",amount:fee,text:what,date:s.date});
  changes.push({type:"book",id:source,slotId:slot.id,date:slot.date,part:slot.part,where:slot.where,
    with:contact?.c.name ?? (desk || ""),what,kind,source:"Planner"});
  if (contact) changes.push({type:"memory",contactId:contact.c.id,date:s.date,source,text:what,planId:source,due:slot.date});
  return {operations:changes};
}

export function applyEffects(s,operations) {
  let world=s.world;
  for (const op of operations) {
    switch(op.type) {
      case "pay": {
        const paid=pay(world,s.player,op);
        if (!paid) return {reason:"funds"};
        // Older moment snapshots omit the country balance. Do not allow a
        // rewind to erase the delivery and ledger but keep the debit.
        const last=momentsToday(world,op.date).at(-1);
        if (last && paid.countryStats!==world.countryStats &&
            (!MOMENT_SECTIONS.includes("countryStats") || !Object.hasOwn(last.sections ?? {},"countryStats")))
          return {reason:"rewind"};
        world=paid;
        break;
      }
      case "book": world=putBooking(world,op); if (!world) return {reason:"capacity"}; break;
      case "memory": world=remember(world,op); if (!world) return {reason:"contact"}; break;
      case "press": world=publish(world,op); if (!world) return {reason:"identity"}; break;
      case "skill": world=noteSkill(world,op); if (!world) return {reason:"contact"}; break;
      case "reminder": // The receipt owns the private reminder.
      case "reuse": break;
      default: return {reason:"unavailable"};
    }
  }
  return {world};
}

// Same selection for pending cards and acceptance, including occupied
// sessions, protected time and explicit per-offer slot bindings.
export function firstSlot(s,o,effect,contact,facts) {
  const binding=data(s.bindings,o.occurrenceId);
  const slots=rows(meetings[effect]?.[1]==="project" ? s.workshopSlots : s.meetingSlots);
  const slot=slots.filter(t=>t && (!t.subjectId || t.subjectId===o.subjectId) &&
    (effect!=="acceptInvitation" || !facts.date || (facts.date===t.date && (!facts.part || t.part===facts.part))) &&
    (!t.contactId || t.contactId===contact?.c.id) && (!binding.slotId || binding.slotId===t.id) &&
    (!t.effect || t.effect===effect) && free(s,t,contact))
    .sort((a,b)=>compareGameDates(a.date,b.date) || PLAN_PARTS.indexOf(a.part)-PLAN_PARTS.indexOf(b.part) ||
      (a.id<b.id?-1:a.id>b.id?1:0))[0];
  return slot && only(slots,t=>t?.id===slot.id);
}
