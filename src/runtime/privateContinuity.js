// An encounter is evidence of a shared history, never permission for another one.
import { ageOn } from "./ages.js";
import { normalizeCircle } from "./circle.js";
import { leftWith } from "./afterHim.js";
import { isGameDate } from "./gameDates.js";
import { normalizeHousehold } from "./household.js";
import { lifeOf, savePersonal } from "./personalLife.js";
import { words, noticeMark, visibleForScene } from "./personalRecords.js";
import { sceneGate } from "./sceneGate.js";
import { isBuilt } from "./appearance.js";
import { isMagnetism } from "./character.js";
import { easeOf } from "./sceneEase.js";

const fold = v => words(v).toLowerCase();
const profileFor = (h,c) => (h?.profiles || []).find(p => fold(p.name) === fold(c.name)) || {};
export const eligible = (w,c,date) => {
  const born = w.character?.born;
  const age = ageOn(born,date);
  return age >= 18 && (age > 18 || isGameDate(born)) && sceneGate(w,[c.name],{date,ageOnly:true}).ok;
};
const matches = (list,text) => list.split(/[,;\n]/).map(fold).some(term => term && text.includes(term));
const capabilities = character => {
  const powers = (character?.powers || []).filter(p => (p.always || /always on|active/i.test(p.level)) &&
    !/inactive|disabled|locked/i.test(p.level) && fold(p.setting) !== "off");
  const presence = Number(character?.looks) >= 9 || powers.some(isMagnetism);
  const physique = isBuilt(character);
  const skill = powers.filter(p => /^(the grip|the creamer|intimate mastery)$/i.test(p.name)).length;
  return Number(presence) + Number(physique) + skill;
};

function uniqueCard(world,name) {
  const cards=world.circle?.people;
  if (!Array.isArray(cards) || cards.filter(c=>fold(c?.name)===fold(name)).length!==1) return null;
  const card=normalizeCircle(world.circle).people.find(c=>fold(c.name)===fold(name));
  if (!card || cards.filter(c=>c?.id===card.id).length!==1 ||
      world.household?.personal?.some(r=>r.id===card.id && r.name && fold(r.name)!==fold(card.name))) return null;
  return card;
}

// Optional engine decisions from the live-scenes worker. A refusal takes
// precedence over a close receipt. Missing decisions never imply permission.
// (A shower together is a rest he chose, and a talk she wants first because of how last time left her is the night's beginning: neither is a no.
// Everything after either still has to be hers to welcome.)
const interrupted = (scene,world) => {
  const beats=scene.beats || [];
  // A completed move to a private venue is a location change, not a
  // refusal and not evidence of agreement to any subsequent activity.
  const moved=beats.some(b=>b.turn?.kind==="private" && b.turn.response==="together");
  const talksFirst=scene.with?.length===1 && leftWith(world,scene.with[0],scene.started)?.after==="guilty";
  return beats.some(({turn},at) => {
    if (turn?.response==="together" && (turn.kind==="shower" || (at===0 && turn.kind==="begin" && talksFirst))) return false;
    if (moved && (turn?.response==="private" || (turn?.kind==="private" && turn?.response==="together"))) return false;
    return turn?.stops === true || ["declines","stops","pauses","rests","private","together"].includes(turn?.response);
  });
};

// In the live-scenes branch, turn is supplied by partnerTurn, never from
// model text. Require a player request and an affirmative answer for every
// counted beat. Openers, redirects and general enthusiasm are insufficient.
// A move in his own words counts where the beat was one of her written likes, by its own name (`likes`, folded).
function agreedInPlay(scene, likes, world) {
  const events=scene.beats.filter(b=>b.acts?.length || b.came?.length);
  return events.length>0 && !interrupted(scene,world) && events.every(({asked,turn,liked})=>
    words(asked) && !/^begin the scene/i.test(words(asked)) && turn?.sexual===true &&
    (["liked","slower","faster","lead"].includes(turn.kind) || (turn.kind==="move" && likes.includes(fold(liked)))) && turn.response==="welcomes");
}

export function closingParticipant(world,scene) {
  if (scene?.with?.length!==1 || !scene.id || interrupted(scene,world) || !isGameDate(scene.started)) return "";
  const card=uniqueCard(world,scene.with[0]);
  if (!card || card.status!=="active" || !eligible(world,card,scene.started)) return "";
  return lifeOf(world.household || {},card).paused ? "" : card.id;
}

function credit(r,e,profile) {
  if (e.result || r.paused || e.blocked) return;
  const comfortable = easeOf(profile) >= 50 || e.attentive || r.familiarity >= 2;
  e.consent = true;
  r.familiarity++;
  r.satisfaction += Number(!!e.satisfied);
  r.trust += Number(e.attentive);
  r.confidence += Number(comfortable) + Number(e.matched);
  r.rapport += 1 + e.bonus + Number(profile.attraction >= 8) + Number(comfortable) + 2 * Number(e.matched);
  r.affection += Number(e.matched || comfortable);
  e.result = e.matched ? "Remembered a favourite" : e.attentive ? "Felt listened to" :
    comfortable ? "At ease together" : "Still finding a comfortable pace";
}

export const rememberEncounter = (world,scene) => {
  if (!words(scene.id) || !isGameDate(scene.started) || !scene.beats?.some(b => b.acts?.length || b.came?.length)) return world;
  for (const name of scene.with) {
    const c = uniqueCard(world,name);
    if (!c || !eligible(world,c,scene.started)) continue;
    const r = lifeOf(world.household,c);
    if (r.paused || r.encounters.some(e => e.id === scene.id)) continue;
    for (const {id,owner,mark,seen} of visibleForScene(world,scene,c,r)) {
      if (seen || !scene.beats.some(b=>b.detail===id && String(b.text||"").toLowerCase().includes(fold(mark.label)))) continue;
      if (owner==="player") noticeMark(r,c,mark,scene.started);
      else mark.observed=scene.started;
    }
    const profile = profileFor(scene.beforeHousehold || world.household,c);
    const single=scene.with.length===1;
    const acts = scene.beats.flatMap(b => b.acts || []).map(fold);
    const blocked = (single && interrupted(scene,world)) || matches([profile.limits,r.limit].join(";"),acts.join(", "));
    const likes = [profile.likes,r.preference].join(";").split(/[,;\n]/).map(fold).filter(Boolean);
    const favourite=single ? acts.find(act=>likes.includes(act)) || "" : "";
    // (A beat keeps its own pace since the night was rebuilt, `how`; one from before says it in the move.)
    const gentle=single && scene.beats.some(b=>b.how?.pace==="gentle" || /pace: slow/i.test(b.asked));
    const attentive=gentle || (single && scene.beats.some(b=>/^(check in with|check in about|let her lead|pause and ask)/i.test(b.asked)));
    const choice=gentle ? "slow" : "";
    const satisfied=single && scene.beats.some(b=>b.liked && (b.acts||[]).some(x=>fold(x)===fold(b.liked)));
    const e={id:scene.id,date:scene.started,favourite,choice,satisfied,attentive,blocked,
      matched:!!favourite,bonus:capabilities(world.character),result:blocked ? "Boundary recorded" : ""};
    r.encounters.push(e);
    const agreed=scene.mutualParticipant ? scene.mutualParticipant===c.id : single && agreedInPlay(scene,likes,world);
    if (single && agreed && c.status==="active") credit(r,e,profile);
    world = savePersonal(world,r);
  }
  return world;
};

export const privateAction = (world,id,a,date) => {
  const c = normalizeCircle(world.circle).people.find(p => p.id === id && p.status === "active");
  if (!c || !isGameDate(date)) throw Error("Check the person and date again.");
  const h = normalizeHousehold(world.household);
  world = {...world,household:h};
  const r = lifeOf(h,c);
  const label = words(a.label);
  const owned = a.owner === "contact";
  const details = owned ? r.appearance : h.appearance;
  const mark = details?.find(o => fold(o.label) === fold(label));
  if (a.type === "appearance") {
    if (!label) throw Error("Describe the detail first.");
    const appearance = [...(details || []).filter(o => o !== mark),
      {label,kind:a.kind,location:words(a.location),observed:mark?.observed,visible:a.visible === true,meaning:words(a.meaning),since:mark?.visible && a.visible ? mark.since : date}];
    if (owned) return savePersonal(world,{...r,appearance});
    return {...world,household:normalizeHousehold({...h,appearance})};
  }
  if (a.type === "observe" || a.type === "explain") {
    if (owned || !mark) return world;
    const seen = r.seen.find(o => fold(o.label) === fold(label));
    if (a.type === "observe") {
      if (!mark.visible || seen) return world;
      noticeMark(r,c,mark,date);
    } else if (seen && mark.meaning && seen.meaning !== mark.meaning) {
      seen.meaning = mark.meaning;
      r.memories.push({ date,source:"conversation",text:"Learned what it means · " + label });
      r.trust++;
    }
    return savePersonal(world,r);
  }
  if (!eligible(world,c,date)) throw Error("Both ages must be known and adult.");
  if (a.type === "preferences") {
    r.preference = words(a.preference);
    r.limit = words(a.limit);
    if (world.scene && a.paused && !r.paused) throw Error("Close the current scene before pausing future ones.");
    r.paused = a.paused === true;
    if (r.paused) for (const event of r.encounters) {
      if (!event.result) event.result = "Declined";
    }
  } else if (a.type === "confirm" || a.type === "refuse") {
    const e = r.encounters.find(x => x.id === a.source);
    if (!e || e.result || !eligible(world,c,e.date)) return world;
    if (a.type === "refuse") {
      if (world.scene) throw Error("Close the current scene before pausing future ones.");
      e.result = "Declined";
      r.paused = true;
      for (const pending of r.encounters) if (!pending.result) pending.result = "Declined";
    } else {
      if (r.paused || e.blocked || a.mutual !== true) return world;
      credit(r,e,profileFor(h,c));
    }
  } else throw Error("Unknown private action.");
  return savePersonal(world,r);
};

// Keep the observer's knowledge separate even in a group scene.
export const privateContext = (world,c) => {
  if (!c?.id || uniqueCard(world,c.name)?.id !== c.id) return "";
  const r = lifeOf(world.household || {},c);
  return [
    r.paused && "Declined. No intimate progression.",
    r.limit && "Boundary: " + r.limit,
    r.preference && "Preference, never consent: " + r.preference,
    ...r.seen.slice(-3).map(o => "Previously saw (visibility now is separate): " + o.label + (o.meaning ? " and knows " + o.meaning : " but does not know its meaning")),
    ...r.encounters.filter(e => e.result).slice(-2).map(e => e.date + " " + e.result + (e.consent && e.favourite ? " (" + e.favourite + ")" : "") + (e.consent && e.choice ? " · " + e.choice : "")),
    r.familiarity && ("Familiarity " + r.familiarity + ", confidence gained " + r.confidence + ", rapport " + r.rapport + ". Ask again each time."),
  ].filter(Boolean).join(". ");
};
