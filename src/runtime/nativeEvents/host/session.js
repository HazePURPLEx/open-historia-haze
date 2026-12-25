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
//   · nobody can be asked to review yet (the review choice stays unavailable; encounters.js).
// Robotics research is told by the science tree's own links (the Robotics technology or one that needs it), never
// by the words of a name.

import { addGameDays, diffGameDays } from "../../gameDates.js";
import { normalizeScience } from "../../science.js";
import { normalizeSchedule } from "../../schedule.js";
import { createRegistry } from "../registry.js";
import { plan } from "../engine.js";
import { effectIds } from "../effects.js";
import { ukCheckpoints } from "../history/uk.js";
import { encounters } from "./encounters.js";
import { acceptPlan, dayPast, initialize, recordMemories, date as validDay } from "../state.js";
import { prepareChains } from "../chains.js";
import { resolve, commit } from "../choices.js";
import { cardView, reasonTextKey } from "../adapters/view.js";
import { cardsFor, NATIVE_EVENT_REASON_TEXTS } from "../cards.js";
import { ROBOTICIST_PACK } from "../packs/roboticist/index.js";

// i18n-ignore: engine ids, never shown.
export const NATIVE_EVENT_PACKS = Object.freeze({ roboticist: ROBOTICIST_PACK });
const ROBOTICS = "Robotics";
const TAG = "robotics";
const SLOT_DAYS = 14;
const SLOT_PARTS = Object.freeze(["morning", "afternoon"]);
const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => (typeof value === "string" ? value.trim() : "");

// The pack as authored, validated by the planner once. Null if it refuses: native events then do nothing, and the
// error is reported once, never thrown into a skip or a render.
let compiled;
export function nativeEventRegistry() {
  if (compiled !== undefined) return compiled;
  try {
    compiled = createRegistry(ROBOTICIST_PACK.definitions, { effectIds, templateIds: Object.keys(ROBOTICIST_PACK.texts) });
  } catch (error) {
    compiled = null;
    console.error("Native events: the event pack did not load.", error);
  }
  return compiled;
}

// A pack applies to a game whose player has every power its events name (exact power names, never words).
export function packApplies(world, pack = ROBOTICIST_PACK) {
  const powers = new Set(list(world?.character?.powers).map((p) => text(p?.name)));
  const named = new Set(pack.definitions.map((d) => d.requires?.power).filter(Boolean));
  return named.size > 0 && [...named].every((name) => powers.has(name));
}

export const nativeEventsOn = (world) => Boolean(world?.nativeEvents && NATIVE_EVENT_PACKS[world.nativeEvents.pack] && nativeEventRegistry());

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

// Research finished during the skip: a row he had before it, gone after it, whose technology the settled world
// records as discovered inside the skip. Never inferred from a missing row alone (Agent 1's contract).
export function finishedDuring(before, world, from, to) {
  if (!before) return [];
  const after = normalizeScience(world?.science);
  const still = new Set(after.research.map((row) => row.id));
  const techs = roboticsTechs(world);
  return normalizeScience(before.science).research.flatMap((row) => {
    if (!row.id || row.stalled || row.funding === "paused" || still.has(row.id) || !techs.has(row.tech)) return [];
    const found = after.discoveries.find((entry) => entry.name === row.tech && entry.date > from && entry.date <= to && !entry.stolenFrom);
    if (!found) return [];
    return [{ id: row.id, researchId: row.id, tag: TAG, started: row.started || undefined, active: false, completedOn: found.date, workingPrototype: false }];
  });
}

export function projectsOf(world, date) {
  const techs = roboticsTechs(world);
  return normalizeScience(world?.science).research.filter((row) => row.id && techs.has(row.tech)).map((row) => {
    const calibration = calibrationOf(world, row.id);
    return {
      id: row.id, researchId: row.id, tag: TAG, started: row.started || undefined,
      active: row.funding !== "paused" && !row.stalled && row.progress < 100 && (!row.started || row.started <= date),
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
export function nativeEventSnapshot(world, game, { campaignId, activeId, shared = false, busy = false, before, from, ukRecords, mayId } = {}) {
  const date = text(game?.gameDate);
  const player = text(game?.country);
  const live = projectsOf(world, date);
  const finished = finishedDuring(before, world, from, date);
  const projects = [...live, ...finished];
  // A project earns no research days while paused. Carry the lost days by ID and
  // start date, so resuming mid-week preserves exactly the days already earned.
  const pauses = [];
  const anchor = new Map();
  for (const p of projects) {
    const saved = list(world.nativeEvents?.pauses).find(r => r.id === p.id && r.started === p.started);
    let days = saved?.days || 0;
    const start = p.started || saved?.anchor || world.nativeEvents?.through || date;
    if (!p.active && !p.completedOn && from && date > start) days += diffGameDays(start > from ? start : from, date);
    if (!p.completedOn && (days || !p.started)) pauses.push({id:p.id, started:p.started, anchor:start, days});
    anchor.set(p.id, addGameDays(start,days));
  }
  const workshopSlots = workshopSlotsOf(world, date);
  const local = encounters({ world, game, player, date, campaignId, workshopSlots, before, from });
  // A settled landing supplies only its own day's government. Never backfill a missed day.
  const records = ukRecords ?? (date === "2016-07-13" ? [{ campaignId, date, world }] : []);
  return {
    campaignId, ...(activeId !== undefined ? { activeId } : {}), shared, busy, player, viewer: player, date, game, world,
    registry: nativeEventRegistry(),
    projects, pauses,
    workshopSlots, ukRecords: records, mayId,
    ...local,
    opportunities: [
      ...local.opportunities,
      ...live.filter((p) => p.active).map((p) => ({
        campaignId, trigger: "research.weekCompleted", projectId: p.id, eligibleFrom: anchor.get(p.id),
        facts: { activeResearchTag: TAG, workingPrototype: p.workingPrototype },
      })),
      // Weeks earned before it was finished, through the day of discovery.
      ...finished.map((p) => ({
        campaignId, trigger: "research.weekCompleted", projectId: p.id, eligibleFrom: anchor.get(p.id), eligibleThrough: p.completedOn,
        facts: { activeResearchTag: TAG, workingPrototype: false },
      })),
    ],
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
  if (!validDay(from) || !validDay(game?.gameDate) || from > game.gameDate) return { world, accepted: [], refused: "stale" };
  const original = world;
  const state = world.nativeEvents;
  // The switch may have been off for whole turns. Resume at this turn's start, without replaying the gap.
  if (validDay(state.through) && state.through < from) {
    world = { ...world, nativeEvents: { ...state, through: from, followUps: [] } };
  }
  const prepared = prepareChains(nativeEventSnapshot(world, game, { ...options, from }));
  const planned = plan(prepared, from, prepared.date);
  const accepted = acceptPlan(prepared, planned, from);
  if (!accepted.ok) return { world: original, accepted: [], refused: accepted.reason };
  const checks = ukCheckpoints({ from, to: prepared.date, records: prepared.ukRecords, mayId: prepared.mayId, campaignId: prepared.campaignId });
  const settled = checks.length ? recordMemories(accepted.snapshot, checks) : accepted.snapshot;
  const next = prepared.appearances.length || state.appearances || prepared.pauses.length || state.pauses
    ? { ...settled.world, nativeEvents: { ...settled.world.nativeEvents, appearances: prepared.appearances, pauses: prepared.pauses } }
    : settled.world;
  return { world: next, accepted: planned.occurrences.map((o) => o.occurrenceId) };
}

// The cards for both views (the Advisor and the timeline), the same occurrences in each.
// Never throws: an error shows no cards (and is reported) rather than breaking the Advisor or the timeline.
export function nativeEventCards(world, game, options = {}) {
  const none = { cards: [], reminders: [] };
  try {
    if (!nativeEventsOn(world)) return none;
    const live = nativeEventSnapshot(world, game, options);
    const view = cardView(live);
    if (!view) return none;
    const packs = [NATIVE_EVENT_PACKS[world.nativeEvents.pack]];
    // No home city in the diary: "no free time" would be wrong, so the card says why (QA P3-4).
    const homeless = !live.workshopSlots.length;
    const check = (...args) => {
      const answer = view.check(...args);
      return homeless && answer && !answer.ok && answer.reason === "noFreeSlot" ? { ...answer, reason: "noWorkshop" } : answer;
    };
    // An answered card stays only on the day it was answered: the next time skip clears it ("how do i make this go
    // away", HazePURPLEx, 2026-12-21). One still waiting for a choice stays, except the reminder of a date that has been and
    // gone (state.js dayPast): the next skip puts it away. Its outcome is kept in the records.
    const all = cardsFor(view.snapshot, { id: live.player, campaignId: live.campaignId }, live.date, { packs, check });
    const gone = new Set(world.nativeEvents.pending?.filter((offer) => dayPast(view.snapshot, offer)).map((offer) => offer.occurrenceId));
    return { cards: all.filter((card) => (card.status === "pending" && !gone.has(card.occurrenceId)) || card.date === live.date), reminders: view.reminders };
  } catch (error) {
    console.error("Native events: the cards could not be built.", error);
    return none;
  }
}

// The player's words for a refusal the engine gave when the choice was saved.
export const refusalText = (reason) => NATIVE_EVENT_REASON_TEXTS[reasonTextKey(reason)] || NATIVE_EVENT_REASON_TEXTS.unknown;

// A choice taken on a card: the two ids only. The world with its effects, or the engine's reason it can't be taken.
export function chooseNativeEvent(world, game, { occurrenceId, optionId }, options = {}) {
  if (!nativeEventsOn(world)) return { ok: false, reason: "campaign" };
  const live = nativeEventSnapshot(world, game, options);
  const proposed = resolve(live, occurrenceId, optionId);
  if (!proposed.ok) return { ok: false, reason: proposed.reason };
  const done = commit(live, proposed.operations, proposed.receipt);
  return done.ok ? { ok: true, world: done.snapshot.world, receipt: done.receipt } : { ok: false, reason: done.reason };
}
