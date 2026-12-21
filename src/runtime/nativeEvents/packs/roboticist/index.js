/*! Open Historia — native events: the Fate: London, Roboticist pack © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Roboticist content pack: its definitions, its words, and how its cards read names and dates off the host's
// snapshot. Scenario content stays here, out of the generic engine (cards.js and Agents 1 and 2's modules).
//
// `factsFor(snapshot, occurrence)` and `availability(snapshot, occurrence, optionId)` read only exact ids and
// recorded values from the snapshot the host builds (Agent 1's fixtures/london.js shows its shape: `world`,
// `projects`, `workshopSlots`, `reviewers`). `availability` is a preview for the card; the effects (Agent 2's
// `resolve`) decide again when a choice is taken, and the integrator passes that as cardsFor's `check` when it can.

import { ROBOTICIST_EVENT_DEFINITIONS } from "./definitions.js";
import { ROBOTICIST_EVENT_TEXTS } from "./texts.js";

const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const text = (value) => (typeof value === "string" ? value.trim() : "");
const list = (value) => (Array.isArray(value) ? value : []);

// i18n-ignore: ids and keys, never shown.
const PERSON_SUBJECTS = Object.freeze({
  "roboticist.secondPairOfEyes": "reviewer",
  "roboticist.overlookedEngineer": "candidate",
  "roboticist.rivalNotice": "rival",
  "roboticist.fundingIntroduction": "investor",
  "roboticist.journalistCalls": "journalist",
  "roboticist.familiarFace": "contact",
  "roboticist.invitationForTwo": "contact",
  "roboticist.witnessDetail": "witness",
});
const PROJECT_SUBJECTS = new Set(["roboticist.sensorDrift", "roboticist.prototypeAudience"]);

const worldOf = (snapshot) => (isRecord(snapshot?.world) ? snapshot.world : snapshot);
const peopleOf = (snapshot) => list(worldOf(snapshot)?.circle?.people);
const personName = (snapshot, id) => text(peopleOf(snapshot).find((person) => text(person?.id) === text(id))?.name);
const projectOf = (snapshot, id) => list(snapshot?.projects).find((project) => text(project?.id) === text(id)) || null;

// The first free workshop session, as "16 January 2016, morning": the host's slots, in date order.
const firstSlot = (snapshot) => [...list(snapshot?.workshopSlots)].filter((slot) => text(slot?.date)).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayText = (day) => {
  const [year, month, date] = text(day).split("-").map(Number);
  return year && month && date ? `${date} ${MONTHS[month - 1]} ${year}` : text(day);
};
const slotText = (slot) => (slot ? [dayText(slot.date), text(slot.part)].filter(Boolean).join(", ") : "");

// The first reviewer the host lists as available, by name.
const freeReviewer = (snapshot) => list(snapshot?.reviewers).find((entry) => entry?.available === true) || null;

// The names and dates a card's words need, read off the host's records by exact id.
export const roboticistFactsFor = (snapshot, occurrence) => {
  const facts = {};
  const id = text(occurrence?.definitionId);
  if (PROJECT_SUBJECTS.has(id) || id === "roboticist.coldStart") {
    const project = projectOf(snapshot, occurrence?.facts?.projectId || occurrence?.subjectId);
    const name = text(project?.name);
    if (name) { facts.project = name; facts.prototype = name; }
  }
  if (id === "roboticist.sensorDrift" || id === "roboticist.coldStart") {
    const slot = slotText(firstSlot(snapshot));
    if (slot) facts.slot = slot;
    const reviewer = personName(snapshot, freeReviewer(snapshot)?.id);
    if (reviewer) facts.reviewer = reviewer;
  }
  const role = PERSON_SUBJECTS[id];
  if (role) {
    const name = personName(snapshot, occurrence?.subjectId);
    if (name) facts[role] = name;
  }
  return facts;
};

// Whether a choice can be taken, as far as the host's snapshot shows: a test needs a free workshop session, a review
// an available reviewer. Every other choice is left to the effects.
export const roboticistAvailability = (snapshot, occurrence, optionId) => {
  const id = text(occurrence?.definitionId);
  if (id !== "roboticist.sensorDrift" && id !== "roboticist.coldStart") return null;
  if (optionId === "test" || optionId === "retest") return firstSlot(snapshot) ? { ok: true } : { ok: false, reason: "noFreeSlot" };
  if (optionId === "review") return freeReviewer(snapshot) ? { ok: true } : { ok: false, reason: "noReviewer" };
  return null;
};

export const ROBOTICIST_PACK = Object.freeze({
  id: "roboticist",
  version: 1,
  definitions: ROBOTICIST_EVENT_DEFINITIONS,
  texts: ROBOTICIST_EVENT_TEXTS,
  factsFor: roboticistFactsFor,
  availability: roboticistAvailability,
});
