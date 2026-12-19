// A contact may offer time together. A proposal never books the player, spends
// money, implies intimacy or turns an unanswered message into a meeting.
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { partnerDecision, relationshipOf, adultsEligible } from "./relationshipDecisions.js";
import { isWaitingOnHim, textThreadWith, withText } from "./phoneTexts.js";

const same = (a,b) => a?.toLowerCase() === b?.toLowerCase();
const dueIn = (date,from,to) => isGameDate(date) && diffGameDays(from,date)>0 && diffGameDays(date,to)>=0;
const ordinary = (kind,line,title="") => ({kind,line,title});

export function followUpDecision(world,ref,event,date) {
  const r = relationshipOf(world,ref,date);
  if (!r || !event?.consent || event.blocked || !event.result || r.life?.paused ||
      r.c.status !== "active" || !adultsEligible(world,r.c,date) ||
      ["paused","ended"].includes(r.status) || ["hostile","cold"].includes(r.c.standing))
    return ordinary("space","");
  const actual = r.life?.encounters.find(e => e.id === event.id);
  if (!actual?.consent || actual.blocked || actual.date !== event.date ||
      addGameDays(actual.date,1) !== date) return ordinary("space","");
  const action = partnerDecision(world,r.c,{date,phase:"follow"});
  if (["stop","pause","space"].includes(action.action)) return ordinary("space","");
  if (action.action === "later") return ordinary("later","I’ve got plans today. Let’s catch up when I’m free.");
  if (r.terms === "exclusive" && !r.affair && !r.established) return ordinary("space","");
  if (r.discreet) return ordinary("private","Could we find a little time just for us?","Meet in private");
  if (action.action === "goal") return ordinary("goal",action.reason,"Talk about " + r.life.goal.slice(0,80));
  if (actual.attentive) return ordinary("company","I liked that you checked in with me. Tea together?","Tea together");
  if (actual.matched && r.life.interest) return ordinary("suggest","I remembered you enjoy " + r.life.interest.slice(0,65) + ". Shall we go?","An afternoon of " + r.life.interest.slice(0,65));
  if (action.action === "lead") return ordinary("lead","My turn to plan an afternoon. Are you free?","An afternoon of my choosing");
  if (r.c.standing === "close" || r.life.trust >= 2 || action.action === "company")
    return ordinary("company","A quiet walk together?","A quiet walk");
  return ordinary("space","");
}

// Process at most the last accepted outcome per person per day. Fold into
// the same project and private thread stores already rendered by the game.
export function settleFollowUps(world,c,r,from,to,free) {
  if (world.scene || !r.encounters.length || r.paused) return world;
  const days = new Map();
  for (const e of r.encounters) {
    const date = addGameDays(e.date,1);
    if (dueIn(date,from,to)) days.set(date,e);
  }
  for (const [date,e] of [...days].sort(([a],[b])=>diffGameDays(b,a))) {
    const key = "follow/" + e.id;
    if (r.projects.some(p => p.key === key || (!p.result && p.answer !== "Passed" && diffGameDays(date,p.due)>=0)) ||
        r.memories.some(m => m.source === key)) continue;
    if (alreadyArranged(world,c,date)) continue;
    const choice = followUpDecision(world,c,e,date);
    if (!choice.line) continue;
    let line = choice.line;
    if (choice.title) {
      if (r.boundary && choice.title.toLowerCase().includes(r.boundary.toLowerCase())) continue;
      // Respect the same afternoons used by invitations and personal routines.
      const due = nextAfternoon(world,date,free);
      if (!due) continue;
      r.projects.push({key,form:"follow",title:choice.title,initiated:date,due});
      line += " How about " + due + "?";
    }
    r.memories.push({source:key,date,text:line});
    world = deliver(world,c,date,line);
  }
  return world;
}

// A new, evidenced interest or confident partnership can start an invitation
// without a scene, a player request, or an AI call. The project is its receipt.
export function partnerInitiative(world,c,r,from,to,free) {
  if (world.scene || r.paused || r.encounters.length || r.projects.some(p=>!p.result) ||
      ["cold","hostile"].includes(c.standing) || c.stage === "ex") return world;
  const first = addGameDays(from,1);
  const date = r.busyUntil && diffGameDays(first,r.busyUntil)>=0 ? addGameDays(r.busyUntil,1) : first;
  if (!dueIn(date,from,to)) return world;
  const rel = relationshipOf(world,c,date);
  const family = c.stage === "family";
  if (!rel || (!family && !rel.established) || !adultsEligible(world,c,date) || ["paused","ended"].includes(rel.status)) return world;
  const style = partnerDecision(world,c,{date,phase:"initiative"});
  const warm = c.standing === "close" || r.trust >= 2 || ["wife","girlfriend"].includes(c.stage);
  let choice;
  const likes = rel.profile?.likes || "";
  if (family) {
    if (!warm || !/\b(family meals|cooking|family time)\b/i.test(likes)) return world;
    choice = ordinary("lunch","I’d love to get the family round the table. Lunch on Saturday?","Family lunch");
  } else if (warm && /\b(travel|weekends away|road trips|holidays)\b/i.test(likes)) {
    choice = ordinary("weekend","Fancy planning a weekend away together? We could pick a place on Saturday.","Plan a weekend away");
  } else if (warm && /\b(quiet|time together|conversation)\b/i.test(rel.profile?.likes || "")) {
    choice = ordinary("quiet","Could we have a quiet afternoon together?","Tea at home");
  } else if (style.action === "lead") {
    choice = ordinary("lead","I’ve got an afternoon in mind. Want to come along?","An afternoon together");
  } else return world;
  if (rel.discreet) choice = ordinary("private","I’d like a little time just for us. Are you free?","Meet in private");
  const key = "outing/" + choice.kind;
  if (r.projects.some(p=>p.key===key) || (r.boundary && choice.title.toLowerCase().includes(r.boundary.toLowerCase()))) return world;
  if (alreadyArranged(world,c,date)) return world;
  // A planning lunch is one social appointment. Travel and spending are separate choices.
  const saturday = ["lunch","weekend"].includes(choice.kind);
  const due = nextAfternoon(world,date,free,saturday);
  if (!due) return world;
  const line = choice.line + " How about " + due + "?";
  r.projects.push({key,form:"outing",title:choice.title,initiated:date,due});
  r.memories.push({source:key,date,text:line});
  return deliver(world,c,date,line);
}

// The calendar and Advisor have their own invitation paths. Check the
// projected day, including plans already settled by the end of a long skip.
function alreadyArranged(world,c,date,completedPlan="") {
  const upcoming = day => isGameDate(day) && diffGameDays(date,day)>=0;
  if (world.schedule?.plans?.some(p => (!completedPlan || p.id !== completedPlan) && same(p.with,c.name) && upcoming(p.date) &&
      ["planned","done"].includes(p.status))) return true;
  if (world.advisorOrders?.commitments?.some(item => item.kind === "invite" &&
      same(item.person,c.name) && ["active","awaiting","accepted","scheduled"].includes(item.status) &&
      upcoming(item.suggestion?.date || item.date))) return true;
  if (world.sceneNights?.some(n => n.date === addGameDays(date,-1) &&
      n.next?.some(m => same(m.name,c.name)))) return true;
  return world.phone && (isWaitingOnHim(world.phone,c.name,date) ||
    textThreadWith(world.phone,c.name)?.messages.some(m=>m.from==="them" && m.date===date));
}

function nextAfternoon(world,date,free,saturday=false) {
  for (let i=1;i<=14;i++) {
    const due = addGameDays(date,i);
    if (saturday && diffGameDays("2000-01-01",due)%7 !== 0) continue;
    if (due && free(world,due,"afternoon")) return due;
  }
  return "";
}
function deliver(world,c,date,line) {
  if (!world.phone || world.phone.settings?.often === "never") return world;
  return {...world,phone:withText(world.phone,{author:c.name},{from:"them",date,text:line})};
}

// The original project remains the receipt. A friend can do their own work
// even if the player passes. A review is an invitation, never a booking.
export function reviewAmbition(world,c,r,p,joined,free) {
  if (p.answer === "Passed" || r.paused || world.scene || !["friend","family"].includes(c.stage) ||
      !["warm","close"].includes(c.standing) || !adultsEligible(world,c,p.due) ||
      alreadyArranged(world,c,p.due,p.plan) || r.goal !== p.title || r.projects.some(q=>!q.result)) return world;
  const key = "review/" + p.key;
  const title = "Review the shortlist for " + p.title.slice(0,120);
  if (r.projects.some(q=>q.key===key) || (r.boundary && title.toLowerCase().includes(r.boundary.toLowerCase()))) return world;
  const due = nextAfternoon(world,addGameDays(p.due,joined ? 6 : 13),free);
  if (!due || (r.busyUntil && diffGameDays(due,r.busyUntil)>=0)) return world;
  const line = (joined ? "Your help made a difference. " : "") + "I’ve narrowed down my options for " + p.title.slice(0,65) + ". Can we talk on " + due + "?";
  r.projects.push({key,form:"review",title,initiated:p.due,due});
  r.memories.push({source:key,date:p.due,text:line});
  return deliver(world,c,p.due,line);
}
