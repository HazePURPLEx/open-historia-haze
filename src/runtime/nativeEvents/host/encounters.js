// Local Roboticist encounters. No dialogue, prose or job-title parsing. Only accepted
// landings can retain a link. Rendering and resolving rebuild eligibility from the save.
import { addGameDays } from "../../gameDates.js";
import { stageSince } from "../../circle.js";
import { wornIdentity } from "../../character.js";
import { adultsEligible, relationshipOf } from "../../relationshipDecisions.js";
import { adult, free, person } from "../adapters/domain.js";
import { opportunityRoll } from "../scheduler.js";
import { date as valid, id, only, rows } from "../state.js";

function contacts(s) {
  const result = [];
  for (const raw of rows(s.world.circle?.people)) {
    if (!id(raw?.id) || raw.hush || raw.group === "secret" || !valid(raw.since) || raw.since > s.date) continue;
    const p = person(s, raw.id);
    if (!p || p.life.paused || p.life.busyUntil >= s.date || !adult(p.c.born, s.date) ||
        ["hostile", "cold"].includes(p.c.standing) || p.c.group === "secret") continue;
    result.push(p);
  }
  return result.sort((a,b) => a.c.id < b.c.id ? -1 : a.c.id === b.c.id ? 0 : 1);
}

function invitation(s, p, opportunities, meetingSlots) {
  const { c } = p;
  const since = stageSince(c);
  if (c.stage !== "dating" || !valid(since) || since < c.since || since > s.date ||
      !adult(c.born, since) || !adult(s.world.character?.born, since) || !adultsEligible(s.world,c,s.date)) return;
  const relationship = relationshipOf(s.world, {id:c.id}, s.date);
  if (c.partner || !relationship?.established || relationship.discreet || relationship.other || relationship.player.length ||
      ["paused","ended"].includes(relationship.status)) return;
  const date = addGameDays(since, 1);
  const dinner = addGameDays(date, 7);
  const where = s.workshopSlots[0]?.where;
  const slot = { id: 'dinner-' + c.id, contactId: c.id, effect: "acceptInvitation", date: dinner, where, part: "evening" };
  const available = free(s,slot,p);
  if (available) meetingSlots.push(slot);
  opportunities.push({trigger:"people.mutualInterestRecorded", contactId:c.id, date,
    facts:{mutualInterest:true, contactAdult:true, playerAdult:true, boundariesClear:true, contactFree:available,
      playerFree:available, date:dinner, part:"evening", venue:where}});
}

// A published interview can lead to a call from the same outlet. A public show can produce
// a photo, or blurred footage under the Emperor's cover. Never assign a later disguise
// to a past appearance. Only retain the show ID, date and the identity it was seen under.
function coverage(s, people, opportunities) {
  const {world, date, from, before, player} = s;
  const state = world.nativeEvents;
  const cover = wornIdentity(world.character);
  const visible = cover?.id || "";
  const stable = (!before || (wornIdentity(before.character)?.id || "") === visible) &&
    (!world.character?.wearing || !!cover);
  const hidden = cover?.name === "The Emperor" && cover.status === "active" &&
    cover.exposure === "unidentified" && !cover.knownBy;
  const reports = rows(world.deals?.press).filter(r => r?.status === "out" && valid(r.date) && r.date <= date &&
    id(r.id) && id(r.outlet) && !r.id.startsWith("native-") && ["show","interview"].includes(r.kind));
  const appearances = [];
  const pressDesks = new Map();
  for (const r of reports) {
    if (reports.some(other => other !== r && other.id === r.id)) continue;
    let seen = only(state?.appearances, a => a.id === r.id && a.date === r.date);
    if (!seen && from && stable && r.date > from && !rows(before?.deals?.press).some(b => b.id === r.id && b.status === "out")) {
      seen = {id:r.id, date:r.date, identityId:visible};
    }
    if (!seen) continue;
    appearances.push(seen);
    if (visible !== seen.identityId) continue;
    const outlet = r.outlet;
    if (r.kind === "interview" && !cover) {
      const contactId = "desk-" + r.id;
      if (rows(world.circle?.people).some(c => c.id === contactId)) continue;
      pressDesks.set(contactId, outlet);
      opportunities.push({trigger:"press.coverageRecorded", contactId, date:r.date,
        facts:{publicCoverage:true, contactAvailable:true, outlet, identity:player}});
    }
    if (r.kind !== "show" || !id(r.build) || !r.mark) continue;
    if (!cover) opportunities.push({trigger:"media.photoPublished", photoId:r.id, date:r.date,
      facts:{faceVisible:true, visibleIdentity:true, identity:player, outlet}});
    if (!hidden) continue;
    opportunities.push({trigger:"media.emperorFootage", footageId:r.id, date:r.date,
      facts:{footageInconclusive:true, civilianIdentityHidden:true, outlet}});
    // A witness needs an earlier, personally attended civilian showing of this exact
    // build and mark. The player learns of the connection only after choosing to watch.
    const watch = only(state?.receipts, a => a.effect === "watchStory" && a.subjectId === r.id && a.identityId === visible);
    if (!watch) continue;
    const prior = reports.filter(b => b.kind === "show" && b.build === r.build && b.mark === r.mark && b.date < r.date &&
      rows(state.appearances).some(a => a.id === b.id && a.date === b.date && a.identityId === ""));
    for (const {c} of people) {
      if (!only(world.circle?.people, p => p?.name === c.name)) continue;
      if (!prior.some(b => b.date >= c.since && rows(world.schedule?.plans).some(p =>
        p.status === "done" && p.date === b.date && p.where === b.outlet && p.with === c.name))) continue;
      opportunities.push({trigger:"evidence.linkRecorded", contactId:c.id, date:addGameDays(watch.date,1),
        facts:{credibleLinkedEvidence:true, playerInformed:true, contactAvailable:true}});
    }
  }
  return { appearances, pressDesks };
}

export function encounters(s) {
  const {world, date, campaignId} = s;
  const people = contacts(s);
  const reviewers = [], reviewDecisions = [], opportunities = [], investors = [];
  const meetingSlots = s.workshopSlots.map(slot => ({...slot, id:"meeting-" + slot.id}));
  const state = world.nativeEvents;
  for (const p of people) {
    const {c} = p;
    if (id(c.talent) && adult(c.born,c.since)) opportunities.push({trigger:"people.weekCompleted", contactId:c.id,
      eligibleFrom:c.since, facts:{knownContact:true, contactAdult:true, recordedSkill:true, skill:c.talent, contactAvailable:true}});
    invitation(s,p,opportunities,meetingSlots);
    if (!only(world.circle?.people, other => other?.name === c.name)) continue;
    if (only(world.science?.scientists, r => r.name === c.name && r.status === "working")) {
      reviewers.push({id:c.id, available:true});
      for (const r of rows(state?.receipts)) {
        if (r.effect !== "offerPeerReview" || r.contactId !== c.id || r.date < c.since) continue;
        const answer = addGameDays(r.date,1);
        if (answer > date) continue;
        reviewDecisions.push({campaignId, parentId:r.occurrenceId, subjectId:r.facts?.projectId ?? r.subjectId,
          contactId:c.id, date:answer, accepted:opportunityRoll(state.seed,"review",1,c.id,answer,r.occurrenceId) < 0.75});
      }
    }
    for (const offer of rows(world.deals?.offers)) {
      if (offer.who !== c.name || !valid(offer.date) || offer.date > date ||
          !(offer.status === "accepted" || (offer.status === "offered" && offer.until >= date))) continue;
      investors.push({id:c.id, since:offer.date > c.since ? offer.date : c.since});
    }
  }
  return {reviewers, reviewDecisions, meetingSlots, investors, opportunities, ...coverage(s,people,opportunities)};
}
