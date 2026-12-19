// Private evidence attached to circle IDs. Accepted dates live in the Week Planner.
import { isGameDate } from "./gameDates.js";

export const words = value => typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, 160) : "";
const rows = value => Array.isArray(value) ? value.filter(r => r && typeof r === "object") : [];
const count = value => Number.isSafeInteger(value) && value > 0 ? value : 0;
const day = value => isGameDate(value) ? value : "";
export const personalRecords = raw => rows(raw).filter(r => words(r.id)).map(r => ({
  id: words(r.id), name:words(r.name), trust: count(r.trust), affection: count(r.affection), kept: count(r.kept),
  interest: words(r.interest), goal: words(r.goal), boundary: words(r.boundary), busyUntil: day(r.busyUntil),
  seen: rows(r.seen).filter(o => words(o.label) && day(o.date)).map(o => ({
    label: words(o.label), date:o.date, meaning:words(o.meaning), reaction:words(o.reaction),
  })),
  preference: words(r.preference), limit: words(r.limit), paused: r.paused === true,
  confidence: count(r.confidence), rapport: count(r.rapport), familiarity: count(r.familiarity),
  encounters: rows(r.encounters).filter(e => words(e.id) && day(e.date)).map(e => ({
    id:words(e.id), date:e.date, result:words(e.result), consent:e.consent === true,
    matched:e.matched === true, blocked:e.blocked === true, attentive:e.attentive === true, bonus:count(e.bonus),
  })),
  memories: rows(r.memories).filter(m => day(m.date) && words(m.text)).slice(-32)
    .map(m => ({ date: m.date, text: words(m.text), source: words(m.source), witness: words(r.id) })),
  projects: rows(r.projects).filter(p => words(p.key) && day(p.due)).map(p => ({
    key: words(p.key), title: words(p.title), due: p.due, answer: words(p.answer), plan: words(p.plan),
    sponsored:count(p.sponsored), delivered:count(p.delivered),
    result: words(p.result), form: words(p.form), initiated: day(p.initiated),
  })),
}));

export const appearanceRecords = raw => rows(raw).filter(a => words(a.label)).map(a => ({
  since:day(a.since), label: words(a.label), kind: a.kind === "piercing" ? "piercing" : "tattoo",
  visible: a.visible === true, meaning: words(a.meaning),
}));

// Care continues through a birth, independently of the adults' relationship status.
export const careFields = raw => raw?.care ? {care:{
  active: raw.care.active === true, since: day(raw.care.since),
  visits: count(raw.care.visits), prepared: count(raw.care.prepared),
  last:day(raw.care.last), informed:rows(raw.care.informed).filter(o => words(o.id) && day(o.date))
    .map(o => ({id:words(o.id),name:words(o.name),date:o.date})),
}} : {};
export const routineProgress = raw => rows(raw).filter(r => ["family","hobby","rest"].includes(r.kind)).map(r=>({
  kind:r.kind, item:words(r.item), through:day(r.through), kept:count(r.kept), away:count(r.away),
  occupied:count(r.occupied), last:day(r.last), activity:words(r.activity), practice:count(r.practice),
}));

// One witness at a time. The inscription can be read, its meaning requires disclosure.
export function noticeMark(r,c,mark,date) {
  const label = mark.label;
  const folded = label.toLowerCase();
  if (!mark.visible || r.seen.some(o => o.label.toLowerCase() === folded)) return;
  const shared = r.interest.split(/[,;]/).some(x => x.trim() && folded.includes(x.trim().toLowerCase()));
  const reaction = shared ? "Recognised a shared interest" :
    c.standing === "close" || r.trust > 1 ? "Asked about its story" : "Noticed it in passing";
  r.seen.push({label,date,reaction});
  r.memories.push({date,source:mark.kind,text:reaction + " · " + label});
}
