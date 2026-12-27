/*! Open Historia — who she is, for a scene with her © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A scene was told her Household record and nothing of her card: not how she feels about him, how they met or what has
// passed between them, nor their last texts, so a woman with a blank profile was nobody in particular (HazePURPLEx,
// 2026-12-16: "very samey"). Here: all of it, hers alone, ahead of any rule about women in general. Pure.

import { relationshipContext, resolveContact } from "./relationshipDecisions.js";
import { rememberEncounter, privateContext } from "./privateContinuity.js";
import { findPerson, withPerson } from "./circle.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { herRecordBlock, normalizeHousehold, togetherWith, withSceneTrait } from "./household.js";
import { wantsLine } from "./lust.js";
import { diedOnHisCards, textThreadWith, withText } from "./phoneTexts.js";
import { threadPromptLines } from "./rostraPeople.js";
import { easeAfter } from "./sceneEase.js";
import { herAfterText } from "./afterHim.js";
import { withSpots } from "./herSpot.js";
import { withAllOf } from "./sizeImpact.js";
import { nightsRemembered, normalizeNights } from "./sceneNights.js";
import { plansWithBlock } from "./schedule.js";
import { bookOwner } from "./dicksBook.js";
import { findForm, withForm } from "./threeFormsRecords.js";
import { knownAsText, metAs, withNightAs, wornBy } from "./identityWomen.js";
import { withBetsFiled } from "./sizeBets.js";
import { finishesOf, withScene } from "./sexRecords.js";
import { tookPart } from "./scene.js";
import { withReview } from "./dicksBookRecords.js";
import { herMirrorText, mirrorsOf } from "./mirrors.js";
import { herFormsBlock } from "./threeForms.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const TEXTS_TOLD = 12;

// Whether she knew him as himself before tonight: a night, texts, a love affair or her past life with him, unless it was the
// man he is dressed as that she met.
export const knewHimAlready = (world, name) => {
  const card = findPerson(world?.circle, name, { loose: false });
  const worn = wornBy(world?.character);
  if (worn && metAs(worn, name, card)) return false;
  return Boolean(togetherWith(world?.household, name) || textThreadWith(world?.phone, name)?.messages.length || ["dating", "girlfriend", "wife", "ex"].includes(card?.stage)
    || mirrorsOf(world).some((mirror) => mirror.knows === "yes" && mirror.name.toLowerCase() === clean(name).toLowerCase()));
};

export const herSide = (world, name, { date = "", him = "him", scene = world.scene, desire, withdrawn, refused, acceptedChoice } = {}) => {
  const card = resolveContact(world,name);
  const group = scene?.with?.length > 1;
  if (!card && world.circle?.people?.some(p => clean(p.name).toLowerCase() === clean(name).toLowerCase()))
    return "Identity unresolved. Pause for clarification.";
  const current = scene?.with?.length === 1 && clean(scene.with[0]).toLowerCase() === clean(name).toLowerCase();
  const plan = current && scene.plan && world.schedule?.plans?.find(p => p.id === scene.plan);
  if (group) {
    // Do not concatenate private threads, affair histories or identities into group context.
    const profile = world.household?.profiles?.find(p => clean(p.name).toLowerCase() === clean(name).toLowerCase());
    const limit = world.household?.personal?.find(p => card && p.id === card.id)?.limit;
    return [`## ${name}`, card?.title, profile?.personality,
      ...[limit,profile?.limits].filter(Boolean).map(rule => "Respect this boundary without explaining it: " + rule),
      "Respond individually to this meeting. Keep private histories private."].filter(Boolean).join("\n");
  }
  const cue = card && relationshipContext(world,card,card,{
    date, group, desire, withdrawn, refused, acceptedChoice,
    place:current ? scene.place || plan?.where || plan?.what : "",
    turn:current ? scene.beats?.length || 0 : 0,
  });
  return partnerLines(world,name,card || {},date,him,cue);
};

function partnerLines(world,name,card,date,him,cue) {
  const thread = textThreadWith(world?.phone, name);
  const texts = threadPromptLines(thread, { player: him, most: TEXTS_TOLD });
  const deeds = (Array.isArray(card.deeds) ? card.deeds : []).slice(-6).map((deed) => `${deed.date ? `[${deed.date}] ` : ""}${clean(deed.text)}`);
  const nights = nightsRemembered(world?.sceneNights, name);
  const record = herRecordBlock(world?.household, name, { date, leader: him, bedroom: false, wants: wantsLine(world, name, { date, leader: him }) });
  const profile = (world?.household?.profiles || []).find((entry) => clean(entry?.name).toLowerCase() === clean(name).toLowerCase());
  return [
    `## ${name}`,
    cue,
    clean(card.feels) ? `How she feels about him right now: ${clean(card.feels)}.` : "",
    clean(card.standing) || clean(card.relationship) ? `Between them: ${[card.standing, card.relationship].map(clean).filter(Boolean).join("; ")}.` : "",
    clean(card.role) || clean(card.title) ? `What she does: ${clean(card.role) || clean(card.title)}.` : "",
    clean(card.partner) ? `Partner record: ${clean(card.partner)}.` : "",
    clean(card.met) ? `How they met: ${clean(card.met)}.` : "",
    clean(card.notes) && clean(card.notes) !== clean(profile?.notes) ? `About her: ${clean(card.notes)}` : "",
    deeds.length ? `What has happened with her lately:\n${deeds.map((deed) => `- ${deed}`).join("\n")}` : "",
    record,
    privateContext(world,card),
    knownAsText(world?.character, name, { known: knewHimAlready(world, name) }),
    herMirrorText(world, name, { date }),
    herAfterText(world?.household, name, date),
    herFormsBlock(world, name) ? `What he has asked of her and how she answered, and how she stands to any cult of his she is in; none of it decides tonight:\n${herFormsBlock(world, name)}` : "",
    nights ? `Their nights before this, which she remembers and may bring up, laugh at or want more or less of; tonight goes on from them and is not any of them again:\n${nights}` : "They have not had a night together before this, on any record.",
    texts ? `Their last texts, which show how she talks${thread?.style ? ` (${clean(thread.style)})` : ""}:\n${texts}` : "",
    plansWithBlock(world, name, date, { leader: him }),
    "What he has found out she likes stands above. There is more he does not know: let some of it show in how she takes things, for him to notice, and never have her list it.",
    clean(profile?.personality) ? "" : `Nobody has written down who she is yet: make her one particular person out of what stands here (her age, her work, her family, how she feels about him), with a way of talking and a sense of humour of her own, and keep to it all night.`,
  ].filter(Boolean).join("\n");
};

// --- What a scene leaves behind --------------------------------------------------------------------------------------
// "It carries on after" and "it learns what she likes" (HazePURPLEx's list, 2026-12-16: "apply all 1 to 8"): the end of a
// scene says of each of them how she feels now, what he found out about her, and who she is where nobody had written it
// down (AI/gameplaySchemas.js SCENE_END_SCHEMA `women`). What is on her page already is kept, only added to.
const same = (a, b) => Boolean(clean(a)) && clean(a).toLowerCase() === clean(b).toLowerCase();
const toldOf = (told, name, names) => {
  const rows = Array.isArray(told) ? told : [];
  const first = name.split(" ")[0];
  return rows.find(row => same(row?.name,name)) ||
    (names.filter(n => same(n.split(" ")[0],first)).length === 1 && rows.find(row => same(row?.name,first))) || {};
};
const LIKES_MOST = 300;
export const withSceneLeft = (world, scene, told, { happened = false } = {}) => {
  let { circle } = world;
  let household = normalizeHousehold(world.household);
  // A retry after a lost recap must not repeat scene traits, ease or bests either.
  if (happened && scene.id && scene.with.length && scene.with.every(name => {
    const card = findPerson(circle,name,{loose:false});
    return card && household.personal?.some(r => r.id === card.id && r.encounters.some(e => e.id === scene.id));
  })) return world;
  for (const name of scene.with) {
    const said = toldOf(told, name, scene.with);
    const card = circle ? findPerson(circle, name, { loose: false }) : null;
    if (card && clean(said.feels)) circle = withPerson(circle, { ...card, feels: clean(said.feels) });
    const profile = (household?.profiles || []).find((entry) => same(entry?.name, name)) || { name };
    const learned = clean(said.learned);
    const likes = learned && !clean(profile.likes).toLowerCase().includes(learned.toLowerCase()) ? [clean(profile.likes), learned].filter(Boolean).join("; ") : clean(profile.likes);
    const known = {
      ...profile,
      likes: likes.length <= LIKES_MOST ? likes : clean(profile.likes),
      personality: clean(profile.personality) || clean(said.personality),
      experience: profile.experience || clean(said.experience).toLowerCase(),
      // (Her word on his size only after a night that went that far.)
      size: profile.size || (happened ? clean(said.size).toLowerCase() : ""),
    };
    // What she let slip that she has been wanting (threeFormsRecords.js `fantasy`), once.
    const wants = clean(said.fantasy).slice(0, 160);
    if (wants && !findForm(household.forms, "fantasy", name, wants)) household = { ...household, forms: withForm(household.forms, { kind: "fantasy", name, what: wants, status: "wanted", date: scene.started }) };
    household = withSceneTrait(household, name, happened ? { ...withSpots(withAllOf(known, scene.started), household.bedroom, scene, name), ease: easeAfter(known, scene) } : known);
  }
  // Any bet of theirs about his size, and what it leaves her taking.
  if (happened) household = withBetsFiled(household, scene);
  // His personal bests, and the place: by the rest of the night too, where he had it played out (restOfNight.js `counted`).
  const whole = scene.counted || scene;
  if (happened) household = { ...household, bests: withScene(household.bests, whole, { finishes: finishesOf(household.bedroom), took: whole.with.filter((name) => tookPart(whole, name)) }).bests };
  // What each of them had to say of him, for his voice's own book (dicksBook.js), after a night that went that far.
  if (happened && bookOwner(world)) {
    for (const name of scene.with) {
      const said = toldOf(told, name, scene.with);
      if (clean(said.verdict) || clean(said.firstSight)) household = { ...household, dick: withReview(household.dick, { name, says: clean(said.verdict), first: clean(said.firstSight), date: scene.started }) };
    }
  }
  // A night as one of his identities is that man's.
  const character = happened ? withNightAs(world.character, scene.with, scene.started, { knewHim: (name) => knewHimAlready(world, name) }) : world.character;
  const next = { ...world, ...(circle ? { circle } : {}), ...(character !== world.character ? { character } : {}), household };
  return happened ? rememberEncounter(next,scene) : next;
};
// The text she sends the day after, written with the scene's end and kept with the night (sceneNights.js `next`), so it
// is no request of its own: sent once the day has come, and never more than a week late.
export const textsForNextDay = (scene, told) => scene.with.map((name) => ({ name, text: clean(toldOf(told, name, scene.with).nextText) })).filter((entry) => entry.text);
// The newest of them due on `date`, for the phone's pop-up; null for none.
export const waitingTextOf = (world, date) => normalizeNights(world?.sceneNights).filter((night) => isGameDate(night.date) && diffGameDays(night.date, date) >= 1 && diffGameDays(night.date, date) <= 7).flatMap((night) => night.next).at(-1) || null;
export const withNextDayTexts = (world, { date = "", round = 0 } = {}) => {
  const nights = normalizeNights(world?.sceneNights);
  if (!isGameDate(date) || world?.scene || !nights.some((night) => night.next.length && isGameDate(night.date) && diffGameDays(night.date, date) >= 1)) return world;
  let { phone } = world;
  const sceneNights = nights.map((night) => {
    const days = night.next.length && isGameDate(night.date) ? diffGameDays(night.date, date) : 0;
    if (days < 1) return night;
    if (days <= 7) for (const { name, text } of night.next) if (!diedOnHisCards(world, name)) phone = withText(phone, { author: name }, { from: "them", text, date, round });
    return { ...night, next: [] };
  });
  return { ...world, phone, sceneNights };
};
