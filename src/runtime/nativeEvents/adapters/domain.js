import { PLAN_PARTS, dayPlan, normalizeSchedule, withPlan } from "../../schedule.js";
import { protectedPart } from "../../homeLife.js";
import { fortuneOf, wornIdentity, withMoneyOut } from "../../character.js";
import { normalizeScience } from "../../science.js";
import { resolveContact } from "../../relationshipDecisions.js";
import { lifeOf, savePersonal } from "../../personalLife.js";
import { ageOn } from "../../ages.js";
import { date, id, later, only, rows } from "../state.js";

// A host can map a science research ID to a verified category without parsing
// its name. Re-read the actual row even if an older projection is still present.
export function projectStatus(s,key) {
  const project=only(s.projects,p=>p?.id===key);
  if (!project) return {reason:"project"};
  if (project.researchId === undefined) return project.active===true ? {project} : {reason:"project"};
  const raw=id(project.researchId) && only(s.world.science?.research,p=>p?.id===project.researchId);
  const live=raw && normalizeScience({research:[raw]}).research[0];
  if (!live || (project.started && live.started!==project.started)) return {reason:"project"};
  if (live.progress>=100) return {reason:"projectFinished"};
  if (live.stalled || live.funding==="paused") return {reason:"projectPaused"};
  if (project.active!==true || (live.started && later(live.started,s.date))) return {reason:"requirements"};
  return {project:{...project,started:live.started}};
}

export function projectOf(s,key) {
  return projectStatus(s,key).project ?? null;
}

export function person(s,key) {
  const raw=only(s.world.circle?.people,p=>p?.id===key);
  const c=raw && resolveContact(s.world,{id:key});
  if (c?.status!=="active" || (raw.status && raw.status!=="active")) return null;
  const saved=rows(s.world.household?.personal).filter(p=>p?.id===key);
  if (saved.length>1 || (saved[0]?.name && saved[0].name!==c.name)) return null;
  const life=lifeOf(s.world.household ?? {},c);
  return {c,life};
}

export function adult(born,when) {
  const age=ageOn(born,when);
  return age>18 || (age===18 && date(born));
}

export function free(s,slot,contact) {
  const {date:day,part}=slot;
  if (!date(day) || !later(day,s.date) || !PLAN_PARTS.includes(part) || slot.available===false ||
      !id(slot.id) || !id(slot.where) || slot.where.length>120 || protectedPart(s.world,day,part)) return false;
  if (contact?.life.busyUntil && !later(day,contact.life.busyUntil)) return false;
  const daily=dayPlan(s.world,day);
  if (daily.away || (part==="night" && daily.nights.length)) return false;
  return !daily.items.some(item=>item.kind==="appearance" ||
    (item.kind==="plan" && (!item.part || item.part===part)));
}

export function putBooking(world,op) {
  const schedule=normalizeSchedule(world.schedule);
  if (schedule.plans.some(p=>p.id===op.id)) return null;
  const next=withPlan(schedule,op);
  const plan=next.plans.find(p=>p.id===op.id);
  if (!plan || plan.status!=="planned" || ["date","part","what","where","with","kind"].some(k=>plan[k]!==op[k])) return null;
  return {...world,schedule:next};
}

export function pay(world,player,op) {
  const who=wornIdentity(world.character);
  const balance=w=>who ? wornIdentity(w.character)?.fortune : fortuneOf(w,player);
  const before=balance(world);
  if (!Number.isFinite(before) || before<op.amount) return null;
  const result=withMoneyOut(world,player,{amount:op.amount,text:op.text,date:op.date,from:who?.name});
  if (result.paid!==op.amount || (who && result.from!==who.name) ||
      Math.round((before-balance(result.world))*100)!==Math.round(op.amount*100)) return null;
  return result.world;
}

// A request is only a memory. An agreed meeting is linked to the real plan,
// so settlePersonalLife awards trust only if they actually spend time together.
export function remember(world,op) {
  const {c,life}=person({world},op.contactId) ?? {};
  if (!c) return null;
  if (op.planId) {
    if (life.projects.some(p=>p.plan===op.planId)) return null;
    // i18n-ignore: saved project enum consumed by settlePersonalLife.
    life.projects.push({key:op.planId,title:op.text,form:"invite",initiated:op.date,
      due:op.due,answer:"Joining",plan:op.planId});
  }
  life.memories.push({text:op.text,date:op.date,source:op.source});
  const next=savePersonal({...world,household:world.household ?? {}},life);
  const saved=next.household.personal.find(p=>p.id===c.id);
  if (!saved || saved.memories.at(-1)?.source!==op.source ||
      (op.planId && !saved.projects.some(p=>p.plan===op.planId))) return null;
  return next;
}

export function noteSkill(world,op) {
  const raw=only(world.circle?.people,c=>c?.id===op.contactId);
  if (!raw || !id(raw.talent) || raw.talent!==op.skill) return null;
  const notes=[...new Set([raw.notes,op.skill].filter(Boolean))].join(" · ");
  if (notes.length>800) return null;
  return {...world,circle:{...world.circle,people:world.circle.people.map(c=>c===raw?{...c,notes}:c)}};
}
