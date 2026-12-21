/*! Open Historia — native events: the game's side © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Integration (Agent 4, docs/integration/native-event-engine.md). The one place the game talks to the native event
// modules: the snapshot they read, built from the live world; the landing a time skip calls after it has settled;
// the cards both views show; and a choice taken on one. Pure: the caller saves what it returns with the regular
// writer (gameplay.js for a landing, the turn writer for a choice).
//
// Off unless a game was switched on (world.nativeEvents set by `activateNativeEvents`). Nothing here reads chat or
// writes anything a prompt reads: world.nativeEvents is private and never sent to the AI.
//
// Facts the game did not record before, as the owner settled them (2026-12-21):
//   · a booked calibration test passes once its diary session is done (Absolute Mind; no failures);
//   · a project has a working prototype from its first passed test;
//   · a test or demonstration is booked at home, the first free morning or afternoon in the next two weeks;
//   · nobody can be asked to review yet (the review choice stays unavailable).
// Robotics research is told by the science tree's own links (the Robotics technology or one that needs it), never
// by the words of a name.

import { addGameDays } from "../../gameDates.js";
import { normalizeScience } from "../../science.js";
import { normalizeSchedule } from "../../schedule.js";
import { createRegistry } from "../registry.js";
import { plan } from "../engine.js";
import { effectIds } from "../effects.js";
import { acceptPlan, initialize } from "../state.js";
import { prepareChains } from "../chains.js";
import { resolve, commit } from "../choices.js";
import { cardView } from "../adapters/view.js";
import { cardsFor } from "../cards.js";
import { ROBOTICIST_PACK } from "../packs/roboticist/index.js";
import { roboticistRegistry } from "./roboticistContract.js";

// i18n-ignore: engine ids, never shown.
export const NATIVE_EVENT_PACKS = Object.freeze({ roboticist: ROBOTICIST_PACK });
const ROBOTICS = "Robotics";
const TAG = "robotics";
const SLOT_DAYS = 14;
const SLOT_PARTS = Object.freeze(["morning", "afternoon"]);
const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => (typeof value === "string" ? value.trim() : "");

let compiled = null;
export const nativeEventRegistry = () => (compiled ??= roboticistRegistry(ROBOTICIST_PACK, createRegistry, { effectIds }));

// A pack applies to a game whose player has every power its events name (exact power names, never words).
export function packApplies(world, pack = ROBOTICIST_PACK) {
  const powers = new Set(list(world?.character?.powers).map((p) => text(p?.name)));
  const named = new Set(pack.definitions.map((d) => d.requires?.power).filter(Boolean));
  return named.size > 0 && [...named].every((name) => powers.has(name));
}

export const nativeEventsOn = (world) => Boolean(world?.nativeEvents && NATIVE_EVENT_PACKS[world.nativeEvents.pack]);

// The science tree's technologies that are Robotics or lead on from it.
export function roboticsTechs(world) {
  const tree = normalizeScience(world?.science).tree;
  const names = new Set([ROBOTICS]);
  for (let grew = true; grew;) {
    grew = false;
    for (const tech of tree) if (!names.has(tech.name) && list(tech.requires).some((need) => names.has(need))) { names.add(tech.name); grew = true; }
  }
  return names;
}

// The latest calibration booked for a project by a choice, from the receipts the effects kept.
function calibrationOf(world, projectId) {
  const receipts = list(world?.nativeEvents?.receipts).filter((r) => r?.effect === "scheduleCalibration" && r.planId &&
    ((r.facts?.projectId ?? r.subjectId) === projectId));
  const plans = normalizeSchedule(world?.schedule).plans;
  for (const receipt of receipts.reverse()) {
    const booked = plans.find((p) => p.id === receipt.planId);
    if (!booked) continue;
    return booked.status === "done" ? { planId: booked.id, date: booked.date, passed: true } : null;
  }
  return null;
}

export function projectsOf(world, date) {
  const techs = roboticsTechs(world);
  return normalizeScience(world?.science).research.filter((row) => row.id && techs.has(row.tech)).map((row) => {
    const calibration = calibrationOf(world, row.id);
    return {
      id: row.id, researchId: row.id, tag: TAG, started: row.started || undefined,
      active: !row.stalled && row.progress < 100 && (!row.started || row.started <= date),
      workingPrototype: calibration?.passed === true,
      ...(calibration ? { calibration } : {}),
    };
  });
}

export function workshopSlotsOf(world, date) {
  const where = text(normalizeSchedule(world?.schedule).settings?.home);
  if (!where) return [];
  const slots = [];
  for (let day = 1; day <= SLOT_DAYS; day++) {
    const on = addGameDays(date, day);
    for (const part of SLOT_PARTS) slots.push({ id: `workshop-${on}-${part}`, date: on, part, where });
  }
  return slots;
}

// The snapshot every native event module reads: built fresh from the live world, never saved.
export function nativeEventSnapshot(world, game, { campaignId, activeId, shared = false } = {}) {
  const date = text(game?.gameDate);
  const player = text(game?.country);
  const projects = projectsOf(world, date);
  return {
    campaignId, ...(activeId !== undefined ? { activeId } : {}), shared, player, viewer: player, date, game, world,
    registry: nativeEventRegistry(),
    projects,
    workshopSlots: workshopSlotsOf(world, date),
    meetingSlots: [],
    reviewers: [],
    opportunities: projects.filter((p) => p.active).map((p) => ({
      campaignId, trigger: "research.weekCompleted", projectId: p.id, eligibleFrom: p.started || world?.nativeEvents?.through || date,
      facts: { activeResearchTag: TAG, workingPrototype: p.workingPrototype },
    })),
  };
}

// Switch a game on: from today, nothing earlier. A stable seed, so the same days give the same events.
export function activateNativeEvents(world, game, options = {}) {
  if (world?.nativeEvents || !packApplies(world)) return world;
  const s = initialize(nativeEventSnapshot(world, game, options), `${options.campaignId}:native`);
  return s.world.nativeEvents ? { ...s.world, nativeEvents: { ...s.world.nativeEvents, pack: "roboticist" } } : world;
}

// After a skip from `from` to the game's date has settled. The world unchanged when off, or when the engine refuses.
export function landNativeEvents(world, game, from, options = {}) {
  if (!nativeEventsOn(world) || !from || from === game?.gameDate) return { world, accepted: [] };
  const prepared = prepareChains(nativeEventSnapshot(world, game, options));
  const planned = plan(prepared, from, prepared.date);
  const accepted = acceptPlan(prepared, planned, from);
  if (!accepted.ok) return { world, accepted: [], refused: accepted.reason };
  return { world: accepted.snapshot.world, accepted: planned.occurrences.map((o) => o.occurrenceId) };
}

// The cards for both views (the Advisor and the timeline), the same occurrences in each.
export function nativeEventCards(world, game, options = {}) {
  if (!nativeEventsOn(world)) return { cards: [], reminders: [] };
  const live = nativeEventSnapshot(world, game, options);
  const view = cardView(live);
  if (!view) return { cards: [], reminders: [] };
  const packs = [NATIVE_EVENT_PACKS[world.nativeEvents.pack]];
  return { cards: cardsFor(view.snapshot, { id: live.player, campaignId: live.campaignId }, live.date, { packs, check: view.check }), reminders: view.reminders };
}

// A choice taken on a card: the two ids only. The world with its effects, or the engine's reason it can't be taken.
export function chooseNativeEvent(world, game, { occurrenceId, optionId }, options = {}) {
  if (!nativeEventsOn(world)) return { ok: false, reason: "campaign" };
  const live = nativeEventSnapshot(world, game, options);
  const proposed = resolve(live, occurrenceId, optionId);
  if (!proposed.ok) return { ok: false, reason: proposed.reason };
  const done = commit(live, proposed.operations, proposed.receipt);
  return done.ok ? { ok: true, world: done.snapshot.world, receipt: done.receipt } : { ok: false, reason: done.reason };
}
