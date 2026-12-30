/*! Open Historia — segmented timeline jumps © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Splitting one long time skip into several shorter model calls, and putting the
// answers back together as the SINGLE round the player asked for.
//
// Why: a nine-month skip asks one request for 30-odd events, each carrying its
// own impacts — territory, units, markers, projects, diplomacy. That is tens of
// minutes of generation on a hosted provider, sent as one HTTP request with no
// bytes crossing the wire until it finishes, and a gateway closes it long before
// it does. The field report behind this was a 502 at exactly 301.7s on an
// endpoint that was answering every other task fine, which cost the player a turn
// with fourteen queued orders in it. A quarter-sized call finishes well inside
// any proxy window.
//
// The segments are a TRANSPORT detail and must never leak into the fiction. They
// are merged and applied once, so the round advances exactly once (see
// applySimulationResult), and the model is told explicitly that it is mid-round —
// otherwise segment two treats segment one's events as things the player saw and
// failed to answer, and punishes them for a silence they had no chance to break.
//
// Kept free of the game and separate from gameplay.js (which pulls in the whole
// browser runtime and cannot be unit-tested) — it imports only pure
// modules, so this still runs under bare node — for the same reason as
// jsonSalvage.js, providerErrors.js and geminiSchema.js — the arithmetic and the
// merge rules are exactly what wants direct tests.

import { addGameMonths, diffGameDays } from "../../runtime/gameDates.js";
import { namedAction } from "../../runtime/hisActionLines.js";
import { calendarMonthsIn } from "../../runtime/jumpDates.js";
import { scaleEventRange } from "./worldDirection.js";

const normalizeString = (value) => String(value ?? "").trim();
const asArray = (value) => (Array.isArray(value) ? value : []);

// Below this, one request is comfortably fast enough and splitting would only add
// round trips and re-send the prompt for nothing.
export const SEGMENTED_JUMP_MIN_DAYS = 120;
// A quarter: short enough for any proxy window. Each segment asks for its share
// of the whole jump's events (segmentEventRange), so three segments of a
// nine-month jump ask for what one call would have — the same story, in thirds.
export const SEGMENT_TARGET_DAYS = 92;

// Whole days per segment, as near equal as they divide. The remainder is spread
// one day at a time from the front rather than dumped on the last segment, which
// would leave a stub segment asking for a quarter's worth of events from a week.
// A skip of whole calendar months from `from` is cut on them where they divide: a year is four times three months.
export const planJumpSegments = (dateStep, from = "") => {
  const total = Math.max(0, Math.round(Number(dateStep) || 0));
  if (total <= 0) return [total];
  const count = Math.max(1, Math.round(total / SEGMENT_TARGET_DAYS));
  const months = from ? calendarMonthsIn(from, total) : 0;
  if (count > 1 && months && months % count === 0) {
    const ends = Array.from({ length: count + 1 }, (_, index) => diffGameDays(from, addGameMonths(from, (months / count) * index)));
    return ends.slice(1).map((end, index) => end - ends[index]);
  }
  const base = Math.floor(total / count);
  let remainder = total - base * count;
  const spans = [];
  for (let index = 0; index < count; index += 1) {
    const extra = remainder > 0 ? 1 : 0;
    remainder -= extra;
    spans.push(base + extra);
  }
  return spans;
};

// How many events a span of days should produce. A month of history holds a
// dozen or more newsworthy developments across the world; the bands used to ask
// for five to seven, and a skip read thin beside the history it stood for
// (2026-09-26). Long jumps stay near thirty-odd, which is what one answer can
// write well.
export const eventCountRangeForDays = (days) => {
  if (days < 1) return [1, 2];   // sub-day skip (e.g. 6 hours)
  if (days <= 7) return [3, 6];
  if (days <= 31) return [10, 15];
  if (days <= 92) return [16, 22];
  if (days <= 184) return [22, 30];
  return [28, 36];
};

// A life-sim skip's (runtime/lifeEvents.js): his life, his country's news and a roundup or two of the world, never a
// dozen stories of the world. A month asked for as many as a country's did, and two weeks for as many as a month, and
// took minutes ("lot of the stuff is scuffed", HazePURPLEx, 2026-12-16).
export const lifeEventCountRangeForDays = (days) => {
  if (days < 1) return [1, 2];
  if (days <= 7) return [3, 6];
  if (days <= 14) return [5, 8];
  if (days <= 31) return [8, 12];
  if (days <= 92) return [12, 18];
  if (days <= 184) return [16, 24];
  return [20, 30];
};

// Human-readable label for the skipped span, used in the AI prompt. Collapses
// whole-day counts into weeks/months/years where they divide evenly. With the
// day it begins on, 28 to 31 days that are a month by the calendar are "1 month".
export const formatDurationLabel = (days, from = "") => {
  if (days < 1) {
    const hours = Math.max(1, Math.round(days * 24));
    return `${hours} hour${hours === 1 ? "" : "s"}`;
  }
  const whole = Math.round(days);
  const pluralize = (n, unit) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  const months = from ? calendarMonthsIn(from, whole) : 0;
  if (months) return months % 12 === 0 ? pluralize(months / 12, "year") : pluralize(months, "month");
  if (whole % 365 === 0) return pluralize(whole / 365, "year");
  if (whole % 30 === 0) return pluralize(whole / 30, "month");
  if (whole % 7 === 0) return pluralize(whole / 7, "week");
  return pluralize(whole, "day");
};

// The per-segment event floor. The whole-jump rule guarantees a slot for every
// queued order to resolve into; split across segments it becomes each segment's
// share, so fourteen queued orders raise the floor once across the jump instead
// of demanding fourteen events three times over.
//
// `pace` is the scenario author's setting (worldDirection.js scaleEventRange): it
// scales how crowded a period is, BEFORE the queued orders raise the floor — an
// author who wants a sparse chronicle still owes the player a slot per order.
//
// `totalDays` is the whole jump when this span is one segment of it: the segment
// then asks for its share of the whole jump's range, so the pieces add up to what
// one call would have asked for.
export const segmentEventRange = (spanDays, plannedActionShare, { pace = 100, totalDays = 0, life = false } = {}) => {
  const countsFor = life ? lifeEventCountRangeForDays : eventCountRangeForDays;
  const whole = Number(totalDays) > Number(spanDays) ? Number(totalDays) : 0;
  const base = whole
    ? countsFor(whole).map((count) => Math.max(1, Math.round((count * spanDays) / whole)))
    : countsFor(spanDays);
  let [minEvents, maxEvents] = scaleEventRange(base, pace);
  if (plannedActionShare > minEvents) {
    minEvents = Math.min(plannedActionShare, 37);
    maxEvents = Math.max(maxEvents, minEvents + 3);
  }
  return [minEvents, maxEvents];
};

const MAX_BRIEFING_EVENTS = 40;
const MAX_BRIEFING_DESCRIPTION = 200;

// What the earlier segments already wrote, compact enough to re-send each time.
// The world is NOT advanced between segments (that would mint extra rounds), so
// this text is the only continuity the next call gets.
export const buildSegmentBriefing = (priorEvents) => {
  const events = asArray(priorEvents).slice(-MAX_BRIEFING_EVENTS);
  if (events.length === 0) return "";
  return events
    .map((event) => {
      const date = normalizeString(event?.date) || "undated";
      const title = normalizeString(event?.title) || "(untitled)";
      const description = normalizeString(event?.description);
      const trimmed = description.length > MAX_BRIEFING_DESCRIPTION
        ? `${description.slice(0, MAX_BRIEFING_DESCRIPTION).trimEnd()}…`
        : description;
      return `- ${date}: ${title}${trimmed ? ` — ${trimmed}` : ""}`;
    })
    .join("\n");
};

// The instruction for one segment.
//
// A single-segment jump returns EXACTLY the wording it always had: a jump that
// does not need splitting must not be told anything about segments, and the
// prompt it sends should be byte-identical to the one before this existed.
// The storyline contract rides with every jump instruction. The record format
// and the doctrine come from the world director's directive (gameplay.js);
// this is the reminder that the records must actually come back.
// A life-sim skip's mix, for the end of its instruction.
export const lifeSegmentMix = ({ life = 0, country = 0, world = 1, home = "" } = {}) => {
  const where = String(home || "").trim() || "the country he lives in";
  const roundups = Math.max(1, Number(world) || 1);
  return `Of them: at most ${life} of his own life (what the people and things of his life did, and what came to him; nothing he did but what [What He Did This Period] lists), about ${country} of ${where}'s news, and exactly ${roundups} world roundup${roundups === 1 ? "" : "s"}. `
    + `Everything else abroad, every world storyline included, is told inside ${roundups === 1 ? "that roundup" : "those roundups"} and never in an event of its own: `
    + `a world storyline's storylineUpdates record goes on the roundup that tells it, which lists the country in its concerns.`;
};

export const STORYLINE_INSTRUCTION =
  "Give every storyline due this period its storylineUpdates record, with where it stands on the stop date, "
  + "and open one for each new process that will run on.";

// The last thing every jump request says: the writing brief, where a long prompt
// is followed best (the template's [How to Write an Event] has it in full).
export const WRITING_REMINDER =
  "Write every event as How to Write an Event describes: the title is the headline, and the description tells "
  + "the story under it — who did what, where, how, in what order, and what came of it — never the headline again "
  + "in more words.";

export const buildSegmentInstruction = ({
  mode = "jump",
  segmentIndex = 0,
  segmentCount = 1,
  minEvents,
  maxEvents,
  durationLabel,
  segmentDurationLabel,
  originDate,
  targetDate,
  segmentTargetDate,
  priorEvents = [],
  // A life-sim skip's mix (runtime/lifeEvents.js lifeMixTargets), with `player` and `home` (the country he lives in):
  // the last thing the skip reads asks for his life, his country's news and the world in its roundups, never
  // "everything that happens in the world" (HazePURPLEx's save, 2026-12-15: "1 of his life where about 4 were asked;
  // 8 world roundups where exactly 1 was asked", after that line closed every life-sim skip).
  life = null,
} = {}) => {
  const mix = life && typeof life === "object" ? lifeSegmentMix(life) : "";
  const autoMessage =
    "Simulate an auto-jump: run the world forward from the Origin Date and stop at the first event that needs the "
    + "player, which comes last and is notable. Return JSON only. Scale the events to the time you actually cover "
    + `before that point — roughly ${mix ? "3-6 a week, 8-12 a month, 12-18 a quarter, up to 20-30" : "3-6 a week, 10-15 a month, 16-22 a quarter, up to 28-36"} for a full year — dated `
    + "where they fall. "
    + STORYLINE_INSTRUCTION;
  const jumpMessage = mix
    ? `Simulate ${life.player || "the player"}'s life from the Origin Date to the target date. Return JSON only. ` +
      `The "events" array must contain between ${minEvents} and ${maxEvents} events (this jump covers ${durationLabel}), dated where they fall across it, ` +
      `up to the day before the target date: the target date itself is the player's, who picks up the story that morning, so nothing of this period happens on it. ` +
      `${mix} ${STORYLINE_INSTRUCTION}`
    : `Simulate everything that happens in the world from the Origin Date to the target date. Return JSON only. ` +
    `The "events" array must contain between ${minEvents} and ${maxEvents} events (this jump covers ${durationLabel}) ` +
    `— as many as the period really holds — dated where they fall across it, up to the day before the target date: ` +
    `the target date itself is the player's, who picks up the story that morning, so nothing of this period happens on it. ${STORYLINE_INSTRUCTION}`;

  if (segmentCount <= 1) return mode === "auto" ? [autoMessage, mix].filter(Boolean).join(" ") : jumpMessage;

  const position = `segment ${segmentIndex + 1} of ${segmentCount}`;
  const lines = [
    `[One Round, Simulated In Segments] This is ${position} of a SINGLE round covering `
    + `${originDate} to ${targetDate}. The segments exist only so the simulation can be generated in `
    + `pieces — in the game's fiction this is one continuous stretch of time, not ${segmentCount} turns.`,
    "",
    `Simulate ONLY ${segmentIndex === 0 ? originDate : "the period after the last segment"} up to `
    + `${segmentTargetDate}, and set "stopDate" to ${segmentTargetDate}. The "events" array must contain `
    + `between ${minEvents} and ${maxEvents} events (this segment covers ${segmentDurationLabel}), with their `
    + `dates spread across that span${segmentTargetDate === targetDate ? ", up to the day before " + segmentTargetDate + ": that day is the player's, who picks up the story that morning" : ""}. Return JSON only.`,
    "",
    STORYLINE_INSTRUCTION,
    ...(mix ? ["", mix] : []),
  ];

  if (segmentIndex > 0) {
    const briefing = buildSegmentBriefing(priorEvents);
    lines.push(
      "",
      "[What Has Already Happened This Round]",
      briefing || "(nothing yet)",
      "",
      // The requirement this whole mechanism has to protect. Without it the model
      // reads the briefing as history the player lived through and stayed silent
      // on, and writes the consequences of an inaction that never happened.
      "CRITICAL: the events above happened DURING this same round, while the simulation was still "
      + "running. The player has issued no new orders since the round began and COULD NOT have "
      + "reacted to any of them — there was no point at which they were asked to. Do NOT portray "
      + "them as passive, negligent, hesitant, caught off guard, or silent; do NOT let other powers "
      + "exploit, punish, or remark upon a failure to respond; and do NOT open events with the "
      + "player's lack of an answer. Their queued orders for this round cover this whole period and "
      + "may keep developing across it. Continue the story forward from where the last segment "
      + "ended, and do not restate, rephrase or re-narrate any event listed above.",
    );
  }

  return lines.join("\n");
};

// One turn's worth of result out of every segment's payload.
//
// Merge rules, and why each is what it is:
//   events              concatenated in order — the round's story, start to end.
//   stopDate            the last segment's own, falling back to the requested
//                       target — the same precedence the single-call path has
//                       always had, which auto-jumps depend on because they stop
//                       early ON PURPOSE at the next notable moment.
//   summary             the segment summaries in order; each covers its own span,
//                       so joining them describes the whole period without asking
//                       any one call to summarise time it never saw.
//   diplomaticOutreach  concatenated — every approach made during the round.
//   ledger records      concatenated — war, relation, agreement, puppet and
//                       storyline updates alike (see below).
//   clearActions        always: each order is settled by its own event (below).
const asLedgerRecords = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value !== "string") return [];
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
};

// A skip settles the player's orders, each by whether an accepted event carries it out (playerFocus.js settleOrders): one
// left without an event stays queued, and is marked overdue. The answer's own word on it is not asked: a `false`, given
// because one of several was left, kept them all, and the next skip carried out again what had already happened (one
// Action's 60 staff became 120: B-23, 2026-12-21). `amend`: a retry of the player's failed events keeps what the skip it
// adds to settled. The same holds in provisional review and final commitment.
export const segmentClearsActions = (_payload, amend) => amend?.clearActions !== false;

export const mergeSegmentPayloads = (payloads, { targetDate = "" } = {}) => {
  const segments = asArray(payloads).filter(Boolean);
  const events = [];
  const diplomaticOutreach = [];
  // Ledger records (warUpdates / relationUpdates / agreementUpdates /
  // puppetUpdates / storylineUpdates). By the time a segment is accepted its
  // records are bound to that segment's own event ids (gameplay.js
  // validateSegmentLedgers), so they simply concatenate; a record still in its
  // raw line form is split into lines, which the ledger decoders accept too.
  // A family left out here never reaches the apply: every skip, segmented or
  // not, is built from this merge. Every list here must also be handed on in
  // finishTimelineJump's result.
  const warUpdates = [];
  const relationUpdates = [];
  const agreementUpdates = [];
  const puppetUpdates = [];
  // The battlefields' orders (nativeFrontLedger.js), carried the same way.
  const frontOrders = [];
  const storylineUpdates = [];
  // The peaces two countries nobody plays made (peaceTerms.js readTreatyLines), a line each.
  const peaceTreaties = [];
  // The figures the war needs of the countries that fight (warFiguresPrompt.js), a line a country.
  const warFigures = [];
  // Who each occupation outliving its war goes to (runtime/occupationSettlements.js), a line a region.
  const occupationSettlements = [];
  // How each war ended without an outcome on record (runtime/warEndings.js): each segment answer, as written.
  const warEndings = [];
  // The polities the model says would try to plant an agent in the player
  // (gameplay.js espionageCandidatesAgainst): their names, once each; null when
  // no segment answered it at all.
  let spiesOnPlayer = null;
  // And the answer as written, each segment's on its own lines: with several
  // people playing it is a line a player, read by their names
  // (spiesOnPlayers.js spiesOnPlayersOf). "" when no segment answered it.
  const spiesOnPlayerLines = [];
  // Rostra's posts (runtime/socialFeed.js), each segment's in its turn: they are
  // read, given ids and checked against the feed when the turn is written.
  const socialPosts = [];
  // And the public's answers to the player's polls, each segment's in its turn:
  // the first answer to a poll is the one read.
  const pollResults = [];
  // The laws the players' governments passed, amended or repealed (runtime/laws.js readLawUpdates), a line each.
  const lawUpdates = [];
  // And what the player's holdings and health did (runtime/character.js), a line each.
  const characterUpdates = [];
  // And rivals' breakthroughs, thefts, labs and scientists (runtime/science.js), a line each.
  const scienceUpdates = [];
  const summaries = [];
  // Whether every segment's answer carried its record lines' field at all, even empty (review, 2026-12-10): an answer
  // cut before it, or kept from the events before a loop, says nothing of who was at work, and the apply marks nobody
  // quiet on its account (gameplay.js applySimulationResult).
  let recordsAnswered = segments.length > 0;
  // His Actions whose record lines an earlier part wrote: what one Action changed is filed once (B-16).
  const filed = new Set();
  const once = (lines) => lines.filter((line) => !filed.has(namedAction(line)));
  let clearActions = true;
  let stopDate = "";

  for (const payload of segments) {
    events.push(...asArray(payload.events));
    diplomaticOutreach.push(...asArray(payload.diplomaticOutreach));
    warUpdates.push(...asLedgerRecords(payload.warUpdates));
    relationUpdates.push(...asLedgerRecords(payload.relationUpdates));
    agreementUpdates.push(...asLedgerRecords(payload.agreementUpdates));
    puppetUpdates.push(...asLedgerRecords(payload.puppetUpdates));
    frontOrders.push(...asLedgerRecords(payload.frontOrders));
    storylineUpdates.push(...asLedgerRecords(payload.storylineUpdates));
    peaceTreaties.push(...asLedgerRecords(payload.peaceTreaties));
    warFigures.push(...asLedgerRecords(payload.warFigures));
    if (payload.occupationSettlements && typeof payload.occupationSettlements === "object" && !Array.isArray(payload.occupationSettlements)) occupationSettlements.push(payload.occupationSettlements);
    else occupationSettlements.push(...asLedgerRecords(payload.occupationSettlements));
    if (payload.warEndings && typeof payload.warEndings === "object" && !Array.isArray(payload.warEndings)) warEndings.push(payload.warEndings);
    socialPosts.push(...asArray(payload.socialPosts));
    pollResults.push(...asArray(payload.pollResults));
    lawUpdates.push(...asLedgerRecords(payload.lawUpdates));
    const [hisRecords, hisScience] = [payload.characterUpdates, payload.scienceUpdates].map((lines) => once(asLedgerRecords(lines)));
    characterUpdates.push(...hisRecords);
    if (payload.characterUpdates === undefined || payload.characterUpdates === null) recordsAnswered = false;
    scienceUpdates.push(...hisScience);
    for (const id of [...hisRecords, ...hisScience].map(namedAction).filter(Boolean)) filed.add(id);
    if (typeof payload.spiesOnPlayer === "string" || Array.isArray(payload.spiesOnPlayer)) {
      const named = (Array.isArray(payload.spiesOnPlayer) ? payload.spiesOnPlayer : String(payload.spiesOnPlayer).split(/[,\n;]/))
        .map(normalizeString)
        .filter(Boolean);
      spiesOnPlayer = [...new Set([...(spiesOnPlayer ?? []), ...named])];
      spiesOnPlayerLines.push(Array.isArray(payload.spiesOnPlayer) ? payload.spiesOnPlayer.map(String).join("\n") : String(payload.spiesOnPlayer));
    }
    const summary = normalizeString(payload.summary);
    if (summary) summaries.push(summary);
    clearActions = segmentClearsActions(payload);
    const segmentStop = normalizeString(payload.stopDate);
    if (segmentStop) stopDate = segmentStop;
  }

  return {
    clearActions,
    agreementUpdates,
    diplomaticOutreach,
    events,
    frontOrders,
    puppetUpdates,
    relationUpdates,
    stopDate: stopDate || normalizeString(targetDate),
    storylineUpdates,
    warUpdates,
    spiesOnPlayer,
    spiesOnPlayerText: spiesOnPlayerLines.join("\n"),
    peaceTreaties,
    warFigures,
    occupationSettlements,
    warEndings,
    socialPosts,
    pollResults,
    lawUpdates,
    characterUpdates,
    recordsAnswered,
    scienceUpdates,
    summary: summaries.join("\n\n"),
  };
};
