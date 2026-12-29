import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { findPerson, normalizeCircle } from "./circle.js";
import { normalizeHousehold, occasionsOf } from "./household.js";
import { apartOn, normalizeSchedule, upThere, withScheduleEntry } from "./schedule.js";
import { words, routineProgress, careFields } from "./personalRecords.js";

export const periods = { family:"evening", hobby:"afternoon", rest:"morning" };
const titles = {family:"Family evening", hobby:"Hobby afternoon", rest:"Morning off"};
const fold = value => String(value ?? "").trim().toLowerCase();
const entryId = kind => "household-" + kind;
export const homeRoutine = (schedule,kind) => schedule?.entries?.find(e => e.id === entryId(kind));
const on = (e,date) => e?.active && occasionsOf(e,addGameDays(date,-1),date).length > 0;
export const protectedPart = (world,date,part) => Object.keys(periods).some(k =>
  (!part || periods[k] === part) && on(homeRoutine(world.schedule,k),date));
const progress = (h,kind) => routineProgress([h.routines?.find(r => r.kind === kind) || {kind}])[0];
const store = (h,r) => ({...h,routines:[...(h.routines || []).filter(o=>o.kind!==r.kind),r]});

// The scheduler owns dates, pauses and edits. No private names or parentage go into public plan text.
export function homeAction(world, a, date) {
  if (!isGameDate(date)) throw Error("Check the current date.");
  const h = normalizeHousehold(world.household);
  if (a.type === "care" || a.type === "disclose") {
    if (!["pregnancies","children"].includes(a.collection)) throw Error("Unknown family record.");
    const row = h[a.collection].find(x => x.id === a.id);
    if (!row) throw Error("Check the family record again.");
    const {care} = careFields({care:row.care || {}});
    if (a.type === "care") {
      if (a.active && !care.active) care.since = date;
      care.active = a.active === true;
    } else {
      const witness = normalizeCircle(world.circle).people.find(c => c.id === a.witness && c.status === "active");
      if (!witness || a.confirmed !== true || !(row.secret || row.kind === "secret")) throw Error("Choose who learned about the parentage.");
      if (!care.informed.some(o => o.id === witness.id)) care.informed.push({id:witness.id,date,name:witness.name});
    }
    row.care = care;
    return {...world,household:h};
  }
  const kind = a.kind;
  if (!Object.hasOwn(periods,kind)) throw Error("Choose a personal routine.");
  const old = homeRoutine(world.schedule,kind);
  const r = progress(h,kind);
  if (a.type === "pause" && old) {
    return {...world,schedule:withScheduleEntry(world.schedule,{...old,active:false})};
  }
  if (a.type !== "routine" || !["daily","weekends","weekdays","weekly"].includes(a.every)) throw Error("Check how often to repeat this.");
  const activity = words(a.activity).slice(0,85);
  const item = a.item && world.character?.possessions?.find(i => i.id === a.item && !i.heldBy);
  if (a.item && !item) throw Error("That possession is unavailable.");
  if (r.activity !== activity || r.item !== (item?.id || "")) r.practice = 0;
  r.activity = activity;
  r.item = item?.id || "";
  const home = world.character?.possessions?.find(i=>i.home);
  const entry = {id:entryId(kind),kind:"routine",what:[titles[kind],activity].filter(Boolean).join(" · "),
    where: home && !home.secret ? home.name : world.schedule?.settings?.home || "",
    every:a.every,from:addGameDays(date,1),active:true};
  const schedule = withScheduleEntry(world.schedule,entry);
  if (!homeRoutine(schedule,kind)) throw Error("The schedule is full.");
  return {...world,household:store(h,r),schedule};
}

const careOn = (row,dates,prenatal) => {
  if (!row.care?.active) return row;
  const care = {...row.care};
  for (const day of dates) {
    if (care.since && compareGameDates(day,care.since)<0 || care.last && compareGameDates(day,care.last)<=0) continue;
    if (!prenatal && row.born && compareGameDates(day,row.born)<0) continue;
    if (prenatal && (!row.due || compareGameDates(day,row.due)<0)) care.prepared++;
    else care.visits++;
    care.last = day;
  }
  return {...row,care};
};
export function settleHome(world,from,to) {
  if (!world.household?.routines?.length || !(diffGameDays(from,to)>0)) return world;
  const s = normalizeSchedule(world.schedule);
  let h = normalizeHousehold(world.household);
  // Up in space he has an evening only with those who are there: who came with him, and whoever's card says they live where he is.
  const apart = apartOn(world), livesAt = (name) => fold(findPerson(world.circle,name,{loose:false})?.where);
  const without = (day,name) => Boolean(name && apart?.(day,name)) && livesAt(name) !== fold(upThere(world,day)?.where);
  const alone = (day) => { const there = apart && upThere(world,day); return Boolean(there) && !there.with.length && ![...h.pregnancies,...h.children].some(row => row.mother && !without(day,row.mother)); };
  const canReturn = world.character?.powers?.some(p => p.name === "Teleportation" && /\bactive\b|always on/i.test(p.level) && !/^off$/i.test(p.setting));
  const seen = (row,dates) => canReturn ? dates : dates.filter(day => !without(day,row.mother));
  for (const kind of Object.keys(periods)) {
    const e = homeRoutine(s,kind);
    if (!e?.active) continue;
    const r = progress(h,kind);
    const start = r.through && compareGameDates(r.through,from)>0 ? r.through : from;
    if (compareGameDates(start,to)>=0) continue;
    const dates = [];
    const item = r.item && world.character?.possessions?.find(i => i.id === r.item && !i.heldBy);
    const home = world.character?.possessions?.find(i => i.home);
    for (let at=start; compareGameDates(at,to)<0;) {
      const end = diffGameDays(at,to)>365 ? addGameDays(at,365) : to;
      for (const day of occasionsOf(e,at,end)) {
        const away = s.away.some(a => compareGameDates(a.date,day)<=0 && compareGameDates(day,a.until || a.date)<=0);
        if ((away || kind === "family" && alone(day)) && !canReturn) { r.away++; continue; }
        if (s.plans.some(p => p.date === day && p.status !== "missed" && (!p.part || p.part === periods[kind]))) {
          r.occupied++; continue;
        }
        r.kept++;
        r.last = day;
        dates.push(day);
        // Equipment at the current home or carried is available for practice.
        if (!r.item || item && (item.carried || item.wearing || !item.location || [home?.name,home?.location,s.settings.home].includes(item.location))) r.practice++;
      }
      at=end;
    }
    if (kind === "family" && dates.length) {
      h.pregnancies = h.pregnancies.map(p => careOn(p,seen(p,dates),true));
      h.children = h.children.map(c => careOn(c,seen(c,dates),false));
    }
    r.through=to;
    h=store(h,r);
  }
  return {...world,household:h};
}
