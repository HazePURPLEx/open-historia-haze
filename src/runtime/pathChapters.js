/*! Open Historia — standing chapter duties. AGPL-3.0-or-later (see LICENSE). */
import { ageOn } from "./ages.js";
import { addGameDays, compareGameDates } from "./gameDates.js";
import { cultRanks, withCultMember, HOUSEHOLD_MOST } from "./household.js";

const same = (a,b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const chapter = (world,id) => world.household?.cults?.find(c => c.id === id);
const active = m => !m.betrayed && m.devotion > 0;
// Completed service stays with the chapter when its officer or policy changes.
export const chapterMilestones = (world,scope) => Math.floor((world.paths?.orders || [])
  .filter(o => o.kind === "chapter" && o.scope === scope)
  .reduce((sum,o) => sum + (o.progress || 0),0) / 25);

export function officers(world,scope) {
  const c = chapter(world,scope);
  if (!c) return [];
  const ranks = cultRanks(c);
  const members = c.members.filter(active).map(m => ({
    id: "member:" + m.id, name: m.name, role: m.rank || "Member",
    leadership: Number(same(m.name,c.head)) + Math.max(0,ranks.indexOf(m.rank)) + Math.floor(m.devotion / 40),
  }));
  const patron = world.household.mirrors?.find(m => m.form === "paragon" && m.back);
  if (patron) members.unshift({ id: "mirror:paragon", name: patron.name, role: patron.job, leadership: 5 });
  return members;
}

export function candidates(world,scope,date) {
  const c = chapter(world,scope);
  return (world.circle?.people || []).filter(p => c && p.id && p.status === "active" && ageOn(p.born,date) >= 18 &&
    ["warm","close"].includes(p.standing) && !c.members.some(m => same(m.name,p.name)) &&
    !world.household.mirrors?.some(m => same(m.name,p.name)));
}

// A private endorsement can be assigned once. Only the net progress reaches the chapter.
export function availableSponsors(world) {
  return (world.paths?.access || []).filter(a => a.id && a.backing >
    world.paths.orders.filter(o => o.sponsor === a.id && o.status === "active" && !o.cycles).length);
}

export function planChapter(world,order,input) {
  const scope = input.scope;
  const officer = officers(world,scope).find(a => a.id === order.agent);
  if (!officer) throw Error("Choose an active member or a returned Paragon.");
  if (!["gather","mentor","service"].includes(order.task)) throw Error("Choose a chapter duty.");
  const pool = Array.isArray(input.volunteers) ? input.volunteers : [];
  const volunteers = candidates(world,scope,order.date).filter(p => pool.includes(p.id)).map(p => p.id);
  if (volunteers.length !== new Set(pool).size) throw Error("Review who volunteered.");
  const sponsor = input.sponsor || "";
  if (sponsor && !availableSponsors(world).some(a => a.id === sponsor)) throw Error("Choose an available endorsement.");
  const cadence = Number(input.cadence || 0);
  if (![0,7,30].includes(cadence)) throw Error("Choose a meeting interval.");
  return { ...order, scope, sponsor, name: officer.name, cadence, volunteers, cycles: 0, progress: 0, history: [],
    due: addGameDays(order.date,officer.id === "mirror:paragon" ? 1 : 3) };
}

export function finishChapter(world,order) {
  const { scope, due, agent, task } = order;
  const officer = officers(world,scope).find(a => a.id === agent);
  if (!officer) return { world, status: "recalled" };
  const cult = chapter(world,scope);
  const ranks = cultRanks(cult);
  const attending = cult.members.filter(m=>{
    if(!active(m) || (m.joined && compareGameDates(m.joined,due)>0)) return false;
    const cards=(world.circle?.people||[]).filter(p=>same(p.name,m.name));
    if(!cards.length) return true;
    if(cards.length!==1 || cards[0].status!=="active") return false;
    const life=world.household.personal?.find(r=>r.id===cards[0].id && same(r.name,m.name));
    return !life?.busyUntil || compareGameDates(life.busyUntil,due)<0;
  });
  const milestones = chapterMilestones(world,scope);
  const contacts = new Map((world.circle?.people || []).map(p => [p.name.toLowerCase(),p]));
  const interests = new Set(order.target.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) || []);
  const aligned = new Set(attending.filter(member => {
    const person = contacts.get(member.name.toLowerCase());
    if (!person || person.status !== "active") return false;
    const reasons = [person.role,person.feels,person.title].join(" ").toLowerCase();
    return [...interests].some(term => reasons.includes(term));
  }).map(member => member.id));
  let paths = world.paths;
  const support = !order.cycles && order.sponsor && paths.access.find(a => a.id === order.sponsor && a.backing > 0);
  if (support) paths = { ...paths, access: paths.access.map(a => a === support ? { ...a, backing: a.backing - 1 } : a) };
  // Give an eligible specialist first choice, then rotate to share experience.
  const last=order.history.at(-1)?.lead;
  const pool=task==="service" ? attending.filter(m=>m.id && "member:"+m.id!==agent &&
    m.devotion>=60 && ageOn(contacts.get(m.name.toLowerCase())?.born,due)>=18) : [];
  const rank=m=>Number(m.id!==last)*4+Number(aligned.has(m.id))*2+m.devotion/101;
  const lead=pool.sort((a,b)=>rank(b)-rank(a))[0];
  const impact = (lead ? aligned.has(lead.id) ? 3 : 1 : 0) + aligned.size + (support ? 5 : 0) + 1 + officer.leadership + attending.filter(m => m.devotion >= 75).length;
  const progress = order.progress + impact * (task === "service" ? 3 : 1);
  const gain = task === "mentor" ? 6 : 2;
  const promoted = [];
  const members = cult.members.map(m => {
    if (!attending.includes(m)) return m;
    const devotion = Math.min(100,m.devotion + gain + (m===lead ? 2 : 0) + Number(aligned.has(m.id)));
    const at = ranks.indexOf(m.rank);
    // Training qualifies junior members for the next non-head rank.
    if (task === "mentor" && devotion >= 75 && at >= 0 && at < ranks.length - 2 && !same(m.name,cult.head)) {
      promoted.push(m.name);
      return { ...m, devotion, rank: ranks[at+1] };
    }
    return { ...m, devotion };
  });
  let household = { ...world.household, cults: world.household.cults.map(c => c === cult ? { ...c, members } : c) };
  const joined = [];
  if (task === "gather") {
    const willing = candidates(world,scope,due).filter(p => order.volunteers.includes(p.id));
    const places = Math.min(HOUSEHOLD_MOST.order - members.length,1 + milestones + Math.floor(officer.leadership / 2));
    for (const p of willing.slice(0,places)) {
      const motive = p.feels || p.role || order.target;
      household = withCultMember(household,scope,{ name: p.name, joined: due, rank: ranks[0] || "Member",
        devotion: p.standing === "close" ? 65 : 55, notes: "Volunteered for " + order.target + ". " + motive });
      joined.push(p);
    }
  }
  const entry = { date: due, ...(lead && {lead:lead.id}), aligned: aligned.size, supported: Boolean(support), joined: joined.map(p => p.name), promoted, progress };
  const count = (n,label) => n + " " + label + (n === 1 ? "" : "s");
  const result = [count(order.cycles + 1,"meeting"), count(progress,"goal point"),
    count(Math.floor(progress/25),"milestone"), aligned.size && count(aligned.size,"specialist"),
    lead && "Service led by "+lead.name, joined.length && "Joined · " + entry.joined.join(", "), promoted.length && "Promoted · " + promoted.join(", ")].filter(Boolean).join(". ");
  const repeat = { cycles: order.cycles + 1, progress, history: [...order.history, entry].slice(-12),
    volunteers: order.volunteers.filter(id => !joined.some(p => p.id === id)) };
  if (order.cadence) repeat.due = addGameDays(due,order.cadence);
  return { world: { ...world, household, paths }, result, repeat, status: order.cadence ? "active" : "complete" };
}
