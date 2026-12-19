// Private evidence attached to circle IDs. Accepted dates live in the Week Planner.
import { isGameDate } from "./gameDates.js";

export const words = value => typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, 160) : "";
const rows = value => Array.isArray(value) ? value.filter(r => r && typeof r === "object") : [];
const count = value => Number.isSafeInteger(value) && value > 0 ? value : 0;
const day = value => isGameDate(value) ? value : "";
export const personalRecords = raw => rows(raw).filter(r => words(r.id)).map(r => ({
  id: words(r.id), trust: count(r.trust), affection: count(r.affection), kept: count(r.kept),
  interest: words(r.interest), goal: words(r.goal), boundary: words(r.boundary), busyUntil: day(r.busyUntil),
  memories: rows(r.memories).filter(m => day(m.date) && words(m.text)).slice(-32)
    .map(m => ({ date: m.date, text: words(m.text), source: words(m.source), witness: words(r.id) })),
  projects: rows(r.projects).filter(p => words(p.key) && day(p.due)).slice(-40).map(p => ({
    key: words(p.key), title: words(p.title), due: p.due, answer: words(p.answer), plan: words(p.plan),
    result: words(p.result), form: words(p.form), initiated: day(p.initiated),
  })),
}));
