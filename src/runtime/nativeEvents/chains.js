// Store links to domain evidence, never a second copy of the schedule or research ledger.
import { addGameDays } from "../gameDates.js";
import { date, definition, guard, id, identity, later, only, prune, readState, rows, updated } from "./state.js";
import { projectStatus, person } from "./adapters/domain.js";

const limits=16;
const bookings=new Set(["scheduleCalibration","schedulePublicDemo","schedulePrivateDemo","schedulePrivateViewing"]);
const gates={
  scheduleCalibration:"calibrationCompleted", offerPeerReview:"reviewerAccepted",
  schedulePublicDemo:"publicDemo",schedulePrivateDemo:"verifiedDemo",schedulePrivateViewing:"verifiedDemo"
};

// Edges are allowed by the registry. With multiple destinations the host can
// further restrict a particular effect using snapshot.routes[definitionId][effect].
export function queueChecks(s,state,o,receipt) {
  const effect=receipt.effect;
  const parent=definition(s,o.definitionId);
  const result=parent.recordedCalibration || parent.requires?.bookingEffect==="scheduleCalibration";
  if (result) {
    if (effect!=="dismiss" || receipt.facts?.result!=="passed") return state;
  } else if (["dismiss","declineInvitation","keepPrototypeSecret"].includes(effect)) return state;
  const depth=(o.depth ?? 1)+1;
  const route=s.routes?.[o.definitionId]?.[effect];
  const checks=[];
  for (const key of rows(parent.followUps)) {
    const child=definition(s,key);
    if (!child || depth>limits || key===o.definitionId ||
        (route!==undefined && !rows(route).includes(key))) continue;
    const needs=child.requires ?? {};
    // A raw pack binds a cold start to the booking and a demo to the project.
    // The older translated pack used the project for both cards.
    const test=effect==="scheduleCalibration" && needs.bookingEffect===effect && needs.testResultRecorded;
    const review=effect==="offerPeerReview" && needs.reviewOffered;
    if (route===undefined && !test && !review && gates[effect] && !needs[gates[effect]] &&
        !(effect==="schedulePublicDemo" && (needs.verifiedDemo || needs.demoVerified))) continue;
    if (["schedulePrivateDemo","schedulePrivateViewing"].includes(effect) && (needs.publicDemo || needs.publicCoverage)) continue;
    const booking=receipt.planId && only(s.world.schedule?.plans,p=>p?.id===receipt.planId);
    const earliest=addGameDays(s.date,1);
    if (!date(earliest) || !later(earliest,s.date)) continue;
    checks.push({campaignId:s.campaignId,parentId:o.occurrenceId,parentDate:s.date,
      parentDefinitionId:o.definitionId,definitionId:key,version:child.version,
      subjectId:receipt.facts?.projectId ?? o.subjectId,depth,earliest,effect,identityId:receipt.identityId,
      ...(receipt.contactId ? {contactId:receipt.contactId} : {}),
      ...(booking ? {planId:booking.id,planDate:booking.date,part:booking.part} : {})});
  }
  return {...state,checks:[...rows(state.checks),...checks]};
}

function evidence(s,q,child) {
  const item=definition(s,q.parentDefinitionId);
  if (q.campaignId!==s.campaignId || !child || child.version!==q.version ||
      !item?.followUps?.includes(child.id) || q.depth>limits) return null;
  if (q.identityId!==identity(s)) return {waiting:true};
  const {project,reason}=projectStatus(s,q.subjectId);
  if (reason==="projectPaused") return {waiting:true};
  if ((bookings.has(q.effect) || q.effect==="offerPeerReview") && !project) return null;
  const facts={...s.factsBySubject?.[q.subjectId]};
  if (project) {
    facts.activeResearchTag=project.tag;
    facts.workingPrototype=project.workingPrototype===true;
    if (project.calibration) {
      facts.calibrationCompleted=only(s.world.schedule?.plans,p=>p.id===project.calibration.planId)?.status==="done";
      facts.calibrationPassed=verifiedPass(s,project);
    }
  }
  let when=q.earliest;
  if (q.planId) {
    const p=only(s.world.schedule?.plans,p=>p?.id===q.planId);
    if (!p || p.status==="missed" || p.date!==q.planDate || p.part!==q.part ||
        (q.contactId && p.with!==person(s,q.contactId)?.c.name)) return null;
    if (p.status!=="done" || later(p.date,s.date)) return {waiting:true};
    when=addGameDays(p.date,1);
  }
  if (q.effect==="scheduleCalibration") {
    if (project.calibration?.planId && project.calibration.planId!==q.planId) return null;
    if (child.recordedCalibration || child.requires?.testResultRecorded) {
      facts.result=recordedResult(s,project,q.planId);
      if (!facts.result) return {waiting:true};
      facts.bookingEffect=q.effect;
      facts.testResultRecorded=true;
      if (later(project.calibration.date,when)) when=project.calibration.date;
    }
    facts.calibrationCompleted=true;
    facts.calibrationPassed=verifiedPass(s,project,q.planId);
    if (child.requires?.calibrationPassed && !facts.calibrationPassed)
      return project.calibration?.passed===false ? null : {waiting:true};
  }
  if (q.effect==="offerPeerReview") {
    const contact=person(s,q.contactId);
    if (!contact) return null;
    const answer=only(s.reviewDecisions,r=>r?.parentId===q.parentId && r.contactId===q.contactId &&
      r.subjectId===q.subjectId && r.campaignId===q.campaignId && date(r.date) &&
      !later(q.parentDate,r.date) && !later(r.date,s.date));
    if (!answer) return {waiting:true};
    if (answer.accepted!==true) return null;
    facts.reviewerAccepted=true;
    facts.reviewOffered=true;
    facts.contactAvailable=rows(s.reviewers).some(r=>r.id===q.contactId && r.available===true &&
      (!r.projectId || r.projectId===q.subjectId));
    when=addGameDays(answer.date,1);
  }
  if (["schedulePrivateDemo","schedulePrivateViewing"].includes(q.effect)) {
    facts.publicDemo=false;
    facts.publicCoverage=false;
  }
  if (q.effect==="schedulePublicDemo") facts.publicDemo=true;
  if (bookings.has(q.effect) && q.effect!=="scheduleCalibration") facts.verifiedDemo=true;
  if (child.requires?.calibrationPassed || child.requires?.lastTestResult==="passed") {
    if (!verifiedPass(s,project)) return project?.calibration?.passed===false ? null : {waiting:true};
    facts.lastTestResult="passed";
    if (later(project.calibration.date,when)) when=project.calibration.date;
  }
  let contactId = q.contactId;
  if (child.requires?.demoVerified && q.effect === "schedulePublicDemo") {
    const investor = rows(s.investors).find(i => i.since <= q.planDate);
    if (!investor) return null;
    contactId = investor.id;
    facts.demoVerified = true;
    facts.suitableInvestor = true;
  }
  const selected={};
  if (facts.result && child.subject==="bookingId") {
    selected.result=facts.result;
    selected.projectId=q.subjectId;
  }
  for (const key of Object.keys(child.requires ?? {})) {
    if (["power","minimumActiveDays"].includes(key)) continue;
    const fact=facts[key];
    if (typeof fact!=="boolean" && !["historyStatus","activeResearchTag","bookingEffect","lastTestResult"].includes(key)) return {waiting:true};
    selected[key]=fact;
  }
  return {date:when,facts:selected,contactId};
}

export function verifiedPass(s,project,planId=project?.calibration?.planId) {
  return recordedResult(s,project,planId)==="passed";
}

export function recordedResult(s,project,planId) {
  const test=project?.calibration;
  const p=id(planId) && only(s.world.schedule?.plans,row=>row?.id===planId);
  if (test && test.planId===planId && typeof test.passed==="boolean" && p?.status==="done" &&
    date(test.date) && !later(test.date,s.date) && !later(p.date,test.date)) return test.passed ? "passed" : "failed";
}

// Run on the settled world before the planner, even on a quiet skip. Persist
// only with the accepted landing. Discard previews when a skip is interrupted.
export function prepareChains(s) {
  if (guard(s) || !s.world.nativeEvents) return s;
  const n=readState(s);
  const checks=[], followUps=[];
  const parents=new Set(n.resolvedIds);
  for (const q of rows(n.checks)) {
    if (!q || !parents.has(q.parentId)) continue;
    const child=definition(s,q.definitionId);
    const live=evidence(s,q,child);
    if (!live) continue;
    if (live.waiting || later(live.date,s.date)) {
      checks.push(q);
      continue;
    }
    // Evidence arriving after a previous landing cannot backdate a decision.
    const day=n.through && !later(live.date,n.through) ? addGameDays(n.through,1) : live.date;
    if (!date(day) || !later(day,q.parentDate)) continue;
    const subjectId=child.subject==="bookingId" ? q.planId :
      child.subject==="contactId" ? live.contactId : q.subjectId;
    if (!id(subjectId)) continue;
    checks.push(q);
    followUps.push({...q,...(live.contactId ? {contactId:live.contactId} : {}),subjectId,projectId:q.subjectId,date:day,facts:live.facts});
  }
  return updated(s,prune({...n,checks,followUps}));
}
