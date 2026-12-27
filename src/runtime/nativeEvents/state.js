// Local, private campaign data. The host owns the save transaction and clock.
import { addGameDays, compareGameDates, isCanonicalGameDate } from "../gameDates.js";
import { wornIdentity } from "../character.js";

export const rows = value => Array.isArray(value) ? value : [];
export const id = value => typeof value === "string" && !!value && value.trim() === value &&
  value.length <= 8192 && !["__proto__", "constructor", "prototype"].includes(value);
export const date = d => typeof d === "string" && isCanonicalGameDate(d);
export const later = (a,b) => compareGameDates(a,b) > 0;
export const only = (list, matches) => {
  const found = rows(list).filter(matches);
  return found.length === 1 ? found[0] : null;
};
export const definition = (s,key) => s.registry ? s.registry.get(key) : only(s.definitions, d => d?.id === key);
export const failure = (snapshot,reason) => ({ok:false, reason, snapshot});
export const updated = (s,state,world=s.world) => ({...s, world:{...world, nativeEvents:state}});
export const identity = s => wornIdentity(s.world.character)?.id || "";

export function guard(s) {
  const n = s?.world?.nativeEvents;
  if (!s?.world || !id(s.campaignId) || s.shared || (s.activeId !== undefined && s.activeId !== s.campaignId) ||
      (n?.campaignId !== undefined && n.campaignId !== s.campaignId)) return "campaign";
  if (!id(s.player) || (n?.player !== undefined && n.player !== s.player) ||
      (s.viewer !== undefined && s.viewer !== s.player) ||
      (s.game && s.game.country !== s.player)) return "viewer";
  if (!date(s.date) || (s.game && s.game.gameDate !== s.date) || s.busy || s.unseen ||
      (n?.through && later(n.through,s.date))) return "stale";
  if (s.world.character?.wearing && !identity(s)) return "identity";
  if (n && (typeof n !== "object" || Array.isArray(n) || (n.version !== undefined && n.version !== 1) ||
      ["pending","resolvedIds","followUps","receipts","checks"].some(k => n[k] !== undefined && (!Array.isArray(n[k]) ||
        n[k].some(v=>k==="resolvedIds" ? !id(v) : !v || typeof v!=="object"))) ||
      (n.cooldowns!==undefined && (!n.cooldowns || typeof n.cooldowns!=="object")))) return "version";
  return null;
}

// Explicit activation only. Old saves do not accumulate opportunities before this date.
export function initialize(snapshot, seed, packVersion=1) {
  if (guard(snapshot) || snapshot.world.nativeEvents != null || !(id(seed) || Number.isSafeInteger(seed)) ||
      !Number.isSafeInteger(packVersion) || packVersion < 1) return snapshot;
  return updated(snapshot, readState(snapshot,{seed,packVersion,through:snapshot.date}));
}

export function readState(s, raw=s.world.nativeEvents ?? {}) {
  return {version:1,packVersion:1,player:s.player,campaignId:s.campaignId,
    pending:[],resolvedIds:[],receipts:[],cooldowns:{},checks:[],followUps:[],memories:{},...raw};
}

// A monotonically accepted time boundary rejects old plans even after ID eviction.
// Keep all live parent IDs. Never trim an outstanding choice or check.
export function prune(state) {
  const keep = new Set([...rows(state.checks),...state.followUps,...state.pending].map(r=>r.parentId).filter(Boolean));
  // The host reconstructs a calibration result from its original booking
  // receipt. Preserve that evidence through the decision about the demo.
  const needed=new Set([...rows(state.checks),...state.pending].map(o=>o.projectId ?? o.subjectId));
  for (let i=state.receipts.length-1; i>=0 && needed.size; i--) {
    const r=state.receipts[i];
    if (r.effect==="scheduleCalibration" && needed.delete(r.facts?.projectId ?? r.subjectId)) keep.add(r.occurrenceId);
  }
  const receipts = state.receipts.filter((r,i,a)=>i>=a.length-128 || keep.has(r.occurrenceId) || (r.remindOn && !later(state.through,r.remindOn)));
  const recent = new Set(state.resolvedIds.slice(-512));
  const resolvedIds = [...new Set(state.resolvedIds)].filter(k=>keep.has(k) || recent.has(k));
  const cooldowns = Object.fromEntries(Object.entries(state.cooldowns).filter(([,d]) =>
    date(d) && (!state.through || later(d,state.through))));
  return {...state,receipts,resolvedIds,cooldowns};
}

export function finish(state,offer,receipt) {
  return prune({...state, pending:state.pending.filter(p=>p.occurrenceId!==offer.occurrenceId),
    resolvedIds:[...state.resolvedIds,offer.occurrenceId],receipts:[...state.receipts,receipt],
    cooldowns:{...state.cooldowns,[offer.cooldownKey]:addGameDays(offer.date,offer.cooldownDays)}});
}

export function matches(s,o) {
  const d = definition(s,o?.definitionId);
  return !!d && (!d.subjectId || d.subjectId===o.subjectId) && (!d.date || d.date===o.date) &&
    id(o.occurrenceId) && id(o.subjectId) && o.campaignId===s.campaignId &&
    date(o.date) && !later(o.date,s.date) && o.version===d.version && o.template===d.template &&
    (o.priority ?? 0)===(d.priority ?? 0) && (o.blocking ?? false)===(d.blocking ?? false) &&
    o.audience===d.audience && o.cooldownDays===(d.cooldownDays ?? 0) &&
    o.cooldownKey===JSON.stringify([d.id,o.subjectId]) && Array.isArray(o.choices) &&
    o.choices.length===rows(d.choices).length && o.choices.every((c,i)=>
      id(c?.id) && c.id===d.choices[i].id && c.effect===d.choices[i].effect);
}

// A date he remembers, once its own day is behind him: there is nothing left to remind him of (BUGS.md B-178). And who led the government on a
// day in July, where a skip went past it with nobody known: that is no longer something still to be settled (B-548).
export const dayPast = (s,o) => {
  if (o?.comparison?.status==="unresolved") return date(o.date) && later(s.date,o.date);
  const day = remindsOf(s,o);
  return date(day) && later(s.date,day);
};
const remindsOf = (s,o) => only(definition(s,o?.definitionId)?.milestones, m=>m?.id===o.subjectId)?.date;

// Accept a trusted planner result only after settlement. Pass the actual landing date.
export function acceptPlan(s, plan, from=s.world.nativeEvents?.through) {
  const error = guard(s);
  if (error) return failure(s,error);
  const saved=readState(s);
  const n={...saved,pending:[...saved.pending],resolvedIds:[...saved.resolvedIds],
    receipts:[...saved.receipts],cooldowns:{...saved.cooldowns}};
  if (!date(from) || !later(s.date,from) || n.through!==from || !Array.isArray(plan?.occurrences) ||
      (plan.blocking && plan.blocking.date!==s.date)) return failure(s,"stale");
  const seen = new Set([...n.resolvedIds,...n.pending.map(p=>p.occurrenceId)]);
  const pending = new Set(n.pending.map(p=>p.cooldownKey));
  const actor = identity(s);
  let previous = from;
  for (const o of plan.occurrences) {
    if (!o || !matches(s,o) || !later(o.date,from) || later(previous,o.date) || seen.has(o.occurrenceId) ||
        pending.has(o.cooldownKey) || (o.blocking && o.date!==s.date) ||
        (n.cooldowns[o.cooldownKey] && later(n.cooldowns[o.cooldownKey],o.date))) return failure(s,"stale");
    const parent = o.parentId && only(n.followUps,q=>q.parentId===o.parentId &&
      q.definitionId===o.definitionId && q.subjectId===o.subjectId && q.date===o.date);
    if (o.parentId && !parent) return failure(s,"chain");
    previous=o.date;
    seen.add(o.occurrenceId);
    const offer = {occurrenceId:o.occurrenceId, definitionId:o.definitionId, version:o.version,
      campaignId:s.campaignId, subjectId:o.subjectId, date:o.date, audience:o.audience,
      template:o.template, choices:o.choices.map(({id,effect})=>({id,effect})),
      cooldownKey:o.cooldownKey, cooldownDays:o.cooldownDays, priority:o.priority, blocking:o.blocking,
      identityId:actor, depth:parent ? parent.depth : 1, ...(parent ? {parentId:o.parentId} : {}),
      ...(parent?.contactId ? {contactId:parent.contactId} : {})};
    if (parent?.projectId && parent.projectId!==offer.subjectId) offer.projectId=parent.projectId;
    // A comparison is a dated observation. Do not re-read a later government
    // or copy the entire planner row into the save.
    const d=definition(s,o.definitionId);
    if (d.trigger==="history.checkpointSettled" && d.audience==="private") {
      offer.comparison={};
      for (const k of ["status","remembered","current"]) {
        const v=o.facts?.[k];
        if (id(v) && v.length<=160) offer.comparison[k]=v;
      }
    }
    if (offer.choices.length) {
      pending.add(o.cooldownKey);
      n.pending.push(offer);
    } else {
      n.receipts.push(outcome(offer,o.date,"observed"));
      n.resolvedIds.push(o.occurrenceId);
    }
    n.cooldowns[offer.cooldownKey]=addGameDays(offer.date,offer.cooldownDays);
  }
  const delivered=new Set(n.followUps.filter(q=>!later(q.date,s.date)).map(q=>JSON.stringify([q.parentId,q.definitionId])));
  // (One that would first be seen on the very day it is for comes too late as well.)
  const known = new Set(saved.pending.map(o=>o.occurrenceId));
  const over = n.pending.filter(o=>dayPast(s,o) || (!known.has(o.occurrenceId) && remindsOf(s,o)===s.date)).map(o=>o.occurrenceId);
  return {ok:true,snapshot:updated(s,prune({...n,through:s.date,
    pending:n.pending.filter(o=>!over.includes(o.occurrenceId)),resolvedIds:[...n.resolvedIds,...over],
    checks:rows(n.checks).filter(q=>!delivered.has(JSON.stringify([q.parentId,q.definitionId]))),
    followUps:n.followUps.filter(q=>later(q.date,s.date))}))};
}

export const outcome = (o,when,status) => ({occurrenceId:o.occurrenceId,definitionId:o.definitionId,
  version:o.version,subjectId:o.subjectId,date:when,audience:o.audience,status});

export function cancel(s,occurrenceId) {
  const error=guard(s);
  if (error) return failure(s,error);
  const n=readState(s);
  const o=only(n.pending,p=>p?.occurrenceId===occurrenceId);
  if (!o || o.campaignId!==s.campaignId || !date(o.date) || later(o.date,s.date) ||
      n.resolvedIds.includes(occurrenceId)) return failure(s,"stale");
  const receipt=outcome(o,s.date,"cancelled");
  return {ok:true,snapshot:updated(s,finish(n,o,receipt)),receipt};
}

// Restore the complete authoritative checkpoint, including the domain records.
// Never reconstruct money, relationships or schedules by reversing a summary.
export function rewind(s,checkpoint) {
  if (guard(s) || guard(checkpoint) || s.campaignId!==checkpoint.campaignId || s.player!==checkpoint.player ||
      later(checkpoint.date,s.date)) return failure(s,"stale");
  return {ok:true,snapshot:checkpoint};
}

export function recordMemories(s,checks) {
  if (guard(s) || !s.world.nativeEvents) return s;
  const n=readState(s), memories={...n.memories};
  for (const c of rows(checks)) {
    if (c?.audience!=="private" || !id(c.checkpointId) || !date(c.date) || later(c.date,s.date) ||
        !["matched","diverged","unresolved"].includes(c.status)) continue;
    memories[c.checkpointId]={date:c.date,status:c.status,audience:"private"};
  }
  return updated(s,{...n,memories});
}
