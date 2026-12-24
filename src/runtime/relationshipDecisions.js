// The card belongs to the contact. "partner" is their other relationship,
// while a bride/girlfriend or a Circle stage describes a tie to the player.
import { normalizeCircle } from "./circle.js";
import { normalizeHousehold } from "./household.js";
import { discretionOf } from "./scene.js";
import { sceneGate } from "./sceneGate.js";
import { ageOn } from "./ages.js";
import { diffGameDays, isGameDate } from "./gameDates.js";

const text = value => typeof value === "string" ? value.trim().replace(/\s+/g," ") : "";
const fold = value => text(value).toLowerCase();
const same = (a,b) => !!fold(a) && fold(a) === fold(b);
const list = a => Array.isArray(a) ? a : [];

// Reject collisions before normalization can collapse two cards into one.
export function resolveContact(world, ref) {
  const raw = list(world?.circle?.people);
  const people = normalizeCircle(world?.circle).people;
  const matches = typeof ref === "string" ? people.filter(c => same(c.name,ref))
    : people.filter(c => c.id === ref?.id && (!ref.name || same(c.name,ref.name)));
  if (matches.length !== 1) return null;
  const c = matches[0];
  if (raw.filter(p => same(p?.name,c.name)).length !== 1 || raw.filter(p => p?.id === c.id).length > 1) return null;
  if (ref?.born && c.born !== ref.born) return null;
  return c;
}

// Only explicit clauses, never a substring of a rumour, history or negation.
function agreement(...values) {
  const clauses = values.flatMap(value => fold(value).split(/[,;|\n]/))
    .map(s => s.trim().replace(/^(?:agreement|terms):\s*/,"").replace(/\.$/,""));
  const found = new Set();
  for (const clause of clauses) {
    if (/^(?:exclusive|monogamous)(?: relationship| marriage)?$/.test(clause)) found.add("exclusive");
    if (/^(?:agreed )?open(?: relationship| marriage)?$/.test(clause)) found.add("open");
    if (/^(?:separated|divorced|split up|ex-partner)$/.test(clause)) found.add("separated");
  }
  const terms = found.size === 1 ? [...found][0] : "unknown";
  return {terms, privateOnly:clauses.some(s => /^(?:private only|discreet|discretion required)$/.test(s))};
}

export function relationshipOf(world,ref,date) {
  const c = resolveContact(world,ref);
  if (!c) return null;
  const h = normalizeHousehold(world.household);
  const mine = p => same(p.name,c.name);
  const life = h.personal?.find(p => p.id === c.id && (!p.name || mine(p)));
  const lover = h.lovers.find(mine);
  const existing = discretionOf(h,c.name);
  const spouse = h.mirrors.find(mine)?.husband;
  const first = text(c.partner).split(/[,;|]/)[0].trim();
  const label = /^(?:single|none|unknown|unnamed|partner|husband|wife|spouse|girlfriend|boyfriend|married|fianc[ée]e?)$/i;
  const named = name => name && !label.test(name) && agreement(name).terms === "unknown" &&
    !agreement(name).privateOnly && list(world.circle?.people).filter(p=>same(p?.name,name)).length <= 1;
  const cardPartner = named(first) ? first : "";
  const other = existing?.partner || first || spouse?.name || "";
  const agreed = agreement(c.partner,lover?.partnerRole);
  const left = spouse?.left && same(spouse.name,other) && (!spouse.since || diffGameDays(spouse.since,date)>=0);
  const terms = left ? "separated" : agreed.terms;
  const conflicts = existing && cardPartner && !same(existing.partner,cardPartner) && agreed.terms !== "unknown";
  const current = conflicts ? "unknown" : terms;
  const theirPartner = named(other) ? other : "";
  const ties = [...h.brides,...h.girlfriends];
  const people = normalizeCircle(world.circle).people;
  const player = ties.filter(p => !mine(p) && named(p.name) && (!p.since || !isGameDate(date) || diffGameDays(p.since,date)>=0))
    .map(p => ({id:p.id,name:p.name,...agreement(p.notes,people.find(card => same(card.name,p.name))?.relationship)}));
  for (const p of people) {
    if (p.id === c.id || !["wife","girlfriend"].includes(p.stage) || !named(p.name)) continue;
    const known = player.find(t => same(t.name,p.name));
    if (!known) player.push({id:p.id,name:p.name,...agreement(p.relationship)});
  }
  const active = lover && !["ended","paused"].includes(lover.status);
  const secret = h.girlfriends.some(p => mine(p) && p.secret) || !!c.hush;
  const affair = !!(active && (existing || lover.deceiving) && !["open","separated"].includes(current));
  const knows = existing?.knows || "nothing";
  return {c,life,lover,player,terms:current,other:theirPartner,affair,secret,knows,
    established:ties.some(mine) || ["wife","girlfriend","dating"].includes(c.stage) || !!active,
    discreet:secret || (current !== "separated" && agreed.privateOnly) ||
      (affair && knows !== "knows") || !!(active && lover.deceiving),
    status:lover?.status || "", profile:h.profiles.find(mine)};
}

// `family`: that they are nobody of his family either, for what is only between lovers (his mother may still ask him to lunch).
export function adultsEligible(world,c,date,{family=false}={}) {
  const born = world.character?.born;
  const age = ageOn(born,date);
  return isGameDate(date) && age >= 18 && (age > 18 || isGameDate(born)) &&
    sceneGate(world,[c.name],{date,family}).ok;
}

export function venueOf(place) {
  const where = fold(place);
  if (/\bprivate (room|suite|dining room|booth)\b/.test(where) && !/\b(crowded|public)\b/.test(where)) return "private";
  if (/\b(public|crowded|restaurant|café|cafe|gala|pub|street|club|park)\b/.test(where)) return "public";
  if (/\b(private|home|alone|our place|my place|your place)\b/.test(where)) return "private";
  return "unknown";
}

const response = (action,reason) => ({action,reason});
const romantic = place => /\b(date|romantic|anniversary|intimate|overnight)\b/i.test(place);
const has = (s,pattern) => pattern.test(fold(s));

function decide(world,r,options) {
  const {date,place="",phase="scene",withdrawn=false,refused=false,desire,turn=0,acceptedChoice=""} = options;
  if (withdrawn || refused || r?.life?.paused) return response("stop","Respect the decision to stop.");
  if (!r || r.c.status !== "active") return response("pause","Check who is present.");
  const {c,life,profile} = r;
  if (!adultsEligible(world,c,date)) return response("pause","Confirm both ages before intimacy.");
  if (life?.busyUntil && diffGameDays(date,life.busyUntil)>=0) return response("later","I already have plans then.");
  if (["paused","ended"].includes(r.status)) return response("space","I’d like to leave things where we agreed.");
  const last = life?.encounters.filter(e => e.result && diffGameDays(e.date,date)>=0).at(-1);
  const cares = has(profile?.likes,/\b(quiet|time together|company|conversation)\b/);
  const valuesPrivacy = has(profile?.personality,/\b(discreet|guarded|reserved)\b/);
  const confident = life?.confidence >= 2 || has(profile?.personality,/\b(confident|bold|forthright|assertive)\b/);
  const initiative = confident || c.standing === "close" || life?.trust >= 2;
  const intimate = phase !== "invite" || romantic(place);
  const privacy = r.discreet || (valuesPrivacy && intimate);
  if (intimate && r.terms === "exclusive" && !r.affair && !r.established)
    return response("company","Let’s keep this friendly. I have a commitment.");
  if (privacy && venueOf(place)==="public") {
    if (life?.boundary && has(life.boundary,/\b(public|crowds)\b/))
      return response("decline","I’d rather skip a public meeting.");
    return turn ? response("wait","Wait for a change of venue. Keep talking here.")
      : response("private","Could we meet somewhere private instead?");
  }
  if (phase === "invite") return response("accept","");
  if (last && !last.consent && /declined|boundary|stopped/i.test(last.result))
    return response("space","We stopped last time. Let’s talk first.");
  if (Number.isFinite(desire) && desire <= 25)
    return response("company","I’d just like some time together.");
  if (life?.goal && initiative && !life.projects.some(p=>p.form==="goal" && p.result))
    return response("goal","I’d like your thoughts on " + life.goal.slice(0,70) + ".");
  if (acceptedChoice && turn && /check in|ask how|ask what/i.test(acceptedChoice))
    return response("answer",cares ? "I’d like a quiet moment together." : "Let me decide the pace.");
  if (r.established && initiative) {
    if (turn && turn % 2) return response("check","Ask what feels right now, and wait for the answer.");
    if (last?.consent && last.attentive) return response("recall","I liked how you checked in last time. Can we do that again?");
    if (life?.interest) return response("suggest","How about " + life.interest.slice(0,65) + " together?");
    if (cares) return response("company","Let’s have a little time to ourselves.");
    if (confident) return response("lead","I have an idea. Would you like me to lead?");
  }
  return response("ask","");
}

export function partnerDecision(world,ref,options={}) {
  return decide(world,relationshipOf(world,ref,options.date),options);
}

// No observer learns the player's other commitments from this view. Even a
// witness with a suspicion cannot read either participant's private memories.
export function relationshipContext(world,ref,viewer,options={}) {
  const r = relationshipOf(world,ref,options.date);
  if (!r || !viewer?.id || options.group) return "";
  const person = resolveContact(world,viewer);
  if (!person) return "";
  if (person.id !== r.c.id) {
    if (!same(person.name,r.other) || !r.lover || !same(r.lover.cheatingOn,person.name)) return "";
    if (r.knows === "knows") return "You know about " + r.c.name + "’s relationship. No private details are implied.";
    if (r.knows === "suspects") return "You have a suspicion only. You have no confirmation.";
    return "";
  }
  const decision = decide(world,r,options);
  const terms = r.terms === "unknown" ? "" : "Current agreement: " + r.terms + ".";
  const cue = decision.reason && "Her choice: " + decision.reason + " Wait for agreement.";
  return [terms,cue].filter(Boolean).join(" ").slice(0,210);
}

// Evaluate at acceptance, never from the topic, a recap or an invitation.
export function classifyEncounter(world,ref,fact) {
  const r = relationshipOf(world,ref,fact?.date);
  if (!r || fact?.kind !== "encounter" || fact.accepted !== true || fact.mutual !== true ||
      fact.completed !== true || fact.withdrawn || fact.refused || r.c.status !== "active" ||
      !adultsEligible(world,r.c,fact.date,{family:true})) return null;
  return {existingId:r.lover?.id || "", existingAffair:r.affair, terms:r.terms,
    partnerBreach:!!r.other && r.terms === "exclusive",
    playerBreaches:r.player.filter(t => t.terms === "exclusive").map(t => t.id)};
}
