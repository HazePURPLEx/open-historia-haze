// Never serialize this projection or pass it to any prompt. The sole saved
// history is the receipts. Only the active owner may request the projection.
import { guard, identity, later, readState, updated } from "../state.js";
import { resolve } from "../choices.js";
import { formatGameDateReadable } from "../../gameDates.js";
import { firstSlot, liveFacts } from "../effects.js";

const slotText=p=>[formatGameDateReadable(p.date),p.part].filter(Boolean).join(", ");
const reasons={projectPaused:"projectPaused",projectFinished:"projectFinished",booked:"alreadyBooked",slot:"noFreeSlot",funds:"insufficientFunds",project:"projectCancelled",
  contact:"contactUnavailable",identity:"identityHidden",resolved:"alreadyResolved",stale:"expired"};

// The reason text key for an engine reason code, as the cards use it (integration: the host shows save-time refusals).
export const reasonTextKey = (reason) => reasons[reason] ?? reason ?? "unknown";

export function cardView(s) {
  if (guard(s) || !s.world.nativeEvents) return null;
  const state=readState(s);
  const active=identity(s);
  const visible=o=>(o.identityId ?? "")===active && !later(o.date,s.date) &&
    (o.campaignId===undefined || o.campaignId===s.campaignId) && (o.player===undefined || o.player===s.player);
  const pending=state.pending.filter(visible).map(o=>{
    const {facts,project}=liveFacts(s,o);
    if (o.choices?.some(c=>c.effect==="scheduleCalibration")) {
      const slot=firstSlot(s,o,"scheduleCalibration",null,facts);
      facts.slot=slot ? slotText(slot) : "";
    }
    return {...o,facts:{...facts,...(project ? {projectId:project.id} : {})}};
  });
  const resolved=state.receipts.filter(r=>visible(r) && r.status!=="cancelled").map(r=>{
    const plan=r.planId && s.world.schedule?.plans?.find(p=>p.id===r.planId);
    const reviewer=s.world.circle?.people?.find(p=>p.id===r.contactId);
    const facts={...r.facts};
    if (plan) facts.slot=slotText(plan);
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
