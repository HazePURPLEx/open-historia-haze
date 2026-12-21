import { queueChecks } from "./chains.js";
import { applyEffects, buildEffects, liveFacts } from "./effects.js";
import { date, failure, finish, guard, id, identity, later, matches, only, outcome, readState, updated } from "./state.js";

function evaluate(s,occurrenceId,optionId) {
  const error=guard(s);
  if (error) return failure(s,error);
  if (s.world.activeInteractive || s.world.scene || !id(occurrenceId) || !id(optionId)) return failure(s,"unavailable");
  const n=readState(s);
  if (n.resolvedIds.includes(occurrenceId)) return failure(s,"resolved");
  const offer=only(n.pending,p=>p?.occurrenceId===occurrenceId);
  if (!offer || !matches(s,offer) || (offer.expires && (!date(offer.expires) || later(s.date,offer.expires))))
    return failure(s,"stale");
  if ((offer.identityId ?? "")!==identity(s)) return failure(s,"identity");
  const choice=only(offer.choices,c=>c.id===optionId);
  if (!choice) return failure(s,"unavailable");
  const built=buildEffects(s,offer,optionId);
  if (built.reason) return failure(s,built.reason);
  const {operations}=built;
  const result=applyEffects(s,operations);
  if (result.reason) return failure(s,result.reason);
  const receipt={...outcome(offer,s.date,"resolved"),campaignId:s.campaignId,player:s.player,
    identityId:identity(s),optionId,effect:choice.effect};
  // Keep only the small display values that would otherwise change when
  // a host rotates its opportunities. Never copy free-form descriptions.
  const {facts,project}=liveFacts(s,offer);
  const display={};
  for (const k of ["result","skill","outlet","venue","identity","milestone","date","status","remembered","current"]) {
    if (id(facts[k]) && facts[k].length<=160) display[k]=facts[k];
  }
  if (project && project.id!==offer.subjectId) display.projectId=project.id;
  if (Object.keys(display).length) receipt.facts=display;
  const booking=operations.find(op=>op.type==="book" || op.type==="reuse");
  const contact=operations.find(op=>op.contactId);
  const reminder=operations.find(op=>op.type==="reminder");
  if (reminder) receipt.remindOn=reminder.date;
  if (booking) receipt.planId=booking.id;
  if (contact) receipt.contactId=contact.contactId;
  return {ok:true,operations,receipt,world:result.world,offer,state:n};
}

export function resolve(snapshot, occurrenceId, optionId) {
  const result=evaluate(snapshot,occurrenceId,optionId);
  if (!result.ok) return result;
  const {operations,receipt}=result;
  return {ok:true,operations,receipt};
}

// Recreate the proposal from the current records inside the host's transaction.
// Never execute operations supplied by the UI, including mutated previews.
export function commit(snapshot,operations,receipt) {
  const result=evaluate(snapshot,receipt?.occurrenceId,receipt?.optionId);
  if (!result.ok) return result;
  if (JSON.stringify(result.receipt)!==JSON.stringify(receipt) ||
      JSON.stringify(result.operations)!==JSON.stringify(operations)) return failure(snapshot,"stale");
  const queued=queueChecks({...snapshot,world:result.world},result.state,result.offer,result.receipt);
  const state=finish(queued,result.offer,result.receipt);
  return {ok:true,receipt:result.receipt,snapshot:updated(snapshot,state,result.world)};
}
