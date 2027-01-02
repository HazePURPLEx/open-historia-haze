/*! Open Historia — portions (defensive date rendering) © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { HeIsAway } from "../Space/HeIsAway.jsx";
import { flyFlat } from "../PoliticalMap/store.js";
import { himOn } from "../../runtime/space/age/him.js";
import { isSpaceShown, onSpaceShown, shutSpace } from "../Space/openSpace.js";
import { createEventFlagLookup, eventMatchesSearch, eventReaderMode } from "./eventsWorkspace.js";
import { useDoing } from "../../runtime/useDoing.js";
import { APP_HEIGHT, SAFE_BOTTOM, SAFE_LEFT, SAFE_RIGHT, useTouchPrimary } from "../../runtime/mobileUi.js";
import { SetUpAiButton } from "./setUpAi.jsx";
import dayjs from "dayjs";
import advancedFormat from "dayjs/plugin/advancedFormat";
import {
    PMTILES_ARCHIVES,
    getNationFlags,
    decodeVectorTile,
    getPmtilesArchive,
    getPrimedScenarioRegionCatalog,
    loadCountryNames,
    loadRegionCatalog,
    loadRollbackSnapshot,
    loadRollbackSnapshotIndex,
} from "../../runtime/assets.js";
import { theDayHeLeft, undoableTurns } from "../../runtime/turnCommit.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { getRuntimeValue } from "../../runtime/runtimeStore.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { RecordOfficeChange } from "./recordOfficeChange.jsx";
import NativeEventsHost from "./nativeEvents/NativeEventsHost.jsx";
import LifeCardsHost from "./lifeCards/LifeCardsHost.jsx";
import { applyParkedTurn, backToTheDayYouLeft, canInterveneInLastTurn, declineInteractiveOffer, discardKeptTurn, heldSkipToRerun, interveneAfterEvent, loadParkedTurn, maybeGeneratePregameHistory, maybeOpenScenarioFronts, pauseLive, retryHeldPlayerEvents, retryPendingJumpSegment, retryPendingProjectsJump, retryPendingChecksJump, rollBackToSnapshot, runLive, simulateAutoJump, simulateTimelineJump, skipInSpace, startTheEarth, stopTheEarth } from "../AI/gameplayLazy.js";
import { HELD_TURN, PARKED_TURN_STALE_NOTE, discardHeldTurn, discardParkedTurn, getHeldTurn, getParkedTurn, isResponseBodyNote } from "../AI/simulationStatus.js";
import { hadHisSay } from "../../runtime/hisOwnDoing.js";
import { checksHeldError } from "../AI/turnChecks.js";
import { describePlayerTurnFailures } from "../AI/playerTurnFailures.js";
import { EVENT_IMPACT_KEYS } from "../../runtime/eventImpactKeys.js";
import { AI_REQUEST_CONTROL_EVENT } from "../AI/aiRequestControl.js";
import { acceptStructuredModeSuggestion, checkSkipForRecords, declineStructuredModeSuggestion, getStructuredModeSuggestion } from "../AI/main.jsx";
import { agentHasEntryBelow, fallbackStateStore, getResolvedFallbackList } from "../AI/providerConfig.js";
import { describeUnavailable, fallbackAvailability } from "../AI/fallbackRunner.js";
import { requestDay } from "../AI/requestBudget.js";
import { REQUEST_AGENT, describeRequestActivity, formatElapsedClock, requestActivity } from "../AI/requestActivity.js";
import { agentClient, openAgentFolder } from "../AI/agentConnection.js";
import { AGENT_BUTTON_STYLE } from "./agentWaitingNotice.jsx";
import { getActivePlayerFocus, getActiveWorldDirection, useActiveFeatures } from "../../runtime/gameFeatures.js";
import { logDebugEvent, setDebugLogContext } from "../../runtime/debugLog.js";
import { useFailureReportButton } from "../../runtime/saveDebugLog.js";
import { EVENT_TAG_ENUM } from "../../runtime/eventTags.js";
import { documentsForEvent } from "../../runtime/reportDelivery.js";
import { UNSEEN_EVENTS_CHANGED, unseenEvents } from "../../runtime/unseenEvents.js";
import YourWeek from "./YourWeek.jsx";
import VoteCards from "./voteCard.jsx";
import WhatChanged, { WhileYouWereAway } from "./whatChanged.jsx";
import { runSpaceTime } from "../Space/spaceTimePress.js";
import { pressTime } from "../Live/clock.js";
import { forgetLive, liveSpeed } from "../Live/liveClock.js";
import { LiveButtons, LiveDate, LiveNews, useLiveSpeed } from "../Live/LiveTime.jsx";
// (The presses of the Earth stopped, only fetched by a game with him up there: Space/SpaceTime.jsx.)
const LazySpaceTime = React.lazy(() => import("../Space/SpaceTime.jsx"));
import { awayPageOn, whatChangedOn } from "../../runtime/whatChanged.js";
import { dayThatStops, daysBefore, voteCards } from "../../runtime/votes.js";
import { DUE } from "../../runtime/dueStops.js";
import { withRule } from "../../runtime/rules/builtIn.js";
import { ruleHolds } from "../../runtime/rules/numbers.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { isSceneInProgress } from "../AI/interactiveRewind.js";
const LazyInteractiveTranscript = React.lazy(() => import("./interactive.jsx").then(module => ({ default: module.InteractiveTranscript })));
import { olderLedgerEvents, filterOlderEvents, olderEventPage, uniqueLedgerEvent, projectTimelineHistory, OLDER_EVENT_PAGE_SIZE } from "./olderEventHistory.js";
import { offeredEvent } from "../../runtime/interactiveOffer.js";
import { describeReceiptForPlayer } from "../../runtime/applicationReceipt.js";
import Markdown, { MarkdownStyleInjector } from "./markdown.jsx";
import { isAuthoredEvent } from "../../runtime/translationRules.js";
import { normalizeEventQuote } from "../../runtime/eventQuote.js";
import { playerFacingJumpError } from "./jumpErrorCopy.js";
import { Link } from "./window/Link.jsx";
import { afresh, goTo, standAt, useWayBack } from "./window/trail.js";
import { EscapeCloses, EscapeClosesBeside } from "./useEscape.js";
// (After the window's own, window.css, which it stands on: Link.jsx has asked for that.)
import { usesPhoneForChats } from "./hudDock.js";
import "./eventsWorkspace.css";
import "./timelineLook.css";
import { filedFateLabel, normalizeFiledEvents } from "../../runtime/filedEvents.js";
import { useUnseenEventIds } from "./useUnseenEvents.js";
import { isMainMenuOpen, useMainMenuOpen } from "./libraryBar";
import { getLibraryState, useLibraryState } from "../../runtime/library.js";
import { bundledFlagUrl } from "../../runtime/countryFlags.js";
import {
    applyEventImpactsToWorld,
    normalizeActions,
} from "../../runtime/gameState.js";
import {
    buildFocusContext,
    buildPlaceCatalog,
    deriveEventFocusBounds,
    deriveEventLinks,
    mergeFeatureParts,
    tileGeometryParts,
} from "./eventFocus.js";
import { setWorldStateOverride } from "../Map/useWorldState.js";
import { getUnitById, setUnitsOverride } from "../Map/unitsController.js";
import { getBattlefields, setFrontsOverride } from "../Map/frontsController.js";
import { battlefieldsAsSeen } from "../../runtime/fronts/record.js";
import { foreseenFronts, onForeseenFronts } from "../AI/foreseenFronts.js";
import { strikeBounds, strikesOfEvent } from "../../runtime/strikes.js";
import { replayStrikes } from "../Map/strikeStore.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { primeRuntimeValue } from "../../runtime/runtimeStore.js";
import { keepsPerson } from "../../runtime/person.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { nextMeeting, nextPlan, timeLabel, withPlanDone } from "../../runtime/schedule.js";
import { catchUpDays, catchUpNote, catchUpTold } from "../../runtime/storyDate.js";
import { readPlayerAdvisorMessages } from "../../runtime/gameState.js";
import { CHIEF_ADVISOR_THREAD, advisorMessagesFor } from "../../runtime/advisorThreads.js";
import { MAP_SETTING_KEYS, getMapSettingDefaultOn, useMotionSetting } from "../../runtime/mapSettings.js";
import { formatGameDateReadable, isGameDate, normalizeGameDate } from "../../runtime/gameDates.js";
import { jumpDaysFor, jumpDaysTold, jumpDayStep, jumpTargetDate } from "../../runtime/jumpDates.js";
import {
    MAP_CHANGE_KIND_LABELS,
    SHOW_EVENT_ON_TIMELINE,
    buildLiveTurnRecord,
    captureRevealCarry,
    describeEventMapChanges,
    eventDisclosureKey,
    findTurnIndexOfEvent,
    revealedEventCards,
    findTurnSnapshot,
    resolvePolityName,
    resolveRegionName,
    resolveRevealCarry,
    revealNeedsStaging,
    shownTurnIndex,
    turnRecordId,
} from "./turnReveal.js";
import { prehistoryHasContent } from "../../runtime/scenarioPrehistory.js";
import { SHARED_ROUND_LANDED, inSharedGame, requestFromHost, sharedRoundBase, sharedRoundDays, subscribeSharedGameRole } from "../../multiplayer/client/sharedGameBridge.js";
import { rememberSkipLength, scheduleFrontsPrethink, stopFrontsPrethink } from "../AI/frontPrethink.js";
import { aiOff, playWithoutAi, useAiOff } from "../../runtime/aiSwitch.js";

dayjs.extend(advancedFormat);

// His schedule, for the Timeline's next plan.
const selectSchedule = (world) => world?.schedule ?? null;
const TIMELINE_STYLE_ID = "timeline-ui-style";
// Clamped so the timeline panel and widget always fit phone screens.
const PANEL_WIDTH = "min(26.25rem, calc(100vw - 0.9rem))";

const ensureTimelineStyles = () => {
    if (typeof document === "undefined" || document.getElementById(TIMELINE_STYLE_ID)) {
        return;
    }

    const style = document.createElement("style");
    style.id = TIMELINE_STYLE_ID;
    style.textContent = `
    @keyframes timeline-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }

    .timeline-markdown p {
        margin: 0 0 0.45rem 0;
    }

    .timeline-markdown p:last-child {
        margin-bottom: 0;
    }

    .timeline-markdown strong {
        color: rgba(255,255,255,0.96);
    }

    .timeline-markdown em {
        color: rgba(230,230,233,0.78);
    }

    .timeline-markdown ul,
    .timeline-markdown ol {
        margin: 0.35rem 0 0.45rem 1.1rem;
        padding: 0;
    }

    .timeline-markdown li {
        margin-bottom: 0.18rem;
    }

    .timeline-markdown blockquote {
        border-left: 2px solid rgba(96,165,250,0.55);
        color: rgba(229,229,232,0.68);
        margin: 0.55rem 0;
        padding-left: 0.8rem;
    }

    .timeline-markdown code {
        background: rgba(20,20,23,0.55);
        border-radius: 4px;
        padding: 0.05rem 0.32rem;
    }
    `;
    document.head.appendChild(style);
};

// An event description is written in paragraphs now, and a model that separates
// them with a single newline used to have them glued back into one block:
// CommonMark treats a lone newline as a space. So event bodies and documents go
// through the shared renderer (markdown.jsx) like every other model text:
// remark-breaks makes a lone newline a real break, remark-gfm gets the rest of
// the vocabulary a model reaches for (tables), normalizeMarkdown repairs the
// <br>/<b> tags it writes instead of markdown, and links open in the system
// browser. `bare`: the card keeps its own stylesheet (.timeline-markdown) rather
// than borrowing .oh-md, which is sized for a side panel.
const SpinnerRing = ({ size = 14, tone = "rgba(255,255,255,0.88)" }) => {
    useEffect(() => {
        ensureTimelineStyles();
    }, []);

    return (
        <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ animation: "timeline-spin 0.7s linear infinite" }}
        >
        <circle cx="12" cy="12" r="8" stroke="rgba(255,255,255,0.2)" strokeWidth="2.2" />
        <path d="M12 4a8 8 0 0 1 8 8" stroke={tone} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
    );
};

const CloseIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

// Whose event it is, beside its date. Who was there with him is said under it, by name (EventCard).
// (What he learned himself was said to be "Economy", Basic Fitness and all: it is his life. runtime/science.js breakthroughLead.)
const learnedByHim = (event, person) => person && event?.source === "science" && event.playerRelated === true;
const WhoseEvent = ({ event, person = false }) => {
    if (!event?.life && learnedByHim(event, person)) return <span>Your life</span>;
    if (event?.life === "life" && event.public === true) return <span>Your life · public</span>;
    if (event?.life === "life") return Array.isArray(event.knownBy) && event.knownBy.length ? <span>Your life · private</span> : <span>Your life · only you</span>;
    if (event?.life === "country") return <span>Your country</span>;
    if (event?.life === "world") return <span>World</span>;
    return null;
};

const ChevronDownIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
    </svg>
);

const panelSurface = {
    backgroundColor: "var(--oh-ui-overlay, var(--oh-hud-bg-strong))",
    backdropFilter: "var(--oh-hud-blur)",
    border: "1px solid var(--oh-ui-line, var(--oh-hud-border))",
    borderRadius: "18px",
    boxShadow: "var(--oh-hud-shadow)",
    color: "white",
    fontFamily: "sans-serif",
    overflow: "hidden",
    position: "fixed",
    width: PANEL_WIDTH,
    zIndex: 9998,
};

// The date bar takes the theme's glass, as the menu button and the session
// pill beside it do; the HUD's own glass alone stayed all but the default's
// dark grey under a palette.
const widgetSurface = {
    alignItems: "center",
    backdropFilter: "var(--oh-hud-blur)",
    backgroundColor: "var(--oh-ui-glass-pill, var(--oh-hud-bg-strong))",
    border: "1px solid var(--oh-hud-border)",
    borderRadius: "14px",
    boxShadow: "var(--oh-hud-shadow-soft)",
    color: "white",
    display: "flex",
    fontFamily: "sans-serif",
    gap: "0.25rem",
    height: "3.5rem",
    justifyContent: "center",
    padding: "0 0.5rem",
    position: "fixed",
    width: "min(18rem, calc(100vw - 0.9rem))",
    zIndex: 9999,
};

const buttonStyle = {
    alignItems: "center",
    background: "none",
    border: "none",
    borderRadius: "6px",
    color: "rgba(255,255,255,0.7)",
    cursor: "pointer",
    display: "flex",
    flexShrink: 0,
    fontSize: "1.5rem",
    fontWeight: "900",
    height: "2rem",
    justifyContent: "center",
    lineHeight: 1,
    transition: "all 0.15s ease",
    width: "2rem",
};

const formatDate = (value, pattern = "D MMM YYYY") => {
    if (!value) {
        return "Undated";
    }

    // A game date in any year, BC spelled out ("1 March 218 BC"); dayjs only
    // for values that are not game dates (timestamps).
    const readable = formatGameDateReadable(value, pattern);
    if (readable) return readable;
    const parsed = dayjs(value);
    return parsed.isValid() ? parsed.format(pattern) : String(value);
};

// Where a jump of `days` from `from` lands, as the widget shows it — through
// jumpTargetDate, the rule the jump itself uses, so a part-day skip rounds the
// same way here as there (12 hours is tomorrow). addGameDays alone truncates:
// the custom row read today for a 12-hour skip that landed on tomorrow.
const jumpLandingLabel = (from, days) =>
    formatGameDateReadable(jumpTargetDate(from, days), "D MMM YYYY")
    || dayjs(from).add(jumpDayStep(days), "day").format("D MMM YYYY");

const formatRange = (fromDate, toDate) => {
    if (!fromDate && !toDate) {
        return "No recorded range";
    }

    if (!fromDate) {
        return formatDate(toDate);
    }

    if (!toDate || fromDate === toDate) {
        return formatDate(fromDate);
    }

    // "1 to 7 Jan 2016", "28 Dec 2015 to 1 Jan 2016": what the two share is said once.
    const [year, month] = [/^(-?\d+)-(\d{2})-\d{2}$/.exec(fromDate), /^(-?\d+)-(\d{2})-\d{2}$/.exec(toDate)].map((parts) => parts?.slice(1) ?? []).reduce((a, b) => [a[0] && a[0] === b[0], a[1] === b[1]]);
    const start = year ? formatDate(fromDate, month ? "D" : "D MMM") : formatDate(fromDate);
    return `${start} to ${formatDate(toDate)}`;
};

// A unit an operation names by id only, by the name the map has for it.
const unitNameById = (id) => getUnitById(id)?.name || "";

const collectEventTags = (event, { polityLookup, regionLookup }) => {
    const labels = new Set();

    for (const change of event?.impacts?.polityChanges ?? []) {
        const label = change.name || resolvePolityName(change.code, polityLookup);
        if (label) {
            labels.add(label);
        }
    }

    for (const transfer of event?.impacts?.regionTransfers ?? []) {
        const regionName = resolveRegionName(transfer, regionLookup);
        if (regionName) {
            labels.add(regionName);
        }

        const ownerName = resolvePolityName(transfer.toCode, polityLookup);
        if (ownerName) {
            labels.add(ownerName);
        }
    }

    for (const chat of event?.impacts?.createdChats ?? []) {
        for (const country of chat?.countries ?? []) {
            // A participant is {code, name} once resolved, a bare name before.
            const label = typeof country === "string" ? country : country?.name;
            if (label) {
                labels.add(label);
            }
        }
    }

    return Array.from(labels).slice(0, 8);
};

const buildEventLookup = (events) => new Map((events ?? []).map((event) => [event.id, event]));

let regionBoundsPromise = null;
let countryBoundsPromise = null;

// Bounds for every feature in an archive's overview tile (0/0/0 — the tile the
// game already treats as the complete country/region catalog), keyed by the id
// the events refer to. Rings are kept apart until the merge so an outlying
// island can be told from the mainland and dropped (see mergeFeatureParts).
const loadFeatureBounds = async (archiveUrl, layerName, keyResolvers) => {
    const pmtiles = getPmtilesArchive(archiveUrl);
    const tileData = await pmtiles.getZxy(0, 0, 0);
    if (!tileData?.data) {
        return new Map();
    }

    const tile = await decodeVectorTile(tileData.data);
    const layer = tile.layers[layerName];
    if (!layer) {
        return new Map();
    }

    const extent = layer.extent || 4096;
    const partsByKey = new Map();

    for (let index = 0; index < layer.length; index += 1) {
        const feature = layer.feature(index);
        const props = feature.properties ?? {};
        const key = keyResolvers
        .map((resolver) => resolver(props))
        .find((candidate) => candidate != null && String(candidate).trim() !== "");

        if (!key) {
            continue;
        }

        const parts = tileGeometryParts(feature.loadGeometry(), extent);
        if (parts.length === 0) {
            continue;
        }

        const normalizedKey = String(key);
        const bucket = partsByKey.get(normalizedKey);
        if (bucket) {
            bucket.push(...parts);
        } else {
            partsByKey.set(normalizedKey, parts);
        }
    }

    const boundsLookup = new Map();
    for (const [key, parts] of partsByKey) {
        const bounds = mergeFeatureParts(parts);
        if (bounds) {
            boundsLookup.set(key, bounds);
        }
    }

    return boundsLookup;
};

const loadRegionBounds = async () => {
    if (!regionBoundsPromise) {
        regionBoundsPromise = loadFeatureBounds(
            PMTILES_ARCHIVES.regions,
            "regions",
            [
                (props) => props?.GID_1,
                                                (props) => props?.gid_1,
                                                (props) => props?.HASC_1,
                                                (props) => props?.fid,
            ],
        );
    }

    return regionBoundsPromise;
};

const loadCountryBounds = async () => {
    if (!countryBoundsPromise) {
        countryBoundsPromise = loadFeatureBounds(
            PMTILES_ARCHIVES.countries,
            "countries",
            [
                (props) => props?.GID_0,
                                                 (props) => props?.gid_0,
                                                 (props) => props?.ISO_A3,
                                                 (props) => props?.iso_a3,
            ],
        );
    }

    return countryBoundsPromise;
};

const getMapInstance = (mapRef) => mapRef?.current?.getMap?.() ?? mapRef?.current ?? null;

// Every place an event names is on the Earth. One the player asks to see
// (`asked`: a link, a launch to watch) is seen on its map, so Space is shut if
// it lies over it; the camera following events moves the map and shuts nothing.
const focusMapOnBounds = (mapRef, bounds, { asked = false } = {}) => {
    if (asked && bounds) shutSpace();
    if (bounds && flyFlat({ bounds })) return;
    const map = getMapInstance(mapRef);
    if (!map || !bounds) {
        return;
    }

    let [[west, south], [east, north]] = bounds;

    if (Math.abs(east - west) < 0.35) {
        west -= 0.6;
        east += 0.6;
    }

    if (Math.abs(north - south) < 0.35) {
        south -= 0.45;
        north += 0.45;
    }

    // Padding bigger than the viewport makes fitBounds throw, and 80px is a
    // quarter of a phone screen — scale it down on small canvases.
    const canvas = map.getCanvas?.();
    const shortSide = Math.min(canvas?.clientWidth || 0, canvas?.clientHeight || 0);
    const padding = shortSide > 0 ? Math.max(16, Math.min(80, Math.round(shortSide * 0.12))) : 40;

    map.fitBounds(
        [
            [west, south],
            [east, north],
        ],
        {
            duration: 1800,
            essential: true,
            maxZoom: 6.8,
            padding,
        },
    );
};

// An event that tells of missiles or a bombing run (runtime/strikes.js): the
// map plays them again from here, the camera turned to where they fly.
const StrikePill = ({ onWatch }) => (
    <button type="button" className="oh-events-press oh-tap-row" title="Play this on the map again" onClick={onWatch}>Watch it on the map</button>
);

const filterPlannedActions = (actions) =>
normalizeActions(actions).filter((action) => action.status === "planned");

// Built only for a turn the Events panel shows: the newest, or an older one
// the player turned back to with the header's ‹ ›.
// All three ways a committed skip can reach the timeline (normal, kept,
// and retried) use the same eligibility and exact committed-turn identity.
const checkRecordsForCommittedSkip = result => {
    const lastTurn = result?.world?.simulationHistory?.[0];
    if (!lastTurn || result.generation?.source === "fallback" || lastTurn.source === "fallback" ||
        (typeof lastTurn.recordEffectsApplied === "boolean" ? lastTurn.recordEffectsApplied : lastTurn.recordLines !== 0) || !["jump", "auto"].includes(lastTurn.mode) ||
        !lastTurn.fromDate || lastTurn.fromDate === lastTurn.toDate) return;
    const ids = new Set((lastTurn.eventIds ?? []).map(String));
    const turnEvents = (result.events ?? []).filter(event => ids.has(String(event?.id)));
    void checkSkipForRecords({ events: turnEvents, from: lastTurn.fromDate, to: lastTurn.toDate || lastTurn.date,
        round: lastTurn.round, ordered: hadHisSay(result.world, { from: lastTurn.fromDate, to: lastTurn.toDate, events: turnEvents, orders: lastTurn.plannedActions?.length }) });
};

const buildTurnRecord = ({ entry, index, history, eventLookup, game }) => {
    if (!entry) {
        return null;
    }

    const fallbackStartDate =
    entry.fromDate ||
    history[index + 1]?.toDate ||
    history[index + 1]?.date ||
    game?.startDate ||
    entry.toDate ||
    entry.date;
    const toDate = entry.toDate || entry.date || game?.gameDate || "";
    const fromDate = fallbackStartDate || toDate;
    const events = (entry.eventIds ?? []).map((eventId) => eventLookup.get(eventId)).filter(Boolean);
    const plannedActions = filterPlannedActions(entry.plannedActions || entry.actions);
    const primaryEvent = events.find((event) => String(event.importance).toLowerCase() === "major") || events[0];

    return {
        date: entry.date || toDate,
        eventCount: events.length,
        events,
        fromDate,
        id: turnRecordId(entry, index),
        mode: entry.mode || "jump",
        fallbackReason: entry.fallbackReason || "",
        plannedActions,
        // Only ever non-empty on a fallback turn (see gameplay.js) — the main
        // thing the fallback warning's "Save logging file" button attaches.
        rawResponse: entry.rawResponse || "",
        // Written but kept off the timeline (runtime/filedEvents.js).
        filedEvents: normalizeFiledEvents(entry.filedEvents),
        rangeLabel: formatRange(fromDate, toDate),
        // What the engine dropped or changed of the answer (applicationReceipt.js);
        // only the newest turn keeps its notes.
        receipt: entry.receipt || null,
        round: entry.round || 0,
        latestCommitRound: entry.latestCommitRound ?? entry.round ?? 0,
        sceneAppendCount: entry.sceneAppendCount || 0,
        source: entry.source || "ai",
        summary: entry.summary || "",
        title:
        primaryEvent?.title ||
        (plannedActions[0]?.title ? `Turn centered on ${plannedActions[0].title}` : `Round ${entry.round || Math.max(1, (game?.round || 1) - index)}`),
        toDate,
    };
};

// A copy, because this is the running game's own world and
// applyEventImpactsToWorld is handed a snapshot everywhere else.
const cloneWorldForStaging = (world) => {
    if (!world || typeof world !== "object") return null;
    try {
        return typeof structuredClone === "function" ? structuredClone(world) : JSON.parse(JSON.stringify(world));
    } catch {
        return null;
    }
};

// Where an event is about, as names that fly the map there (eventFocus.js
// deriveEventLinks). One glyph per kind, the same family as the map's own; a
// town or a province needs none. A name is only ever a place the event named
// with its kind, something its operations changed or a polity its structured
// fields name: a word in its text that happens to be a place's name is not one.
const LINK_GLYPHS = { polity: "⚑", unit: "⛊", structure: "▣", sea: "≈" };

const EventLinkGlyph = ({ kind, flagUrl }) => {
    const [failedUrl, setFailedUrl] = useState(null);
    const src = flagUrl ? bundledFlagUrl(flagUrl) : null;
    return src && failedUrl !== src
        ? <img className="oh-events-polity-flag" src={src} alt="" aria-hidden="true" onError={() => setFailedUrl(src)} />
        : LINK_GLYPHS[kind] ? <span aria-hidden="true">{LINK_GLYPHS[kind]}</span> : null;
};

const LinkPill = ({ link, onFocus, flagUrl }) => (
    <button type="button" className="oh-tap-row oh-events-link" title={`Show ${link.label} on the map`} onClick={() => onFocus?.(link.bounds)}>
    <EventLinkGlyph kind={link.kind} flagUrl={flagUrl} />
    <span data-no-translate>{link.label}</span>
    </button>
);
// The people an event names, in its own fields: each leads to their page where the game keeps one (window/spots.js).
const EventPeople = ({ names }) => names.map((name, index) => <React.Fragment key={name}>{index > 0 ? ", " : ""}<Link to={{ kind: "person", name }}>{name}</Link></React.Fragment>);

// A document that came with an event: its heading, and the text itself on a
// click. Published ones say so; a paper only the player's government holds says
// that instead.
const EventDocument = ({ report }) => {
    const [open, setOpen] = useState(false);
    return (
        <div className="oh-events-paper">
        <button type="button" className="oh-events-fold oh-tap-row" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span data-no-translate>{report.title}</span>
        <em>{report.visibleTo === null ? "Published" : "Our government's"}{report.dateline ? ` · ${report.dateline}` : ""}</em>
        </button>
        {/* Model-written like the description above it, and it is here that
            line structure matters most: a dateline, a salutation, numbered
            articles. */}
        {open && (
            <Markdown bare className="timeline-markdown">
            {report.body}
            </Markdown>
        )}
        </div>
    );
};

// openMapChanges/onToggleMapChanges let the panel hold the disclosure instead of
// the card. Left out, the card keeps its own.
// What became of an event the engine kept off the timeline, in the player's
// words (runtime/filedEvents.js): the fate, then why.
const FiledNote = ({ fate, note }) => (
    <div className="oh-events-filed-note">
    <strong>{filedFateLabel(fate)}</strong>
    {note ? <span> · {note}</span> : null}
    </div>
);

const EventQuotation = ({ quote, compact = false }) => {
    const entry = normalizeEventQuote(quote);
    if (!entry) return null;
    return (
        <div data-event-quotation="true" data-compact={compact || undefined}>
        <div>“{entry.text}”</div>
        {(entry.speaker || entry.role) && <div>{entry.speaker ? <Link to={{ kind: "person", name: entry.speaker }}>{entry.speaker}</Link> : null}{entry.speaker && entry.role ? ", " : ""}{entry.role}</div>}
        </div>
    );
};

// The events a finished turn's writer produced but the engine kept off the
// timeline. Folded under the cards, greyed, so a card watched arriving during
// the skip does not simply vanish when the turn lands.
const FiledEventsSection = ({ events }) => {
    const [open, setOpen] = useState(false);
    if (!events.length) return null;
    return (
        <div className="oh-events-filed">
        <button type="button" className="oh-events-fold oh-tap-row" aria-expanded={open} onClick={() => setOpen((value) => !value)} title="Events the AI wrote for this skip that the game kept off the timeline">
        <span>{events.length} event{events.length === 1 ? "" : "s"} kept off the timeline</span>
        </button>
        {open && events.map((event) => (
            <div key={`filed-${event.title}`} className="oh-events-card" data-filed="true">
            <FiledNote fate={event.fate} note={event.note} />
            <div className="oh-events-card-content">
            {event.date && <div className="oh-events-card-meta"><time className="oh-events-card-date">{formatDate(event.date)}</time></div>}
            {/* The AI wrote these in the player's language: the interface translator leaves them alone. */}
            <h3 className="oh-events-card-title" data-no-translate>{event.title}</h3>
            {event.description && <p data-no-translate>{event.description}</p>}
            <div data-no-translate><EventQuotation quote={event.quote} compact /></div>
            </div>
            </div>
        ))}
        </div>
    );
};

const EventCard = ({ event, footer = null, lookups, openMapChanges = null, onToggleMapChanges = null, compact = false, forceOpen = false }) => {
    const [compactOpen, setCompactOpen] = useState(false);
    const collapsed = compact && !compactOpen && !forceOpen && !footer;
    // The model's category tags, then what the event is about: links the map
    // can fly to when the card has them, the participants it names otherwise.
    const links = useMemo(
        () => (typeof lookups?.eventLinks === "function" ? lookups.eventLinks(event) : null),
        [event, lookups],
    );
    const person = useRuntimeState("world", keepsPerson);
    const tags = [...(Array.isArray(event.tags) && !learnedByHim(event, person) ? event.tags : []), ...(links ? [] : collectEventTags(event, lookups))];
    const documents = useMemo(
        () => (typeof lookups?.eventDocuments === "function" ? lookups.eventDocuments(event) : []),
        [event, lookups],
    );
    const struck = typeof lookups?.eventStrikes === "function" ? lookups.eventStrikes(event).length > 0 : false;
    const mapChanges = describeEventMapChanges(event, lookups);
    const mapChangeCount = mapChanges.length;
    const [ownMapChanges, setOwnMapChanges] = useState(false);
    const heldAbove = typeof onToggleMapChanges === "function";
    const showMapChanges = heldAbove ? Boolean(openMapChanges) : ownMapChanges;
    const toggleMapChanges = () => (heldAbove ? onToggleMapChanges() : setOwnMapChanges((open) => !open));
    // The AI writes its events in the player's language: the interface
    // translator leaves them alone. A scenario's own events are content, and
    // are translated (runtime/translator.js).
    const written = isAuthoredEvent(event) ? undefined : "";
    // A streamed card the engine's own checks will keep off the timeline, marked
    // while the model is still writing (AI/gameplay.js markStreamedEvents).
    const filed = event.filed && typeof event.filed === "object" ? event.filed : null;
    const there = event.life === "life" && Array.isArray(event.knownBy) ? event.knownBy : [];
    // A name on it leads away: Back comes back to it (window/trail.js).
    const here = () => standAt({ screen: "events", event: event.id, said: "Events" });
    // (Read in space, the map of the Earth doesn't go there by itself: nothing but his press takes him off the map he is on.)
    const place = collapsed ? null : lookups?.eventPlace?.(event);

    return (
        <article className="oh-events-card" data-filed={Boolean(filed)} data-whose={event.life || undefined} onClickCapture={here}>
        {filed && <FiledNote fate={filed.fate} note={filed.note} />}
        <div className="oh-events-card-content">
        <div className="oh-events-card-meta">
        <time className="oh-events-card-date">{formatDate(event.date)}</time>
        <WhoseEvent event={event} person={person} />
        {tags.length > 0 && <span className="oh-events-card-tags">{tags.map((tag, index) => <React.Fragment key={`${event.id}-${tag}`}>{index > 0 ? ", " : ""}<span>{tag}</span></React.Fragment>)}</span>}
        {event.source === "fallback" && <span className="oh-win-badge">Fallback</span>}
        {event.politicalOutcomeIncomplete === true && <span className="oh-win-badge">Political outcome incomplete</span>}
        {event.fiscalEffectIncomplete === true && <span className="oh-win-badge">Fiscal outcome incomplete</span>}
        </div>
        <h3 className="oh-events-card-title" data-no-translate={written}>{event.title}</h3>

        {compact && !forceOpen && !footer && <button type="button" className="oh-events-read-toggle oh-tap-row" aria-expanded={!collapsed} onClick={() => setCompactOpen(value => !value)}>{collapsed ? "Show details" : "Hide details"}</button>}
        {!collapsed && <div className="oh-events-prose">
        {event.politicalOutcomeIncomplete === true && <p>Some political changes in this report were not recorded. The current Political World records take precedence.</p>}
        {event.politicalOutcomeIncomplete === true && <RecordOfficeChange countries={Array.isArray(event.concerns) ? event.concerns : []} date={event.date} />}
        {event.description && (
            <Markdown bare className="timeline-markdown" written={written !== undefined}>
            {event.description}
            </Markdown>
        )}
        <EventQuotation quote={event.quote} />

        {documents.length > 0 && (
            <div className="oh-events-papers">
            {documents.map((report) => <EventDocument key={report.id} report={report} />)}
            </div>
        )}

        {event.kind === "interactive" && <React.Suspense fallback={null}><LazyInteractiveTranscript event={event} sourceEvent={lookups?.sourceEvent?.(event.interactiveTranscript?.sourceEventId)} onOpenSource={lookups?.openSourceEvent} /></React.Suspense>}
        {footer}
        </div>}
        {!collapsed && (place || there.length > 0 || links?.length > 0 || struck || mapChangeCount > 0) && (
            <div className="oh-events-leads">
            {there.length > 0 && <div><span>Who was there</span><div><EventPeople names={there} /></div></div>}
            {links?.length > 0 && <div><span>Where</span><div>{links.map((link) => (
                <LinkPill key={`${event.id}-link-${link.kind}-${link.label}`} link={link} onFocus={lookups?.focusLink} flagUrl={lookups?.eventFlag?.(link)} />
            ))}</div></div>}
            {place && <div><span>On the Earth</span><div><button type="button" className="oh-events-press oh-tap-row" onClick={() => lookups.focusLink(place)}>Go there</button></div></div>}
            {(struck || mapChangeCount > 0) && <div><span>On the map</span><div>
                {mapChangeCount > 0 && <button type="button" className="oh-events-press oh-tap-row" aria-expanded={showMapChanges} onClick={toggleMapChanges}>{mapChangeCount} map change{mapChangeCount === 1 ? "" : "s"}</button>}
                {struck && <StrikePill onWatch={() => lookups?.watchStrikes?.(event)} />}
            </div></div>}
            {showMapChanges && mapChanges.length > 0 && (
                <div className="oh-events-impact">
                {mapChanges.map((change, index) => (
                    <div key={`${event.id}-change-${index}`}><span>{MAP_CHANGE_KIND_LABELS[change.kind] || change.kind}</span><span>{change.text}</span></div>
                ))}
                </div>
            )}
            </div>
        )}
        </div>
        </article>
    );
};

// Opens the standalone interactive event panel (main.jsx listens): on the offer, or on
// the scene in progress.
const openInteractiveEvent = () => window.dispatchEvent(new Event("oh:open-interactive-event"));

// On the card of the event a time skip offered as an interactive event
// (runtime/interactiveOffer.js): play the moment out, or let it pass. Neither
// button spends a request; playing it out opens the panel that does.
const InteractiveOfferStrip = () => {
    const [passing, setPassing] = useState(false);
    const letPass = async () => {
        if (passing) return;
        setPassing(true);
        try {
            await declineInteractiveOffer();
        } catch (error) {
            console.warn("[interactive] the offer could not be let pass.", error);
        } finally {
            setPassing(false);
        }
    };
    return (
        <div className="oh-events-offer">
            <div>
                <b>Interactive event</b>
                <p>Play this moment out as a scene: you make the moves, and how it ends goes into the record.</p>
            </div>
            <button type="button" className="oh-events-press oh-tap-row" data-strong="" onClick={openInteractiveEvent}>Play it out</button>
            <button type="button" className="oh-events-press oh-tap-row" onClick={letPass} disabled={passing} title="Let the moment pass as it happened — free">{passing ? "Letting it pass…" : "Let it pass"}</button>
        </div>
    );
};

// What the engine did not take, or changed, of the skip's answer
// (runtime/applicationReceipt.js): a capture an event narrated that never
// reached the map, an event kept off the timeline. The next skip's prompt reads
// the same record; here it is folded away under the turn, and costs nothing.
// Each note is its player sentence (runtime/receiptPlayerNotes.js), which the
// language packs translate, under the name of the event it concerns, which
// they leave be. A note without one (from before those sentences, or one that
// only the AI has a use for) stands apart, folded away, and untranslated.
const EngineChangesNote = ({ receipt }) => {
    const [open, setOpen] = useState(false);
    const life = useActiveFeatures()?.personalScreens?.lifeFocus === true;
    const summary = useMemo(() => describeReceiptForPlayer(receipt, { life }), [receipt, life]);
    if (!summary) return null;
    const mine = summary.groups.map((group) => ({ ...group, notes: group.notes.filter((note) => !note.engine) })).filter((group) => group.notes.length > 0);
    const raw = summary.groups.flatMap((group) => group.notes.filter((note) => note.engine));
    return (
        <div className="oh-events-filed">
        <button type="button" className="oh-events-fold oh-tap-row" aria-expanded={open} onClick={() => setOpen((value) => !value)} title="Why something an event describes may be missing from the map or the timeline">
        <span>{summary.count === 1 ? "What the game changed: 1 note" : `What the game changed: ${summary.count} notes`}</span>
        </button>
        {open && (
            <div className="oh-events-notes">
            <p>{"What the game left out of the AI's answer, or changed, before it reached the map and the timeline."}</p>
            {mine.map((group) => (
                <div key={group.kind}>
                <b>{group.title}</b>
                <ul>
                {group.notes.map((note, index) => (
                    <li key={`${group.kind}-${index}`}>
                    {note.event && <div data-no-translate>{note.event}</div>}
                    <div>{note.text}</div>
                    </li>
                ))}
                </ul>
                </div>
            ))}
            {/* Those with no words for him: as the next time skip's AI is told them. */}
            {raw.length > 0 && (
                <details>
                <summary>{raw.length === 1 ? "1 note to the AI, as it's written" : `${raw.length} notes to the AI, as they're written`}</summary>
                <ul>{raw.map((note, index) => <li key={index} data-no-translate>{note.text}</li>)}</ul>
                </details>
            )}
            {summary.omitted > 0 && (
                <p>{summary.omitted === 1 ? "1 more note was left out for length." : `${summary.omitted} more notes were left out for length.`}</p>
            )}
            </div>
        )}
        </div>
    );
};

const EmptyPanelState = ({ text }) => <p className="oh-events-empty">{text}</p>;

const PanelChrome = ({
    children,
    eyebrow,
    isOpen,
    subtitle,
    title,
    topOffset,
    onClose,
    eventMode = null,
    eventToolbar = null,
    // The events' own Back, { go, said }, where he came to them by a name (window/trail.js).
    back = null,
}) => {
    const hasHeaderText = Boolean(eyebrow || title || subtitle);
    // The choices of a skip have the look of the other windows in a game played as one person (timelineLook.css), as Settings do.
    const oneLook = useRuntimeState("world", usesPhoneForChats) && !eventMode;

    return (
        <div
        className={eventMode ? "oh-events-workspace oh-win" : oneLook ? "oh-timeline oh-win" : undefined}
        data-reading-mode={eventMode || undefined}
        data-oh-beside={eventMode ? "" : undefined}
        data-open={eventMode || oneLook ? isOpen : undefined}
        inert={!isOpen ? true : undefined}
        style={{
            ...panelSurface,
            bottom: isOpen ? `calc(4.9rem + var(--oh-bars-up, 0px) + ${SAFE_BOTTOM})` : "-34rem",
            display: "flex",
            flexDirection: "column",
            // Match the Actions/Chat panels: on short laptop screens the sliver
            // calc(100vh - 33rem) collapsed to the 10rem floor, so grow to at
            // least 30rem while still capping at calc(100vh - 9rem) to fit. (The
            // min() already caps height, so no separate maxHeight is needed.)
            // The choices of a skip are as tall as they are, up to the whole screen: at 30rem two of them showed without scrolling (B-550).
            ...(eventMode ? { height: `min(calc(${APP_HEIGHT} - 9rem - var(--oh-bars-up, 0px)), max(calc(${APP_HEIGHT} - 33rem), 30rem))` } : { maxHeight: `calc(${APP_HEIGHT} - 9rem - 1.6 * var(--oh-bars-up, 0px))` }),
            left: `calc(0.5rem + ${SAFE_LEFT})`,
            maxWidth: `calc(100vw - 1rem - ${SAFE_LEFT} - ${SAFE_RIGHT})`,
            minHeight: "10rem",
            opacity: isOpen ? 1 : 0,
            pointerEvents: isOpen ? "auto" : "none",
            transition: "bottom 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.35s ease",
        }}
        >
        {eventMode || oneLook ? (
            <header className="oh-events-heading">
            {back && <button type="button" className="oh-win-back" aria-label="Back" onClick={back.go}><span aria-hidden="true">‹ </span><span data-no-translate>{back.said}</span></button>}
            <h2>{title}</h2>
            {subtitle}
            <button type="button" className="oh-win-close" aria-label="Close panel" onClick={onClose}>✕</button>
            </header>
        ) : (
        <div
        style={{
            borderBottom: hasHeaderText ? "1px solid var(--oh-ui-line, rgba(255,255,255,0.07))" : "none",
            flexShrink: 0,
            padding: hasHeaderText ? "1rem 1.25rem 0.75rem" : "0.7rem 0.75rem 0",
        }}
        >
        <div style={{ alignItems: "center", display: "flex", justifyContent: hasHeaderText ? "space-between" : "flex-end" }}>
        {hasHeaderText && (
            <div style={{ minWidth: 0 }}>
            {eyebrow && (
                <div style={{ color: "rgba(147,197,253,0.75)", fontSize: "0.64rem", fontWeight: 700, letterSpacing: "0.14em", marginBottom: "0.12rem", textTransform: "uppercase" }}>
                {eyebrow}
                </div>
            )}
            {title && (
                <div style={{ color: "rgba(255,255,255,0.96)", fontSize: "1rem", fontWeight: 700 }}>
                {title}
                </div>
            )}
            {subtitle && (
                <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.75rem", lineHeight: "1.45", marginTop: "0.12rem" }}>
                {subtitle}
                </div>
            )}
            </div>
        )}
        <button
        type="button"
        className="oh-tap"
        onClick={onClose}
        style={{
            background: "none",
            border: "none",
            borderRadius: "6px",
            color: "rgba(255,255,255,0.5)",
            cursor: "pointer",
            display: "flex",
            fontSize: "1.1rem",
            lineHeight: 1,
            padding: "0.15rem 0.3rem",
            transition: "all 0.15s ease",
        }}
        onMouseEnter={(event) => {
            event.currentTarget.style.background = "rgba(255,255,255,0.08)";
            event.currentTarget.style.color = "white";
        }}
        onMouseLeave={(event) => {
            event.currentTarget.style.background = "none";
            event.currentTarget.style.color = "rgba(255,255,255,0.5)";
        }}
        aria-label="Close panel"
        >
        <CloseIcon />
        </button>
        </div>
        </div>
        )}

        {isOpen && !eventMode && onClose && <EscapeCloses onClose={onClose} />}
        {isOpen && eventMode && onClose && <EscapeClosesBeside onClose={onClose} />}
        {eventToolbar}
        <div className={eventMode ? "oh-events-scroll" : undefined} data-events-scroll={eventMode ? "" : undefined} style={{ display: "flex", flex: eventMode ? 1 : "1 1 auto", flexDirection: "column", gap: "0.85rem", minHeight: 0, overflowY: "auto", padding: "0.95rem 1.25rem 1.25rem", scrollbarWidth: "none" }}>
        {children}
        </div>
        </div>
    );
};

const hasSkipped = (game) => Number(game?.round) > 1;
// What today has cost and what the last skip really sent, under the skip buttons
// (AI/requestBudget.js). A player on a free key has a few hundred requests a
// day and, until this line, no way to see them going.
const RequestsTodayCaption = () => {
    // (A game with no skip of its own yet says nothing of one: the count was another game's, BUGS.md B-475.)
    const skipped = useRuntimeState("game", hasSkipped);
    const [day, setDay] = useState(() => requestDay());
    useEffect(() => {
        const refresh = () => setDay(requestDay());
        window.addEventListener("ai:request-budget", refresh);
        const timer = setInterval(refresh, 60000);
        return () => {
            window.removeEventListener("ai:request-budget", refresh);
            clearInterval(timer);
        };
    }, []);
    // Counted as the answers come in, never worked out beforehand: the skip itself, and what it asks for once it is written
    // (posts, records, the history). "A skip uses 1 request" stood here, and three were sent (BUGS.md B-191).
    const { used = 0, after = 0 } = day.lastJump ?? {}, sent = used + after;
    // With no request limit there is no allowance to run short of.
    const nearlyOut = !day.noLimit && day.left <= Math.max(3, Math.ceil(day.limit * 0.1));
    return (
        <div
        title="Counted on this device since midnight Pacific time. Change what the game spends in Settings → AI → AI requests."
        className="oh-tl-note oh-tl-count"
        style={{ color: nearlyOut ? "#fbbf24" : "rgba(255,255,255,0.42)", fontSize: "0.68rem", lineHeight: 1.45, marginTop: "0.45rem", textAlign: "center", width: "12.5rem" }}
        >
            {day.noLimit
                ? <><span data-no-translate>{day.used}</span> AI requests used today</>
                : <><span data-no-translate>{day.used}</span> of <span data-no-translate>{day.limit}</span> AI requests used today</>}
            {skipped && sent > 0 && <>
                <br />
                {/* Whole lines, one string each, so a language pack translates the sentence and not its pieces (docs/i18n.md). */}
                <span>{sent === 1 ? "the last skip sent 1" : `the last skip sent ${sent}`}</span>
                {after > 0 && <><br /><span>{`${used} for the skip, ${after} for what follows it`}</span></>}
            </>}
        </div>
    );
};

// (A skip further down the list asks at the top of it: brought to where he can see it, or his press seems to do nothing.)
const bringIntoView = (node) => node?.scrollIntoView?.({ block: "nearest" });

// Whether time stops by itself for what falls due (runtime/dueStops.js), a skip as much as time that runs: the rule on the Rules & AI page, here as a switch.
const selectBuiltIn = (world) => world?.builtInRules ?? "";
const DueSwitch = ({ disabled }) => {
    const builtInRules = useRuntimeState("world", selectBuiltIn), on = ruleHolds({ builtInRules }, DUE);
    return <label className="oh-tap-row oh-tl-note" style={{ alignItems: "center", color: "#e4e4e7", cursor: disabled ? "default" : "pointer", display: "flex", fontSize: "0.74rem", gap: "0.5rem", lineHeight: 1.35, marginTop: "0.6rem", width: "12.5rem" }}>
        <input type="checkbox" checked={on} disabled={disabled} onChange={() => void mutateWorldState((world) => ({ ...world, builtInRules: withRule(world, DUE, on ? "" : null) })).catch(() => { /* left as it was */ })} />
        <span>Stop when something of yours falls due</span>
    </label>;
};

const JumpNode = ({ isLoading, opt, onJump }) => {
    const [hovered, setHovered] = useState(false);

    return (
        <button
        type="button"
        className="oh-tap-row oh-tl-step oh-tl-skip"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => {
            if (isLoading) {
                return;
            }

            onJump(opt.days);
        }}
        style={{
            background: hovered ? "var(--oh-ui-hover, rgba(255,255,255,0.1))" : "var(--oh-ui-overlay-card, rgba(255,255,255,0.05))",
            border: hovered ? "1px solid var(--oh-ui-accent, rgba(255,255,255,0.28))" : "1px solid var(--oh-ui-line, rgba(255,255,255,0.18))",
            borderRadius: "10px",
            color: "white",
            cursor: "pointer",
            opacity: isLoading ? 0.7 : 1,
            outline: "none",
            padding: "0.38rem 0",
            textAlign: "center",
            transition: "all 0.12s ease",
            width: "12.5rem",
        }}
        >
        <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>{opt.sublabel}</div>
        <div style={{ color: "#e4e4e7", fontSize: "0.7rem" }}>
        {opt.label}
        </div>
        </button>
    );
};

// What the open request is doing, in the words the row shows under the phase
// (AI/requestActivity.js names the three states).
const REQUEST_ACTIVITY_TEXTS = {
    waiting: "Waiting for the model to answer…",
    thinking: "The model is thinking…",
    writing: "The model is writing its answer…",
    // In the Agent queue (ADR 0008): nothing happens until the player answers.
    agent: "Waiting for your Agent. Type /answer in your Claude Code, Codex, OpenCode or Antigravity CLI, opened in the Agent folder.",
};
// Added once the request has been open a minute: by then a player who does not
// know a thinking model can take ten is reaching for Cancel.
const REQUEST_STILL_OPEN_TEXT = "Still working: a slow model can take several minutes. The request is still open.";

// What the row adds to the phase's name: how long the skip has run, and what
// its open request is doing. Both are read off the clock, so they are state the
// row's own timer refreshes, never values worked out while rendering.
const readSkipProgress = (startedAt) => ({
    elapsed: startedAt ? formatElapsedClock(Date.now() - startedAt) : "",
    request: requestActivity.current(),
});

// What the skip is doing, and the way out. The same row in both panels, so
// switching between them does not look like two different states of the game.
//
// A skip is mostly one long request, and a spinner beside an unchanging line
// reads as a hung one: players cancelled skips that were minutes from landing.
// So the row also counts the time since the skip began (`startedAt`, held by
// the widget: the row is mounted afresh whenever the player changes panel) and
// says, on a second line, what the open request is doing. The second line is
// absent while the skip is doing its own work between requests.
//
// The clock ticks in here, once a second and whenever the request changes
// state, so the panel around the row is not rendered again for it.
const SkipProgressRow = ({ label, onCancel, startedAt = 0 }) => {
    const [progress, setProgress] = useState(() => readSkipProgress(startedAt));
    useEffect(() => {
        const refresh = () => setProgress(readSkipProgress(startedAt));
        const timer = setInterval(refresh, 1000);
        const stopListening = requestActivity.subscribe(refresh);
        return () => {
            clearInterval(timer);
            stopListening();
        };
    }, [startedAt]);
    const activity = progress.request ? REQUEST_ACTIVITY_TEXTS[progress.request.state] : "";

    return (
        <div
        style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "12px",
            color: "rgba(255,255,255,0.75)",
            display: "flex",
            flexDirection: "column",
            fontSize: "0.76rem",
            gap: "0.4rem",
            padding: "0.68rem 0.8rem",
        }}
        >
        {/* The label may wrap and the clock and Cancel may not: on a phone the
            row is under 280 px wide, and Cancel must stay on it. */}
        <div style={{ alignItems: "center", display: "flex", gap: "0.55rem", justifyContent: "center" }}>
        <span style={{ display: "flex", flexShrink: 0 }}><SpinnerRing size={15} /></span>
        <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{label || "Simulating…"}</span>
        {/* Its own element: a number that changes every second is never text to translate. */}
        {progress.elapsed && (
            <span data-no-translate style={{ color: "rgba(255,255,255,0.5)", flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>
            {progress.elapsed}
            </span>
        )}
        {onCancel && (
            <button
            type="button"
            className="oh-tap-row"
            onClick={onCancel}
            style={{
                background: "rgba(220,38,38,0.18)",
                border: "1px solid rgba(248,113,113,0.5)",
                borderRadius: "8px",
                color: "#fecaca",
                cursor: "pointer",
                flexShrink: 0,
                fontSize: "0.74rem",
                fontWeight: 600,
                marginLeft: "0.2rem",
                padding: "0.28rem 0.7rem",
                whiteSpace: "nowrap",
            }}
            >
            Cancel
            </button>
        )}
        </div>
        {/* Each sentence in an element of its own, so each is looked up whole
            in the player's language. */}
        {activity && (
            <div style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.72rem", lineHeight: 1.45, textAlign: "center" }}>
            <span>{activity}</span>
            {progress.request.stillWorking && <> <span>{REQUEST_STILL_OPEN_TEXT}</span></>}
            {progress.request.state === REQUEST_AGENT && (
                <div style={{ marginTop: "0.35rem" }}>
                <button
                type="button"
                className="oh-tap-row"
                onClick={() => { void openAgentFolder(); }}
                style={{
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    borderRadius: "8px",
                    color: "white",
                    cursor: "pointer",
                    fontSize: "0.72rem",
                    padding: "0.26rem 0.7rem",
                }}
                >
                Open the Agent folder
                </button>
                {/* The rest of this skip goes to the next entry: the player's click, never a time-out. */}
                {agentHasEntryBelow() && (
                    <button
                    type="button"
                    className="oh-tap-row"
                    onClick={() => agentClient.passOn(["skip"])}
                    style={{ ...AGENT_BUTTON_STYLE, marginLeft: "0.4rem" }}
                    >
                    Use API key
                    </button>
                )}
                </div>
            )}
            </div>
        )}
        </div>
    );
};

// A HELD turn, not a failed one: generated, NOT written, waiting on the
// player (AI/simulationStatus.js HELD_TURN). Amber rather than red for that
// reason, and worded so the player knows their turn still exists. Retry
// re-runs only what failed, so the minutes already spent on the rest are not
// spent again. What each kind says:
//   segment  one segment of a split jump did not come back; the segments
//            before it are in hand and the game is still on its old date
//   board    the Projects & Operations board could not be brought in step
//            with the events; Retry is seconds, where the events were minutes
//   checks   a check that moves the map with the events (units, ground,
//            structures, the timeline, the board, the agents' reports) did not
//            come back. Before this the turn landed anyway with none of that
//            done and said nothing. Continue takes it that way on purpose.
const HELD_NOTICE = Object.freeze({
    [HELD_TURN.segment]: {
        retry: "Try that part again",
        retrying: "Trying that part again…",
        showProgress: true,
        stillFailing: "that part still did not come back. Trying again may help if it was only for a moment; otherwise undo the turn and run it again, perhaps as a shorter skip.",
    },
    [HELD_TURN.board]: {
        retry: "Retry the board",
        retrying: "Retrying the board…",
        stillFailing: "the board still did not update. Retrying again may help if the problem was temporary; otherwise discard the turn and run it again.",
    },
    [HELD_TURN.checks]: {
        retry: "Retry the checks",
        retrying: "Retrying the checks…",
        showProgress: true,
        canContinue: true,
        stillFailing: "the checks still did not come back. Retrying again may help if the model is only busy; otherwise continue without them, or discard the turn.",
    },
    // Settings, AI: "Stop when my events fail" (AI/playerTurnFailures.js).
    [HELD_TURN.events]: {
        retry: "Retry the failed events",
        retrying: "Retrying the failed events…",
        showProgress: true,
        playerEvents: true,
        stillFailing: "some of your events still failed. Retry them again, retry the whole skip, or keep it and move on.",
    },
});

// The turn already held for the open campaign, as its notice. The widget is
// mounted afresh for each campaign, and a turn held in this one outlives a
// visit to another: its notice is put back from the hold itself
// (AI/simulationStatus.js), with the message it was held with when the hold
// kept one, else said again from what the hold carries.
const heldTurnMessage = (kind, hold) => {
    if (hold.message) return hold.message;
    if (kind === HELD_TURN.segment) return "Part of this time skip failed.";
    if (kind === HELD_TURN.board) return "The Projects & Operations board did not update.";
    if (kind === HELD_TURN.events) return describePlayerTurnFailures(hold.failures);
    return checksHeldError(hold.state?.checks?.failures?.()).message;
};
const heldTurnOnOpen = () => {
    for (const kind of Object.values(HELD_TURN)) {
        const hold = getHeldTurn(kind);
        if (hold) return { kind, message: heldTurnMessage(kind, hold), failures: hold.failures ?? null, retries: 0 };
    }
    return null;
};

// What failed, for a turn held on the player's events: each refused event with
// why, and each order that got no outcome.
const HeldFailureList = ({ failures }) => {
    const events = failures?.events ?? [];
    const orders = failures?.orders ?? [];
    if (!events.length && !orders.length) return null;
    return (
        <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
        {events.map((event) => (
            <li key={`event-${event.title}`}>
            <span data-no-translate style={{ fontWeight: 600 }}>{event.title}</span>
            <span style={{ color: "rgba(253,230,138,0.72)" }}> — {event.reason}</span>
            </li>
        ))}
        {orders.map((order) => (
            <li key={`order-${order.id}`}>
            <span style={{ fontWeight: 600 }}>Order: {order.title}</span>
            <span style={{ color: "rgba(253,230,138,0.72)" }}> — not carried out</span>
            </li>
        ))}
        </ul>
    );
};

const heldButtonStyle = (primary, busy) => ({
    background: primary ? "rgba(251,191,36,0.18)" : "rgba(255,255,255,0.06)",
    border: primary ? "1px solid rgba(251,191,36,0.4)" : "1px solid rgba(255,255,255,0.16)",
    borderRadius: "12px",
    color: primary ? "#fde68a" : "rgba(255,255,255,0.72)",
    cursor: busy ? "default" : "pointer",
    flex: 1,
    fontSize: "0.76rem",
    opacity: busy ? 0.6 : 1,
    padding: "0.5rem 0.7rem",
});

const HeldTurnNotice = ({ held, isRetrying, progressLabel, onRetry, onDiscard, onCancel = null, onRetryWholeSkip = null }) => {
    const notice = HELD_NOTICE[held.kind];
    if (!notice) return null;
    return (
        <div
        style={{
            background: "rgba(120,53,15,0.28)",
            border: "1px solid rgba(251,191,36,0.35)",
            borderRadius: "16px",
            color: "#fde68a",
            display: "flex",
            flexDirection: "column",
            fontSize: "0.76rem",
            gap: "0.7rem",
            lineHeight: "1.5",
            padding: "0.85rem 0.9rem",
        }}
        >
        <div>{held.message}</div>
        {notice.playerEvents && <HeldFailureList failures={held.failures} />}
        {/* A failed retry otherwise re-renders the identical message, so the
            button reads as dead even though it ran. Say plainly that it was
            tried and did not work. */}
        {held.retries > 0 && !isRetrying && (
            <div style={{ color: "rgba(253,230,138,0.68)", fontSize: "0.72rem" }}>
            Tried {held.retries === 1 ? "once" : `${held.retries} times`} — {notice.stillFailing}
            </div>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <button type="button" className="oh-tap-row" disabled={isRetrying} onClick={() => onRetry()} style={heldButtonStyle(true, isRetrying)}>
            {isRetrying ? ((notice.showProgress && progressLabel) || notice.retrying) : notice.retry}
            </button>
            {notice.canContinue && (
                <button type="button" className="oh-tap-row" disabled={isRetrying} onClick={() => onRetry({ withoutFailedChecks: true })} style={heldButtonStyle(false, isRetrying)}>
                Continue without them
                </button>
            )}
            {notice.playerEvents && (
                <>
                <button type="button" className="oh-tap-row" disabled={isRetrying || typeof onRetryWholeSkip !== "function"} onClick={() => onRetryWholeSkip?.()} style={heldButtonStyle(false, isRetrying)}>
                Retry the whole skip
                </button>
                <button type="button" className="oh-tap-row" disabled={isRetrying} onClick={() => onRetry({ keep: true })} style={heldButtonStyle(false, isRetrying)}>
                Keep it and move on
                </button>
                </>
            )}
            {/* While a retry runs, Cancel stands where Discard was: a retry on a
                slow model can take minutes, and a cancelled one leaves the turn
                held (simulationStatus.js attemptHeldTurn). */}
            {isRetrying && typeof onCancel === "function" ? (
                <button type="button" className="oh-tap-row" onClick={onCancel} style={heldButtonStyle(false, false)}>
                Cancel
                </button>
            ) : notice.playerEvents ? null : (
                <button type="button" className="oh-tap-row" disabled={isRetrying} onClick={onDiscard} style={heldButtonStyle(false, isRetrying)}>
                Discard the turn
                </button>
            )}
        </div>
        </div>
    );
};

// A value read from the turn's restore points: read now, again whenever `deps`
// change, and again when a restore point is saved (gameplay.js
// captureRollbackSnapshot). That last is what the round alone missed: the
// restore point is saved after the turn's round has changed, so the newest turn
// could not be rolled back from here while the cheats menu, which reads when
// opened, could. A failed read gives `initial` back. Returns [value, setValue].
const useRestorePointReading = (read, initial, deps) => {
    const [value, setValue] = useState(initial);
    useEffect(() => {
        let active = true;
        const refresh = () => Promise.resolve()
            .then(read)
            .then((next) => { if (active) setValue(next); })
            .catch(() => { if (active) setValue(initial); });
        refresh();
        window.addEventListener("oh:restore-point-saved", refresh);
        return () => {
            active = false;
            window.removeEventListener("oh:restore-point-saved", refresh);
        };
        // The caller's deps, by design: `read` and `initial` are fixed per use.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);
    return [value, setValue];
};

const TimelineSkipPanel = ({
    canUndo,
    currentDate,
    error,
    // After a skip the AI couldn't write: makes the same one without it (runtime/aiSwitch.js), or null.
    onWithoutAi = null,
    isLoading,
    isOpen,
    held = null,
    isRetryingHeld = false,
    modeSuggestion,
    offeredInteractive = null,
    onAcceptModeSuggestion,
    onAutoJump,
    onCancel,
    onClose,
    onDeclineModeSuggestion,
    onDiscardHeld,
    isApplyingParked = false,
    onApplyParked,
    onDiscardParked,
    parkedHeld = false,
    onJump,
    onRetryHeld,
    onRetryWholeSkip,
    onUndo,
    progressLabel,
    progressStartedAt = 0,
    sceneInProgress = false,
    // In a shared game: { days } each round moves the world. Time moves there
    // only by the host's rounds, so the panel shows the round in place of skip
    // lengths no page of a shared game can run (each answered with a line of
    // text before).
    sharedRound = null,
    // Him in space (Space/SpaceTime.jsx): the world where he is up there or left one day to come back to, and whether the Earth is stopped.
    space = null,
    // How many days a skip of `days` really runs: to the day of a vote of his, where it would reach it (runtime/votes.js).
    lengthOf = (days) => days,
    // What stops them: { date, name } (runtime/votes.js dayThatStops), or null.
    stop = null,
    topOffset,
    undoCount,
    votes = [],
    stepInAt = null,
    // Whether his days can stop the clock at all (a game about one person).
    hasDue = false,
}) => {
    const [customValue, setCustomValue] = useState("");
    const [customUnit, setCustomUnit] = useState("days");
    // His next plan in the week planner (runtime/schedule.js nextPlan): a skip to the morning of its day, the plan left
    // for him to play (a fixed skip's events end the day before, AI/timelineDates.js).
    const schedule = useRuntimeState("world", selectSchedule);
    const upcoming = sharedRound ? null : nextPlan(schedule, currentDate);
    // A skip past a day he is to meet someone: asked first, as the skip would play the meeting for him (schedule.js
    // nextMeeting). `run` is the skip he pressed, gone on with if he says so.
    const meeting = sharedRound ? null : nextMeeting(schedule, currentDate, { tonight: true });
    const off = useAiOff();
    const [asked, setAsked] = useState(null);
    const asking = asked && asked.from === currentDate && meeting ? asked : null;
    const skipTo = (days, run) => {
        if (meeting && lengthOf(days) > meeting.days) setAsked({ from: currentDate, run });
        else run();
    };
    // A turn is being made: a skip, or the retry of a held one. The retry
    // raises only its own flag, and everything here used to ask isLoading
    // alone, so the skips, Auto-jump, Go and Undo all stayed live through a
    // retry that can take minutes: a skip started then ran a second turn from
    // the same pre-jump world, both spent requests, and the later write
    // replaced the earlier.
    const busy = isLoading || isRetryingHeld;
    // Time stands still while an interactive event is being played: the skips
    // wait for it to end or be set aside, as the engine does.
    const blocked = busy || sceneInProgress;
    const runCustomJump = () => {
        if (!Number.isFinite(customDays) || customDays <= 0 || blocked) return;
        skipTo(customDays, () => onJump(customDays, jumpDaysTold(customValue, customUnit)));
    };
    // Where a custom jump would land, shown under the row the way every preset
    // shows its date (#718). A month and a year go by the calendar
    // (runtime/jumpDates.js jumpDaysFor): "1 month" from 1 January is 1 February.
    const customDays = jumpDaysFor(currentDate, customValue, customUnit);
    const customLanding = Number.isFinite(customDays) && customDays > 0
        ? jumpLandingLabel(currentDate, lengthOf(customDays))
        : "";
    // Where a shared game's round lands, by the same rule (the host's skip is of
    // the round's days).
    const lands = sharedRound?.days > 0 ? jumpLandingLabel(currentDate, sharedRound.days) : "";
    // A length typed in is thought through while the player decides, a moment after the typing stops, in the land
    // war's own worker; typing again calls it off and begins again (AI/frontPrethink.js). Only at a war: with none
    // there is nothing to think through, and nothing is run.
    useEffect(() => {
        if (!(Number.isFinite(customDays) && customDays >= 1) || blocked) return undefined;
        scheduleFrontsPrethink({ days: customDays, delay: 1500 });
        return undefined;
    }, [customDays, blocked]);
    // Pressed from the bottom of the list, the panel is scrolled down to it when the notice comes.
    const noticesRef = useRef(null);
    useEffect(() => {
        if (isOpen && (error || parkedHeld || held)) noticesRef.current?.scrollIntoView?.({ block: "nearest" });
    }, [isOpen, error, parkedHeld, held]);
    const spaceTime = space && !sharedRound ? <React.Suspense fallback={null}><LazySpaceTime world={space.world} date={currentDate} left={space.left} busy={blocked} press={space.press} close={onClose} /></React.Suspense> : null;
    const jumpOptions = [["6 hours", 6, "hours"], ["1 day", 1], ["3 days", 3], ["1 week", 7], ["1 month", 1, "months"], ["3 months", 3, "months"], ["6 months", 6, "months"], ["1 year", 1, "years"]]
        .map(([label, amount, unit = "days"]) => {
            const days = jumpDaysFor(currentDate, amount, unit);
            return { label, days, told: jumpDaysTold(amount, unit), sublabel: jumpLandingLabel(currentDate, lengthOf(days)) };
        });
    const firstStopped = stop ? jumpOptions.find((opt) => opt.days >= 1 && lengthOf(opt.days) < opt.days) : null;

    return (
        <PanelChrome
        eyebrow=""
        isOpen={isOpen}
        onClose={onClose}
        title="Timeline"
        topOffset={topOffset}
        >
        {/* A skip that failed, or is held or kept: first in the panel and brought into view, its buttons with it. They
            stood below the whole list of dates, out of sight, so a failed skip looked as if nothing had happened. */}
        {(error || parkedHeld || held) && (
        <div ref={noticesRef} role="alert" style={{ display: "flex", flexDirection: "column", gap: "0.7rem", marginBottom: "0.8rem" }}>
        {error && (
            <div
            style={{
                background: "rgba(127,29,29,0.24)",
                   border: "1px solid rgba(248,113,113,0.3)",
                   borderRadius: "16px",
                   color: "#fecaca",
                   fontSize: "0.76rem",
                   lineHeight: "1.5",
                   padding: "0.85rem 0.9rem",
            }}
            >
            {error}
            <SetUpAiButton style={{ display: "block", marginTop: "0.6rem" }} />
            {onWithoutAi && (
                <div style={{ display: "grid", gap: "0.5rem", marginTop: "0.6rem" }}>
                <div style={{ color: "rgba(255,255,255,0.78)" }}>You can also go on without AI: time passes and everything of yours goes on, but nobody writes back and no new stories are written. Turn it back on in Settings → AI.</div>
                <button type="button" className="oh-tap-row" onClick={onWithoutAi} style={{ background: "var(--oh-ui-active, rgba(37,99,235,0.2))", border: "1px solid var(--oh-ui-accent, rgba(96,165,250,0.45))", borderRadius: "8px", color: "white", cursor: "pointer", fontWeight: 700, padding: "0.45rem 0.7rem" }}>Go on without AI</button>
                </div>
            )}
            </div>
        )}

        {/* A KEPT skip: it finished while another campaign was open, so it was
            not written there, and it was kept for this one with everything it
            cost. Amber like the held turns below, because nothing is lost and
            nothing is written yet; Apply writes it without asking the model
            again, Discard throws it away. */}
        {parkedHeld && (
            <div
            style={{
                background: "rgba(120,53,15,0.28)",
                border: "1px solid rgba(251,191,36,0.35)",
                borderRadius: "16px",
                color: "#fde68a",
                display: "flex",
                flexDirection: "column",
                fontSize: "0.76rem",
                gap: "0.7rem",
                lineHeight: "1.5",
                padding: "0.85rem 0.9rem",
            }}
            >
            <div>A time skip finished while another game was open, so nothing from it has been saved yet.</div>
            <div>Add it to this game without asking the AI again, or throw it away.</div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                type="button"
                className="oh-tap-row"
                disabled={isApplyingParked}
                onClick={onApplyParked}
                style={{
                    background: "rgba(251,191,36,0.18)",
                    border: "1px solid rgba(251,191,36,0.4)",
                    borderRadius: "12px",
                    color: "#fde68a",
                    cursor: isApplyingParked ? "default" : "pointer",
                    flex: 1,
                    fontSize: "0.76rem",
                    opacity: isApplyingParked ? 0.6 : 1,
                    padding: "0.5rem 0.7rem",
                }}
                >
                {isApplyingParked ? "Applying the time skip…" : "Apply the time skip"}
                </button>
                <button
                type="button"
                className="oh-tap-row"
                disabled={isApplyingParked}
                onClick={onDiscardParked}
                style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.16)",
                    borderRadius: "12px",
                    color: "rgba(255,255,255,0.72)",
                    cursor: isApplyingParked ? "default" : "pointer",
                    flex: 1,
                    fontSize: "0.76rem",
                    opacity: isApplyingParked ? 0.6 : 1,
                    padding: "0.5rem 0.7rem",
                }}
                >
                Discard the time skip
                </button>
            </div>
            </div>
        )}

        {held && (
            <HeldTurnNotice
            held={held}
            isRetrying={isRetryingHeld}
            progressLabel={progressLabel}
            onRetry={onRetryHeld}
            onRetryWholeSkip={onRetryWholeSkip}
            onDiscard={onDiscardHeld}
            onCancel={onCancel}
            />
        )}
        </div>
        )}
        {!space?.stopped && <VoteCards votes={votes} at={stepInAt} />}
        <div
        className="oh-tl-steps"
        style={{
            alignItems: "center",
            display: "flex",
            flexDirection: "column",
            gap: 0,
        }}
        >
        {sceneInProgress && (
            <div style={{ background: "rgba(250,204,21,0.1)", border: "1px solid rgba(250,204,21,0.5)", borderRadius: "10px", color: "#fef08a", fontSize: "0.72rem", lineHeight: 1.45, marginBottom: "0.6rem", padding: "0.5rem 0.6rem", textAlign: "center", width: "12.5rem" }}>
                ⚡ A scene is in progress. Time stands still until it ends or is set aside.
                <button
                type="button"
                className="oh-tap-row"
                onClick={openInteractiveEvent}
                style={{ background: "#facc15", border: "none", borderRadius: "8px", color: "#1c1917", cursor: "pointer", display: "block", fontSize: "0.72rem", fontWeight: 800, margin: "0.4rem auto 0", padding: "0.3rem 0.7rem" }}
                >
                Return to the scene
                </button>
            </div>
        )}
        {/* The offer outlives the reveal until the next skip replaces it; this
            says so where the skip is pressed. */}
        {!sceneInProgress && offeredInteractive && (
            <div style={{ background: "rgba(250,204,21,0.07)", border: "1px solid rgba(250,204,21,0.35)", borderRadius: "10px", color: "#fef08a", fontSize: "0.72rem", lineHeight: 1.45, marginBottom: "0.6rem", padding: "0.5rem 0.6rem", textAlign: "center", width: "12.5rem" }}>
                ⚡ An interactive event is on offer: <span data-no-translate style={{ fontWeight: 800 }}>{offeredInteractive.title}</span>. The next time skip lets it pass.
                <button
                type="button"
                className="oh-tap-row"
                onClick={openInteractiveEvent}
                style={{ background: "#facc15", border: "none", borderRadius: "8px", color: "#1c1917", cursor: "pointer", display: "block", fontSize: "0.72rem", fontWeight: 800, margin: "0.4rem auto 0", padding: "0.3rem 0.7rem" }}
                >
                Play it out
                </button>
            </div>
        )}
        {canUndo && (
            <>
            <button
            type="button"
            className="oh-tap-row oh-tl-step oh-tl-undo"
            disabled={busy}
            onClick={() => { if (!busy) onUndo(); }}
            style={{
                background: "rgba(180,83,9,0.18)",
                border: "1px solid rgba(245,158,11,0.5)",
                borderRadius: "10px",
                color: "#fcd9a8",
                cursor: busy ? "default" : "pointer",
                opacity: busy ? 0.7 : 1,
                padding: "0.38rem 0",
                textAlign: "center",
                width: "12.5rem",
            }}
            >
            <div style={{ fontSize: "0.85rem", fontWeight: 700 }}>↩ Undo last turn</div>
            <div style={{ color: "rgba(252,211,77,0.72)", fontSize: "0.7rem" }}>
            {undoCount} turn{undoCount === 1 ? "" : "s"} can be undone
            </div>
            </button>
            <div className="oh-tl-join" style={{ background: "rgba(255,255,255,0.1)", height: "1.25rem", width: "2px" }} />
            </>
        )}
        <div
        className="oh-tl-now"
        style={{
            background: "var(--oh-ui-overlay-card, rgba(255,255,255,0.07))",
            border: "2px solid var(--oh-ui-line, rgba(255,255,255,0.28))",
            borderRadius: "999px",
            color: "#e4e4e7",
            fontSize: "0.7rem",
            fontWeight: 700,
            letterSpacing: "0.04em",
            padding: "0.35rem 0",
            textAlign: "center",
            width: "5.5rem",
        }}
        >
        {formatGameDateReadable(currentDate, "D MMM YYYY") || dayjs(currentDate).format("D MMM YYYY")}
        </div>

        {sharedRound ? (
            <>
            <div className="oh-tl-join" style={{ background: "rgba(255,255,255,0.1)", height: "1.25rem", width: "2px" }} />
            <div style={{ background: "var(--oh-ui-overlay-card, rgba(255,255,255,0.04))", border: "1px solid var(--oh-ui-line, rgba(255,255,255,0.1))", borderRadius: "12px", color: "rgba(255,255,255,0.78)", display: "grid", fontSize: "0.74rem", gap: "0.35rem", lineHeight: 1.45, padding: "0.6rem 0.7rem", textAlign: "center", width: "12.5rem" }}>
            {sharedRound.days > 0 && (
                <div style={{ color: "#e4e4e7", fontWeight: 700 }}>
                {sharedRound.days === 1
                    ? `Each round moves the world 1 day: this one lands on ${lands}.`
                    : `Each round moves the world ${sharedRound.days} days: this one lands on ${lands}.`}
                </div>
            )}
            <div>In a shared game the host's timer ends each round, or enough players pressing Ready on the round bar at the top.</div>
            </div>
            </>
        ) : space?.stopped ? <>{spaceTime}<DueSwitch disabled={blocked} /></> : (
        <>
        {asking && !blocked && (
            <div ref={bringIntoView} role="alertdialog" className="oh-tl-plan" aria-label="You have a plan first" style={{ background: "rgba(180,83,9,0.18)", border: "1px solid rgba(245,158,11,0.5)", borderRadius: "12px", color: "#fcd9a8", display: "grid", fontSize: "0.74rem", gap: "0.4rem", lineHeight: 1.4, marginBottom: "0.4rem", padding: "0.6rem 0.7rem", textAlign: "center", width: "12.5rem" }}>
            <div style={{ fontWeight: 700 }}>You have a plan first</div>
            <div data-no-translate>{meeting.what}{meeting.what.toLowerCase().includes(meeting.with.toLowerCase()) ? "" : ` (${meeting.with})`}<br />{formatGameDateReadable(meeting.date) || meeting.date}{meeting.time ? `, ${timeLabel(meeting.time)}` : ""}</div>
            <div>{off ? "Skip past it and it goes in your diary as done." : "Skipping past it lets the AI play it for you."}</div>
            <HeIsAway date={currentDate} on={meeting.date} who={meeting.with} button={{ className: "oh-tap-row", style: { background: "transparent", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px", color: "white", cursor: "pointer", padding: "0.35rem", width: "100%" } }} />
            <button type="button" className="oh-tap-row" onClick={() => { setAsked(null); if (meeting.days > 0) onJump(meeting.days); }} style={{ background: "var(--oh-ui-active, rgba(37,99,235,0.2))", border: "1px solid var(--oh-ui-accent, rgba(96,165,250,0.45))", borderRadius: "8px", color: "white", cursor: "pointer", fontWeight: 700, padding: "0.35rem" }}>{meeting.days > 0 ? "Stop on that day" : "Stay and play it"}</button>
            <button type="button" className="oh-tap-row" onClick={() => { setAsked(null); asking.run(); }} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px", color: "white", cursor: "pointer", padding: "0.35rem" }}>Skip past it</button>
            {/* Played already in the chat, and the Advisor never marked it: done, and the skip goes on (schedule.js withPlanDone). */}
            <button type="button" className="oh-tap-row" onClick={async () => { const { id } = meeting; const run = asking.run; setAsked(null); try { await mutateWorldState((world) => withRecordChange(world, { ...world, schedule: withPlanDone(world?.schedule, id) }, { source: "You (Week Planner)", date: currentDate })); } catch { /* left as it was */ } run(); }} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px", color: "white", cursor: "pointer", padding: "0.35rem" }}>I've had it</button>
            </div>
        )}
        {upcoming && (
            <button
            type="button"
            className="oh-tap-row oh-tl-step oh-tl-best"
            disabled={blocked}
            onClick={() => { if (!blocked) onJump(upcoming.days); }}
            title="Skip to the morning of that day, with the plan still yours to play"
            style={{
                background: "var(--oh-ui-active, rgba(37,99,235,0.2))",
                border: "1px solid var(--oh-ui-accent, rgba(96,165,250,0.45))",
                borderRadius: "12px",
                color: "white",
                cursor: blocked ? "default" : "pointer",
                marginBottom: "0.3rem",
                opacity: blocked ? 0.72 : 1,
                padding: "0.55rem 0.7rem",
                textAlign: "center",
                width: "12.5rem",
            }}
            >
            <div style={{ fontSize: "0.85rem", fontWeight: 700 }}>Skip to your next plan</div>
            <div data-no-translate style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.7rem", marginTop: "0.15rem" }}>{upcoming.what}</div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.68rem", marginTop: "0.1rem" }}>{jumpLandingLabel(currentDate, upcoming.days)}</div>
            </button>
        )}
        {jumpOptions.map((opt) => (
            <React.Fragment key={opt.label}>
            {/* (Three months, six and a year all said 5 May 2016, with no word why: BUGS.md B-550.) */}
            {opt === firstStopped && (
                <div className="oh-tl-note" style={{ color: "#fde68a", fontSize: "0.7rem", lineHeight: 1.4, marginTop: "0.4rem", textAlign: "center", width: "12.5rem" }}>
                <div>Longer skips stop on {jumpLandingLabel(currentDate, lengthOf(opt.days))}</div>
                {stop.id !== "net" && <div data-no-translate>{stop.name}</div>}
                </div>
            )}
            <div className="oh-tl-join" style={{ background: "rgba(255,255,255,0.1)", height: "1.25rem", width: "2px" }} />
            <JumpNode isLoading={blocked} opt={opt} onJump={(days) => skipTo(days, () => onJump(days, opt.told))} />
            </React.Fragment>
        ))}

        <div className="oh-tl-join" style={{ background: "rgba(255,255,255,0.1)", height: "1.25rem", width: "2px" }} />
        <button
        type="button"
        className="oh-tap-row oh-tl-step"
        onClick={() => {
            if (blocked) {
                return;
            }

            skipTo(365, onAutoJump);
        }}
        style={{
            background: "var(--oh-ui-active, rgba(37,99,235,0.2))",
            border: "1px solid var(--oh-ui-accent, rgba(96,165,250,0.45))",
            borderRadius: "12px",
            color: "white",
            cursor: blocked ? "default" : "pointer",
            opacity: blocked ? 0.72 : 1,
            padding: "0.55rem 0.7rem",
            textAlign: "center",
            width: "12.5rem",
        }}
        >
        <div style={{ fontSize: "0.85rem", fontWeight: 700 }}>Auto-jump</div>
        </button>

        <div className="oh-tl-join" style={{ background: "rgba(255,255,255,0.1)", height: "1.25rem", width: "2px" }} />
        <div
        className="oh-tl-own"
        style={{
            alignItems: "center",
            background: "var(--oh-ui-overlay-card, rgba(255,255,255,0.04))",
            border: "1px solid var(--oh-ui-line, rgba(255,255,255,0.1))",
            borderRadius: "12px",
            display: "flex",
            gap: "0.35rem",
            padding: "0.45rem 0.5rem",
            width: "14.5rem",
        }}
        >
        <input
        type="number"
        className="oh-tap-row"
        min="1"
        step="any"
        value={customValue}
        onChange={(event) => setCustomValue(event.target.value)}
        onKeyDown={(event) => { if (event.key === "Enter") runCustomJump(); }}
        placeholder="Custom"
        disabled={blocked}
        style={{
            background: "var(--oh-ui-overlay-strong, rgba(0,0,0,0.25))",
            border: "1px solid var(--oh-ui-line, rgba(255,255,255,0.16))",
            borderRadius: "8px",
            color: "#fff",
            fontSize: "0.8rem",
            flex: 1,
            minWidth: 0,
            outline: "none",
            padding: "0.3rem 0.4rem",
        }}
        />
        <select
        className="oh-tap-row"
        value={customUnit}
        onChange={(event) => setCustomUnit(event.target.value)}
        disabled={blocked}
        style={{
            background: "var(--oh-ui-overlay-strong, rgba(0,0,0,0.25))",
            border: "1px solid var(--oh-ui-line, rgba(255,255,255,0.16))",
            borderRadius: "8px",
            color: "#fff",
            cursor: "pointer",
            flex: 1,
            fontSize: "0.8rem",
            minWidth: 0,
            outline: "none",
            padding: "0.3rem 0.2rem",
        }}
        >
        <option value="hours" style={{ color: "black" }}>hours</option>
        <option value="days" style={{ color: "black" }}>days</option>
        <option value="weeks" style={{ color: "black" }}>weeks</option>
        <option value="months" style={{ color: "black" }}>months</option>
        <option value="years" style={{ color: "black" }}>years</option>
        </select>
        <button
        type="button"
        className="oh-tap-row"
        onClick={runCustomJump}
        disabled={blocked || !(Number(customValue) > 0)}
        style={{
            background: "var(--oh-ui-active, rgba(255,255,255,0.1))",
            border: "1px solid var(--oh-ui-accent, rgba(255,255,255,0.28))",
            borderRadius: "8px",
            color: "#fff",
            cursor: blocked || !(Number(customValue) > 0) ? "default" : "pointer",
            fontSize: "0.8rem",
            fontWeight: 700,
            opacity: blocked || !(Number(customValue) > 0) ? 0.5 : 1,
            padding: "0.3rem 0.6rem",
        }}
        >
        Go
        </button>
        </div>
        {customLanding && (
            <div className="oh-tl-note" style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.72rem", marginTop: "0.3rem", textAlign: "center", width: "12.5rem" }}>
            Lands on {customLanding}
            </div>
        )}
        {hasDue && <DueSwitch disabled={blocked} />}
        {spaceTime}
        <RequestsTodayCaption />
        </>
        )}
        </div>

        {/* The events are in the Events panel; this is for a player who came back to cancel.
            A held turn's retry shows it too: it can run for minutes, and its
            Cancel is the skip's (the notice below offers the same one). */}
        {isLoading && (
            <SkipProgressRow
            label={progressLabel || (isRetryingHeld ? (HELD_NOTICE[held?.kind]?.retrying ?? "") : isApplyingParked ? "Applying the time skip…" : "")}
            onCancel={onCancel}
            startedAt={progressStartedAt}
            />
        )}

        {/* The ladder has twice found the same lower method working for this
            endpoint. Offered, never applied silently: the app did the discovery,
            the player makes the decision — and declining is remembered so this
            asks once rather than after every turn. */}
        {modeSuggestion && (
            <div
            style={{
                background: "rgba(30,58,138,0.28)",
                border: "1px solid rgba(96,165,250,0.32)",
                borderRadius: "16px",
                color: "#bfdbfe",
                display: "flex",
                flexDirection: "column",
                fontSize: "0.76rem",
                gap: "0.7rem",
                lineHeight: "1.5",
                padding: "0.85rem 0.9rem",
            }}
            >
            <div>
            <strong>Turns could be faster.</strong> Your AI model{modeSuggestion.label ? <> (<span data-no-translate>{modeSuggestion.label}</span>)</> : null} can&apos;t use the
            method the game tries first, so every turn wastes time working that
            out. The game can skip straight to what works — on a long turn that
            can save several minutes. Nothing else changes.
            <div style={{ color: "rgba(191,219,254,0.62)", fontSize: "0.72rem", marginTop: "0.4rem" }}>
            You can undo this any time under Settings → AI: edit that model, then How the AI answers.
            </div>
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                type="button"
                className="oh-tap-row"
                onClick={onAcceptModeSuggestion}
                style={{
                    background: "rgba(96,165,250,0.2)",
                    border: "1px solid rgba(96,165,250,0.42)",
                    borderRadius: "12px",
                    color: "#bfdbfe",
                    cursor: "pointer",
                    flex: 1,
                    fontSize: "0.76rem",
                    padding: "0.5rem 0.7rem",
                }}
                >
                Yes, speed up turns
                </button>
                <button
                type="button"
                className="oh-tap-row"
                onClick={onDeclineModeSuggestion}
                style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.16)",
                    borderRadius: "12px",
                    color: "rgba(255,255,255,0.72)",
                    cursor: "pointer",
                    flex: 1,
                    fontSize: "0.76rem",
                    padding: "0.5rem 0.7rem",
                }}
                >
                No thanks
                </button>
            </div>
            </div>
        )}
        </PanelChrome>
    );
};

// The Events panel's header line with the ‹ › between the kept turns: the
// round, then the dates it spans, each its own string. The newest turn is on
// the right, as on a timeline.
const TurnPicker = ({ index, count, onOlder, onNewer, round, rangeLabel }) => {
    const canOlder = index < count - 1;
    const canNewer = index > 0;
    return (
        <span className="oh-events-turn">
        <button type="button" className="oh-tap" onClick={canOlder ? onOlder : undefined} disabled={!canOlder} aria-label="Show the previous turn" title="Show the previous turn">{"‹"}</button>
        <span>{round > 0 && <b>{`Round ${round}`}</b>}{round > 0 && rangeLabel && <span aria-hidden="true">{" · "}</span>}{rangeLabel && <span>{rangeLabel}</span>}</span>
        <button type="button" className="oh-tap" onClick={canNewer ? onNewer : undefined} disabled={!canNewer} aria-label="Show the next turn" title="Show the next turn">{"›"}</button>
        </span>
    );
};

// An index only receives cards already visible in this view. It changes scroll
// position, never event order, turn identity or revealed state.
const EventsIndex = ({ events, listRef }) => {
    const go = index => {
        const card = listRef.current?.querySelectorAll("[data-event-id]")[index];
        card?.scrollIntoView({ block: "start", behavior: "instant" });
        card?.focus({ preventScroll: true });
    };
    if (!events.length) return null;
    return (
        <nav className="oh-events-index" aria-label="Event index">
            <small className="oh-events-index-title">Event index</small>
            <select aria-label="Jump to event" className="oh-events-index-select" value="" onChange={e => go(Number(e.target.value))}>
                <option value="" disabled>Jump to event</option>
                {events.map((event, index) => <option key={event.id + ":" + index} value={index} data-no-translate={isAuthoredEvent(event) ? undefined : ""}>{event.title}</option>)}
            </select>
            <div className="oh-events-index-list">
                {events.map((event, index) => <button type="button" className="oh-tap-row" key={event.id + ":" + index} onClick={() => go(index)}>
                    <span>{formatDate(event.date)}</span><strong data-no-translate={isAuthoredEvent(event) ? undefined : ""}>{event.title}</strong>
                </button>)}
            </div>
        </nav>
    );
};

// Read-only ledger cards, not synthetic turns. No reveal, rollback or scene
// controls live here. Limit the number of mounted cards in long campaigns.
const OlderEventsBrowser = ({ events, lookups, focusRequest, mode }) => {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("");
    const focusedId = focusRequest?.eventId || "";
    const [page, setPage] = useState(() => Math.max(0, Math.floor(events.findIndex(event => event.id === focusedId) / OLDER_EVENT_PAGE_SIZE)));
    const filtered = useMemo(() => filterOlderEvents(events, query, category), [events, query, category]);
    const pageCount = Math.max(1, Math.ceil(filtered.length / OLDER_EVENT_PAGE_SIZE));
    const pageIndex = Math.min(page, pageCount - 1);
    const pageEvents = olderEventPage(filtered, pageIndex);
    const listRef = React.useRef(null);
    useEffect(() => {
        const card = Array.from(listRef.current?.querySelectorAll("[data-event-id]") ?? []).find(node => node.dataset.eventId === focusedId);
        card?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, [focusedId, focusRequest?.seq, pageIndex]);
    return (
        <div className="oh-events-older">
            <p>Earlier recorded events. Reading them does not change the world or restore an old turn.</p>
            <input className="oh-events-search" type="search" aria-label="Search earlier events" placeholder="Search events..." value={query} onChange={e => { setQuery(e.target.value); setPage(0); }} />
            <select className="oh-events-search" aria-label="Filter earlier events by category" value={category} onChange={e => { setCategory(e.target.value); setPage(0); }}>
                <option value="">All categories</option>
                {EVENT_TAG_ENUM.map(tag => <option key={tag} value={tag}>{tag}</option>)}
            </select>
            <div className="oh-events-pages">
                <button type="button" className="oh-events-press oh-tap-row" disabled={!pageIndex} onClick={() => setPage(pageIndex - 1)}>Newer</button>
                <span data-no-translate>{pageIndex + 1} / {pageCount}</span>
                <button type="button" className="oh-events-press oh-tap-row" disabled={pageIndex + 1 >= pageCount} onClick={() => setPage(pageIndex + 1)}>Older</button>
            </div>
            {!pageEvents.length && <EmptyPanelState text="No earlier recorded events match." />}
            <div className="oh-events-reading-grid" data-indexed={mode === "expanded"}>
                {mode === "expanded" && <EventsIndex events={pageEvents} listRef={listRef} />}
                <div ref={listRef} className="oh-events-card-list">
                    {pageEvents.map((event, index) => <div key={event.id + ":" + index} data-event-id={event.id} tabIndex={-1} className="oh-events-entry">
                        <EventCard event={event} lookups={lookups} compact={mode === "compact"} forceOpen={focusedId === event.id} />
                    </div>)}
                </div>
            </div>
        </div>
    );
};

const TimelineHistoryPanel = ({
    isOpen,
    onRevealNextEvent,
    onRevealAll,
    lookups,
    onClose,
    canRollbackTurn,
    buildDebugIncident,
    onRollbackTurn,
    canIntervene = false,
    onIntervene = null,
    // The event of this turn offered as an interactive event, by id; "" for none.
    offeredInteractiveId = "",
    // What the newest turn changed (runtime/whatChanged.js whatChangedOn), empty for an older one.
    changed = [],
    // And all that went on on Earth, where he came home from space by it (whatChanged.js awayPageOn).
    away = null,
    archiveMode = false,
    archiveEvents = [],
    onToggleArchive,
    // The record is still being written: nothing is saved and the world has not
    // moved. The cards and the reveal are a finished turn's, but everything that
    // acts on a written turn waits for it to land.
    live = false,
    // { label, onCancel, startedAt } while the skip runs.
    progress = null,
    record,
    topOffset,
    visibleEventCount,
    // Held here, not in each card, so a card survives being replaced by its
    // validated self (eventDisclosureKey).
    openMapChanges = null,
    onToggleMapChanges = null,
    // { index, count, onOlder, onNewer }: the header's ‹ › between the kept
    // turns, index 0 the newest; null hides it.
    turnPicker = null,
    // { eventId, seq }: a card another panel asked to be shown.
    focusRequest = null,
    warning,
    // The newest turn's restore point could not be saved (a very large save,
    // or storage full): there is no Rollback for it, and the player is told why.
    restorePointMissing = false,
}) => {
    // An older turn, reread whole: it opens at its first event, not its last.
    const pastTurn = Boolean(turnPicker && turnPicker.index > 0);
    const [readingMode, setReadingMode] = useState("standard");
    const [searchChoice, setSearchChoice] = useState({ recordId: null, query: "" });
    // Category filter chips (ported from the abdulrahman-2005 fork): only the
    // categories present on this turn's events appear; null = no filter. Older
    // events without tags are always shown. The choice is keyed by the record,
    // so a new turn starts unfiltered without an effect to reset it.
    const [categoryChoice, setCategoryChoice] = useState({ recordId: null, tag: null });
    const categoryFilter = record && categoryChoice.recordId === record.id ? categoryChoice.tag : null;
    const categoryChips = useMemo(() => {
        const present = new Set();
        for (const event of revealedEventCards(record?.events, visibleEventCount)) {
            for (const tag of Array.isArray(event?.tags) ? event.tags : []) present.add(tag);
        }
        return EVENT_TAG_ENUM.filter((tag) => present.has(tag));
    }, [record?.events, visibleEventCount]);
    const totalEvents = record?.events?.length ?? 0;
    const remainingEvents = Math.max(0, totalEvents - visibleEventCount);
    const hasMoreEvents = remainingEvents > 0;
    const protectedReading = !archiveMode && (live || hasMoreEvents || Boolean(offeredInteractiveId));
    const mode = eventReaderMode(readingMode, protectedReading);
    const canSearch = !protectedReading && !archiveMode;
    const searchQuery = canSearch && searchChoice.recordId === record?.id ? searchChoice.query : "";
    const visibleEvents = revealedEventCards(record?.events, visibleEventCount, categoryFilter)
        .filter(event => eventMatchesSearch(event, searchQuery));
    const scrollAnchorRef = React.useRef(null);
    // While he reads a turn on, he is brought to each event as it comes, and what the turn changed stands under the last. A turn he
    // has read and comes back to begins at its top, with what it changed first.
    const [readingOn, setReadingOn] = useState(false);
    const nowReading = isOpen && !archiveMode && !pastTurn && (live || hasMoreEvents);
    if (nowReading && !readingOn) setReadingOn(true);
    if (readingOn && (!isOpen || pastTurn)) setReadingOn(false);
    const scrollAnchorIndex = readingOn ? visibleEvents.length - 1 : -1;
    // Save the log with this fallback attached, or — logging off — copy the
    // fallback alone under the button's old label (runtime/saveDebugLog.js).
    const report = useFailureReportButton({
        buildIncident: () => buildDebugIncident?.() ?? null,
        copyIdleLabel: "📋 Copy debugging message",
    });
    // idle | working — the undo runs without switching panels, so this button is
    // the only place the player can see that anything is happening.
    const [rollbackState, setRollbackState] = useState("idle");
    // Intervene (AI/intervene.js): idle | asking | working. Asking is the one
    // confirmation — the events not yet revealed are discarded for good — and
    // it is keyed to the record so a new turn never opens on a stale question.
    const [interveneState, setInterveneState] = useState({ recordId: null, state: "idle" });
    const intervening = record && interveneState.recordId === record.id ? interveneState.state : "idle";
    const handleInterveneClick = async () => {
        if (!record || intervening === "working" || !canIntervene || typeof onIntervene !== "function") return;
        if (intervening !== "asking") {
            setInterveneState({ recordId: record.id, state: "asking" });
            return;
        }
        setInterveneState({ recordId: record.id, state: "working" });
        try {
            await onIntervene();
        } finally {
            setInterveneState({ recordId: record.id, state: "idle" });
        }
    };
    const handleRollbackClick = async () => {
        if (rollbackState === "working" || !canRollbackTurn || typeof onRollbackTurn !== "function") return;
        setRollbackState("working");
        try {
            await onRollbackTurn();
        } finally {
            setRollbackState("idle");
        }
    };

    useEffect(() => {
        if (!isOpen || archiveMode || !scrollAnchorRef.current) {
            return;
        }

        // (One that is wholly in sight already stays where it is: a week of one event was pushed up by an inch, and lost its heading.)
        const at = scrollAnchorRef.current.getBoundingClientRect(), room = scrollAnchorRef.current.closest("[data-events-scroll]")?.getBoundingClientRect();
        if (room && at.top >= room.top && at.bottom <= room.bottom) return;
        // (Nor is he taken past a card that waits for his answer, at the top: the first event is under it.)
        if (visibleEvents.length === 1 && scrollAnchorRef.current.closest("[data-events-scroll]")?.querySelector("[data-life-cards] .oh-ne-pending")) return;
        scrollAnchorRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    }, [isOpen, archiveMode, record?.id, visibleEvents.length]);

    // A card another panel asked for (focusRequest): scrolled to and marked
    // for a moment once it is on screen, once per request. Declared after the
    // scroll above so its scroll is the one that lands.
    const listRef = React.useRef(null);
    useEffect(() => {
        // ("While you were away" stands over them, and is what he reads first.)
        if (!isOpen || archiveMode || live || (readingOn && !away) || !record?.id) return;
        listRef.current?.closest("[data-events-scroll]")?.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once as the turn is opened, never as he reads its last event
    }, [isOpen, archiveMode, record?.id, Boolean(away) && !live]);
    const handledFocusRef = React.useRef(0);
    const [markedEventId, setMarkedEventId] = useState("");
    const focusId = focusRequest?.eventId || "";
    const focusInRecord = Boolean(focusId) && (record?.events ?? []).some((event) => event?.id === focusId);
    const focusOnScreen = focusInRecord && visibleEvents.some((event) => event.id === focusId);
    useEffect(() => {
        if (!isOpen || archiveMode || !focusInRecord || handledFocusRef.current === focusRequest.seq) return;
        if (!focusOnScreen) {
            // Hidden by a category filter: lift it, and come back once it shows.
            if (categoryFilter) setCategoryChoice({ recordId: record.id, tag: null });
            if (searchQuery) setSearchChoice({ recordId: record.id, query: "" });
            return;
        }
        handledFocusRef.current = focusRequest.seq;
        const card = Array.from(listRef.current?.querySelectorAll("[data-event-id]") ?? [])
            .find((node) => node.dataset.eventId === focusId);
        card?.scrollIntoView({ behavior: "smooth", block: "start" });
        setMarkedEventId(focusId);
    }, [categoryFilter, searchQuery, focusId, focusInRecord, focusOnScreen, focusRequest?.seq, isOpen, archiveMode, record?.id]);
    useEffect(() => {
        if (!markedEventId) return undefined;
        const timer = setTimeout(() => setMarkedEventId(""), 2600);
        return () => clearTimeout(timer);
    }, [markedEventId]);

    // (Where he is in them: the event asked for, while it is in the turn he looks at, or the turn itself. A name on a card says which: EventCard.)
    const here = { screen: "events", event: archiveMode || focusInRecord ? focusId : pastTurn ? record?.events?.[0]?.id || "" : "", said: "Events" };
    const back = useWayBack(isOpen ? here : null);
    // (Opened from the bar after a name in them led him off: no Back from the events to the events.)
    useEffect(() => { if (isOpen) afresh("events"); }, [isOpen]);
    const changedCard = !live && !hasMoreEvents && !archiveMode ? <WhatChanged parts={changed} /> : null;

    return (
        <PanelChrome
        eyebrow=""
        back={back}
        isOpen={isOpen}
        onClose={onClose}
        subtitle={archiveMode ? <span className="oh-events-turn"><span>Earlier recorded events</span></span> : turnPicker && record ? (
            <TurnPicker
            index={turnPicker.index}
            count={turnPicker.count}
            onOlder={turnPicker.onOlder}
            onNewer={turnPicker.onNewer}
            // (The turns made with the Earth stopped are one page, from the day he stopped it: no one round's.)
            round={record.mode === "space" ? 0 : record.round}
            rangeLabel={record.rangeLabel || ""}
            />
        ) : record?.rangeLabel ? <span className="oh-events-turn"><span>{record.rangeLabel}</span></span> : null}
        title="Events"
        topOffset={topOffset}
        eventMode={mode}
        eventToolbar={
            <div className="oh-events-toolbar">
                <div className="oh-events-mode-row oh-win-top" role="group" aria-label="Reading mode">
                    <button type="button" className="oh-tap-row" aria-pressed={mode === "standard"} onClick={() => setReadingMode("standard")}>Standard</button>
                    <button type="button" className="oh-tap-row" aria-pressed={mode === "expanded"} onClick={() => setReadingMode("expanded")}>Expanded</button>
                    <button type="button" className="oh-tap-row" aria-pressed={mode === "compact"} disabled={protectedReading} onClick={() => setReadingMode("compact")}>Compact</button>
                </div>
                {!live && (archiveEvents.length > 0 || archiveMode) && <button type="button" className="oh-events-history-switch oh-tap-row" onClick={onToggleArchive}>{archiveMode ? "Back to recent turns" : "Browse earlier events"}</button>}
            </div>
        }
        >
        {/* The shared markdown sheet: tables in an event body or a document. */}
        <MarkdownStyleInjector />
        {archiveMode && <OlderEventsBrowser key={focusRequest?.seq ?? 0} events={archiveEvents} lookups={lookups} focusRequest={focusRequest} mode={mode} />}
        <div style={{ display: archiveMode ? "none" : "contents" }} onClickCapture={() => standAt({ ...here, event: pastTurn ? here.event : "" })}>
        {/* (A skip with no events has no last one for it to stand under.) */}
        {!live && !archiveMode && <WhileYouWereAway page={away} />}
        {(!readingOn || !totalEvents) && changedCard}
        {/* The cards of a life without the AI (GameUI/lifeCards), first of all: one may be waiting for him. */}
        {!live && !pastTurn && <LifeCardsHost compact />}
        {/* "Your week": his own period, where the game kept one for this turn's (GameUI/YourWeek.jsx). Open on the newest. */}
        {record && !live && <YourWeek key={record.id} from={record.fromDate} to={record.date} open={!pastTurn} />}
        {/* Native event cards (GameUI/nativeEvents): the same as the Advisor's, on the newest turn only. */}
        {!live && !pastTurn && <NativeEventsHost compact />}
        {pastTurn && (
            <p>This is an earlier turn, shown in full. The map shows the world as it is now.</p>
        )}
        {restorePointMissing && (
            <div className="oh-events-warning">
            This turn could not be saved as a restore point, so it cannot be rolled back. The turn itself is saved. If this keeps happening, the save may be too large or the storage full.
            </div>
        )}
        {warning && (
            <div className="oh-events-warning">
            {warning}
            <div className="oh-events-presses">
            {typeof buildDebugIncident === "function" && (
                <button
                type="button"
                className="oh-events-press oh-tap-row"
                onClick={report.onClick}
                title={report.loggingOn
                    ? "Saves the diagnostics log as a file, with this turn's details — what was attempted and the raw model response — at the top. Attach the file to your bug report. No API key is included; the model's response may quote your campaign."
                    : "Copies this turn's details — what was attempted, game/provider context, and the raw model response. Diagnostics logging is off — turn it on in Settings → Diagnostics to save the full log instead."}
                >
                {report.label}
                </button>
            )}
            {/* Only offered while a restore point actually exists — a fallback on
                the very first turn has nothing behind it to roll back to. The
                working state keeps it rendered: canRollbackTurn goes false the
                moment the undo starts loading, which would otherwise unmount the
                button mid-click and take its progress label with it. */}
            {typeof onRollbackTurn === "function" && (canRollbackTurn || rollbackState === "working") && (
                <button
                type="button"
                className="oh-events-press oh-tap-row"
                onClick={handleRollbackClick}
                disabled={rollbackState === "working"}
                title={record?.sceneAppendCount ? "Undo the latest scene completion, leaving the preceding turn intact." : "Undoes this turn and puts the world back as it was before the time skip, so you can put the AI's settings right and try again."}
                >
                {rollbackState === "working" ? "Rolling back…" : record?.sceneAppendCount ? "Undo scene completion" : "Rollback turn"}
                </button>
            )}
            </div>
            </div>
        )}
        {!record ? (
            <EmptyPanelState text="Nothing has happened yet. Skip some time, and what happens shows here." />
        ) : totalEvents === 0 ? (
            // Mid-skip an empty list just means the first event has not arrived.
            live ? null : <EmptyPanelState text="No world events were recorded for this time skip." />
        ) : (
            <div ref={listRef} className="oh-events-list">
            {canSearch && <input className="oh-events-search" aria-label="Search events" placeholder="Search events..." value={searchQuery} onChange={e => setSearchChoice({ recordId: record.id, query: e.target.value })} />}
            {categoryChips.length > 0 && (
                <div className="oh-events-filters oh-win-top">
                <button type="button" className="oh-tap-row" aria-pressed={!categoryFilter} onClick={() => setCategoryChoice({ recordId: record.id, tag: null })}>All events</button>
                {categoryChips.map((tag) => {
                    const active = categoryFilter === tag;
                    return (
                        <button
                        key={tag}
                        type="button"
                        className="oh-tap-row"
                        onClick={() => setCategoryChoice({ recordId: record.id, tag: active ? null : tag })}
                        aria-pressed={active}
                        >
                        {tag}
                        </button>
                    );
                })}
                </div>
            )}
            {visibleEvents.length === 0 && <EmptyPanelState text="No matching events." />}
            <div className="oh-events-reading-grid" data-indexed={mode === "expanded"}>
            {mode === "expanded" && <EventsIndex events={visibleEvents} listRef={listRef} />}
            <div className="oh-events-card-list">
            {visibleEvents.map((event, index) => {
                const isScrollAnchor = index === scrollAnchorIndex;

                const openKey = eventDisclosureKey(event);

                return (
                    <div
                    key={event.id}
                    ref={isScrollAnchor ? scrollAnchorRef : null}
                    data-event-id={event.id}
                    tabIndex={-1}
                    className="oh-events-entry"
                    data-marked={markedEventId === event.id || undefined}
                    >
                    {/* No "Show on map" footer: the camera already flies to
                        every event as it is revealed. The offered interactive
                        event carries its offer instead. */}
                    <EventCard
                    event={event}
                    lookups={lookups}
                    compact={mode === "compact"}
                    forceOpen={focusId === event.id}
                    openMapChanges={openMapChanges ? openMapChanges.has(openKey) : null}
                    onToggleMapChanges={onToggleMapChanges ? () => onToggleMapChanges(openKey) : null}
                    footer={offeredInteractiveId && event.id === offeredInteractiveId ? <InteractiveOfferStrip /> : null}
                    />
                    </div>
                );
            })}
            </div>
            </div>
            {hasMoreEvents && (
                <div className="oh-events-on" data-live={live || undefined}>
                {intervening === "asking" ? (
                    <div className="oh-events-warning">
                        {/* One whole sentence per count, the date read as the event
                            cards read it ("1 Mar 218 BC"), never the stored text. */}
                        <span>
                            {totalEvents - visibleEvents.length === 1
                                ? `Stop the round after "${visibleEvents[visibleEvents.length - 1]?.title}"? The 1 event not yet revealed will be discarded — it never happens — and the date becomes ${formatDate(visibleEvents[visibleEvents.length - 1]?.date)}. You can still undo the round afterwards.`
                                : `Stop the round after "${visibleEvents[visibleEvents.length - 1]?.title}"? The ${totalEvents - visibleEvents.length} events not yet revealed will be discarded — they never happen — and the date becomes ${formatDate(visibleEvents[visibleEvents.length - 1]?.date)}. You can still undo the round afterwards.`}
                        </span>
                        <div className="oh-events-presses">
                            <button type="button" className="oh-events-press oh-tap-row" data-strong="" onClick={handleInterveneClick}><span>Stop here</span></button>
                            <button type="button" autoFocus className="oh-events-press oh-tap-row" onClick={() => setInterveneState({ recordId: record.id, state: "idle" })}><span>Keep going</span></button>
                        </div>
                    </div>
                ) : (<>
                <button type="button" className="oh-events-press oh-tap-row" data-strong="" onClick={() => onRevealNextEvent()}>
                <ChevronDownIcon />
                <span>Next event</span>
                </button>
                {/* The interrupt: fast-forwards the reveal (and the staged map)
                    to the final state. Nothing is truncated — every event stays. */}
                <button type="button" className="oh-events-press oh-tap-row" onClick={() => onRevealAll?.()}>
                <span>Skip to end ({remainingEvents} more)</span>
                </button>
                {/* Intervene: stop the round HERE. The revealed events are canon,
                    the rest never happened, and the game's date is the last
                    revealed event's — so the player's orders go out before what
                    came next. Costs no request (AI/intervene.js). Only offered
                    with no category filter on: the count is by reveal order. */}
                {canIntervene && !categoryFilter && typeof onIntervene === "function" && (
                    <button type="button" className="oh-events-press oh-tap-row" onClick={handleInterveneClick} disabled={intervening === "working"} title="Stop the round here: what is revealed happened, what is not never does, and you act before it.">
                    <span>{intervening === "working" ? "Stopping the round…" : "Intervene here"}</span>
                    </button>
                )}
                </>)}
                </div>
            )}
            {/* Once the whole turn is revealed: what was written but kept off
                the timeline, so no card watched arriving just disappears. */}
            {!live && !hasMoreEvents && <FiledEventsSection events={record.filedEvents ?? []} />}
            {/* And what the skip changed, a few lines for each part of his life (runtime/whatChanged.js). */}
            {readingOn && changedCard}
            </div>
        )}
        {!live && record && totalEvents === 0 && (record.filedEvents?.length ?? 0) > 0 && <FiledEventsSection events={record.filedEvents} />}
        {!live && record?.receipt && <EngineChangesNote receipt={record.receipt} />}
        {/* Under the cards, so the list reads as a finished turn's would. */}
        {progress && (
            <SkipProgressRow label={progress.label} onCancel={progress.onCancel} startedAt={progress.startedAt} />
        )}
        </div>
        </PanelChrome>
    );
};

const DateWidget = ({
    activePanel = null,
    // The picture has the screen (menu/clear.js): the date alone and its buttons, no box.
    clear = false,
    // What stands first on the clear bar: his money (main/MoneyLine.jsx).
    lead = null,
    mapRef,
    onSetPanel = null,
    onTogglePanel = null,
    // Places the widget beside the advisor drawer: right, transform and
    // transition (main.jsx).
    dockStyle = null,
    topOffset = "0.5rem",
    // Opens and closes the player's country drawer (main.jsx). On a phone the
    // country badge is hidden, so the name and date here are what opens it.
    onToggleCountry = null,
    countryOpen = false,
}) => {
    // Shared store rather than three local copies on a 5s poll of their own.
    const gameData = useRuntimeState("game");
    const events = useRuntimeState("events");
    const worldState = useRuntimeState("world");
    const { activeGame } = useLibraryState();
    const flagGameId = String(activeGame?.id || "");
    const [eventFlagCatalog, setEventFlagCatalog] = useState(null);
    useEffect(() => {
        let cancelled = false;
        let revision = 0;
        const refresh = () => {
            const request = ++revision;
            getNationFlags().then(flags => {
                if (!cancelled && request === revision) setEventFlagCatalog({ gameId: flagGameId, flags });
            }).catch(() => {});
        };
        refresh();
        window.addEventListener("oh:flags-updated", refresh);
        return () => {
            cancelled = true;
            window.removeEventListener("oh:flags-updated", refresh);
        };
    }, [flagGameId]);
    const eventFlags = eventFlagCatalog?.gameId === flagGameId ? eventFlagCatalog.flags : null;
    const eventFlag = useMemo(() => createEventFlagLookup(worldState, eventFlags), [worldState, eventFlags]);
    const setGameData = (game) => primeRuntimeValue("game", game);
    const setEvents = (next) => primeRuntimeValue("events", next);
    const setWorldState = (world) => primeRuntimeValue("world", world);
    // The interactive event the last skip offered (runtime/interactiveOffer.js),
    // once the reveal has reached its event; none while a scene is in progress.
    const unseenEventIds = useUnseenEventIds();
    const sceneInProgress = isSceneInProgress(worldState?.activeInteractive);
    const offeredInteractive = offeredEvent({ offer: worldState?.interactiveOffer, events, sceneInProgress });
    const shownOffer = offeredInteractive && !unseenEventIds.has(offeredInteractive.id) ? offeredInteractive : null;
    // A game opened, or standing at a new date: while the player reads, the next period's land war is thought
    // through ahead of time (AI/frontPrethink.js: on a computer, in the land war's own worker, at a war only).
    const preDate = gameData?.gameDate || "";
    const preWar = Array.isArray(worldState?.battlefields) && worldState.battlefields.some((record) => record?.status === "active");
    useEffect(() => {
        if (!preDate || !preWar) return undefined;
        scheduleFrontsPrethink({ delay: 6000 });
        return () => stopFrontsPrethink();
    }, [preDate, preWar]);
    const [countryBounds, setCountryBounds] = useState(new Map());
    const [countryCatalog, setCountryCatalog] = useState([]);
    const [regionBounds, setRegionBounds] = useState(new Map());
    const [regionCatalog, setRegionCatalog] = useState([]);
    const [localOpenPanel, setLocalOpenPanel] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    // What the spinner says while a jump runs. Empty for a single-request jump —
    // the notice falls back to its own wording — and set per segment when a long
    // skip is generated in pieces (AI/jumpSegments.js).
    const [jumpProgress, setJumpProgress] = useState("");
    // A phase of the skip as it starts: "Writing 1 month of events… (part 2 of 3)".
    const showSkipPhase = ({ label, detail } = {}) =>
        setJumpProgress(label ? `${label}…${detail ? ` (${detail})` : ""}` : "");
    // When the skip or retry now running began, for the clock in its progress
    // row; 0 while none is. Held here because the row is not: it is shown in two
    // panels and mounted afresh whenever the player moves between them.
    const [progressStartedAt, setProgressStartedAt] = useState(0);
    // The skip's events as the model writes them (AI/streamedEvents.js): the
    // request already streamed, nothing was reading it. A preview, before the
    // validators sort, clamp and screen; the list goes when the turn does.
    const [streamedEvents, setStreamedEvents] = useState([]);
    const showStreamedEvents = (list) => setStreamedEvents(Array.isArray(list) ? list : []);
    // Not isLoading, which Undo and Intervene raise too: neither writes events,
    // and a live panel over either promises cards that never come.
    const [skipInFlight, setSkipInFlight] = useState(false);
    useDoing(skipInFlight ? "a skip of time" : isLoading ? "a change of the date" : "");
    // The span being written, for the panel's subtitle. Set when the skip starts.
    const [liveRange, setLiveRange] = useState({ from: "", to: "" });
    // The pre-jump world the live reveal stages onto. Null when no skip is running.
    const [liveStageBase, setLiveStageBase] = useState(null);
    // A shared game's rounds, which the Timeline panel shows in place of its
    // skips (multiplayer/client/sharedGameBridge.js): the days each moves the world.
    const sharedDays = React.useSyncExternalStore(subscribeSharedGameRole, sharedRoundDays, sharedRoundDays);
    // Cards the player has opened, by headline, so one opened mid-skip survives
    // the validated turn replacing the preview.
    const [openMapChanges, setOpenMapChanges] = useState(() => new Set());
    const toggleMapChanges = (key) => setOpenMapChanges((open) => {
        const next = new Set(open);
        if (!next.delete(key)) next.add(key);
        return next;
    });
    const [error, setError] = useState("");
    // The skip that error stopped, made without the AI ({ said: the error, run }), offered under it for as long as it is the one shown.
    const [goOn, setGoOn] = useState(null);
    const [fallbackWarning, setFallbackWarning] = useState("");
    // A turn generated but NOT written, waiting on the player: { kind, message,
    // retries } (HeldTurnNotice). Nothing has been saved, so there is no
    // rollback to run: the game is still on its pre-turn date. `retries` counts
    // the tries for the turn currently held — without it a failed retry
    // re-renders the identical message and reads as a dead button, which is
    // exactly how it read in testing.
    // The widget is mounted afresh for each campaign, and a turn held in this one
    // outlives a visit to another: its notice is put back from the hold itself,
    // with the message it was held with (heldTurnOnOpen).
    const [held, setHeld] = useState(heldTurnOnOpen);
    // Agents whose report failed after the turn was written (with Save AI
    // requests off each asks on its own, after the write): told, with a retry.
    // The newest turn could not be saved as a restore point (restorePointSaved):
    // a turn written without one (AI/gameplay.js captureRollbackSnapshot) cannot
    // be undone, and the Events page says so with the turn.
    const [restorePointMissing, setRestorePointMissing] = useState(false);
    const [isRetryingHeld, setIsRetryingHeld] = useState(false);
    // A turn held by an error, keeping the count when the same kind holds it again.
    const holdFrom = (heldError) => setHeld((current) => ({
        kind: heldError.heldKind,
        message: heldError.message || "The turn is held.",
        // What failed, for a turn held on the player's events.
        failures: heldError.playerFailures ?? null,
        retries: current?.kind === heldError.heldKind ? current.retries : 0,
    }));
    // A time skip that finished while another campaign was open, kept for this
    // one (AI/gameplay.js loadParkedTurn): set means it waits for the player to
    // apply or discard it. Nothing of it has been written.
    const [parkedHeld, setParkedHeld] = useState(() => Boolean(getParkedTurn()));
    const [isApplyingParked, setIsApplyingParked] = useState(false);
    // The structured-output ladder has now twice found the same lower method
    // working for this endpoint. Offered rather than applied: the app does the
    // discovery, the player makes the decision. Checked after a turn ends, so it
    // never interrupts one.
    const [modeSuggestion, setModeSuggestion] = useState(null);
    // The evidence can settle on any call to that endpoint (a Game Master
    // request, suggestions, a stat sheet), not only a skip, and main.jsx says so
    // with ai:structured-mode-suggestion. Until the player answers, every call
    // there walks down the ladder again and pays for the failed rungs, so the
    // offer comes at once when no turn is running, else when the running one
    // ends — never in the middle of one.
    const [modeEvidence, setModeEvidence] = useState(0);
    const turnRunning = isLoading || isRetryingHeld || isApplyingParked;
    useEffect(() => {
        const noted = () => setModeEvidence((count) => count + 1);
        window.addEventListener("ai:structured-mode-suggestion", noted);
        return () => window.removeEventListener("ai:structured-mode-suggestion", noted);
    }, []);
    useEffect(() => {
        if (modeEvidence && !turnRunning) setModeSuggestion(getStructuredModeSuggestion());
    }, [modeEvidence, turnRunning]);
    // Holds the in-flight jump's AbortController so the Cancel button can stop it.
    const jumpAbortRef = React.useRef(null);
    // What the open request had got to when Cancel was pressed, for the log line
    // the cancel writes: by the time the cancel has unwound, the request is closed.
    const cancelledRequestRef = React.useRef(null);
    const [visibleEventCount, setVisibleEventCount] = useState(1);
    // How many turns can be undone (a restore point is captured at the start of
    // each turn). The index, not the snapshots: the full list carries every
    // prior world. Only the unbroken run back from the last turn counts
    // (runtime/turnCommit.js): past a turn that saved none, an Undo would take
    // back more than one turn, and the engine refuses it. Re-read whenever the
    // round changes — after a jump or undo — and when a restore point is saved.
    const loadRollbackSnapshotCount = async () => undoableTurns(await loadRollbackSnapshotIndex(), { round: gameData?.round || 1, game:gameData });
    const [undoCount, setUndoCount] = useRestorePointReading(loadRollbackSnapshotCount, 0, [gameData?.round,gameData?.playerControl?.revision,gameData?.country]);
    // Him in space (space/age/stopped.js): whether the Earth is stopped, and the day he left it on, kept to go back to. Nothing is read for a game without.
    const inSpace = Boolean(worldState?.hisSpace?.age) && !inSharedGame() && !(sharedDays > 0), earthStopped = inSpace ? worldState.hisSpace.age.stopped ?? null : null;
    const [leftOn] = useRestorePointReading(async () => (inSpace ? theDayHeLeft(await loadRollbackSnapshotIndex(), { round: gameData?.round || 1 })?.fromDate ?? "" : ""), "", [inSpace, Boolean(earthStopped), gameData?.round, gameData?.country]);
    const openPanel = typeof onSetPanel === "function" ? activePanel : localOpenPanel;
    const isMobile = useIsMobile();
    // Wherever the « » are finger-sized (a touch screen, a phone either way
    // up), the country sits over the date: beside it, it was cut to its first
    // letters.
    const touch = useTouchPrimary();
    const stackCountry = isMobile || touch;
    const countryButton = isMobile && typeof onToggleCountry === "function";
    const CountryStack = countryButton ? "button" : "div";
    // The player's switch, or the system's reduced-motion setting.
    const disableEventCamera = useMotionSetting(MAP_SETTING_KEYS.disableEventCamera);

    useEffect(() => {
        ensureTimelineStyles();
    }, []);

    useEffect(() => {
        let cancelled = false;

        // Each on its own. The stock outlines come from tile archives that a
        // drawn map does not use and an install may not have at all; they used
        // to share one Promise.all with the names, so a missing archive (a 404)
        // took the country and region names down with it — and with them the
        // event camera, the cards' links and the names in "N map changes".
        const loadLookups = async () => {
            const settle = async (label, load, fallback) => {
                try {
                    return (await load()) ?? fallback;
                } catch (lookupError) {
                    if (!cancelled) console.warn(`Timeline lookups: the ${label} could not be loaded; going on without them.`, lookupError);
                    return fallback;
                }
            };
            const [countries, regions, nextCountryBounds, nextRegionBounds] = await Promise.all([
                settle("country names", loadCountryNames, []),
                settle("region catalog", loadRegionCatalog, []),
                settle("stock country outlines", loadCountryBounds, new Map()),
                settle("stock region outlines", loadRegionBounds, new Map()),
            ]);

            if (cancelled) {
                return;
            }

            setCountryBounds(nextCountryBounds);
            setCountryCatalog(countries);
            setRegionBounds(nextRegionBounds);
            setRegionCatalog(regions);
        };

        loadLookups();

        return () => {
            cancelled = true;
        };
    }, []);

    // The store owns the refresh and the never-move-the-clock-backwards guard.
    // Left here is the panel's own reaction to an undone turn: the live warning
    // belongs to the discarded turn. The turn now newest was seen in full before
    // the undone one was made, and the reel shows it so (the effect on the
    // newest turn, below).
    useEffect(() => {
        const handleRolledBack = () => {
            setFallbackWarning("");
            setRestorePointMissing(false);
        };
        window.addEventListener("oh:rolled-back", handleRolledBack);
        return () => window.removeEventListener("oh:rolled-back", handleRolledBack);
    }, []);

    // Pre-game history: a fresh game (round 1, no events, no turns) gets its
    // backstory once, the first time the player actually enters it — its
    // scenario's own pre-history (runtime/scenarioPrehistory.js), or, for a
    // scenario made before scenarios kept one, generated from its "World
    // Before Round One" briefing. Waits out the main menu so tokens are never
    // spent on a game the player is only hovering past; every other guard
    // (busy lock, still-the-same-game check, the done-marker) lives in
    // maybeGeneratePregameHistory itself. The menu state is a dependency
    // because nothing else re-renders this when the player finally enters the
    // game.
    const mainMenuOpen = useMainMenuOpen();
    const pregameAttemptedRef = React.useRef(null);
    useEffect(() => () => {
        pregameAttemptedRef.current?.abort();
        pregameAttemptedRef.current = null;
    }, [flagGameId]);
    useEffect(() => {
        if (pregameAttemptedRef.current || !gameData || !worldState) {
            return;
        }
        const fresh =
            (Number(gameData.round) || 1) === 1 &&
            (events?.length ?? 0) === 0 &&
            (worldState.simulationHistory?.length ?? 0) === 0;
        if (!fresh || (!String(worldState.startingTimelineText ?? "").trim() && !prehistoryHasContent(worldState.prehistory))) {
            return;
        }
        if (isMainMenuOpen()) {
            return;
        }
        const controller = new AbortController();
        pregameAttemptedRef.current = controller;
        maybeGeneratePregameHistory({
            waitForIdle: true,
            signal: controller.signal,
            canStart: () => !isMainMenuOpen() && String(getLibraryState()?.activeGame?.id || "") === flagGameId,
        }).then((outcome) => {
            if (outcome === "later" && pregameAttemptedRef.current === controller) pregameAttemptedRef.current = null;
        }).catch(() => {});
    }, [gameData, worldState, events, mainMenuOpen, flagGameId]);

    // The fronts a scenario begins with (runtime/fronts/scenarioFronts.js) are
    // built into battlefields once, when the game is entered: no request is
    // made, the engine opens them where the two sides' ground meets. After the
    // scenario's own pre-history, which writes the wars they are fought in, so
    // it waits while that is still to be applied; when something else is at
    // work on the game it is tried again with the next change of the world.
    // The list is cleared from the world once built, which is what stops this.
    const scenarioFrontsAttemptedRef = React.useRef(false);
    useEffect(() => {
        if (scenarioFrontsAttemptedRef.current || !gameData || !worldState) {
            return;
        }
        if (!Array.isArray(worldState.scenarioFronts) || worldState.scenarioFronts.length === 0) {
            return;
        }
        const fresh =
            (Number(gameData.round) || 1) === 1 &&
            (events?.length ?? 0) === 0 &&
            (worldState.simulationHistory?.length ?? 0) === 0;
        if ((fresh && prehistoryHasContent(worldState.prehistory)) || isMainMenuOpen()) {
            return;
        }
        scenarioFrontsAttemptedRef.current = true;
        maybeOpenScenarioFronts()
            .then((outcome) => {
                if (outcome === "later") scenarioFrontsAttemptedRef.current = false;
            })
            .catch(() => {});
    }, [gameData, worldState, events, mainMenuOpen]);

    function setPanel(panelName) {
        // Where the player was looking, in detailed mode. On its own a panel
        // change is trivia; interleaved with the turn and API entries it is what
        // turns "it broke" into a reproduction — which panel was open when the
        // crash landed, and what they had opened just before.
        logDebugEvent("ui", `Panel: ${panelName || "closed"}`, undefined, { verbose: true });
        if (typeof onSetPanel === "function") {
            onSetPanel(panelName);
            return;
        }

        setLocalOpenPanel(panelName);
    }

    function togglePanel(panelName) {
        // While a skip runs, only its own panels: the Timeline, and the Events
        // panel a watched skip streams into, so the player can go back to it
        // after looking for Cancel. (The guard is from before live skips: «
        // did nothing for the whole of one.)
        if (isLoading && panelName !== "skip" && !(panelName === "history" && skipInFlight)) {
            return;
        }

        logDebugEvent("ui", `Panel toggled: ${panelName}`, undefined, { verbose: true });

        if (typeof onTogglePanel === "function") {
            onTogglePanel(panelName);
            return;
        }

        setLocalOpenPanel((current) => (current === panelName ? null : panelName));
    }

    // retryDirective: a whole skip run again from a turn held on the player's
    // events, telling the model what failed the first time.
    // `mode` "home": the Earth, stopped while he was in space, catches up with him (AI/spaceSkip.js startTheEarth); `fly`: once he is back on it.
    const runJump = async (days, mode = "jump", { told = days, retryDirective = "", fly = false } = {}) => {
        const again = () => { playWithoutAi(true); void runJump(days, mode, { told, fly }); };
        // A held turn's retry holds the controller too: a skip started under it
        // would run a second turn from the same pre-jump world, and the later
        // write would replace the earlier. The panel greys the buttons out
        // (`busy`); this is the backstop behind them.
        // (Nor while time that ran by itself is still being written down.)
        if (!gameData || days == null || isLoading || jumpAbortRef.current || liveSpeed()) {
            return;
        }
        // A shared game's rounds are the host's (multiplayer/): each ends on the
        // host's timer, or sooner when enough players are ready.
        if (inSharedGame()) {
            setPanel("skip");
            setError("In a shared game the host's timer ends each round, or enough players pressing Ready on the round bar at the top.");
            return;
        }

        // What was being thought through ahead of time stops: the skip fights its own period now, and has whatever of
        // it was already thought through (AI/frontPrethink.js). Its length is the next one's to think through.
        stopFrontsPrethink();
        if (mode === "jump") rememberSkipLength(days);

        // Nothing in the Fallback list can answer — every model Spent or
        // Unusable: say when the first comes back, or what to fix, rather than
        // spend the turn finding out and falling back to canned events. An
        // empty list is left to the start-of-game prompt, as a missing key is.
        const without = aiOff();
        const fallbackEntries = without ? [] : getResolvedFallbackList();
        const availability = fallbackAvailability({ entries: fallbackEntries, store: fallbackStateStore });
        if (fallbackEntries.length && !availability.canAnswer) {
            const reason = describeUnavailable({ entries: fallbackEntries, store: fallbackStateStore });
            setPanel("skip");
            const said = availability.nextEntry ? `${reason} Add a backup in Settings → AI to keep playing now.` : reason;
            setError(said);
            setGoOn({ said, run: again });
            logDebugEvent("turn", "Timeline jump not started: nothing in the Fallback list can answer.", {
                firstBack: availability.nextEntry?.label ?? "(none — every model is Unusable)",
                ...(availability.nextResetAt ? { at: new Date(availability.nextResetAt).toISOString() } : {}),
            });
            return;
        }

        // Worked out before the flag goes up: only the finally lowers it, so a
        // throw before the try would leave the panel live for good.
        const landingDate = mode !== "jump" ? "" : jumpTargetDate(currentDate, lengthOf(days));
        // Settings, AI: off leaves the skip behind the Timeline panel's spinner.
        const live = getMapSettingDefaultOn(MAP_SETTING_KEYS.liveSkipEvents);

        // Watched from the Events panel, which fills as the model writes and
        // carries the spinner underneath. A failed or held turn goes back to the
        // Timeline panel, where those notices live.
        setPanel(live ? "history" : "skip");
        setIsLoading(true);
        setSkipInFlight(live);
        setJumpProgress("");
        setStreamedEvents([]);
        // A carry the last turn never consumed (a failed or cancelled skip
        // leaves the newest record where it was) must not reach this one.
        revealCarryRef.current = null;
        if (live) {
            setOpenMapChanges(new Set());
            // Only when live: behind the spinner the reveal effect never re-runs,
            // so a failed skip would leave the previous turn collapsed to one event.
            setVisibleEventCount(1);
            setLiveRange({ from: mode === "home" ? earthStopped?.since || currentDate : currentDate, to: landingDate });
            // Nothing is written yet, so the world on screen is the base.
            setLiveStageBase(cloneWorldForStaging(worldState));
        }
        setError("");
        setFallbackWarning("");
        // simulateTimelineJump abandons any held turn when it starts, so a notice
        // left on screen would offer buttons with nothing behind them.
        setHeld(null);
        setParkedHeld(false);
        setRestorePointMissing(false);

        // The turn is the unit a bug report is written in ("I jumped a month and
        // the border went wrong"), so both ends of it go in the diagnostics log
        // with the timing between them — a jump that took eleven minutes and one
        // that took eleven seconds are different bugs, and the wall-clock
        // timestamps are the only way to tell them apart after the fact.
        const startedAt = Date.now();
        setProgressStartedAt(startedAt);
        logDebugEvent("turn", mode === "home" ? "The Earth goes on after his time in space." : `Timeline ${mode === "auto" ? "auto-jump" : "jump"} started: ${days} day(s) from ${gameData.gameDate || "unknown"}.`, {
            round: gameData.round ?? 0,
        });

        const controller = new AbortController();
        jumpAbortRef.current = controller;
        cancelledRequestRef.current = null;
        try {
            // No onEvents with the setting off: nothing streams anywhere.
            const onEvents = live ? showStreamedEvents : undefined;
            const result = mode === "auto"
            ? await simulateAutoJump({ days, signal: controller.signal, onProgress: showSkipPhase, onEvents, retryDirective })
            : mode === "home"
            ? await startTheEarth({ fly, signal: controller.signal, onProgress: showSkipPhase, onEvents })
            : await simulateTimelineJump({
                days,
                told,
                retryDirective,
                signal: controller.signal,
                // What the skip is doing right now, in its own words
                // (AI/skipPhases.js). Without this the spinner said the same
                // thing throughout and a working turn read as a frozen one.
                onProgress: showSkipPhase,
                // And the events, as they are written.
                onEvents,
            });
            // No turn of the Earth's was made: no day had gone by, or something up there needs him before he is home.
            if (result.justGoing || result.stoppedShort) {
                setGameData(result.game);
                setWorldState(result.world);
                setPanel("skip");
                return;
            }
            // Before the record changes, so what was uncovered stays uncovered.
            // Not for a fallback turn: the canned period is not the round that
            // was on screen, so it is read from the beginning.
            if (result.generation?.source !== "fallback") carryLiveReveal();
            setRestorePointMissing(result.restorePointSaved === false);
            setGameData(result.game);
            setEvents(result.events);
            setWorldState(result.world);
            // While the player reads what came of it, the next period's land war is thought through (AI/frontPrethink.js).
            scheduleFrontsPrethink();
            const elapsed = `${Math.round((Date.now() - startedAt) / 1000)}s`;
            // This turn's events, not the campaign's. result.events is every event
            // the game holds: a player's report of round 6 listed the death of
            // Roosevelt and the fall of Berlin from the pregame history as that
            // turn's world changes, with the whole game's totals beside them.
            const lastTurn = (result.world?.simulationHistory ?? [])[0] ?? null;
            const turnEventIds = new Set((lastTurn?.eventIds ?? []).map(String));
            const turnEvents = turnEventIds.size
                ? (result.events ?? []).filter((event) => turnEventIds.has(String(event?.id)))
                : [];            if (result.generation?.source === "fallback") {
                setFallbackWarning(`The game wrote this turn itself: ${result.generation.fallbackReason || "the AI gave no answer it could use"}`);
                // A fallback is the single most reported bug in the game, and the
                // reason is otherwise only reachable through the details the
                // history panel's Save button attaches — which cover the LAST
                // turn only, so a session with three fallbacks could report
                // exactly one of them.
                logDebugEvent("turn", `Turn FELL BACK after ${elapsed}: ${result.generation.fallbackReason || "structured AI output was unavailable"}`, {
                    round: result.game?.round ?? 0,
                    toDate: result.game?.gameDate || "",
                });
            } else {
                logDebugEvent("turn", `Turn finished in ${elapsed} — now ${result.game?.gameDate || "unknown"}.`, {
                    round: result.game?.round ?? 0,
                    events: turnEvents.length,
                    totalEvents: result.events?.length ?? 0,
                    source: result.generation?.source || "ai",
                });
                // A skip that wrote none of his record lines, its events about him read again for them, in the
                // background (AI/main.jsx checkSkipForRecords). Days must have passed: a scene is not a period.
                checkRecordsForCommittedSkip(result);
            }
            // What the turn actually DID to the world, in detailed mode. This is
            // the entry that answers the most common report there is — "the
            // event said my army took the province but the border never moved".
            // Every impact array is counted (EVENT_IMPACT_KEYS): a wartime capture
            // or occupation is a de-facto control op, not a legal transfer, so a
            // correct occupation turn shows `regionControlOps` beside
            // `regionTransfers: 0`, and only a turn whose events describe a
            // capture with both at zero moved nothing. Titles and counts, not
            // event prose: the prose is in the player's own screenshot, and it is
            // the part of a log they are least comfortable posting.
            const changeCount = (impactKey) => turnEvents
                .reduce((total, event) => total + (event?.impacts?.[impactKey]?.length ?? 0), 0);
            logDebugEvent("turn", `Turn ${result.game?.round ?? 0} world changes.`, {
                events: turnEvents.map((event) => event?.title || "(untitled)"),
                ...Object.fromEntries(EVENT_IMPACT_KEYS.map((key) => [key, changeCount(key)])),
                units: result.world?.units?.length ?? 0,
                pendingUnitOrders: result.world?.pendingUnitOrders?.length ?? 0,
                projects: result.world?.projects?.length ?? 0,
                summary: lastTurn?.summary || "",
            }, { verbose: true });

            setPanel("history");
        } catch (jumpError) {
            // Every notice that explains why lives in the Timeline panel, so go
            // back rather than leave the player on a panel that stopped filling.
            setPanel("skip");
            if (controller.signal.aborted || jumpError?.name === "AbortError") {
                // Player cancelled — nothing was written, so just close out quietly.
                setError("");
                // With how long it had run and what its open request had
                // received: a report of skips "failing" that were in fact
                // cancelled a minute or two into a slow answer reads at a glance.
                logDebugEvent("turn", `Turn cancelled by the player after ${Math.round((Date.now() - startedAt) / 1000)} s; ${describeRequestActivity(cancelledRequestRef.current)}.`);
            } else if (jumpError?.heldKind) {
                // Not a failed turn: it is generated and HELD unwritten — on a
                // segment that did not come back, the board, or a failed check —
                // and a retry re-runs only what failed.
                setError("");
                holdFrom(jumpError);
                logDebugEvent("turn", `Turn HELD after ${Math.round((Date.now() - startedAt) / 1000)}s (${jumpError.heldKind}); nothing was written.`, jumpError.message);
            } else {
                console.error("Failed to simulate jump:", jumpError);
                const said = playerFacingJumpError(jumpError);
                setError(said);
                if (!without) setGoOn({ said, run: again });
            }
        } finally {
            jumpAbortRef.current = null;
            setIsLoading(false);
            setSkipInFlight(false);
            setJumpProgress("");
            setProgressStartedAt(0);
            setStreamedEvents([]);
            setLiveStageBase(null);
            // Between turns, never during one. If the ladder has learned
            // something consistent about this endpoint, offer it now.
            setModeSuggestion(getStructuredModeSuggestion());
        }
    };

    // The presses of the Earth stopped (Space/SpaceTime.jsx), from the date bar or the Space screen: "" once done, or why it couldn't be. Coming home is a skip
    // and is watched as one; the others ask the AI nothing. `from` "space": he stays on the screen he pressed it on.
    // `what` "wait": he lets so many `days` go by where he is held (Space/made/join/InCity.jsx), as the Timeline's own skip; with the Earth stopped it is space's.
    const runInSpace = async ({ what, step = 0, days = 0, from = "" }) => {
        if (liveSpeed()) {
            await pauseLive();
            // (The days that went by till here are written down: the skip begins from those.)
            if (what === "wait") { await new Promise((go) => { setTimeout(go, 100); }); return runInSpaceRef.current({ what, days, from }); }
        }
        if (what === "wait" && !earthStopped) {
            if (!gameData || isLoading || jumpAbortRef.current) return "A turn is being made. Wait for it to finish.";
            await runJump(days, "jump");
            return "";
        }
        if (what === "home" || what === "here") {
            if (isLoading || jumpAbortRef.current) return "A turn is being made. Wait for it to finish.";
            // (The skip is watched from where he is. Home again, he is on the Earth's own map.)
            void Promise.resolve(runJump(0, "home", { fly: what === "home" })).then(() => { if (what === "home" && !himOn(getRuntimeValue("world"), String(getRuntimeValue("game")?.gameDate ?? "").slice(0, 10))) shutSpace(); });
            return "";
        }
        if (!gameData || isLoading || jumpAbortRef.current) return "A turn is being made. Wait for it to finish.";
        const controller = new AbortController(), stays = from === "space";
        jumpAbortRef.current = controller;
        cancelledRequestRef.current = null;
        stopFrontsPrethink();
        if (!stays) setPanel("skip");
        setIsLoading(true);
        setProgressStartedAt(Date.now());
        setJumpProgress("");
        setError("");
        setFallbackWarning("");
        setRestorePointMissing(false);
        logDebugEvent("turn", `In space: ${what}.`, { round: gameData.round ?? 0 });
        try {
            const back = what === "back" ? await backToTheDayYouLeft() : null;
            const result = back ? back.bundle : what === "back" ? null : what === "stop" ? await stopTheEarth() : await skipInSpace({ step, days, onProgress: showSkipPhase, signal: controller.signal });
            if (!result) return "That day is no longer kept.";
            setGameData(result.game);
            setEvents(result.events);
            setWorldState(result.world);
            setRestorePointMissing(result.restorePointSaved === false);
            if (back) setUndoCount(back.remaining);
            if (!stays && what !== "stop") { setVisibleEventCount(1); setPanel("history"); }
            return "";
        } catch (problem) {
            if (controller.signal.aborted || problem?.name === "AbortError") return "";
            console.error("In space:", problem);
            const said = problem?.message || "That could not be done.";
            if (!stays) setError(said);
            return said;
        } finally {
            jumpAbortRef.current = null;
            setIsLoading(false);
            setJumpProgress("");
            setProgressStartedAt(0);
        }
    };
    const runInSpaceRef = React.useRef(null);
    runInSpaceRef.current = runInSpace;
    useEffect(() => runSpaceTime((press) => runInSpaceRef.current(press)), []);

    // Catch up (runtime/storyDate.js): the Advisor or the Week Planner asks for the clock to be brought to the date
    // the chat's story has reached, a skip told that the chat already told those days.
    const catchUpRef = React.useRef(null);
    catchUpRef.current = async (date) => {
        const from = currentDate;
        const days = catchUpDays(from, date);
        if (days < 1) return;
        if (liveSpeed()) { await pauseLive(); setTimeout(() => catchUpRef.current?.(date), 100); return; }
        const chat = await readPlayerAdvisorMessages().then((all) => advisorMessagesFor(all, CHIEF_ADVISOR_THREAD)).catch(() => []);
        runJump(days, "jump", { retryDirective: catchUpNote(from, date, catchUpTold(chat, from)) });
    };
    useEffect(() => {
        const onCatchUp = (event) => catchUpRef.current?.(String(event?.detail?.date || ""));
        window.addEventListener("oh:catch-up", onCatchUp);
        return () => window.removeEventListener("oh:catch-up", onCatchUp);
    }, []);

    // Only refs inside, so one function for the life of the widget: the Cancel
    // buttons and the listener below share it.
    const cancelJump = useCallback(() => {
        const controller = jumpAbortRef.current;
        // A second press while the first unwinds has nothing left to read.
        if (!controller || controller.signal.aborted) return;
        // Read before the abort: it closes the request this is taken from.
        cancelledRequestRef.current = requestActivity.current();
        controller.abort(new DOMException("Timeline jump cancelled.", "AbortError"));
    }, []);

    // "Cancel all AI requests" (Settings → AI requests) stops a skip, or a held
    // turn's retry, the way its own Cancel does. On its own the stop reaches only
    // the request in flight (AI/aiRequestControl.js): the skip's signal stayed
    // live, so a single-request skip took the failure for a model that would not
    // answer and wrote its canned turn, and a longer one went on to make its
    // next request after the player had asked for all of them to stop. Every
    // press counts, with a request in flight or between two of them.
    useEffect(() => {
        const stopWithTheRest = (event) => {
            if (event?.detail && "cancelled" in event.detail) cancelJump();
        };
        window.addEventListener(AI_REQUEST_CONTROL_EVENT, stopWithTheRest);
        return () => window.removeEventListener(AI_REQUEST_CONTROL_EVENT, stopWithTheRest);
    }, [cancelJump]);

    // A skip that finished while another campaign was open was kept for this one,
    // in memory and in the campaign's store (AI/gameplay.js loadParkedTurn), and
    // is offered here when this campaign's widget comes up, after a restart too:
    // the player applies or discards it. One this campaign has moved on from is
    // dropped, and said so.
    useEffect(() => {
        let current = true;
        void loadParkedTurn().then((kept) => {
            if (!current) return;
            if (kept?.discarded) {
                setParkedHeld(false);
                setError(PARKED_TURN_STALE_NOTE);
                setPanel("skip");
            } else if (kept) {
                setParkedHeld(true);
                setPanel("skip");
            } else {
                setParkedHeld(false);
            }
        }).catch((loadError) => {
            console.warn("[timeline] the kept skip could not be loaded.", loadError);
        });
        return () => {
            current = false;
        };
    // Once, when this campaign's widget comes up: it is mounted afresh for each.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Write the kept skip. Nothing is generated or asked again (AI/gameplay.js
    // applyParkedTurn), and it lands like any skip. Busy like a skip, for the
    // same reasons as a held turn's retry below.
    const applyHeldParked = async () => {
        if (isApplyingParked || isLoading || jumpAbortRef.current) return;
        setIsApplyingParked(true);
        setIsLoading(true);
        setError("");
        const startedAt = Date.now();
        const controller = new AbortController();
        jumpAbortRef.current = controller;
        try {
            const result = await applyParkedTurn({ signal: controller.signal });
            setParkedHeld(false);
            if (!result) return;
            setRestorePointMissing(result.restorePointSaved === false);
            setGameData(result.game);
            setEvents(result.events);
            setWorldState(result.world);
            setVisibleEventCount(1);
            checkRecordsForCommittedSkip(result);
            logDebugEvent("turn", `Kept skip applied in ${Math.round((Date.now() - startedAt) / 1000)}s — now ${result.game?.gameDate || "unknown"}.`, {
                round: result.game?.round ?? 0,
                events: result.events?.length ?? 0,
            });
            setPanel("history");
        } catch (parkedError) {
            if (controller.signal.aborted || parkedError?.name === "AbortError") {
                // Cancelled. Still kept when nothing was written (applyParkedTurn
                // puts it back), so the notice stays while it is.
                setParkedHeld(Boolean(getParkedTurn()));
                logDebugEvent("turn", "Applying the kept skip was cancelled.");
            } else if (parkedError?.heldKind) {
                // Held now, like any skip (at the board, or on a check): one
                // notice at a time.
                setParkedHeld(false);
                holdFrom(parkedError);
            } else {
                setParkedHeld(Boolean(getParkedTurn()));
                setError(parkedError.message || "The time skip that finished while another game was open could not be added.");
            }
        } finally {
            jumpAbortRef.current = null;
            setIsApplyingParked(false);
            setIsLoading(false);
            setModeSuggestion(getStructuredModeSuggestion());
        }
    };

    // Throw the kept skip away. Nothing of it was ever written.
    const discardHeldParked = async () => {
        setParkedHeld(false);
        // Released at once, as the other discards are, so the campaign is not
        // busy for a tick while the lazy module loads; the stored copy follows.
        discardParkedTurn();
        try {
            await discardKeptTurn();
        } catch (discardError) {
            console.warn("[timeline] the kept skip could not be discarded.", discardError);
        }
    };

    // Finish the held turn by re-running only what failed: the one segment
    // and the ones after it, the board call, or the failed checks. What was
    // already generated is not regenerated — on a slow model that is the
    // difference between seconds and minutes. `withoutFailedChecks` (checks
    // only) takes the turn as the failed checks left it, asking no check again.
    // keep (a turn held on the player's events): the turn lands as it is.
    //
    // Busy like a skip (isLoading): it writes a turn like one, so the skips,
    // Auto-jump and Undo wait for it, and its Cancel is the skip's.
    const retryHeld = async ({ withoutFailedChecks = false, keep = false } = {}) => {
        // Never beside a skip, an undo or another retry: it writes a turn too.
        if (isRetryingHeld || isLoading || jumpAbortRef.current || !held) return;
        const { kind } = held;
        // A segment retry writes the rest of the round, so it streams like a jump.
        const live = kind === HELD_TURN.segment && getMapSettingDefaultOn(MAP_SETTING_KEYS.liveSkipEvents);
        setIsRetryingHeld(true);
        setIsLoading(true);
        if (!withoutFailedChecks && !keep) setHeld((current) => (current ? { ...current, retries: current.retries + 1 } : current));
        setJumpProgress("");
        if (kind === HELD_TURN.segment) {
            setSkipInFlight(live);
            setStreamedEvents([]);
            revealCarryRef.current = null;
        }
        if (live) {
            setOpenMapChanges(new Set());
            setVisibleEventCount(1);
            // The finished segments are in hand; the retry writes the rest.
            setLiveRange({ from: currentDate, to: "" });
            setLiveStageBase(cloneWorldForStaging(worldState));
            setPanel("history");
        }
        const startedAt = Date.now();
        setProgressStartedAt(startedAt);
        const controller = new AbortController();
        jumpAbortRef.current = controller;
        cancelledRequestRef.current = null;
        try {
            const options = { signal: controller.signal, onProgress: showSkipPhase };
            const result = kind === HELD_TURN.segment
                ? await retryPendingJumpSegment({ ...options, onEvents: live ? showStreamedEvents : undefined })
                : kind === HELD_TURN.board
                    ? await retryPendingProjectsJump({ signal: controller.signal })
                    : kind === HELD_TURN.events
                        ? await retryHeldPlayerEvents({ ...options, keep })
                        : await retryPendingChecksJump({ ...options, withoutFailedChecks });
            if (kind === HELD_TURN.segment) carryLiveReveal();
            else setVisibleEventCount(1);
            setRestorePointMissing(result.restorePointSaved === false);
            setGameData(result.game);
            setEvents(result.events);
            setWorldState(result.world);
            setHeld(null);
            checkRecordsForCommittedSkip(result);
            logDebugEvent("turn", `Held turn (${kind}) finished ${withoutFailedChecks ? "without its failed checks " : keep ? "as it was " : ""}in ${Math.round((Date.now() - startedAt) / 1000)}s — now ${result.game?.gameDate || "unknown"}.`, {
                round: result.game?.round ?? 0,
                events: result.events?.length ?? 0,
            });
            // The turn is written: its events, as a skip that lands shows them.
            setPanel("history");
        } catch (retryError) {
            if (controller.signal.aborted || retryError?.name === "AbortError") {
                // Cancelled. The turn is still held and still unwritten, so leave
                // the notice up rather than implying it was resolved.
                logDebugEvent("turn", `Retry of the held turn (${kind}) cancelled by the player after ${Math.round((Date.now() - startedAt) / 1000)} s; ${describeRequestActivity(cancelledRequestRef.current)}. The turn is still held.`);
            } else if (retryError?.heldKind) {
                // Held again — by the same thing, or by what comes after it (the
                // segments finished and the board or a check holds it now). One
                // notice at a time, or the player is offered two retries for one
                // turn and only one of them does anything.
                holdFrom(retryError);
            } else {
                // What was held came back but the write did not. The held turn is
                // gone with it, so this is an ordinary turn failure from here.
                setHeld(null);
                setError(retryError.message || "Failed to finish the held turn.");
            }
        } finally {
            jumpAbortRef.current = null;
            setIsRetryingHeld(false);
            setIsLoading(false);
            setJumpProgress("");
            setProgressStartedAt(0);
            if (kind === HELD_TURN.segment) {
                setSkipInFlight(false);
                setStreamedEvents([]);
                setLiveStageBase(null);
            }
            // Between turns, as after a skip.
            setModeSuggestion(getStructuredModeSuggestion());
        }
    };

    // Throw the held turn away. Nothing was ever written, so there is nothing to
    // undo and no rollback to run — the player just loses the generation, as if
    // they had cancelled.
    const discardHeld = () => {
        if (held) discardHeldTurn(held.kind);
        setHeld(null);
    };

    // A turn held on the player's events, run again from the start: the same
    // length and mode, with the model told what failed. Nothing was written, so
    // there is nothing to undo; the new skip discards the held turn itself.
    const retryWholeSkip = async () => {
        if (isRetryingHeld || isLoading || held?.kind !== HELD_TURN.events) return;
        const rerun = await heldSkipToRerun();
        if (!rerun) {
            setHeld(null);
            return;
        }
        logDebugEvent("turn", "The whole skip is run again after the player's events failed.", {
            events: (rerun.failures?.events ?? []).map((event) => event.title),
            orders: (rerun.failures?.orders ?? []).map((order) => order.title),
        });
        await runJump(rerun.days, rerun.mode === "auto" ? "auto" : "jump", { told: rerun.told, retryDirective: rerun.directive });
    };

    const acceptModeSuggestion = () => {
        if (!modeSuggestion) return;
        acceptStructuredModeSuggestion(modeSuggestion.key, modeSuggestion.mode);
        setModeSuggestion(null);
    };

    const declineModeSuggestion = () => {
        if (!modeSuggestion) return;
        // Remembered for the session, so it asks once rather than every turn.
        declineStructuredModeSuggestion(modeSuggestion.key, modeSuggestion.mode);
        setModeSuggestion(null);
    };

    // stayOnHistory: called from the fallback warning's "Rollback turn" button,
    // which lives in the history panel — yanking that panel away mid-undo would
    // hide the very thing the player just acted on. The Timeline panel's own
    // undo button still switches, since that is where it is already looking.
    const runUndo = async ({ stayOnHistory = false } = {}) => {
        // Never under a skip or a retry still running: it would write its turn
        // on top of the one this rolls back to.
        if (isLoading || jumpAbortRef.current || undoCount <= 0 || liveSpeed()) {
            return false;
        }

        if (!stayOnHistory) setPanel("skip");
        setIsLoading(true);
        setJumpProgress("Undoing the turn…");
        setError("");
        setFallbackWarning("");

        logDebugEvent("turn", "Undoing the last turn.", { round: gameData?.round ?? 0, undoCount });
        try {
            const result = await rollBackToSnapshot(0);
            if (result) {
                logDebugEvent("turn", `Undo complete — back to ${result.bundle.game?.gameDate || "unknown"}.`, {
                    round: result.bundle.game?.round ?? 0,
                    remaining: result.remaining,
                });
                setGameData(result.bundle.game);
                setEvents(result.bundle.events);
                setWorldState(result.bundle.world);
                setVisibleEventCount(1);
                setUndoCount(result.remaining);
                setPanel("history");
                return true;
            }
        } catch (undoError) {
            console.error("Failed to undo turn:", undoError);
            setError(undoError.message || "Failed to undo the last turn.");
        } finally {
            setJumpProgress("");
            setIsLoading(false);
        }
        return false;
    };

    // Intervene (AI/intervene.js): whether the newest turn carries the journal
    // it needs, re-checked like the undo count. Cleared while a jump runs so a
    // half-revealed turn is never stopped under a new one.
    const latestTurnDate = worldState?.simulationHistory?.[0]?.date ?? "";
    const [canInterveneTurn] = useRestorePointReading(
        async () => Boolean(await canInterveneInLastTurn()),
        false,
        [gameData?.round, latestTurnDate],
    );

    // Stop the round after the events revealed so far. The engine rolls back to
    // the turn's snapshot and applies the kept prefix again, without a request;
    // the panel then shows the shorter turn, fully revealed.
    const runIntervene = async () => {
        const keep = Math.max(1, visibleEventCount);
        if (isLoading || jumpAbortRef.current || !canInterveneTurn) return false;
        setIsLoading(true);
        setError("");
        setFallbackWarning("");
        logDebugEvent("turn", `Intervening after event ${keep} of the last turn.`, { round: gameData?.round ?? 0 });
        try {
            const result = await interveneAfterEvent(keep);
            if (result) {
                logDebugEvent("turn", `Intervention complete — the round now stops on ${result.closingDate}.`, {
                    kept: result.kept,
                    dropped: result.dropped,
                });
                setRestorePointMissing(result.bundle?.restorePointSaved === false);
                setGameData(result.bundle.game);
                setEvents(result.bundle.events);
                setWorldState(result.bundle.world);
                setVisibleEventCount(result.kept);
                setPanel("history");
                return true;
            }
            setError("There was nothing to stop: the round has no events after the ones revealed.");
        } catch (interveneError) {
            console.error("Failed to intervene:", interveneError);
            setError(interveneError.message || "Failed to stop the round.");
        } finally {
            setIsLoading(false);
        }
        return false;
    };

    // Display-name lookups for the timeline's own labels, off the same catalogs
    // the camera resolves places from.
    const polityLookup = useMemo(
        () => new Map(countryCatalog.map((entry) => [entry.code, entry.name])),
        [countryCatalog],
    );
    const regionLookup = useMemo(
        () => new Map(regionCatalog.map((entry) => [entry.id, entry])),
        [regionCatalog],
    );

    const eventLookup = useMemo(() => buildEventLookup(events), [events]);
    const lookups = useMemo(() => ({ polityLookup, regionLookup }), [polityLookup, regionLookup]);

    // Read-only page projection: completed scenes share the preceding Events page.
    // The real commit order remains authoritative for restore points and engine checks.
    const timelineHistory = useMemo(() => projectTimelineHistory(worldState?.simulationHistory), [worldState?.simulationHistory]);
    // The newest turn alone: this runs on every world write, and an older turn
    // is built only while the player has turned back to it (below).
    const latestTurnRecord = useMemo(() => {
        const rawHistory = timelineHistory;
        return buildTurnRecord({
            entry: rawHistory[0],
            index: 0,
            history: rawHistory,
            eventLookup,
            game: gameData,
        });
    }, [eventLookup, gameData, timelineHistory]);
    // The turn picker in the panel's header: which of the kept turns is shown,
    // 0 for the newest (turnReveal.js shownTurnIndex). An older turn is shown
    // whole and read only: no reveal, no staging, no camera, no undo.
    const [turnChoice, setTurnChoice] = useState({ latestId: null, index: 0 });
    const keptTurnCount = timelineHistory.length;
    const [archiveOpen, setArchiveOpen] = useState(false);
    const archiveMode = archiveOpen && !skipInFlight;
    const archiveEvents = useMemo(() => olderLedgerEvents(events, worldState?.simulationHistory, unseenEventIds), [events, worldState?.simulationHistory, unseenEventIds]);
    const turnIndex = skipInFlight ? 0 : shownTurnIndex(turnChoice, latestTurnRecord?.id ?? null, keptTurnCount);
    const olderTurnRecord = useMemo(() => {
        if (turnIndex <= 0) return null;
        const rawHistory = timelineHistory;
        return buildTurnRecord({
            entry: rawHistory[turnIndex],
            index: turnIndex,
            history: rawHistory,
            eventLookup,
            game: gameData,
        });
    }, [eventLookup, gameData, turnIndex, timelineHistory]);
    const showTurn = (index) => { setArchiveOpen(false); setTurnChoice({ latestId: latestTurnRecord?.id ?? null, index }); };
    // Closing the panel puts it back on the newest turn for next time.
    useEffect(() => {
        if (openPanel !== "history") {
            setTurnChoice((choice) => (choice.index ? { latestId: null, index: 0 } : choice));
            setArchiveOpen(false);
        }
    }, [openPanel]);
    // Another panel asking for one event (SHOW_EVENT_ON_TIMELINE, turnReveal.js;
    // the Stats panel's war cards): open on the kept turn that holds it, with
    // the newest turn's reveal carried through it, and let the panel scroll to
    // it and mark it. `seq` makes a second ask for the same event a new one.
    const [focusRequest, setFocusRequest] = useState({ eventId: "", seq: 0 });
    const showEventRef = React.useRef(null);
    const putAwayRef = React.useRef(null);
    useEffect(() => { if (skipInFlight) setArchiveOpen(false); }, [skipInFlight]);
    useEffect(() => {
        putAwayRef.current = () => setPanel(null);
        showEventRef.current = (eventId, open = false) => {
            // As « does: while something runs, only a skip being watched opens it.
            if (isLoading && !skipInFlight) return;
            const index = findTurnIndexOfEvent(timelineHistory, eventId);
            if (index < 0) {
                if (skipInFlight || !uniqueLedgerEvent(archiveEvents, eventId)) { if (open) setPanel("history"); return; }
                setArchiveOpen(true);
                setPanel("history");
                setFocusRequest(previous => ({ eventId, seq: previous.seq + 1 }));
                return;
            }
            setPanel("history");
            // Mid-skip the panel is the turn being written; it only opens.
            if (skipInFlight) return;
            showTurn(index);
            if (index === 0) {
                const ids = (latestTurnRecord?.events ?? []).map((event) => event?.id).filter(Boolean);
                const through = ids.indexOf(eventId) + 1;
                if (through > visibleEventCount) {
                    setVisibleEventCount(through);
                    unseenEvents.markSeenThrough(ids, through);
                }
            }
            setFocusRequest((previous) => ({ eventId, seq: previous.seq + 1 }));
        };
    });
    useEffect(() => {
        const onShowEvent = (event) => showEventRef.current?.(String(event?.detail?.eventId ?? "").trim(), event?.detail?.open === true);
        window.addEventListener(SHOW_EVENT_ON_TIMELINE, onShowEvent);
        return () => window.removeEventListener(SHOW_EVENT_ON_TIMELINE, onShowEvent);
    }, []);
    const shownWrittenRecord = olderTurnRecord ?? latestTurnRecord;
    const awayPage = useMemo(() => (olderTurnRecord || !latestTurnRecord ? null : awayPageOn(worldState, latestTurnRecord.toDate)), [olderTurnRecord, latestTurnRecord, worldState]);
    const changedLines = useMemo(() => (olderTurnRecord || !latestTurnRecord ? [] : whatChangedOn(worldState, latestTurnRecord.toDate)), [olderTurnRecord, latestTurnRecord, worldState]);
    const persistedFallbackWarning = shownWrittenRecord?.source === "fallback"
    ? `The game wrote this turn itself: ${shownWrittenRecord.fallbackReason || "the AI gave no answer it could use"}`
    : "";
    // Built even with no events yet, so a skip that has not produced its first
    // does not leave the previous turn on screen as if it were this one.
    const liveTurnRecord = useMemo(() => (skipInFlight
        ? buildLiveTurnRecord({
            events: streamedEvents,
            fromDate: liveRange.from,
            toDate: liveRange.to,
            round: (gameData?.round || 0) + 1,
            rangeLabel: formatRange(liveRange.from, liveRange.to),
        })
        : null), [skipInFlight, streamedEvents, liveRange.from, liveRange.to, gameData?.round]);
    const displayRecord = liveTurnRecord ?? shownWrittenRecord;
    const totalVisibleEvents = displayRecord?.events?.length || 0;
    // Scene resolution happens only after reveal. A joined page is already read,
    // not a fresh reveal or a staged replay of multiple canonical generations.
    const displayedVisibleCount = !liveTurnRecord && (olderTurnRecord || displayRecord?.sceneAppendCount) ? totalVisibleEvents : visibleEventCount;
    // The newest revealed event, written turn or not: the camera follows the
    // live reveal for the same reason the map stages along with it. Not on an
    // older turn being reread: the map shows the world as it is now.
    const activeVisibleEvent =
    openPanel === "history" && !archiveMode && totalVisibleEvents > 0 && !olderTurnRecord
    ? displayRecord.events[Math.min(Math.max(displayedVisibleCount, 1), totalVisibleEvents) - 1]
    : null;

    // Resolve a valid date defensively: gameDate, else startDate, else nothing.
    // dayjs("") / dayjs(null) is an Invalid Date, so guard before formatting.
    // Dates dayjs can't parse but that ARE text ("1200 BCE", ancient-era
    // scenarios) display verbatim instead of "Undated".
    // Full display name, never the code: era polity name first, then the
    // base country name, then the raw value as a last resort.
    // Re-read when the game's features change, so the log's header follows a
// Player focus the player just changed in Settings.
    const activeFeatures = useActiveFeatures();
    const playerCountryCode = gameData?.country || "";
    // (Its lettering is the other windows' in a game played as one person, as the Timeline's is.)
    const onePerson = useRuntimeState("world", usesPhoneForChats);
    const playerCountry = playerCountryCode
    ? (worldState?.polityOverrides?.[playerCountryCode]?.name
        || polityLookup.get(playerCountryCode)
        || playerCountryCode)
    : "";
    // Over the date where it wouldn't fit beside it ("FINN O'H…", BUGS.md B-555).
    const overDate = stackCountry || String(playerCountry).length > 6;

    // Keeps the diagnostics log's header — and the in-game date stamped on every
    // entry it records from here on — in step with the campaign. This component
    // owns the game bundle, so it is the only place that knows all four of these
    // at once; everything else in the log reads them back out of the context.
    useEffect(() => {
        setDebugLogContext({
            gameDate: gameData?.gameDate || "",
            round: gameData?.round == null ? "" : String(gameData.round),
            difficulty: gameData?.difficulty || "",
            playerFocus: getActivePlayerFocus() ?? "off",
            playerCountry: playerCountry || playerCountryCode || "",
        });
    }, [gameData?.gameDate, gameData?.round, gameData?.difficulty, activeFeatures, playerCountry, playerCountryCode]);

    // "Save logging file" (TimelineHistoryPanel, next to the fallback warning):
    // the diagnostics log, with this fallback's own details attached at the top —
    // what was attempted and the raw model response — so a fallback can be
    // diagnosed from the one file the player sends. With logging off the same
    // details are copied on their own instead ("Copy debugging message"). Built
    // lazily on click, not kept in state, since it only ever matters if the
    // button is pressed.
    //
    // Only what the log's header does not already say. Provider, model, polity
    // and difficulty all sit in that header — and in the copied report's, which
    // reads the same context — so they are not repeated here; the round is
    // passed and dropped by the log if it matches.
    const buildFallbackIncident = () => {
        const record = latestTurnRecord;
        if (!record) return null;
        const actionsList = record.plannedActions.length
        ? record.plannedActions.map((action) =>
            `- ${action.title}${action.text && action.text !== action.title ? `: ${action.text}` : ""}`)
        : "(none queued)";
        // The events THIS fallback turn produced are generic canned text (no
        // diagnostic value) — exclude them and show what actually led up to it.
        const recordEventIds = new Set(record.events.map((event) => event.id));
        const priorEvents = events.filter((event) => !recordEventIds.has(event.id)).slice(-3);
        const recentEvents = priorEvents.length
        ? priorEvents.map((event) => `- ${event.date || "undated"}: ${event.title}`)
        : "(none)";

        return {
            kind: "turn-fallback",
            title: "AI turn fell back",
            fields: [
                ["Failure reason", record.fallbackReason || "(unknown)"],
                ["Mode", record.mode],
                ["Requested range", `${record.fromDate || "unknown"} -> ${record.toDate || "unknown"}`],
                ["Round", String(record.round ?? "")],
                ["Your Actions in this time skip", actionsList],
                ["Most recent prior events", recentEvents],
                [
                    // A transport failure or an empty answer has no model text to
                    // show, so do not label the note that explains that as rejected
                    // text — it sent readers hunting for a parsing bug when the real
                    // cause was the provider.
                    isResponseBodyNote(record.rawResponse)
                        ? "Model response"
                        : "The AI's answer that could not be used, as it came",
                    // Every fallback now fills this in — with the raw text when
                    // there was one, or with a note saying no response body arrived
                    // (gameplay.js). So an empty field can only be a turn recorded
                    // before that, and this line must not claim to know which
                    // failure it was.
                    record.rawResponse || "(not captured — recorded by an older build that only saved the failure reason; re-run the turn to capture the response, or the note explaining that none arrived)",
                ],
            ],
        };
    };
    const rawGameDate = gameData?.gameDate || gameData?.startDate || "";
    // Any game date, BC included ("March 1st, 218 BC"); prose dates show verbatim.
    const hasValidGameDate = isGameDate(rawGameDate);
    // A phone's widget is narrow (the country sits over the date there), so
    // abbreviate the month.
    const displayDate = !gameData
    ? "Loading..."
    : hasValidGameDate
    ? formatGameDateReadable(rawGameDate, isMobile && playerCountry ? "D MMM YYYY" : "D MMMM YYYY")
    : String(rawGameDate).trim() || "Undated";
    const currentDate = hasValidGameDate
    ? normalizeGameDate(rawGameDate)
    : dayjs().format("YYYY-MM-DD");
    // His votes, and where a skip lands by them: the rule the skip itself runs by (runtime/votes.js).
    // (None while the Earth is stopped: they come when it goes on.)
    const hasVotes = !worldState?.hisSpace?.age?.stopped && playerIsPerson(worldState, gameData?.country) && !inSharedGame() && !(sharedDays > 0);
    const calendar = hasVotes ? getActiveWorldDirection()?.scriptedEvents : null;
    const { votes, stop } = useMemo(() => (hasVotes
        ? { votes: voteCards(worldState, { date: currentDate, beats: calendar }), stop: dayThatStops(worldState, { from: currentDate, beats: calendar, player: gameData?.country || "" }) }
        : { votes: [], stop: null }), [hasVotes, worldState, currentDate, calendar, gameData?.country]);
    const stepInAt = hasVotes ? { world: worldState, date: currentDate, beats: calendar || [], player: gameData?.country || "", round: gameData?.round ?? 0 } : null;
    const lengthOf = (days) => daysBefore(stop, { from: currentDate, days });

    // Time that runs by itself (AI/liveTime.js), beside the skips: in any scenario, whoever he plays. (What only a skip can settle stops it, liveDays.js cantRun.)
    // The Timeline's skips and its Undo begin from the day the save stands on, so opening it pauses.
    const live = useLiveSpeed(), livePlays = Boolean(gameData?.country) && !inSharedGame() && !(sharedDays > 0) && !isMobile;
    const pressLive = (what) => {
        if (what === "pause") { void pauseLive(); return; }
        if (isLoading || isRetryingHeld || isApplyingParked || sceneInProgress) return;
        if (openPanel === "skip") setPanel(null);
        logDebugEvent("turn", `Time runs by itself: ${what}.`, { round: gameData?.round ?? 0 });
        void pressTime(what).catch((error) => console.warn("[live time]", error));
    };
    useEffect(() => { if (live && (openPanel === "skip" || mainMenuOpen)) void pauseLive(); }, [live, openPanel, mainMenuOpen]);
    useEffect(() => () => { if (liveSpeed()) void pauseLive().finally(forgetLive); else forgetLive(); }, []);

    // Readable by the async turn handlers, which close over the render that made
    // them while a skip outlives a great many renders.
    const visibleEventCountRef = React.useRef(1);
    const streamedEventsRef = React.useRef([]);
    useEffect(() => { visibleEventCountRef.current = visibleEventCount; }, [visibleEventCount]);
    useEffect(() => { streamedEventsRef.current = streamedEvents; }, [streamedEvents]);
    // Set the moment a watched skip lands, read once by the effect below.
    const revealCarryRef = React.useRef(null);
    // Which events were uncovered, not how many (turnReveal.js).
    const carryLiveReveal = () => {
        revealCarryRef.current = captureRevealCarry(streamedEventsRef.current, visibleEventCountRef.current);
    };

    // The last written turn's count, not the panel's, which mid-skip is the turn
    // being written.
    const writtenEventCount = latestTurnRecord?.events?.length || 0;

    // Where the reveal stands for the newest written turn (runtime/unseenEvents.js):
    // a skip that just landed shows its first event, a reload resumes where the
    // player was, and a turn with nothing unseen is shown whole. A failed or
    // cancelled skip comes back through here, which restores the previous reveal.
    useEffect(() => {
        // Mid-skip the reveal belongs to the turn being written, and the written
        // turn is the one before it.
        if (skipInFlight) return;
        const ids = (latestTurnRecord?.events ?? []).map((event) => event?.id).filter(Boolean);
        const carried = revealCarryRef.current;
        revealCarryRef.current = null;
        // Except for the turn just watched being written: making the player press
        // "Next event" back to where they were is the jolt this exists to avoid.
        if (carried && ids.length) {
            // The furthest event they reached, found again; one event when none
            // of them survived, since this is then not the round they were reading.
            const keep = Math.max(1, Math.min(ids.length, resolveRevealCarry(carried, latestTurnRecord?.events)));
            unseenEvents.markSeenThrough(ids, keep);
            setVisibleEventCount(keep);
            // The engine screens the payload and the curator drops events, so a
            // skip can honestly end with fewer cards than were watched arriving.
            // That reads as a bug unless the log says it happened, and by how much.
            if (carried.streamed !== ids.length) {
                logDebugEvent("turn", `Live skip: ${carried.streamed} event(s) were written on screen, ${ids.length} survived the engine's checks.`, {
                    streamed: carried.streamed,
                    written: ids.length,
                    revealed: keep,
                });
            }
            return;
        }
        const shown = latestTurnRecord?.sceneAppendCount ? Math.max(1, ids.length) : Math.max(1, ids.length - unseenEvents.unseenInTurn(ids).size);
        setVisibleEventCount(shown);
        // Every card there is, is on screen: the reveal is over, and there is no
        // "Next event" left to press that would say so.
        if (ids.length && shown >= ids.length) unseenEvents.markSeenThrough(ids, shown);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [latestTurnRecord?.id, writtenEventCount, skipInFlight]);

    // A shared game's round is resolved by the host and reaches this page as a
    // new view (multiplayer/). The Events panel opens on it, as it does on a
    // skip this page ran itself; and once the player has read the round
    // through, the host is told, so planning begins when everyone has.
    const openPanelOnRoundRef = React.useRef(null);
    openPanelOnRoundRef.current = () => setPanel("history");
    useEffect(() => {
        const onLanded = () => { if (inSharedGame()) openPanelOnRoundRef.current?.(); };
        window.addEventListener(SHARED_ROUND_LANDED, onLanded);
        return () => window.removeEventListener(SHARED_ROUND_LANDED, onLanded);
    }, []);
    const toldHostRevealedRef = React.useRef("");
    useEffect(() => {
        const id = latestTurnRecord?.id || "";
        if (!inSharedGame() || skipInFlight || !id || toldHostRevealedRef.current === id) return;
        // What is still unseen is the record's own (runtime/unseenEvents.js),
        // not this render's count, which is the round before's for one render.
        const ids = (latestTurnRecord?.events ?? []).map((event) => event?.id).filter(Boolean);
        if (unseenEvents.unseenInTurn(ids).size > 0) return;
        toldHostRevealedRef.current = id;
        void requestFromHost("revealed", { round: Number(latestTurnRecord?.latestCommitRound ?? latestTurnRecord?.round) || 0 });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [latestTurnRecord?.id, writtenEventCount, visibleEventCount, skipInFlight]);

    // Half of what the camera needs to turn the names an event carries
    // ("Ireland", "Donetsk") into a place on the map: the half that only moves
    // when the map data itself does.
    const focusCatalog = useMemo(() => buildPlaceCatalog({
        countries: countryCatalog,
        countryBounds,
        regionBounds,
        regions: regionCatalog,
    }), [countryBounds, countryCatalog, regionBounds, regionCatalog]);

    // The other half is the live world (era polities, who owns what), which the
    // store replaces wholesale. Reading it through a ref keeps a world update
    // from re-running the camera effect, which would re-fly to the event already
    // on screen, and the finished context is cached so it is rebuilt only when
    // an event is actually revealed against a newer world.
    const focusWorldRef = React.useRef(null);
    const focusContextRef = React.useRef({ catalog: null, context: null, world: null });

    useEffect(() => {
        focusWorldRef.current = worldState;
    }, [worldState]);

    // The cached context, rebuilt only when the catalog or the world moved on.
    // Shared by the camera below and the event cards' links.
    // The map's own region records come in when its worker has read the
    // geometry — after this panel mounted — and on a drawn map they are the only
    // frames there are, so their arrival re-derives the cards' links.
    const [primedRegionsVersion, setPrimedRegionsVersion] = useState(0);
    useEffect(() => {
        const bump = () => setPrimedRegionsVersion((version) => version + 1);
        window.addEventListener("oh:region-catalog-primed", bump);
        return () => window.removeEventListener("oh:region-catalog-primed", bump);
    }, []);

    const currentFocusContext = useCallback(() => {
        const world = focusWorldRef.current;
        const drawn = getPrimedScenarioRegionCatalog();
        const cached = focusContextRef.current;
        if (cached.catalog !== focusCatalog || cached.world !== world || cached.drawn !== drawn || !cached.context) {
            focusContextRef.current = {
                catalog: focusCatalog,
                context: buildFocusContext({ catalog: focusCatalog, world, drawnRegions: drawn }),
                drawn,
                world,
            };
        }
        return focusContextRef.current.context;
        // primedRegionsVersion is not read: it is what makes the cards ask again.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [focusCatalog, primedRegionsVersion]);

    // What each event is about, as chips on its card that fly the map there
    // (eventFocus.js deriveEventLinks). Re-derived once the map data has loaded,
    // since currentFocusContext changes with the catalog.
    // And the documents that reached the player with the event itself — a
    // published text, or a paper only the player's government holds
    // (runtime/reportDelivery.js). A letter came through diplomacy and a stolen
    // copy through an agent; the card shows neither.
    const documentReports = worldState?.reports;
    const documentPlayer = gameData?.country;
    // The missiles and bombing runs the world still holds (runtime/strikes.js):
    // a card whose event tells of one can have the map play it again.
    const worldStrikes = worldState?.strikes;
    const spaceUp = useSyncExternalStore(onSpaceShown, isSpaceShown, isSpaceShown), worldStrikesRef = useRef(worldStrikes);
    useEffect(() => { worldStrikesRef.current = worldStrikes; });
    const cardLookups = useMemo(() => ({
        ...lookups,
        sourceEvent: (id) => id && !unseenEventIds.has(id) ? uniqueLedgerEvent(events, id) : null,
        openSourceEvent: (id) => showEventRef.current?.(id),
        unitName: unitNameById,
        eventFlag,
        eventLinks: (event) => deriveEventLinks(event, currentFocusContext(), {
            unitName: unitNameById,
        }),
        // (On a phone they lie over the whole map: they are put away first, and the map's Back brings them back.)
        focusLink: (bounds) => { if (isMobile && goTo({ screen: "map" })) putAwayRef.current?.(); focusMapOnBounds(mapRef, bounds, { asked: true }); },
        eventPlace: spaceUp ? (event) => { try { return strikeBounds(strikesOfEvent(worldStrikes, event?.id)) ?? deriveEventFocusBounds(event, currentFocusContext()) ?? null; } catch { return null; } } : null,
        eventDocuments: (event) => documentsForEvent(documentReports, event?.id, documentPlayer),
        eventStrikes: (event) => strikesOfEvent(worldStrikes, event?.id),
        watchStrikes: (event) => {
            const bounds = strikeBounds(strikesOfEvent(worldStrikes, event?.id));
            shutSpace();
            if (bounds) window.setTimeout(() => focusMapOnBounds(mapRef, bounds), 0);
            // (Once the camera is on its way there: a launch is over in a moment.)
            window.setTimeout(() => replayStrikes({ eventId: event?.id }), bounds ? 900 : 0);
        },
    }), [lookups, currentFocusContext, mapRef, documentReports, documentPlayer, worldStrikes, events, unseenEventIds, eventFlag, isMobile, spaceUp]);

    // The camera follows a revealed event to where it happened: its impacts
    // pin the exact spot, then the places it names with their kind, then the
    // polities its structured fields involve. Never its words: an event that
    // gives none of these leaves the camera where it is (eventFocus.js). Opt
    // out via the "Disable camera movement during events" map
    // setting (or Reduce motion, or the system's reduced-motion setting).
    useEffect(() => {
        if (!activeVisibleEvent || disableEventCamera) {
            return;
        }

        try {
            // (What it tells of flying is flown as it is read, once the map is there: Map/strikeQueue.js.)
            focusMapOnBounds(mapRef, strikeBounds(strikesOfEvent(worldStrikesRef.current, activeVisibleEvent.id)) ?? deriveEventFocusBounds(activeVisibleEvent, currentFocusContext()));
        } catch (error) {
            // Unvalidated impacts, so this can fail where a written turn's never does.
            console.warn("[OH event camera] could not place this event; the camera stays put.", error);
        }
    }, [activeVisibleEvent, disableEventCamera, currentFocusContext, mapRef]);

    // Each step of the reveal is remembered (runtime/unseenEvents.js): what it
    // uncovers may now be shown everywhere — the thread an event opened, the copy
    // an agent stole in it — and the advisor and the leaders may speak of it.
    // Empty while a skip is in flight: the streamed events are not in the record
    // yet, and the ids of the turn BEFORE this one must never be marked seen by
    // a reveal that is walking through the turn after it.
    const turnEventIdsInOrder = () => (liveTurnRecord
        ? []
        : (latestTurnRecord?.events ?? []).map((event) => event?.id).filter(Boolean));
    const revealNextEvent = () => {
        if (!totalVisibleEvents) {
            setVisibleEventCount(1);
            return;
        }
        const next = Math.min(totalVisibleEvents, visibleEventCount + 1);
        setVisibleEventCount(next);
        unseenEvents.markSeenThrough(turnEventIdsInOrder(), next);
    };

    // Skip the remaining reveals: the map snaps to the final post-jump state.
    // This is also the interrupt — non-destructive, every event stays in
    // history; it only fast-forwards the presentation.
    const revealAllEvents = () => {
        if (totalVisibleEvents) {
            setVisibleEventCount(totalVisibleEvents);
            unseenEvents.markSeenThrough(turnEventIdsInOrder(), totalVisibleEvents);
        }
    };

    // ---- Staged event reveal (#368) -----------------------------------------
    // world.json already holds the FINAL post-jump state when the panel opens
    // (authoritative and crash-safe). The reveal replays the pre-jump world
    // from the turn's rollback snapshot, applying only the revealed events'
    // impacts, through a purely VISUAL override the map layers read (ownership
    // recolors, units, markers). Finishing or skipping the reveal, closing the
    // panel, a new record, or a missing snapshot all clear the override — the
    // worst case is the old behavior: the final state all at once.
    const [stagedBase, setStagedBase] = useState({ recordId: null, world: null });

    // Ended from elsewhere: playing an offered event out shows the rest first
    // (interactive.jsx).
    useEffect(() => {
        const onChanged = () => {
            const ids = turnEventIdsInOrder();
            if (ids.length < 2 || visibleEventCount >= ids.length || unseenEvents.unseenInTurn(ids).size) return;
            setVisibleEventCount(ids.length);
        };
        window.addEventListener(UNSEEN_EVENTS_CHANGED, onChanged);
        return () => window.removeEventListener(UNSEEN_EVENTS_CHANGED, onChanged);
    });

    // A new turn invalidates any staged base from the previous one.
    useEffect(() => {
        setStagedBase({ recordId: null, world: null });
    }, [latestTurnRecord?.id]);

    // Load the pre-jump world lazily, whenever the history panel is actually
    // open and the base is missing — a one-shot load at record time raced the
    // session boot (snapshots briefly read empty) and staging silently never
    // engaged for that turn.
    //
    // Only while there is something left to reveal, and only once the snapshot
    // index says the archive holds this turn; then only that one restore point
    // is read (loadRollbackSnapshot), not the archive of up to twelve whole
    // worlds, which was read (and on a miss read again on every open) for a
    // turn already seen whole, after a reload, or one no restore point spans.
    // The index is a few hundred bytes, so an index miss is simply asked again
    // next time (it can read empty at boot); a restore point that turns out
    // not to hold the turn's world is remembered.
    const needsStaging = !latestTurnRecord?.sceneAppendCount && revealNeedsStaging(latestTurnRecord, visibleEventCount);
    const stagingMissRef = React.useRef("");
    // The world as the skip found it (the live reveal's base), kept when the skip lands: the turn it wrote is revealed
    // on it at once. Waiting for the restore point to be read showed the turn's end meanwhile, its battlefields
    // playing the whole period, and then wound everything back to the first event.
    const landedBaseRef = React.useRef(null);
    useEffect(() => {
        if (liveStageBase) landedBaseRef.current = { world: liveStageBase, from: liveRange.from };
    }, [liveStageBase, liveRange.from]);
    // Or, for a round a shared game's host resolved, the world as this page
    // held it before the round landed (multiplayer/client/roundBase.js): the
    // page has no restore point of its own, and the host ran the skip.
    const landedBaseFor = (record) => {
        const kept = landedBaseRef.current;
        if (kept?.world && record?.fromDate && kept.from === record.fromDate) return kept.world;
        return sharedRoundBase(record);
    };
    // The land war of a turn being written, fought before its story (foreseenFronts.js).
    const [foreseen, setForeseen] = useState(() => foreseenFronts());
    useEffect(() => onForeseenFronts(setForeseen), []);
    useEffect(() => {
        const record = latestTurnRecord;
        // Not mid-skip: the snapshot that would load belongs to the turn before.
        // Nor while an older turn is reread: it is not staged.
        if (skipInFlight || archiveMode || openPanel !== "history" || !record || !needsStaging || turnIndex > 0) {
            return undefined;
        }
        if (stagedBase.recordId === record.id && stagedBase.world) {
            return undefined;
        }
        if (landedBaseFor(record)) {
            return undefined;
        }
        if (stagingMissRef.current === record.id) {
            return undefined;
        }
        let cancelled = false;
        (async () => {
            const entry = findTurnSnapshot(await loadRollbackSnapshotIndex(), record);
            if (!entry || cancelled) return;
            const match = await loadRollbackSnapshot(entry.id);
            if (cancelled) return;
            if (!match?.state?.world || !findTurnSnapshot([match], record)) {
                stagingMissRef.current = record.id;
                return;
            }
            // A copy of the one world staged: the restore point may be the
            // shared archive's (loadRollbackSnapshot), never to be written into.
            setStagedBase({ recordId: record.id, world: cloneWorldForStaging(match.state.world) });
        })().catch(() => {
            /* no snapshot — reveal without staging */
        });
        return () => {
            cancelled = true;
        };
    }, [latestTurnRecord?.id, needsStaging, openPanel, skipInFlight, stagedBase.recordId, turnIndex, archiveMode]);

    useEffect(() => {
        // No snapshot needed while the skip writes: the world has not moved, so
        // it is already the pre-jump base. Without this the map sits still all
        // round, since the reveal now happens during the skip and the turn lands
        // fully revealed, the one state the staging below never covers.
        if (liveTurnRecord) {
            // A card the engine's checks will keep off the timeline changes nothing
            // on the map when the turn lands, so it changes nothing here either.
            const revealedLive = liveTurnRecord.events.slice(0, Math.max(1, visibleEventCount)).filter((event) => !event?.filed);
            if (openPanel === "history" && liveStageBase && revealedLive.length) {
                try {
                    const { world: livePreview } = applyEventImpactsToWorld({
                        colors: {},
                        events: revealedLive,
                        motion: { originDate: liveTurnRecord.fromDate || "", round: liveTurnRecord.round || 0, tick: 0 },
                        world: liveStageBase,
                    });
                    setWorldStateOverride(livePreview);
                    // The orders of the same moment, so a patrol's ring and a
                    // march's heading move with their units (unitsController.js).
                    setUnitsOverride(livePreview.units ?? [], livePreview.pendingUnitOrders ?? []);
                    // The land war of a turn still being written was fought before its
                    // story (foreseenFronts.js): its battlefields as they stood at the
                    // event being read, the days since the event before it played.
                    const usable = foreseen && foreseen.fromDate === (liveTurnRecord.fromDate || "");
                    setFrontsOverride(usable ? battlefieldsAsSeen(
                        foreseen.battlefields,
                        revealedLive[revealedLive.length - 1]?.date,
                        revealedLive.length > 1 ? revealedLive[revealedLive.length - 2]?.date : liveTurnRecord.fromDate,
                    ) : null);
                    return;
                } catch (error) {
                    // Unvalidated impacts again: the map waits rather than taking the panel.
                    console.warn("[OH staged reveal] the live preview could not be applied; the map waits for the turn.", error);
                }
            }
            setWorldStateOverride(null);
            setUnitsOverride(null);
            setFrontsOverride(null);
            return;
        }
        const record = latestTurnRecord;
        // (The restore point's world, or the one the skip found while it is being read.)
        const base = record && stagedBase.recordId === record.id && stagedBase.world ? stagedBase.world : landedBaseFor(record);
        const stagingActive =
            !skipInFlight &&
            openPanel === "history" &&
            !olderTurnRecord &&
            !archiveMode &&
            record &&
            !record.sceneAppendCount &&
            base &&
            totalVisibleEvents > 0 &&
            visibleEventCount < totalVisibleEvents;
        if (!stagingActive) {
            setWorldStateOverride(null);
            setUnitsOverride(null);
            setFrontsOverride(null);
            return;
        }
        const revealed = record.events.slice(0, Math.max(1, visibleEventCount));
        const { world: stagedWorld } = applyEventImpactsToWorld({
            colors: {},
            events: revealed,
            // Same motion the persisted turn used (applySimulationResult), or the
            // reveal would show units teleporting to positions the saved world
            // never had. The residual advance past the last event is not replayed
            // here — the reveal is a partial state by definition, and the map's
            // position tween absorbs the difference when the override clears.
            //
            // "Same as the persisted turn" is the whole point, so this mirrors
            // applySimulationResult's motion exactly.
            motion: {
                originDate: record.fromDate || "",
                round: record.round || 0,
                tick: 0,
            },
            world: base,
        });
        setWorldStateOverride(stagedWorld);
        setUnitsOverride(stagedWorld.units ?? [], stagedWorld.pendingUnitOrders ?? []);
        // The battlefields as they stood at the event being read: the map
        // plays the days since the event before it, so the troops are seen
        // going where the event says they went (frontsController.js).
        setFrontsOverride(battlefieldsAsSeen(
            getBattlefields(),
            revealed[revealed.length - 1]?.date,
            revealed.length > 1 ? revealed[revealed.length - 2]?.date : record.fromDate,
        ));
    }, [foreseen, latestTurnRecord, liveStageBase, liveTurnRecord, olderTurnRecord, openPanel, skipInFlight, stagedBase, totalVisibleEvents, visibleEventCount, archiveMode]);

    // Never leave a stale override behind when this widget unmounts.
    useEffect(
        () => () => {
            setWorldStateOverride(null);
            setUnitsOverride(null);
            setFrontsOverride(null);
        },
        [],
    );

    return (
        <>
        <TimelineSkipPanel
        canUndo={undoCount > 0}
        currentDate={currentDate}
        error={error}
        onWithoutAi={error && !isLoading && goOn?.said === error ? goOn.run : null}
        isLoading={isLoading}
        isOpen={openPanel === "skip"}
        held={held}
        isRetryingHeld={isRetryingHeld}
        modeSuggestion={modeSuggestion}
        onAcceptModeSuggestion={acceptModeSuggestion}
        onAutoJump={() => runJump(365, "auto")}
        onCancel={cancelJump}
        onClose={() => setPanel(null)}
        onDeclineModeSuggestion={declineModeSuggestion}
        onDiscardHeld={discardHeld}
        isApplyingParked={isApplyingParked}
        onApplyParked={applyHeldParked}
        onDiscardParked={discardHeldParked}
        parkedHeld={parkedHeld}
        onJump={(days, told) => runJump(days, "jump", { told })}
        onRetryHeld={retryHeld}
        onRetryWholeSkip={retryWholeSkip}
        onUndo={runUndo}
        offeredInteractive={skipInFlight ? null : shownOffer}
        progressLabel={jumpProgress}
        progressStartedAt={progressStartedAt}
        sceneInProgress={sceneInProgress}
        sharedRound={sharedDays > 0 || inSharedGame() ? { days: sharedDays } : null}
        space={inSpace && (worldState.hisSpace.age.him || earthStopped || leftOn) ? { world: worldState, stopped: Boolean(earthStopped), left: leftOn, press: runInSpace } : null}
        lengthOf={lengthOf}
        stop={stop}
        hasDue={hasVotes}
        topOffset={topOffset}
        undoCount={undoCount}
        votes={votes}
        stepInAt={stepInAt}
        />
        <TimelineHistoryPanel
        isOpen={openPanel === "history"}
        onRevealNextEvent={revealNextEvent}
        onRevealAll={revealAllEvents}
        changed={changedLines}
        away={awayPage}
        lookups={cardLookups}
        onClose={() => setPanel(null)}
        // Everything that acts on a turn acts on the newest one, so none of it
        // is offered over an older turn being reread.
        buildDebugIncident={olderTurnRecord ? null : buildFallbackIncident}
        // A fallback turn is usually a turn the player wants gone; the undo it
        // needs already exists over in the Timeline panel, so this just saves
        // the trip. Same restore point, same code path.
        // Nothing is written mid-skip, so there is no turn to roll back and no round to stop.
        // Nor while a held turn's retry runs: it is about to write one.
        canRollbackTurn={undoCount > 0 && !live && !isLoading && !skipInFlight && !isRetryingHeld && !olderTurnRecord}
        onRollbackTurn={() => runUndo({ stayOnHistory: true })}
        canIntervene={!live && !latestTurnRecord?.sceneAppendCount && canInterveneTurn && undoCount > 0 && !isLoading && !skipInFlight && !isRetryingHeld && !olderTurnRecord}
        onIntervene={runIntervene}
        // The last written turn's offer, never on a skip still being written:
        // that skip replaces it.
        offeredInteractiveId={!skipInFlight && !olderTurnRecord && shownOffer ? shownOffer.id : ""}
        archiveMode={archiveMode}
        archiveEvents={archiveEvents}
        onToggleArchive={() => { setArchiveOpen(value => !value); setFocusRequest(previous => ({ eventId: "", seq: previous.seq + 1 })); }}
        live={Boolean(liveTurnRecord)}
        progress={skipInFlight ? { label: jumpProgress, onCancel: cancelJump, startedAt: progressStartedAt } : null}
        record={displayRecord}
        topOffset={topOffset}
        visibleEventCount={displayedVisibleCount}
        // Not while a skip is written, and only once there is a turn to go back to.
        turnPicker={!liveTurnRecord && keptTurnCount > 1 ? {
            index: turnIndex,
            count: keptTurnCount,
            onOlder: () => showTurn(Math.min(keptTurnCount - 1, turnIndex + 1)),
            onNewer: () => showTurn(Math.max(0, turnIndex - 1)),
        } : null}
        focusRequest={liveTurnRecord ? null : focusRequest}
        openMapChanges={openMapChanges}
        onToggleMapChanges={toggleMapChanges}
        warning={(olderTurnRecord ? "" : fallbackWarning) || persistedFallbackWarning}
        // The newest turn's own, like the live warning: not over an older turn.
        restorePointMissing={restorePointMissing && !olderTurnRecord}
        />

        <div
        data-oh-top="right"
        data-oh-clear={clear ? "" : undefined}
        style={clear ? { ...dockStyle, top: topOffset } : {
            ...widgetSurface,
            ...(onePerson ? { fontFamily: "Figtree, Inter, system-ui, sans-serif", "--oh-ui-accent": "#f0cd8b" } : null),
            ...dockStyle,
            top: topOffset,
            height: isMobile ? "3.2rem" : "3.5rem",
            ...(livePlays ? { width: `min(${playerCountry && !overDate ? "29rem" : "23rem"}, calc(100vw - 0.9rem))` } : null),
            // The player's country sits beside the date. On phones the standalone
            // pill would cover the date, so stretch the widget; on desktop cap the
            // width so a long fantasy country name ellipsizes instead of sprawling.
            ...(isMobile
                ? { width: "min(24rem, calc(100vw - 4.5rem))", borderRadius: "12px" }
                : playerCountry
                ? { maxWidth: `min(${livePlays ? "35rem" : "28rem"}, calc(100vw - 8rem))` }
                : null),
        }}
        >
        {lead}
        {clear ? <button type="button" className="oh-clear-date" aria-label="Events" aria-pressed={openPanel === "history"} onClick={() => togglePanel("history")}><LiveDate still={hasValidGameDate ? formatGameDateReadable(rawGameDate, "D MMMM YYYY") : displayDate} pattern="D MMMM YYYY" /></button> : <><button
        type="button"
        className="oh-tap"
        aria-label="Events"
        style={{
            ...buttonStyle,
            color: openPanel === "history" ? "var(--oh-ui-glass-active-text, #bfdbfe)" : buttonStyle.color,
        }}
        onClick={() => togglePanel("history")}
        onMouseEnter={(event) => {
            if (openPanel !== "history") {
                event.currentTarget.style.color = "white";
            }
        }}
        onMouseLeave={(event) => {
            if (openPanel !== "history") {
                event.currentTarget.style.color = buttonStyle.color;
            }
        }}
        >
        {"\u00AB"}
        </button>

        <div style={{ alignItems: "center", display: "flex", flex: 1, flexDirection: "column", justifyContent: "center", minWidth: 0 }}>
        {playerCountry ? (
            // On a touch screen the country sits over the date: the buttons are
            // finger-sized, and side by side the name was cut down to its first
            // few letters.
            <CountryStack
            {...(countryButton ? { type: "button", onClick: onToggleCountry, "aria-expanded": countryOpen } : null)}
            style={{
                ...(overDate
                    ? { alignItems: "center", display: "flex", flexDirection: "column", gap: "0.1rem", justifyContent: "center", maxWidth: "100%", minWidth: 0 }
                    : { alignItems: "baseline", display: "flex", gap: "0.5rem", justifyContent: "center", maxWidth: "100%", minWidth: 0 }),
                ...(countryButton ? { background: "none", border: 0, color: "inherit", cursor: "pointer", font: "inherit", padding: 0 } : null),
            }}
            >
            <span
            style={{
                color: countryButton && countryOpen ? "var(--oh-ui-glass-active-text, #bfdbfe)" : "var(--oh-ui-accent, rgba(147,197,253,0.88))",
                fontSize: isMobile ? "0.68rem" : "0.8rem",
                fontWeight: 700,
                letterSpacing: "0.05em",
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
                // A column's items are as wide as their text unless told otherwise.
                ...(overDate ? { maxWidth: "100%" } : null),
            }}
            >
            {playerCountry}
            </span>
            <span style={{ color: "rgba(255,255,255,0.94)", flexShrink: 0, fontSize: isMobile ? "0.82rem" : "0.95rem", letterSpacing: "0.02em", whiteSpace: "nowrap" }}>
            <LiveDate still={displayDate} pattern={isMobile && playerCountry ? "D MMM YYYY" : "D MMMM YYYY"} />
            </span>
            </CountryStack>
        ) : (
            <div style={{ color: "rgba(255,255,255,0.94)", fontSize: "0.95rem", letterSpacing: "0.02em" }}>
            <LiveDate still={displayDate} pattern="D MMMM YYYY" />
            </div>
        )}
        </div></>}
        {livePlays && <LiveButtons press={pressLive} />}

        <button
        type="button"
        className="oh-tap"
        aria-label="Timeline"
        title={clear ? "Skip ahead" : undefined}
        style={{
            ...buttonStyle,
            color: openPanel === "skip" ? "#e4e4e7" : buttonStyle.color,
        }}
        onClick={() => {
            if (isLoading) {
                setPanel("skip");
                return;
            }

            togglePanel("skip");
        }}
        onMouseEnter={(event) => {
            if (openPanel !== "skip") {
                event.currentTarget.style.color = "white";
            }
        }}
        onMouseLeave={(event) => {
            if (openPanel !== "skip") {
                event.currentTarget.style.color = buttonStyle.color;
            }
        }}
        >
        {isLoading ? <SpinnerRing size={15} tone="rgba(255,255,255,0.28)" /> : clear ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l11 7-11 7zM17 5h3v14h-3z" /></svg> : "\u00BB"}
        </button>
        {livePlays && !openPanel && <LiveNews date={currentDate} onOpen={() => setPanel("history")} />}
        </div>
        </>
    );
};

export { DateWidget };
