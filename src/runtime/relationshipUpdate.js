// Pure proposal for the existing close transaction. The caller owns its receipt
// set and snapshots it alongside the world. No scene counters or recap writes.
import { normalizeHousehold, withRecord, withAffairStatus } from "./household.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { classifyEncounter, relationshipOf, resolveContact } from "./relationshipDecisions.js";

const same = (a,b) => !!a && a.trim().toLowerCase() === String(b || "").trim().toLowerCase();
const valid = id => typeof id === "string" && id.trim() && id.length <= 160;
const transitions = {pause:"paused",resume:"ongoing",end:"ended",start:"ongoing"};

export function relationshipUpdate(world,event,scope={}) {
  const receipts = scope.receipts || [];
  const skip = reason => ({world,receipts,applied:false,reason});
  if (!valid(scope.campaignId) || event?.campaignId !== scope.campaignId ||
      !isGameDate(scope.date) || !isGameDate(event.date) || diffGameDays(event.date,scope.date)<0 ||
      event.accepted !== true || !valid(event.sourceId) || !valid(event.participant?.id) ||
      !valid(event.participant?.name)) return skip("unverified");
  const {kind,date,sourceId,participant} = event;
  const r = relationshipOf(world,participant,date);
  if (!r) return skip("identity");
  const key = JSON.stringify([scope.campaignId,sourceId,r.c.id,kind]);
  if (receipts.some(row => row.key === key)) return skip("duplicate");
  if (receipts.some(row => row.actor === r.c.id && diffGameDays(row.date,date)<0)) return skip("stale");
  let household = normalizeHousehold(world.household);
  const lover = r.lover;
  let detail = {};
  if (kind === "encounter") {
    if (!valid(event.sceneId) || !valid(event.turnId) || event.sceneId !== scope.sceneId ||
        event.turnId !== scope.turnId || event.participantCount !== 1 ||
        (world.scene && (world.scene.id !== event.sceneId || world.scene.with?.length !== 1 ||
          !same(world.scene.with[0],r.c.name)))) return skip("stale scene");
    if (receipts.some(row => row.actor === r.c.id && row.sceneId === event.sceneId && row.kind === kind))
      return skip("duplicate");
    const result = classifyEncounter(world,participant,event);
    if (!result) return skip("unconfirmed");
    detail = {sceneId:event.sceneId,turnId:event.turnId, ...result};
    household = linkCommitments(household,r,result,date);
    if (!household) return skip("capacity");
  } else {
    if (!lover || event.affairId !== lover.id) return skip("missing link");
    if (Object.hasOwn(transitions,kind)) {
      if (event.decisionBy !== r.c.id && event.decisionBy !== scope.playerId) return skip("authority");
      if (!valid(event.decisionBy) || (kind === "resume" && lover.status !== "paused") ||
          (kind === "start" && lover.status !== "ended") ||
          (["start","resume"].includes(kind) && event.mutual !== true) ||
          (kind === "pause" && lover.status !== "ongoing")) return skip("transition");
      household = withAffairStatus(household,lover.id,transitions[kind],{date,why:kind === "resume" ? "Resumed by agreement" : kind});
    } else if (kind === "witness" || kind === "disclosure") {
      const viewer = resolveContact(world,event.viewer);
      if (!viewer || viewer.id === r.c.id || !valid(event.evidenceId) ||
          !same(lover.cheatingOn,viewer.name) || event.viewer?.id !== viewer.id) return skip("evidence");
      if (kind === "witness" && event.witnessed !== true) return skip("not seen");
      if (kind === "disclosure" && event.confirmed !== true) return skip("not confirmed");
      const partnerKnows = kind === "disclosure" || lover.partnerKnows === "knows" ? "knows" : "suspects";
      detail = {viewer:viewer.id,evidenceId:event.evidenceId,partnerKnows};
      household = withRecord(household,"lovers",{id:lover.id,partnerKnows});
    } else return skip("unsupported");
  }
  const linked = household.lovers.find(l => same(l.name,r.c.name));
  const receipt = {key,kind,date,actor:r.c.id,affairId:linked?.id || "",...detail};
  return {world:{...world,household},applied:true,receipt,receipts:[...receipts,receipt]};
}

// Local confirmation already has a durable participant + scene receipt in
// household.personal. Do not invent transaction IDs or run a second journal.
export function linkConfirmedMeeting(world,person,encounter) {
  const ref = {id:person.id,name:person.name};
  const r = relationshipOf(world,ref,encounter.date);
  const fact = {date:encounter.date,kind:"encounter",accepted:true,completed:true,mutual:encounter.consent};
  const result = classifyEncounter(world,ref,fact);
  if (!result || !r || encounter.blocked) return world;
  const household = linkCommitments(world.household,r,result,encounter.date);
  return household ? {...world,household} : world;
}

function linkCommitments(household,r,result,date) {
  const lover = r.lover;
  const hiddenFrom = r.player.filter(t => result.playerBreaches.includes(t.id)).map(t => t.name);
  if (result.partnerBreach || hiddenFrom.length) {
    const patch = {name:r.c.name};
    if (lover) patch.id = lover.id;
    else Object.assign(patch,{firstNight:date,status:"ongoing",stages:[{status:"ongoing",date,why:"Confirmed meeting"}]});
    if (result.partnerBreach && !lover?.cheatingOn) patch.cheatingOn = r.other;
    if (hiddenFrom.length) {
      const names = [lover?.deceiving,...hiddenFrom].filter(Boolean);
      patch.deceiving = [...new Set(names.flatMap(n => n.split(/,\s*/)))].join(", ");
    }
    household = withRecord(household,"lovers",patch);
    if (!household.lovers.some(l => same(l.name,r.c.name))) return null;
  }
  return household;
}
