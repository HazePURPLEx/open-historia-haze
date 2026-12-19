// An encounter is evidence of a shared history, never permission for another one.
import { ageOn } from "./ages.js";
import { findPerson, normalizeCircle } from "./circle.js";
import { isGameDate } from "./gameDates.js";
import { normalizeHousehold } from "./household.js";
import { lifeOf, savePersonal } from "./personalLife.js";
import { words, noticeMark, visibleForScene } from "./personalRecords.js";
import { sceneGate } from "./sceneGate.js";
import { easeOf } from "./sceneEase.js";

const fold = v => words(v).toLowerCase();
const profileFor = (h,c) => h.profiles.find(p => fold(p.name) === fold(c.name)) || {};
export const eligible = (w,c,date) => {
  const born = w.character?.born;
  const age = ageOn(born,date);
  return age >= 18 && (age > 18 || isGameDate(born)) && sceneGate(w,[c.name],{date,ageOnly:true}).ok;
};
const matches = (list,text) => list.split(/[,;\n]/).map(fold).some(term => term && text.includes(term));
const capabilities = character => {
  const powers = (character?.powers || []).filter(p => (p.always || /always on|active/i.test(p.level)) &&
    !/inactive|disabled|locked/i.test(p.level) && fold(p.setting) !== "off");
  const presence = Number(character?.looks) >= 9 || powers.some(p => fold(p.name) === "magnetism");
  const physique = /\b(?:athletic|muscular|powerful build)\b/i.test(character?.body);
  const skill = powers.filter(p => /^(the grip|the creamer|intimate mastery)$/i.test(p.name)).length;
  return Number(presence) + Number(physique) + skill;
};

export const rememberEncounter = (world,scene) => {
  if (!words(scene.id) || !isGameDate(scene.started) || !scene.beats?.some(b => b.acts?.length || b.came?.length)) return world;
  for (const name of scene.with) {
    const c = findPerson(world.circle,name,{loose:false});
    if (!c || !eligible(world,c,scene.started)) continue;
    const r = lifeOf(world.household,c);
    if (r.paused || r.encounters.some(e => e.id === scene.id)) continue;
    for (const {id,owner,mark,seen} of visibleForScene(world,scene,c,r)) {
      if (seen || !scene.beats.some(b=>b.detail===id && String(b.text||"").toLowerCase().includes(fold(mark.label)))) continue;
      if (owner==="player") noticeMark(r,c,mark,scene.started);
      else mark.observed=scene.started;
    }
    const profile = profileFor(world.household,c);
    const acts = scene.beats.flatMap(b => b.acts || []).map(fold).join(", ");
    const blocked = matches([profile.limits,r.limit].join(";"),acts);
    const matched = matches([profile.likes,r.preference].join(";"),acts);
    const attentive = scene.beats.some(b => /^(check in with|let her lead)|pace: slow/i.test(b.asked));
    r.encounters.push({ id:scene.id,date:scene.started,matched,blocked,attentive,
      bonus:capabilities(world.character), result:blocked ? "Boundary recorded" : "" });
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
      const profile = profileFor(h,c);
      const comfortable = easeOf(profile) >= 50 || e.attentive || r.familiarity >= 2;
      e.consent = true;
      r.familiarity++;
      r.confidence += Number(comfortable) + Number(e.matched);
      r.rapport += 1 + e.bonus + Number(profile.attraction >= 8) + Number(comfortable) + 2 * Number(e.matched);
      r.affection += Number(e.matched || comfortable);
      e.result = e.matched ? "Remembered a favourite" : e.attentive ? "Felt listened to" :
        comfortable ? "At ease together" : "Still finding a comfortable pace";
    }
  } else throw Error("Unknown private action.");
  return savePersonal(world,r);
};

// Keep the observer's knowledge separate even in a group scene.
export const privateContext = (world,c) => {
  if (!c?.id) return "";
  const r = lifeOf(world.household || {},c);
  return [
    r.paused && "Declined. No intimate progression.",
    r.limit && "Boundary: " + r.limit,
    r.preference && "Preference, never consent: " + r.preference,
    ...r.seen.slice(-3).map(o => "Previously saw (visibility now is separate): " + o.label + (o.meaning ? " and knows " + o.meaning : " but does not know its meaning")),
    ...r.encounters.filter(e => e.result).slice(-2).map(e => e.date + " " + e.result),
    r.familiarity && ("Familiarity " + r.familiarity + ", confidence gained " + r.confidence + ", rapport " + r.rapport + ". Ask again each time."),
  ].filter(Boolean).join(". ");
};
