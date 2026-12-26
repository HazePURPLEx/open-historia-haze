/*! Open Historia — timeline event de-duplication © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */

// Why this exists: every jump the model is shown the running timeline as context
// (recentEvents / campaignHistory in promptContext.js) and, unless told otherwise,
// RESTATES events it already reported. Each restatement comes back as a NEW event
// object with a freshly-minted random id (generateId in gameState.js uses
// Date.now()+random), so an id-based de-dup can never match it — and the timeline
// ends up showing the "same" event over and over. De-dup on the event's CONTENT.
//
// Pure and dependency-free on purpose: the concat that creates the duplicates lives
// in shared client code ABOVE both the server and the in-browser stores, and this
// helper is unit-tested directly (eventDedup.test.js) without pulling in the
// browser-only asset layer that gameState.js imports.

const norm = (value) => String(value ?? "").trim();

// A stable content key. Only an EXACT restatement (same date AND title AND
// description) collides, so genuinely distinct events that merely share a date or a
// title are always kept — this can never drop real history, only literal repeats.
// Kept on purpose under the rule against text heuristics: a restatement has no
// id that could know it (the model mints a fresh one, and the round's ids are
// given after this runs: eventIdentity.js), and the key is whole texts equal
// but for case and the spaces around them, never a likeness or a word list, so
// it treats every language alike.
export const eventContentKey = (event) =>
  `${norm(event?.date)}\u0000${norm(event?.title).toLowerCase()}\u0000${norm(event?.description).toLowerCase()}`;

// Explicitly-authored transactions (notably the GM Console) need a stronger
// identity than visible prose. A correction can intentionally reuse the same
// date/title/description while changing canonical effects; treating that as a
// duplicate would reject the correction and the events write choke-point would
// otherwise silently remove it. Object key order is normalized so equivalent
// structured effects still compare equal. This key is NOT used by ordinary AI
// anti-repetition de-duplication, which deliberately remains prose-based.
const stableSerialize = (value) => {
  if (value === null || value === undefined) return "null";
  if (Array.isArray(value)) return `[${value.map((entry) => stableSerialize(entry)).join(",")}]`;
  if (typeof value === "object") {
    const keys = Object.keys(value).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${stableSerialize(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
};

export const eventCanonicalKey = (event) => {
  const combatants = Array.isArray(event?.combatants)
    ? [...event.combatants].map((value) => norm(value).toLowerCase()).filter(Boolean).sort()
    : [];
  return `${eventContentKey(event)}\u0000${stableSerialize({
    impacts: event?.impacts && typeof event.impacts === "object" ? event.impacts : null,
    warId: norm(event?.warId).toLowerCase(),
    combatants,
  })}`;
};


// Keep only the generated events that are NOT a restatement of an event already in
// `baseEvents` (the pre-turn log) or of an earlier event in the same batch.
export const dedupeGeneratedEvents = (baseEvents, generatedEvents, { keyOf = eventContentKey } = {}) => {
  const seen = new Set((Array.isArray(baseEvents) ? baseEvents : []).map((event) => keyOf(event)));
  const fresh = [];
  for (const event of Array.isArray(generatedEvents) ? generatedEvents : []) {
    const key = keyOf(event);
    if (seen.has(key)) continue;
    seen.add(key);
    fresh.push(event);
  }
  return fresh;
};

// The same headline again ("Right review this safe file, quite a few bugs occured", HazePURPLEx, 2026-12-18: two events
// of one skip came back in the next, word for word in their titles, a week later and told again): a generated event whose
// whole title is one already on the record lately, case and spacing aside, is a retelling. The whole title compared
// exactly, never a likeness or a share of its words, so a new event never goes for sounding like an old one.
export const RETOLD_LOOKBACK = 80;
const titleKey = (event) => norm(event?.title).replace(/\s+/g, " ").toLowerCase();
// The period's world roundup (lifeEvents.js: an event whose life is "world" and that tells no scripted beat) is asked for
// in every skip, and its heading recurs by its nature ("The world this week", HazePURPLEx, 2026-12-19: every roundup
// after the first was kept off the timeline as a repeat, with the world's storylines it told). Known by what it is, never
// by its words; only an exact restatement (dedupeGeneratedEvents) keeps one off.
export const isWorldRoundup = (event) => norm(event?.life).toLowerCase() === "world" && !norm(event?.scriptedBeat);
// Nor one the record itself says is new, whatever its headline: it gives an Action still waiting its outcome (impacts.actionIds,
// checked against the queue by then), or is the game's own (`own`: a scripted beat of the period, a vote, how a war of this
// skip goes, "The war between A and B: How It Goes" each time). An Action done a second time under the first one's
// headline was kept off, so it never happened, and was asked for again at every skip after (C2, 2026-12-24). Told twice in one
// answer, it is told once.
// What the game itself made in this skip: a vote's result, a war of it, a country he has demanded, a scripted beat, what those of his web did
// for him, a vote in a parliament. Each says so on itself. ("Dana Holt knows somebody" every month: after the first none was told, 2026-12-26.)
export const isGamesOwn = (event) => Boolean(event?.vote || event?.war || event?.standoff || event?.scriptedBeat || event?.web || event?.house);
const idsOf = (event) => (Array.isArray(event?.impacts?.actionIds) ? event.impacts.actionIds : []).map(norm).filter(Boolean).sort().join(",");
export const dropRetoldHeadlines = (baseEvents, generatedEvents, { lookback = RETOLD_LOOKBACK, own = () => false } = {}) => {
  const seen = new Set((Array.isArray(baseEvents) && lookback > 0 ? baseEvents.slice(-lookback) : []).filter((event) => !isWorldRoundup(event)).map(titleKey).filter(Boolean));
  const fresh = [];
  for (const event of Array.isArray(generatedEvents) ? generatedEvents : []) {
    if (isWorldRoundup(event)) { fresh.push(event); continue; }
    const key = titleKey(event);
    const record = idsOf(event);
    if (key && seen.has(record ? `${key}\u0000${record}` : key) && !own(event)) continue;
    if (key && record) seen.add(`${key}\u0000${record}`);
    if (key) seen.add(key);
    fresh.push(event);
  }
  return fresh;
};

// Collapse exact duplicates within a single log (keeps the first occurrence). The
// choke-point every write funnels through, so no writer can persist a repeating log.
// `keyOf` says what "exact" means: the prose key (default), or eventCanonicalKey
// for a writer whose duplicates are only those with the same structured effects.
export const dedupeEventLog = (events, options) => dedupeGeneratedEvents([], events, options);
