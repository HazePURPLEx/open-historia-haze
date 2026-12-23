import {recallWatch} from "./privateAssignments.js";
import {arrangeNext, finishInitiative} from "./mirrorInitiative.js";
import { reviewAmbition, partnerInitiative, settleFollowUps } from "./relationshipFollowUp.js";
import { linkConfirmedMeeting } from "./relationshipUpdate.js";
import { partnerDecision, resolveContact } from "./relationshipDecisions.js";
import { fortuneOf, withMoneyOut } from "./character.js";
import { protectedPart } from "./homeLife.js";
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { normalizeCircle, withPerson } from "./circle.js";
import { withWantTyped } from "./wants.js";
import { normalizeHousehold } from "./household.js";
import { dayPlan, normalizeSchedule, withPlan } from "./schedule.js";
import { personalRecords, words, noticeMark } from "./personalRecords.js";

const ambitions = {
  paragon: ["Foundation open day", "Hosted the open day and opened volunteer registration"],
  architect: ["Confidential introductions", "Prepared a private shortlist for introductions"],
  warlord: ["Protection briefing", "Prepared an escort rota for review"],
};
const after = (a,b) => diffGameDays(b,a) > 0;
const mirrorFor = (h,c) => h.mirrors.find(m => m.name.toLowerCase() === c.name.toLowerCase());
export const lifeOf = (h,c) => {
  const record = h.personal?.find(r => r.id === c.id && (!r.name || r.name.toLowerCase() === c.name.toLowerCase()));
  return personalRecords([{ ...record, id:c.id, name:c.name }])[0];
};
export const savePersonal = (world, r) => {
  const h = world.household;
  const previous = h.personal?.find(p => p.id === r.id);
  const [saved] = personalRecords([r]);
  const personal = previous ? h.personal.map(p => p===previous ? saved : p) : [...(h.personal || []),saved];
  const next = { ...world, household: { ...h, personal } };
  // A manual correction or a native confirmation changes the existing scene
  // receipt from pending to accepted. Never interpret a text recap as evidence.
  const changed = r.encounters?.find(e => {
    if (!e.consent || e.blocked) return false;
    const old = previous?.encounters?.find(row => row.id === e.id);
    return !old || (!old.consent && !old.result && old.date === e.date);
  });
  if (!changed) return next;
  const night = world.sceneNights?.find(n => n.id === changed.id);
  if (!night || night.with?.length !== 1 || night.with[0] !== r.name || night.date !== changed.date) return next;
  return linkConfirmedMeeting(next,r,changed);
};
const remember = (r,date,text,source) => r.memories.push({ date, text, source });
const available = (r,date) => !r.busyUntil || after(date,r.busyUntil);
const free = (world,date,part) => !protectedPart(world,date,part) && !dayPlan(world,date).away &&
  !normalizeSchedule(world.schedule).plans.some(p => p.date === date && (!p.part || p.part === part) && p.status !== "missed");
const ready = (m,date) => m?.back && m.knows === "yes" && (!m.since || !after(m.since,date));
const close = c => c.standing === "close" || ["wife","girlfriend","family"].includes(c.stage);
const initiative = (r,c,m,date) => {
  if (ready(m,date)) return [m.form, ambitions[m.form][0]];
  if (m || ["cold","hostile"].includes(c.standing)) return [];
  const surprise = words("A surprise around " + r.interest);
  const familiar = close(c) || r.affection >= 2 || r.familiarity > 1 && r.confidence > 0;
  if (r.interest && familiar && !r.projects.some(p => p.form === "surprise" && p.title === surprise)) return ["surprise",surprise];
  return r.goal && (close(c) || r.trust >= 2) ? ["goal", r.goal] : [];
};
const propose = (r,c,m,date) => {
  const [form,title] = initiative(r,c,m,date);
  if (!form || !available(r,date) || r.projects.some(p => p.form === form && p.title === title)) return;
  if (r.projects.some(p => p.form !== "invite" && !p.result || p.form === form && p.initiated === date)) return;
  const due = addGameDays(date,7);
  r.projects.push({ key: form + "/" + date, initiated: date, title, due, form });
  const voice = {
    paragon: "I’m opening the foundation to volunteers. Will you welcome them with me?",
    architect: "I can put a few names together. Shall we go through them in private?",
    warlord: "I’ll take the lead on protection. Come and review the rota with me.",
    surprise: "I remembered " + r.interest + ". Keep the afternoon free?",
    goal: "I trust you enough to ask for a hand with " + title + ".",
  };
  remember(r,date,voice[form],form);
};

// Only explicit player actions enter here. Re-read actor, availability and the real calendar on write.
export const personalAction = (world, id, action, date, player = "") => {
  const c = normalizeCircle(world.circle).people.find(p => p.id === id);
  if (!c || c.status !== "active" || !isGameDate(date)) throw Error("Check the person and date again.");
  if (action.type === "recallWatch") return recallWatch(world,c,action.id,date);
  const h = normalizeHousehold(world.household);
  world = { ...world, household: h };
  const r = lifeOf(h,c);
  const m = mirrorFor(h,c);
  if (action.type === "sponsor") {
    const p = r.projects.find(p => p.key === action.key && p.form === "paragon");
    if (!p || p.result || p.sponsored || after(date,p.due) || !ready(m,date) || m.form !== p.form) return world;
    const seats = Number(action.places);
    const cost = seats * 25;
    if (!Number.isSafeInteger(seats) || !Number.isSafeInteger(cost) || seats < 1) throw Error("Choose a whole number of places.");
    const balance = fortuneOf(world,player);
    if (balance == null || balance < cost) throw Error("There is not enough personal money for those places.");
    const paid = withMoneyOut(world,player,{amount:cost,date,text:p.title + " · " + seats + " sponsored places"});
    if (paid.paid !== cost || Math.round((balance-fortuneOf(paid.world,player))*100) !== cost*100) throw Error("Payment was not recorded.");
    p.sponsored = seats;
    remember(r,date,"Reserved " + seats + " funded workshop places",p.key);
    world = paid.world;
  } else if (action.type === "facts") {
    for (const k of ["interest","boundary"]) r[k] = words(action[k]);
    // Their ambition is what their card says they want (runtime/wants.js): typed here, it is written there.
    const goal = words(action.goal);
    if (goal !== words(c.wants || r.goal)) {
      r.goal = goal;
      world = {...world,circle:withPerson(world.circle,withWantTyped(c,{...c,wants:goal,soFar:"",noWants:false}))};
    }
    r.busyUntil = isGameDate(action.busyUntil) ? action.busyUntil : "";
    propose(r,c,m,date);
  } else if (action.type === "invite") {
    if (!words(action.title) || !isGameDate(action.due) || !after(action.due,date)) throw Error("Choose an activity and a future date.");
    if (!resolveContact(world,c)) throw Error("Check who you are inviting.");
    const key = "invite/" + action.due + "/" + words(action.title).slice(0,100);
    if (r.projects.some(p => p.key === key)) return world;
    const p = { key, form: "invite", title: words(action.title), initiated: date, due: action.due };
    r.projects.push(p);
    if (["hostile","cold"].includes(c.standing) || (r.boundary && p.title.toLowerCase().includes(r.boundary.toLowerCase()))) {
      p.result = "Declined";
      remember(r,date,"I’d rather pass on " + p.title,key);
    } else {
      if (!available(r,p.due)) p.due = addGameDays(r.busyUntil,1);
      for (let i=0; i<14 && !free(world,p.due,"afternoon"); i++) p.due = addGameDays(p.due,1);
      if (!free(world,p.due,"afternoon")) throw Error("Choose another fortnight.");
      const choice = partnerDecision(world,c,{date:p.due,place:action.where || p.title,phase:"invite"});
      if (choice.action === "company") {
        p.title = "Friendly catch-up";
        remember(r,date,choice.reason,key);
      } else if (choice.action === "private") {
        p.title = "Meet in private";
        remember(r,date,choice.reason,key);
      } else if (["space","stop","decline"].includes(choice.action) || (choice.action === "pause" && /\b(date|romantic|overnight|intimate)\b/i.test(p.title))) {
        p.result = "Declined";
        remember(r,date,choice.reason,key);
      } else {
        remember(r,date,(p.due === action.due ? "Yes, let’s meet on " : "Could we meet instead on ") + p.due + "?",key);
        if (p.due === action.due) book(world,c,p);
      }
    }
  } else if (["join","pass"].includes(action.type)) {
    const p = r.projects.find(p => p.key === action.key);
    if (!p || p.answer || p.result || after(date,p.due)) return world;
    if (action.type === "join") {
      if (!available(r,p.due) || !free(world,p.due,"afternoon")) throw Error("That afternoon is occupied.");
      const check = partnerDecision(world,c,{date:p.due,place:p.title,phase:"invite"});
      if (["private","company","stop","space","decline"].includes(check.action)) {
        p.result = "Plans changed";
        remember(r,date,check.reason,p.key);
        return savePersonal(world,r);
      }
      book(world,c,p);
    } else p.answer = "Passed";
    remember(r,date,p.answer + " · " + p.title,p.key);
  } else throw Error("Unknown personal action.");
  return savePersonal(world,r);
};

function book(world,c,p) {
  const schedule = withPlan(world.schedule,{ date:p.due, what:p.form==="acquisition" ? "Private business review" : p.title, with:c.name, kind:"social", part:"afternoon", source:"Household" });
  const plan = schedule.plans.find(item => !world.schedule?.plans?.some(old => old.id === item.id));
  if (!plan) throw Error("No space in the planner.");
  p.plan = plan.id;
  p.answer = "Joining";
  world.schedule = schedule;
}

// Called after settleSchedule. Landing day remains playable, just like the Week Planner.
// Only the recruited Paragon's own open day can share a booking with the Advisor.
// A separately named gala or other fundraiser keeps its own calendar entry.
const openDay = (item, name) => item.domain === "event" && item.assignee?.kind === "person"
  && item.assignee.name === name && /^(?:(?:foundation|charity) )?(?:event|open day)$/i.test(item.what);

export function foundationProject(world,item) {
  if (!openDay(item,item.assignee?.name)) return;
  const h = normalizeHousehold(world.household);
  const contacts = normalizeCircle(world.circle).people.filter(c => c.status === "active" && c.name === item.assignee.name);
  if (contacts.length !== 1) return;
  const m = mirrorFor(h,contacts[0]);
  if (m?.form !== "paragon" || !ready(m,item.created)) return;
  return lifeOf(h,contacts[0]).projects.find(p => p.form === "paragon" && !p.result);
}

export const settlePersonalLife = (world,from,to) => {
  if (!isGameDate(from) || !isGameDate(to) || !after(to,from)) return world;
  const h = normalizeHousehold(world.household);
  for (const c of normalizeCircle(world.circle).people) {
    if (c.status !== "active") continue;
    const m = mirrorFor(h,c);
    const canInitiate = h.profiles.some(p => p.name.toLowerCase() === c.name.toLowerCase() &&
      (p.likes || p.personality)) || ["wife","girlfriend","dating"].includes(c.stage);
    if (!m && !canInitiate && !h.personal?.some(r => r.id === c.id)) continue;
    const r = lifeOf(h,c);
    const start = [from,m?.since,r.busyUntil && addGameDays(r.busyUntil,1)].filter(Boolean).reduce((a,b) => after(a,b) ? a : b);
    const before = JSON.stringify(r);
    const previousKept = r.kept;
    if (m && after(to,start)) propose(r,c,m,start);
    world = settleFollowUps(world,c,r,from,to,free);
    if (!m && after(to,start)) propose(r,c,m,start);
    if (!m && (canInitiate || r.confidence >= 2)) world = partnerInitiative(world,c,r,from,to,free);
    const plans = new Map((world.schedule?.plans || []).map(p => [p.id,p]));
    for (const p of r.projects) {
      const plan = plans.get(p.plan);
      if (!p.result && plan?.with === c.name && isGameDate(plan.date)) p.due = plan.date;
    }
    // Resolving a promise can prompt another invitation during the same long skip.
    const shared = m?.form === "paragon" && r.projects.find(p => p.form === "paragon" && !p.result);
    const event = shared && world.advisorOrders?.commitments?.find(item =>
      openDay(item,c.name) && ["active","scheduled","done"].includes(item.status) &&
      (!item.eventDate || !after(shared.initiated,item.eventDate)));
    if (event?.eventPlanId && !shared.plan && shared.answer !== "Passed") {
      shared.plan = event.eventPlanId;
      shared.answer = "Joining";
    }
    if (event?.eventDate) shared.due = event.eventDate;
    const pending = r.projects.filter(p => !p.result && after(to,p.due) &&
      !(p === shared && event?.status === "active" && !p.plan));
    const latestFirst = (a,b) => diffGameDays(a.due,b.due);
    pending.sort(latestFirst);
    while (pending.length) {
      const p = pending.pop();
      const plan = plans.get(p.plan);
      const joined = plan?.status === "done" && plan.with === c.name;
      const own = ambitions[p.form]?.[1] && ready(m,p.due) && m.form === p.form;
      p.result = own ? ambitions[p.form][1] : joined ? "Spent time together" : "Closed";
      if (p.form === "goal") p.result = joined ? "Made a shortlist with your help" : "Made an independent shortlist";
      if (p.form === "review") p.result = joined ? "Agreed the next step together" : "Chose a next step independently";
      if (ready(m,p.due)) p.result = finishInitiative(world,r,p,m) || p.result;
      if (own && p.sponsored) {
        p.delivered = p.sponsored;
        p.result += " · " + p.delivered + " workshop places provided";
      }
      if (joined) {
        // A plan in a different outfit needs its own observation, never guess what it revealed.
        if (!plan.outfit) for (const mark of h.appearance || []) {
          if (!mark.since || !after(mark.since,p.due)) noticeMark(r,c,mark,p.due);
        }
        r.kept++;
        r.trust++;
        r.affection++;
        if (!p.result.endsWith("together")) p.result += " · together";
      } else if (p.plan) p.result += " · " + (plan?.status || "no attendance recorded");
      remember(r,p.due,p.title + " · " + p.result,p.key);
      if (own || (!m && (joined || !["invite","follow","outing"].includes(p.form)))) {
        const length = r.projects.length;
        if (p.form === "goal") world = reviewAmbition(world,c,r,p,joined,free);
        if (own) world = arrangeNext(world,c,m,r,p,free);
        else propose(r,c,m,p.due);
        if (r.projects.length > length && after(to,r.projects.at(-1).due)) {
          pending.push(r.projects.at(-1));
          pending.sort(latestFirst);
        }
      }
    }
    if (r.kept > previousKept && ["neutral","warm"].includes(c.standing)) {
      const standing = r.kept >= 4 && r.trust >= 4 ? "close" : r.kept >= 2 ? "warm" : c.standing;
      if (standing !== c.standing) world = {...world,circle:withPerson(world.circle,{...c,standing})};
    }
    if (JSON.stringify(r) !== before) world = savePersonal(world,r);
  }
  return world;
};

// Paths can consume the decision without reading private memories or assuming spending authority.
export const mirrorDecisions = world => {
  const h = normalizeHousehold(world.household);
  return normalizeCircle(world.circle).people.flatMap(c => {
    const m = mirrorFor(h,c);
    if (!m?.back || c.status !== "active") return [];
    return lifeOf(h,c).projects.filter(p => p.form === m.form && p.result?.startsWith(ambitions[m.form][1]))
    .map(p => ({ id:c.id + "/" + p.key, actor:c.id, form:p.form, date:p.due, outcome:ambitions[p.form][1], delivered:p.delivered }));
  });
};
