/*! Open Historia — Intervene: stop a round where the player wants to act © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A time skip is revealed one event at a time. Three events in, the player sees
// the thing they would have acted on — an ultimatum, a border crossing — and
// the four events after it have already assumed they did nothing. Intervene
// stops the round THERE: the events revealed so far are canon, the rest never
// happened, and the game's date is the last revealed event's, so the player's
// next orders go out before what came next.
//
// It costs no request. A turn's answer, as it was applied, is journaled on the
// rollback snapshot the turn captured (gameplay.js captureRollbackSnapshot);
// intervening rolls the game back to that snapshot and applies the kept
// prefix of the journal again, through the same path a turn always takes, with
// every check that would ask a model switched off — the events were checked
// when they were made.
//
// Imports only the game-date rules (runtime/gameDates.js, itself import-free):
// the rules on the journal, tested on their own.

import { compareGameDates, isGameDate } from "../../runtime/gameDates.js";

const asArray = (value) => (Array.isArray(value) ? value : []);
const asText = (value) => String(value ?? "").trim();

// The journal a snapshot carries: what a turn applied, in the order the reveal
// shows it, less the events the engine itself added after the model's (an
// exposed agent, a suspected one) — those are rolled again when the prefix is
// applied, deterministically, and would otherwise appear twice.
// What the player learned (`ownEventIds`) is one of those, but shown on its own
// day among the others, so the reveal's count has it in it: `own` keeps where it
// was shown, `at` in that order, its date and its title.
export const journalTurn = ({
    events = [],
    excludeEventIds = [],
    ownEventIds = [],
    warUpdates = [],
    relationUpdates = [],
    agreementUpdates = [],
    puppetUpdates = [],
    frontOrders = [],
    storylineUpdates = [],
    stopDate = "",
    summary = "",
    outreach = [],
    peaceTreaties = [],
    socialPosts = [],
    pollResults = [],
    lawUpdates = [],
    characterUpdates = [],
    scienceUpdates = [],
    prisonEscape = "",
    loop = null,
    clearActions = true,
    mode = "jump",
    receipt = null,
    covertOperations = [],
    scriptedNativeOutcomes = [],
    electionAttention = [],
    scriptedEventState = null,
} = {}) => {
    const excluded = new Set(asArray(excludeEventIds).map(asText).filter(Boolean));
    const ownIds = new Set(asArray(ownEventIds).map(asText).filter(Boolean));
    const shown = asArray(events).filter((event) => !excluded.has(asText(event?.id)));
    const own = shown.flatMap((event, at) => (ownIds.has(asText(event?.id)) ? [{ at, date: asText(event?.date), title: asText(event?.title) }] : []));
    return {
        events: shown.filter((event) => !ownIds.has(asText(event?.id))),
        ...(own.length ? { own } : {}),
        warUpdates: asArray(warUpdates),
        relationUpdates: asArray(relationUpdates),
        agreementUpdates: asArray(agreementUpdates),
        puppetUpdates: asArray(puppetUpdates),
        // The battlefields' orders: the front engine runs again over the kept
        // events when a turn is cut short, from these.
        frontOrders: asArray(frontOrders),
        storylineUpdates: asArray(storylineUpdates),
        stopDate: asText(stopDate),
        summary: asText(summary),
        outreach: asArray(outreach),
        // The peaces the skip said two countries nobody plays made (peaceTerms.js readTreatyLines).
        peaceTreaties: asArray(peaceTreaties),
        // Rostra's posts of the period, as the answer wrote them (runtime/socialFeed.js reads them again).
        socialPosts: asArray(socialPosts),
        // The public's answers to the player's polls (runtime/socialFeed.js readSkipPollResults).
        pollResults: asArray(pollResults),
        // The laws the period passed (runtime/laws.js readLawUpdates).
        lawUpdates: asArray(lawUpdates),
        // What the player's holdings and health did (runtime/character.js).
        characterUpdates: asArray(characterUpdates),
        // Rivals' breakthroughs, thefts, labs and scientists (runtime/science.js).
        scienceUpdates: asArray(scienceUpdates),
        // The day an Action of his got him out of prison (runtime/space/age/prisonTold.js).
        ...(prisonEscape ? { prisonEscape: asText(prisonEscape) } : {}),
        // What the day-by-day loop was given for the period (runtime/countryDays.js).
        ...(loop ? { loop } : {}),
        clearActions: clearActions !== false,
        mode: asText(mode) || "jump",
        // What the turn's answer lost on its way in (runtime/applicationReceipt.js):
        // still true of the kept prefix, and told again with the intervention.
        receipt: receipt && typeof receipt === "object" ? receipt : null,
        covertOperations: asArray(covertOperations),
        scriptedNativeOutcomes: asArray(scriptedNativeOutcomes),
        electionAttention: asArray(electionAttention),
        ...(scriptedEventState && typeof scriptedEventState === "object" ? {scriptedEventState} : {}),
    };
};

// A ledger record is bound to the events it names; one bound only to events
// that never happened goes with them. A record naming no event is a baseline
// row and stays.
const referencesKept = (update, journalIds, keptIds) => {
    const named = [
        ...asArray(update?.eventIds),
        ...asArray(update?.eventIndexes).map((index) => journalIds[Number(index)]),
    ].map(asText).filter((id) => id && journalIds.includes(id));
    if (!named.length) {
        // Older records name the event only inside their text.
        const serialized = JSON.stringify(update ?? {});
        const mentioned = journalIds.filter((id) => serialized.includes(id));
        if (!mentioned.length) return true;
        return mentioned.some((id) => keptIds.has(id));
    }
    return named.some((id) => keptIds.has(id));
};

// The game's date once the round stops at the last kept event: that event's
// own date, but never before the day after the round began when the round was
// going to advance at all — a turn that moves the clock nowhere reads as a
// turn that did not happen.
export const closingDateAfterIntervene = ({ keptEvents = [], originDate = "", minimumDate = "" } = {}) => {
    const dates = asArray(keptEvents).map((event) => asText(event?.date)).filter(Boolean).sort(compareGameDates);
    const last = dates.length ? dates[dates.length - 1] : "";
    const floor = asText(minimumDate) || asText(originDate);
    if (!last) return floor;
    // By the calendar, never the text: -0217-01-15 comes after -0218-12-20.
    return floor && compareGameDates(last, floor) < 0 ? floor : last;
};

// An event put in its place by its day among a period's: before the first that
// is later, or that the engine itself adds at the end (`last`, their ids).
export const placeByDay = (events, entry, last = []) => {
    const at = events.findIndex((event) => last.includes(event?.id) || (isGameDate(event?.date) && isGameDate(entry?.date) && compareGameDates(event.date, entry.date) > 0));
    return at < 0 ? events.length : at;
};

// How many events of a turn the reveal shows one by one, with what he learned.
export const shownCount = (journal) => asArray(journal?.events).length + asArray(journal?.own).length;

// The journal cut down to its first `keptCount` shown events — the ones revealed —
// as the result a turn is applied from. `dropped` is what never happened, for
// the receipt and the log; `unseen` counts what he learned later with it.
export const truncateTurn = (journal, keptCount, { originDate = "", minimumDate = "" } = {}) => {
    const events = asArray(journal?.events);
    const seen = Math.max(1, Math.min(shownCount(journal), Math.round(Number(keptCount) || 0)));
    const learned = asArray(journal?.own).filter(({ at }) => at < seen);
    const count = seen - learned.length;
    const kept = events.slice(0, count);
    const dropped = events.slice(count);
    const journalIds = events.map((event) => asText(event?.id));
    const keptIds = new Set(kept.map((event) => asText(event?.id)).filter(Boolean));
    const keepUpdates = (updates) => asArray(updates).filter((update) => referencesKept(update, journalIds, keptIds));
    const closingDate = closingDateAfterIntervene({ keptEvents: [...kept, ...learned], originDate, minimumDate });
    const nativeOutcomes = asArray(journal?.scriptedNativeOutcomes);
    // Do not roll back and then discard an authored event on a day the new
    // origin has already reached: the next skip could never fire it again.
    if(nativeOutcomes.some(req=>!keptIds.has(req.eventId)&&compareGameDates(req.date,closingDate)<=0)){
        throw new Error("Intervene cannot split a day containing a pending scripted native outcome. Reveal that outcome first, or use Undo.");
    }
    const receipts = journal?.scriptedEventState;
    const scriptedEventState = receipts && typeof receipts === "object"
        ? Object.fromEntries(Object.entries(receipts).filter(([,entry])=>isGameDate(entry?.date)&&compareGameDates(entry.date,closingDate)<=0)) : undefined;
    return {
        result: {
            events: kept,
            warUpdates: keepUpdates(journal?.warUpdates),
            relationUpdates: keepUpdates(journal?.relationUpdates),
            agreementUpdates: keepUpdates(journal?.agreementUpdates),
            puppetUpdates: keepUpdates(journal?.puppetUpdates),
            frontOrders: keepUpdates(journal?.frontOrders),
            storylineUpdates: keepUpdates(journal?.storylineUpdates),
            stopDate: closingDate,
            summary: asText(journal?.summary),
            outreach: asArray(journal?.outreach),
            peaceTreaties: asArray(journal?.peaceTreaties),
            // The posts written by the closing date; a later one never was. Each
            // keeps its place in the list (an empty one where a post went), so
            // a quote of the answer's own "#n" still names the post it named.
            socialPosts: asArray(journal?.socialPosts).map((post) => (isGameDate(post?.date) && compareGameDates(post.date, closingDate) > 0 ? null : post)),
            // A poll's answer is the whole period's: cut short, the poll stays open.
            pollResults: [],
            // A law the period passed stands only if it was passed by the closing date: the lines carry no date, so
            // a turn cut short passes none, and the next skip tells them again if they still happen.
            lawUpdates: [],
            characterUpdates: [],
            scienceUpdates: [],
            // (He is out only if that day was before it was cut short.)
            ...(isGameDate(journal?.prisonEscape) && compareGameDates(journal.prisonEscape, closingDate) <= 0 ? { prisonEscape: journal.prisonEscape } : {}),
            // What the day-by-day loop was given by the closing date, which it then goes no further than: stopped before its
            // day, a vote is still to come (runtime/countryDays.js).
            ...(journal?.loop ? { loop: { ...journal.loop, to: closingDate, given: { ...journal.loop.given, ...Object.fromEntries(["pushes", "stats", ...(journal.loop.given?.religions ? ["religions"] : [])].map((part) => [part, asArray(journal.loop.given?.[part]).filter((push) => isGameDate(push?.date) && compareGameDates(push.date, closingDate) <= 0)])) } } } : {}),
            clearActions: journal?.clearActions !== false,
            mode: asText(journal?.mode) || "jump",
            covertOperations: asArray(journal?.covertOperations),
            scriptedNativeOutcomes: nativeOutcomes.filter(req=>keptIds.has(req.eventId)),
            electionAttention: asArray(journal?.electionAttention).filter(row => !row.originDate || compareGameDates(row.originDate, closingDate) < 0),
            ...(scriptedEventState ? {scriptedEventState} : {}),
        },
        kept,
        dropped,
        unseen: shownCount(journal) - seen,
        // The one he stopped at.
        last: asArray(journal?.own).find(({ at }) => at === seen - 1) ?? kept.at(-1),
        closingDate,
    };
};

// What the next turn's receipt says, so the simulator does not write the
// discarded events again as if they were still coming.
export const describeIntervention = ({ kept = [], dropped = [], closingDate = "", last = asArray(kept).at(-1) } = {}) => {
    const count = asArray(dropped).length;
    if (!last || !count) return "";
    const titles = asArray(dropped).slice(0, 3).map((event) => `"${asText(event?.title)}"`).join(", ");
    return `The player stopped the round after "${asText(last.title)}" (${asText(last.date)}) to act. `
        + `The ${count === 1 ? "event" : `${count} events`} you wrote after it ${count === 1 ? "was" : "were"} discarded and never happened (${titles}${count > 3 ? ", …" : ""}). `
        + `The world stands at ${closingDate}; nothing after that date is history, and the player's orders now come before it.`;
};
