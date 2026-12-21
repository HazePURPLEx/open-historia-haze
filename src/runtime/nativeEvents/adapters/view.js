// Never serialize this projection or pass it to any prompt. The sole saved
// history is the receipts. Only the active owner may request the projection.
import { guard, identity, later, readState, updated } from "../state.js";
import { resolve } from "../choices.js";
import { liveFacts } from "../effects.js";

const reasons={booked:"alreadyBooked",slot:"noFreeSlot",funds:"insufficientFunds",project:"projectCancelled",
  contact:"contactUnavailable",identity:"identityHidden",resolved:"alreadyResolved",stale:"expired"};

export function cardView(s) {
  if (guard(s) || !s.world.nativeEvents) return null;
  const state=readState(s);
  const visible=o=>(o.identityId ?? "")===identity(s) && !later(o.date,s.date);
  const pending=state.pending.filter(visible).map(o=>{
    const {facts,project}=liveFacts(s,o);
    return {...o,facts:{...facts,...(project ? {projectId:project.id} : {})}};
  });
  const resolved=state.receipts.filter(r=>visible(r) && r.status!=="cancelled").map(r=>{
    const plan=r.planId && s.world.schedule?.plans?.find(p=>p.id===r.planId);
    const reviewer=s.world.circle?.people?.find(p=>p.id===r.contactId);
    const facts={...r.facts};
    if (plan) facts.slot=[plan.date,plan.part].join(" ");
    if (reviewer) facts.reviewer=reviewer.name;
    return {...r,status:"resolved",facts,receipt:{optionId:r.optionId,facts}};
  });
  function check(o,optionId) {
    const answer=resolve(s,o.id,optionId);
    if (answer.ok) return {ok:true};
    const review=o.choices?.some(c=>c.id===optionId && c.effect==="offerPeerReview");
    return {ok:false,reason:review && answer.reason==="contact"?"noReviewer":reasons[answer.reason] ?? "unknown"};
  }
  return {snapshot:updated(s,{...state,pending,resolved}),check,
    reminders:resolved.filter(r=>r.remindOn && !later(s.date,r.remindOn))};
}
