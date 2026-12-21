/*! Open Historia — native events: the cards a player sees © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Native events (docs/integration/native-event-engine.md, Agent 3): an event the game plans itself (Agent 1's
// planner) and settles itself (Agent 2's effects), shown as a card with choices. This module turns the saved
// occurrences into the cards one viewer may see on one date: `cardsFor(snapshot, viewer, asOf, { packs })`.
//
// Contract v1, as this module keeps it:
// - Pure. No writes, no model calls, no wall-clock reads: the date is the caller's.
// - Every word is local: a pack's own texts, filled from the occurrence's own facts. Nothing is sent to a model.
// - A card carries the exact ids a choice needs (occurrenceId, optionId) and nothing is read back from words.
// - A card is the same whichever view shows it (the main Advisor or the timeline): one pending occurrence, one card.
//
// The saved shape is Agent 2's (`world.nativeEvents`). What this module reads of it is in `occurrencesOf`, and only
// there, so the integrator can match it to the final shape in one place.

// i18n-ignore: ids, codes and the shape of the saved record, never shown.
const STATUSES = new Set(["pending", "resolved", "expired"]);
const AUDIENCES = new Set(["private", "public"]);

const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const text = (value) => (typeof value === "string" ? value.trim() : "");
const isDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(text(value));

// Why a choice cannot be taken now, in the player's words. The reason codes are the effects' (Agent 2's `resolve`
// returns them); a code with no text here reads as the generic one.
export const NATIVE_EVENT_REASON_TEXTS = Object.freeze({
  noFreeSlot: "There is no free time in your diary for it.",
  noReviewer: "Nobody you know is free to look at it.",
  projectCancelled: "The project was cancelled, so there is nothing to test.",
  projectFinished: "The project is finished, so there is nothing left to test.",
  projectPaused: "The project is paused, so there is nothing to test right now.",
  noWorkshop: "Your diary has no home set, so there is nowhere to book it.",
  insufficientFunds: "You do not have the money for it.",
  contactUnavailable: "They are not free for it.",
  contactDeclined: "They have already said no.",
  alreadyBooked: "It is already in your diary.",
  noPrototype: "There is no working prototype to show.",
  noCompetitor: "There is nobody to invite.",
  noInvestor: "There is no suitable investor to meet.",
  identityHidden: "That would tie the Emperor to you.",
  expired: "This has passed.",
  alreadyResolved: "You have already decided.",
  unknown: "This cannot be done right now.",
});

// The words used when an occurrence leaves out a fact its text names, so a card never shows an empty gap.
export const NATIVE_EVENT_FACT_FALLBACK_TEXTS = Object.freeze({
  project: "your project",
  prototype: "the prototype",
  reviewer: "a colleague",
  candidate: "someone you know",
  skill: "a real talent",
  rival: "a competitor",
  investor: "an investor",
  outlet: "a newspaper",
  journalist: "a journalist",
  venue: "a venue",
  contact: "someone you know",
  witness: "someone",
  identity: "you",
  remembered: "what you remember",
  current: "nobody yet",
  milestone: "a date you remember",
  date: "soon",
  slot: "none free yet",
  result: "no result yet",
});

// The words of the card itself, around the event's own text (src/Game/GameUI/nativeEvents/).
export const NATIVE_EVENT_CARD_TEXTS = Object.freeze({
  privateTag: "Only you",
  privateTagHint: "Only you can see this.",
  publicTag: "Everyone",
  publicTagHint: "Everyone in this game can see this.",
  pending: "Your choice",
  waiting: "Saving your choice…",
  chosen: "You chose: {{choice}}",
  expired: "This has passed without a choice.",
  unavailable: "Not now",
  cardsLabel: "Events waiting for you",
  // The × on a settled card (host/dismissed.js): it hides the card, never what he chose.
  dismiss: "Hide this card",
  dismissHint: "Hide this card. What you chose is still kept.",
});

// One part of a card in the player's language: each fallback word through `translate` (uiString) and capitalised
// where it opens the sentence, then the whole pattern with its slots filled. Pure: the screen passes uiString.
export const partText = (value, translate = (key, params) => fillTemplate(key, params)) => {
  if (!value) return "";
  const params = { ...(value.params ?? {}) };
  for (const [slot, fallback] of Object.entries(value.fallbacks ?? {})) {
    const words = String(translate(fallback.text, {}) ?? fallback.text);
    params[slot] = fallback.capital ? words.charAt(0).toLocaleUpperCase() + words.slice(1) : words;
  }
  return String(translate(value.key, params) ?? value.english ?? "");
};

// "8 January 2016" for a game day: the cards' dates are game days, never the wall clock.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const dayInWords = (day) => {
  if (!isDay(day)) return text(day);
  const [year, month, date] = text(day).split("-").map(Number);
  return `${date} ${MONTHS[month - 1]} ${year}`;
};

// A fact as it is shown: a day in words, a number as it is, a name as it is. Anything else is left out.
const factText = (key, value) => {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  const raw = text(value);
  if (!raw) return "";
  return isDay(raw) && /date$|^date|day$|^day/i.test(key) ? dayInWords(raw) : raw;
};

// Every {{slot}} a text names.
export const slotsOf = (template) => [...new Set([...String(template ?? "").matchAll(/\{\{\s*([A-Za-z][A-Za-z0-9]*)\s*\}\}/g)].map((match) => match[1]))];

// The params a text is filled with: the occurrence's facts, a fallback for any it leaves out.
// Which slots fell back to a word of the game's own (NATIVE_EVENT_FACT_FALLBACK_TEXTS), and whether it opens the
// sentence: the screen translates those words too, then gives an opening one its capital ("Your project passes…").
export const fallbacksFor = (template, facts = {}) => Object.fromEntries(slotsOf(template).flatMap((slot) => {
  if (factText(slot, isRecord(facts) ? facts[slot] : undefined) || !NATIVE_EVENT_FACT_FALLBACK_TEXTS[slot]) return [];
  const opens = new RegExp(`^\\s*\\{\\{\\s*${slot}\\s*\\}\\}`).test(String(template ?? ""));
  return [[slot, { text: NATIVE_EVENT_FACT_FALLBACK_TEXTS[slot], capital: opens }]];
}));
const capitalised = (value) => (value ? value[0].toUpperCase() + value.slice(1) : value);

// The params a text is filled with: the occurrence's facts, a fallback for any it leaves out.
export const paramsFor = (template, facts = {}) => {
  const fallbacks = fallbacksFor(template, facts);
  return Object.fromEntries(slotsOf(template).map((slot) => {
    if (fallbacks[slot]) return [slot, fallbacks[slot].capital ? capitalised(fallbacks[slot].text) : fallbacks[slot].text];
    // A name that opens the sentence takes its capital ("The Mk I arm passes…").
    const value = factText(slot, isRecord(facts) ? facts[slot] : undefined);
    return [slot, new RegExp(`^\\s*\\{\\{\\s*${slot}\\s*\\}\\}`).test(String(template ?? "")) ? capitalised(value) : value];
  }));
};

// A text with its slots filled: the English, as the language packs key it ({{slot}} patterns).
export const fillTemplate = (template, params = {}) => String(template ?? "").replace(/\{\{\s*([A-Za-z][A-Za-z0-9]*)\s*\}\}/g, (_, slot) => (params[slot] ?? ""));

// One shown text: its key (the English pattern the packs translate), its params, the English filled in, and the
// slots that fell back to the game's own words (for the screen to translate as well).
const part = (template, facts) => {
  const key = String(template ?? "");
  const params = paramsFor(key, facts);
  return { key, params, english: fillTemplate(key, params), fallbacks: fallbacksFor(key, facts) };
};

// A text that differs by one fact ("passed" or "failed"): { by: "result", passed: "…", failed: "…", unknown: "…" }.
// The variant named by the fact, else `unknown`, else `default`.
export const pickVariant = (entry, facts = {}) => {
  if (typeof entry === "string") return entry;
  if (!isRecord(entry)) return "";
  const by = text(entry.by);
  const value = by && isRecord(facts) ? text(facts[by]) : "";
  if (value && typeof entry[value] === "string") return entry[value];
  return typeof entry.unknown === "string" ? entry.unknown : typeof entry.default === "string" ? entry.default : "";
};

// The saved occurrences, as this module reads them (Agent 2 owns the saved shape; Agent 1's shared fixture,
// fixtures/london.js, keeps pending offers in `world.nativeEvents.pending`): `pending`, `resolved` and `occurrences`,
// each an occurrence `{ occurrenceId, definitionId, version, campaignId, subjectId, date, audience, choices, … }`.
// A snapshot may be the host's ({ world, player, campaignId, … }) or the world itself. Each comes back as
// { id, definitionId, version, date, campaignId, subjectId, audience, choices, facts, status, resolved, playerId }.
export const occurrencesOf = (snapshot) => {
  const world = isRecord(snapshot?.world) ? snapshot.world : snapshot;
  const state = isRecord(world?.nativeEvents) ? world.nativeEvents : {};
  const lists = [[state.pending, "pending"], [state.resolved, "resolved"], [state.occurrences, ""]].filter(([list]) => Array.isArray(list));
  const seen = new Set();
  const out = [];
  for (const [list, listStatus] of lists) {
    for (const entry of list) {
      if (!isRecord(entry)) continue;
      const id = text(entry.occurrenceId) || text(entry.id);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const settled = [entry.resolved, entry.receipt, entry.resolution].find(isRecord) || null;
      const status = STATUSES.has(entry.status) ? entry.status : settled ? "resolved" : listStatus || "pending";
      out.push({
        id,
        definitionId: text(entry.definitionId),
        version: Number(entry.version) || 0,
        date: text(entry.date),
        campaignId: text(entry.campaignId) || text(snapshot?.campaignId),
        subjectId: text(entry.subjectId),
        audience: AUDIENCES.has(entry.audience) ? entry.audience : "private",
        choices: Array.isArray(entry.choices) ? entry.choices : null,
        options: Array.isArray(entry.options) ? entry.options : null,
        facts: isRecord(entry.facts) ? entry.facts : {},
        status,
        resolved: settled,
        playerId: text(entry.playerId) || text(snapshot?.player),
      });
    }
  }
  return out;
};

// A pack's definition and texts for an occurrence: by its definition id and version, in the packs given.
const definitionFor = (packs, occurrence) => {
  for (const pack of Array.isArray(packs) ? packs : []) {
    const definition = (Array.isArray(pack?.definitions) ? pack.definitions : []).find((entry) => entry.id === occurrence.definitionId
      && (!occurrence.version || !entry.version || entry.version === occurrence.version));
    if (definition) return { definition, pack, texts: isRecord(pack.texts) ? pack.texts[definition.template] : null };
  }
  return null;
};

// Who may see an occurrence: a private one only its own player (the occurrence's `playerId` is the viewer's id, in the
// same campaign); a public one anyone in the campaign. A card is never shown before its own date.
export const canSee = (occurrence, viewer = {}, asOf = "") => {
  if (!isRecord(occurrence)) return false;
  const date = text(occurrence.date);
  if (!isDay(date) || !isDay(asOf) || date > text(asOf)) return false;
  if (text(viewer.campaignId) && text(occurrence.campaignId) && text(viewer.campaignId) !== text(occurrence.campaignId)) return false;
  if (occurrence.audience === "public") return true;
  return Boolean(text(viewer.id)) && text(viewer.id) === text(occurrence.playerId);
};

// Whether an option can be taken now, and why not: the caller's check first (Agent 2's `resolve` as a dry run, with
// the live records), else what the occurrence saved when it was planned.
// A pack may also say it from the host's snapshot (`pack.availability`), as a preview only: the effects decide again
// when the choice is taken.
const availabilityOf = (snapshot, occurrence, option, check, packCheck) => {
  for (const ask of [check, packCheck]) {
    if (typeof ask !== "function") continue;
    const answer = ask === check ? ask(occurrence, option.id) : ask(snapshot, occurrence, option.id);
    if (isRecord(answer)) return { enabled: answer.ok !== false, reason: answer.ok === false ? text(answer.reason) || "unknown" : "" };
  }
  const saved = (occurrence.options ?? []).find((entry) => text(entry?.id) === option.id);
  if (saved && saved.available === false) return { enabled: false, reason: text(saved.reason) || "unknown" };
  return { enabled: true, reason: "" };
};

// The cards one viewer may see on one date, oldest first, pending before resolved on the same day. Each card:
//   { occurrenceId, definitionId, date, dateText, status, audience, category,
//     title, body: { key, params, english }, options: [{ id, label, hint, enabled, reason, reasonText }],
//     chosen: { optionId, label, outcome } | null }
// `packs`: the content packs to read definitions and texts from (the integrator passes the active scenario's).
// `check(occurrence, optionId)`: optional live availability, { ok, reason }.
export const cardsFor = (snapshot, viewer = {}, asOf = "", { packs = [], check = null } = {}) => {
  const cards = [];
  for (const occurrence of occurrencesOf(snapshot)) {
    if (!canSee(occurrence, viewer, asOf)) continue;
    const found = definitionFor(packs, occurrence);
    if (!found?.texts) continue;
    const { definition, pack, texts } = found;
    // The names and dates its words need: the pack's own reading of the host's records, then the occurrence's own.
    const bound = typeof pack.factsFor === "function" ? pack.factsFor(snapshot, occurrence) : {};
    const facts = { ...(isRecord(bound) ? bound : {}), ...occurrence.facts };
    const { status } = occurrence;
    // The choices the occurrence was offered with (it keeps its own copy), else the definition's.
    const known = new Set((definition.choices ?? []).map((choice) => choice.id));
    // A choice for one result only ({ requires: { testResult: "failed" } }) shows where the occurrence's facts say so:
    // exact values, never words.
    const fits = (choice) => {
      const wanted = (definition.choices ?? []).find((entry) => entry.id === text(choice?.id))?.requires;
      return !isRecord(wanted) || Object.entries(wanted).every(([key, value]) => facts[key] === undefined || facts[key] === value);
    };
    const offered = (occurrence.choices ?? definition.choices ?? []).filter((choice) => known.has(text(choice?.id)) && fits(choice));
    const options = offered.map((choice) => {
      const words = isRecord(texts.options?.[choice.id]) ? texts.options[choice.id] : {};
      const live = status === "pending" ? availabilityOf(snapshot, occurrence, choice, check, pack.availability) : { enabled: false, reason: status === "expired" ? "expired" : "alreadyResolved" };
      const reasonKey = live.reason ? NATIVE_EVENT_REASON_TEXTS[live.reason] || NATIVE_EVENT_REASON_TEXTS.unknown : "";
      return {
        id: choice.id,
        label: part(pickVariant(words.label, facts), facts),
        hint: words.hint ? part(pickVariant(words.hint, facts), facts) : null,
        enabled: live.enabled,
        reason: live.reason,
        reasonText: reasonKey ? part(reasonKey, facts) : null,
      };
    });
    const resolved = isRecord(occurrence.resolved) ? occurrence.resolved : null;
    const chosenId = text(resolved?.optionId);
    // Its outcome: the receipt's own code, else the chosen choice's effect ("scheduleCalibration").
    const outcomeCode = text(resolved?.outcome) || text((definition.choices ?? []).find((choice) => choice.id === chosenId)?.effect);
    const outcomeFacts = { ...facts, ...(isRecord(resolved?.facts) ? resolved.facts : {}) };
    const outcomeText = outcomeCode && isRecord(texts.outcomes) ? texts.outcomes[outcomeCode] : "";
    cards.push({
      occurrenceId: occurrence.id,
      definitionId: definition.id,
      date: text(occurrence.date),
      dateText: dayInWords(occurrence.date),
      status,
      audience: occurrence.audience,
      category: text(definition.category),
      title: part(pickVariant(texts.title, facts), facts),
      body: part(pickVariant(texts.body, facts), facts),
      options,
      chosen: status === "resolved" && chosenId ? {
        optionId: chosenId,
        label: options.find((option) => option.id === chosenId)?.label ?? null,
        outcome: outcomeText ? part(pickVariant(outcomeText, outcomeFacts), outcomeFacts) : null,
      } : null,
    });
  }
  const rank = { pending: 0, resolved: 1, expired: 2 };
  return cards.sort((a, b) => a.date.localeCompare(b.date) || rank[a.status] - rank[b.status] || a.occurrenceId.localeCompare(b.occurrenceId));
};

// A pack's texts checked against its definitions: every definition has a title, a body and words for every choice;
// every outcome a definition names has a text; no text holds a ${...} template. [] when it is whole.
export const packTextProblems = (pack) => {
  const problems = [];
  const texts = isRecord(pack?.texts) ? pack.texts : {};
  for (const definition of Array.isArray(pack?.definitions) ? pack.definitions : []) {
    const words = texts[definition.template];
    if (!isRecord(words)) { problems.push(`${definition.id}: no texts for template ${definition.template}`); continue; }
    if (!pickVariant(words.title, {})) problems.push(`${definition.id}: no title`);
    if (!words.body) problems.push(`${definition.id}: no body`);
    for (const choice of definition.choices ?? []) {
      if (!pickVariant(words.options?.[choice.id]?.label, {})) problems.push(`${definition.id}: no label for ${choice.id}`);
    }
    for (const outcome of definition.outcomes ?? []) {
      if (!words.outcomes?.[outcome]) problems.push(`${definition.id}: no text for outcome ${outcome}`);
    }
  }
  const walk = (value, path) => {
    if (typeof value === "string") { if (value.includes("${")) problems.push(`${path}: a \${...} template`); return; }
    if (isRecord(value)) for (const [key, inner] of Object.entries(value)) walk(inner, `${path}.${key}`);
  };
  walk(texts, "texts");
  return problems;
};
