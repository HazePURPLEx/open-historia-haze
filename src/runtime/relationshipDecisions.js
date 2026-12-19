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
  const cardPartner = text(c.partner).split(/[,;|]/)[0];
  const other = existing?.partner || cardPartner || spouse?.name || "";
  const agreed = agreement(c.partner,lover?.partnerRole);
  const left = spouse?.left && same(spouse.name,other) && (!spouse.since || diffGameDays(spouse.since,date)>=0);
  const terms = left ? "separated" : agreed.terms;
  const conflicts = existing && cardPartner && !same(existing.partner,cardPartner) && agreed.terms !== "unknown";
  const current = conflicts ? "unknown" : terms;
  const theirPartner = other && !/^(single|none|unknown|separated|exclusive|open|open marriage|open relationship)$/i.test(other) ? other : "";
  const ties = [...h.brides,...h.girlfriends];
  const player = ties.filter(p => !mine(p) && (!p.since || !isGameDate(date) || diffGameDays(p.since,date)>=0))
    .map(p => ({id:p.id,name:p.name,...agreement(p.notes)}));
  for (const p of normalizeCircle(world.circle).people) {
    if (p.id === c.id || !["wife","girlfriend"].includes(p.stage)) continue;
    const known = player.find(t => same(t.name,p.name));
    if (!known) player.push({id:p.id,name:p.name,...agreement(p.relationship)});
    else if (known.terms === "unknown") Object.assign(known,agreement(p.relationship));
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

export function adultsEligible(world,c,date) {
  const born = world.character?.born;
  const age = ageOn(born,date);
  return isGameDate(date) && age >= 18 && (age > 18 || isGameDate(born)) &&
    sceneGate(world,[c.name],{date}).ok;
}

export function venueOf(place) {
  const where = fold(place);
  if (/\b(public|crowded|restaurant|café|cafe|gala|pub|street|club|park)\b/.test(where)) return "public";
  if (/\b(private|home|alone|our place|my place|your place)\b/.test(where)) return "private";
  return "unknown";
}

export function partnerDecision(world,ref,{date,place="",phase="scene",withdrawn=false}={}) {
  const r = relationshipOf(world,ref,date);
  if (!r || r.c.status !== "active") return {action:"pause",reason:"Check who is present."};
  const {c,life} = r;
  if (withdrawn || life?.paused) return {action:"stop",reason:"Respect the decision to stop."};
  if (!adultsEligible(world,c,date)) return {action:"pause",reason:"Confirm both ages before intimacy."};
  if (life?.busyUntil && diffGameDays(date,life.busyUntil)>=0)
    return {action:"later",reason:"I already have plans then."};
  if (["paused","ended"].includes(r.status)) return {action:"space",reason:"I’d like to leave things where we agreed."};
  if (r.discreet && venueOf(place)==="public")
    return {action:"private",reason:"Could we meet somewhere private instead?"};
  return {action:phase === "invite" ? "accept" : "ask",reason:""};
}

// Evaluate at acceptance, never from the topic, a recap or an invitation.
export function classifyEncounter(world,ref,fact) {
  const r = relationshipOf(world,ref,fact?.date);
  if (!r || fact?.kind !== "encounter" || fact.accepted !== true || fact.mutual !== true ||
      fact.completed !== true || fact.withdrawn || fact.refused || r.c.status !== "active" ||
      !adultsEligible(world,r.c,fact.date)) return null;
  return {existingId:r.lover?.id || "", existingAffair:r.affair, terms:r.terms,
    partnerBreach:!!r.other && r.terms === "exclusive",
    playerBreaches:r.player.filter(t => t.terms === "exclusive").map(t => t.id)};
}
