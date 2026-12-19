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
    // If the end transaction already queued a personal reply it owns the morning.
    if (world.sceneNights?.some(n => n.date === e.date && n.next?.some(m => same(m.name,c.name)))) continue;
    if (world.phone && (isWaitingOnHim(world.phone,c.name,date) ||
        textThreadWith(world.phone,c.name)?.messages.some(m=>m.from==="them" && m.date===date))) continue;
    const choice = followUpDecision(world,c,e,date);
    if (!choice.line) continue;
    let line = choice.line;
    if (choice.title) {
      if (r.boundary && choice.title.toLowerCase().includes(r.boundary.toLowerCase())) continue;
      // Respect the same afternoons used by invitations and personal routines.
      let due = addGameDays(date,1);
      for (let i=0;i<14 && !free(world,due,"afternoon");i++) due = addGameDays(due,1);
      if (!free(world,due,"afternoon")) continue;
      r.projects.push({key,form:"follow",title:choice.title,initiated:date,due});
      line += " How about " + due + "?";
    }
    r.memories.push({source:key,date,text:line});
    if (world.phone && world.phone.settings?.often !== "never") {
      world = {...world,phone:withText(world.phone,{author:c.name},{from:"them",date,text:line})};
    }
  }
  return world;
}
