/*! Open Historia — portions (drawer close/slide + mobile layout) © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { flyFlat } from "../PoliticalMap/store.js";
import { Chart, registerables } from "chart.js";
import { sendMessage, sendAdvisorGroupMessage, startChat, loadHistory, checkAdvisorActionCompleteness, awaitingPoliticalReview } from "../AI/main.jsx";
import { RecordChangeLine } from "./recordChanges.jsx";
import NativeEventsHost from "./nativeEvents/NativeEventsHost.jsx";
import LifeCardsHost from "./lifeCards/LifeCardsHost.jsx";
import { completedSilentGroupTurnIndices } from "../AI/advisorGroupMeetings.js";
import { requestDiplomaticChat } from "./chat.jsx";
import { usesPhoneForChats } from "./hudDock.js";
import { JSON_URLS, readJson } from "../../runtime/assets.js";
import { formatReportFields, logDebugEvent } from "../../runtime/debugLog.js";
import { useFailureReportButton } from "../../runtime/saveDebugLog.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { SAFE_BOTTOM, SAFE_LEFT, SAFE_RIGHT, SAFE_TOP, useTouchPrimary } from "../../runtime/mobileUi.js";
import { SetUpAiButton } from "./setUpAi.jsx";
import { isComposerSendKey } from "../../runtime/composerKeys.js";
import { chatLanguageDiffersFromUi, chatTextDirection } from "../../runtime/i18n.js";
import { uiString } from "../../runtime/translator.js";
import { formatEconomicDisplayMinor, getActiveEconomicDisplayCurrency, subscribeEconomicDisplayCurrency } from "../../runtime/economicDisplayCurrency.js";
import { nationalTreasuryView } from "../../runtime/nationalTreasuryView.js";
import { unseenEvents } from "../../runtime/unseenEvents.js";
import { applyProjectOpsToWorld, mutatePlayerActionsState, mutatePlayerAdvisorState, mutateWorldState, normalizeActionEntry, readActionsState, readPlayerAdvisorMessages as readAdvisorMessages, readWorldStateView, viewAsSeen } from "../../runtime/gameState.js";
import { WornIdentityBanner } from "./identityCards.jsx";
import { ADVISOR_RECIPIENT_TYPES, CHIEF_ADVISOR_THREAD, advisorContacts, identityChatOf, advisorGroupForReply, advisorGroups, advisorMessagesFor, advisorOfficeStatus, advisorRecipientType, archiveAdvisorContact, archiveAdvisorGroup, createAdvisorGroup, reviseAdvisorGroup, chiefAdvisorProfile, createAdvisorContact, politicalAdvisorOffices, reorderAdvisorContact, replaceAdvisorThread, resetChiefAdvisorProfile, reviseAdvisorContact, saveChiefAdvisorProfile, withIdentityNames, withSavedActionReceipts } from "../../runtime/advisorThreads.js";
import { getPoliticalProfile } from "../../runtime/politicalActors.js";
import StorageProblemNotice from "./storageProblemNotice.jsx";
import { londonForm, installKit, missingKit, finishKit, advisorRequest } from "../../runtime/advisorSetup.js";
import { confirmBusinessTransfer, heldProposalId, prepareHouseholdFiling } from "../AI/householdFiling.js";
import AdvisorRecovery from "./AdvisorRecovery.jsx";
import StartFormPanel from "./startForm.jsx";
import { onIdentityChat, onPhoneAdvisorThread, takeIdentityChat, takePhoneAdvisorThread } from "./phoneOpen.js";
import { normalizeStartForm, presetStatsOf, startFormFiledNote, startFormSent, withoutFiledNote, withPlayerName } from "../../runtime/startForm.js";
import { hasYourStats, withYourStatsBegun } from "../../runtime/yourStats.js";
import { fileRecordLines } from "../AI/main.jsx";
import { asksWho, normalizeQuickCommands } from "../../runtime/quickCommands.js";
import AdvisorRecipients from "./AdvisorRecipients.jsx";
import AdvisorMic from "./AdvisorMic.jsx";
import { describeReplyProblems, extractProjectBlocks, looksLikeProjectOps } from "./advisorBlocks.js";
import { happenedProposals, reviewAdvisorActionProposals, advisorActionCardState, mergeAdvisorActionReceiptIntoView } from "./advisorActionReview.js";
import { approveAdvisorAction, cancelApprovedAdvisorAction } from "./advisorActionApproval.js";
import { loadStatSheetDefinition } from "../../runtime/statsSheet.js";
import { draftIdOf, sentLetterDate, splitAtBlockquotes } from "./advisorDrafts.js";
import { repeatedOrder } from "../AI/playerFocus.js";
import { lifeFocusOn } from "../AI/lifeFocus.js";
import { summariesIn } from "../../runtime/actionEdit.js";
import { marksAsked } from "../../runtime/advisorProposals.js";
import { institutionDraftButtonLabel } from "./advisorInstitutionDrafts.js";
import { parseAdvisorReply } from "./advisorReply.js";
import { permitsPublicDraft } from "../../runtime/publicCommunications.js";
import { PublicStatementCard } from "./publicStatement.jsx";
import { AdvisorTypedProjectCard, AdvisorRequestToolbar, advisorModeLabel } from "./advisorTypedRequests.jsx";
import { normalizeAdvisorRequestMode, permitsTypedAdvisorRequest, routeAdvisorRequest } from "../AI/advisorRequestModes.js";
import { reviewAdvisorBudgetRecommendation } from "../AI/advisorProjectBudgetRecommendation.js";
import { AskedCeiling, ProjectBudgetInput, useHisMoney } from "./projectBudgetControls.jsx";
import { parseProjectBudgetInput } from "../../runtime/projectBudgetAuthority.js";
import { completeAdvisorActionReply } from "./advisorActionCompleteness.js";
import { prepareAdvisorGroupMemberReply, stageAdvisorGroupBatch } from "./advisorGroupOrders.js";
import { actorStamp, assertActorStamp } from "../../../server/runtimeActorTransition.js";
import { advisorIntent, executeAdvisorCommand } from "../../runtime/advisorCommands.js";
import { ADVISOR_SLIDE } from "./advisorSlide.js";
import Markdown, { MarkdownStyleInjector } from "./markdown.jsx";
import "./advisorDossier.css";
import "./advisorLook.css";
import { buildCatchUpNote } from "../AI/conversationCatchUp.js";
import { publicCharacterEvents } from "../AI/characterConversations.js";
import { splitAdvisorMemory, stripAdvisorMemory } from "../AI/advisorMemory.js";
import { commitWithVotingRuleBackfill } from "../AI/institutionGovernanceRetry.js";
import { RetryButton, RetryIcon } from "./RetryButton.jsx";
import { normalizeCharacter } from "../../runtime/character.js";
import { gmChangesSince } from "../../runtime/gmChanges.js";
import { compareGameDates, formatGameDateReadable } from "../../runtime/gameDates.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { playerActionsFor, playerWriteOptions } from "../../runtime/playerControlActions.js";
import { useUnseenEventIds } from "./useUnseenEvents.js";
import { commitInstitutionGovernanceCommand, commitInstitutionalPlayerProposal, commitInstitutionalPlayerVoteRequest } from "../../runtime/institutionalGovernance.js";
import { commitInstitutionLifecycleCommand } from "../../runtime/institutionLifecycle.js";
import { getLibraryState, subscribeToLibraryState } from "../../runtime/library.js";
import { galaxyOpen } from "../../runtime/space/age/galaxy.js";
import { isCountrys } from "../../runtime/space/purse.js";
import { EARTH_WAITS, hearsHim } from "../../runtime/space/age/earthWaits.js";
import { EarthWaits } from "../Space/EarthWaits.jsx";
import { AdvisorTabs } from "../Space/AdvisorTabs.jsx";
import { AdvisorTurn, LongWords, Newest, readScroll, toNewest, useAdvisorWindow } from "./AdvisorWindow.jsx";
import { observeAdvisorCampaign } from "../../runtime/advisorCampaign.js";
import { campaignChanged } from "../../runtime/campaignGuard.js";
import { TURN_RUNNING_NOTE, assertNoTurnRunning, earthWaitsFor, isSimulationBusy, onSimulationsIdle } from "../AI/simulationStatus.js";
import { inSharedGame, isSharedMultiplayerSession, requestFromHost, sharedAdvisorRefusal, subscribeSharedGameRole } from "../../multiplayer/client/sharedGameBridge.js";
import { SceneChatCard, SceneOffer, SceneScreen, SceneStart } from "./scene.jsx";
import { SceneEnding, SceneLook } from "./sceneEnding.jsx";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { RewindPicker } from "./rewindPicker.jsx";
import { backTo, canGoBack, rewindNote, withMoment } from "../../runtime/rewind.js";
import { applyPowerUse, readPowerUse } from "../../runtime/powersInPlay.js";
import { usedInSpace } from "../../runtime/space/age/teleport.js";
import { powersToldLast } from "../../runtime/character.js";
import { CatchUpStrip } from "./catchUp.jsx";
import { storyAhead } from "../../runtime/storyDate.js";
import { currentPartner, knownAs, newScene, playedInChat, readSceneIntent, runOfScene, sceneBuildUp, sceneEndedOn, sceneFromAdvisorReply, withHerLike, withoutCountLines, womanInStory } from "../../runtime/scene.js";
import { sceneOpeningText } from "../../runtime/sceneRecap.js";
import { cancelScene, endScene, playSceneBeat, putNightRight, takeBackSceneBeat } from "../AI/gameplayLazy.js";
import { closingParticipant } from "../../runtime/privateContinuity.js";
import { lastForm, lifeOn } from "../../runtime/lust.js";
import { PLAY_THE_REST } from "../../runtime/restOfNight.js";
import { sceneGate } from "../../runtime/sceneGate.js";
import { withoutFamily } from "../../runtime/people.js";
import { storySoFar } from "../AI/recordsLast.js";
import { mirrorsOf } from "../../runtime/mirrors.js";
import { withSaidAge } from "../../runtime/saidAge.js";
import { SCENE_ASKED, takeSceneRequest } from "./sceneOpen.js";
import { fileHouseholdReply } from "../AI/householdFiling.js";
import { keepsBedroom } from "../../runtime/bedroom.js";
import { knownWomen } from "../../runtime/household.js";
import { sized } from "../../runtime/interfaceSize.js";
import { useAiOff } from "../../runtime/aiSwitch.js";
import { AiOffNote } from "./aiOffNote.jsx";

const GalaxyAdvisor = React.lazy(() => import("../Space/GalaxyAdvisor.jsx").then((module) => ({ default: module.GalaxyAdvisor })));

Chart.register(...registerables);

// The drawer's width when the parent passes none; main.jsx keeps its own
// (ADVISOR_DEFAULT_WIDTH) and always passes one.
const ADVISOR_PANEL_WIDTH = "min(20rem, calc(100vw - 1rem))";

const ThinkingDots = () => {
    const [dots, setDots] = React.useState(0);
    useEffect(() => {
        const interval = setInterval(() => setDots(d => (d + 1) % 4), 500);
        return () => clearInterval(interval);
    }, []);
    return <span style={{ opacity: 0.6 }}>Thinking{".".repeat(dots)}&nbsp;</span>;
};

// extractFencedJson now lives in advisorBlocks.js so it can be unit-tested (this
// file cannot be — JSX, and it reaches maplibre-gl through assets.js).

// Taking a reply apart (its prose, and the chart, drafts, deployments and
// board edits in its fences) lives in advisorReply.js, where it is tested.

// M3C: Action blocks are saved as proposals on the reply. The player's
// explicit Proceed click is the only path to the canonical Actions writer.
// Saves the diagnostics log with this failure attached at the top, or copies
// the failure alone while logging is off (runtime/saveDebugLog.js).
const ReportButton = ({ buildIncident, tone = "rgba(255,255,255,0.2)", color = "rgba(255,255,255,0.6)" }) => {
    const { busy, label, loggingOn, onClick } = useFailureReportButton({ buildIncident, copyIdleLabel: "Copy for a bug report" });
    return (
        <button
        type="button"
        disabled={busy}
        onClick={onClick}
        title={loggingOn
            ? "Saves the diagnostics log as a file, with this error's details at the top. Attach the file to your bug report."
            : "Copies this error's details. Diagnostics logging is off — turn it on in Settings → Diagnostics to save the full log instead."}
        style={{ background: "none", border: `1px solid ${tone}`, borderRadius: "6px", color, cursor: busy ? "default" : "pointer", fontSize: "0.78rem", fontWeight: 600, padding: "0.2rem 0.5rem" }}
        >
        {label}
        </button>
    );
};

const BinIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.9 12.500h9.200L17.500 7M10.300 10.800v5.400M13.700 10.800v5.400" /></svg>
);
// What the transport learned about a failure, as report fields — shown under
// "Show details" and attached to the saved log.
//
// Contains no API key and no endpoint host. It DOES contain model output — the
// tail of the reasoning and a few raw stream frames — because that is the part
// that actually explains a failure, and it can quote the campaign. The UI says
// so next to the details rather than letting someone post them somewhere public
// on the assumption that they are inert.
const errorReportFields = (message, diagnostics) => [
    ["Message", message],
    ...(diagnostics && typeof diagnostics === "object" ? Object.entries(diagnostics) : []),
];

// Shown under an advisor error. The message says what went wrong in plain
// English; this is the part that says WHY, in enough detail to act on.
//
// The Retry button is offered on the NEWEST error only (see the caller). Most
// advisor failures are the transport or an overloaded provider rather than
// anything about the question, and the transport already waits and retries once
// on its own before it gets here — so by this point the useful thing is a way to
// ask again without retyping, not more advice.
const AdvisorErrorDetails = ({ message, diagnostics, onRetry, retrying }) => {
    const [open, setOpen] = useState(false);
    const fields = errorReportFields(message, diagnostics);
    const hasDetail = Boolean(diagnostics && Object.keys(diagnostics).length > 0);

    return (
        <div style={{ marginTop: "0.5rem" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
        {onRetry && (
            <RetryButton onRetry={onRetry} retrying={retrying} />
        )}
        {onRetry && <SetUpAiButton style={{ fontSize: "0.78rem", padding: "0.2rem 0.6rem", borderRadius: "6px" }} />}
        <ReportButton
        buildIncident={() => ({ kind: "advisor-error", title: "Advisor reply failed", fields })}
        tone="rgba(239,68,68,0.45)"
        color="rgba(254,202,202,0.95)"
        />
        {hasDetail && (
            <button type="button" onClick={() => setOpen((value) => !value)} style={{ background: "none", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "6px", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: "0.78rem", fontWeight: 600, padding: "0.2rem 0.5rem" }}>
            {open ? "Hide details" : "Show details"}
            </button>
        )}
        </div>
        {open && (
            <>
            <p style={{ margin: "0.4rem 0 0", fontSize: "0.75rem", lineHeight: 1.4, color: "rgba(255,255,255,0.35)" }}>
            No API key or endpoint is included. The model&apos;s own output is, so this may quote your campaign.
            </p>
            <pre data-no-translate style={{ margin: "0.35rem 0 0", padding: "0.5rem", background: "rgba(0,0,0,0.35)", borderRadius: "6px", color: "rgba(255,255,255,0.6)", fontSize: "0.75rem", lineHeight: 1.45, maxHeight: "12rem", overflow: "auto", userSelect: "text", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {formatReportFields(fields).join("\n")}
            </pre>
            </>
        )}
        </div>
    );
};

// What was said while he played without the AI can be asked again once it is on.
const AskAgainWithAi = ({ onRetry, retrying }) => useAiOff() ? null : <div style={{ display: "flex", marginTop: "0.5rem" }}><RetryButton onRetry={onRetry} retrying={retrying} /></div>;

// Inline confirmation for what the advisor just did to the projects board. Same
// "advisor creates, I review" contract as the actions card below it: nothing the
// advisor changes happens silently.
const AdvisorProjectsCard = ({ items, onOpenProjects }) => {
    const counts = items.reduce((acc, item) => {
        acc[item.change] = (acc[item.change] ?? 0) + 1;
        return acc;
    }, {});
    const summary = ["opened", "updated", "closed"]
        .filter((change) => counts[change])
        .map((change) => `${counts[change]} ${change}`)
        .join(", ");
    const verb = { opened: "Opened: ", updated: "Updated: ", closed: "Closed: " };

    return (
        <div style={{ marginTop: "0.75rem", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.3)", borderRadius: "10px", padding: "0.65rem 0.8rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
        <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "rgba(191,219,254,0.95)" }}>Projects {summary}</span>
        {onOpenProjects && (
            <button type="button" onClick={onOpenProjects} style={{ background: "none", border: "1px solid rgba(59,130,246,0.5)", borderRadius: "6px", color: "rgba(191,219,254,0.9)", cursor: "pointer", fontSize: "0.78rem", fontWeight: 600, padding: "0.2rem 0.5rem" }}>
            Open Projects
            </button>
        )}
        </div>
        <ul style={{ margin: "0.4rem 0 0", paddingLeft: "1.1rem" }}>
        {items.map((item, index) => (
            <li key={index} data-no-translate style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.75)", lineHeight: 1.5 }}>
            {verb[item.change] || "Changed: "}{item.title}
            </li>
        ))}
        </ul>
        </div>
    );
};

// The other half of the receipt: what to show when the advisor plainly tried to
// change the board and the change did not land. Silence here is the worst
// outcome — the player sees a wall of JSON in the chat, the board stays empty,
// and nothing anywhere explains why. The overwhelmingly common cause is the
// reply hitting its token cap partway through a long array.
//
// "Retry missing entries" puts a narrowly scoped repair request in the
// composer, in the interface's language (uiString). Never invite a wholesale
// historical backfill when one block was malformed.
const RETRY_PROJECTS_TEXT = "Recover only the specific Project operations missing from your immediately previous reply. Its Projects block was malformed or incomplete; this is not a request to backfill history or open new programmes. Skip entries already on the board, and do not turn old reviews, agreements or frameworks into new active projects. Send at most ten concise entries. If you cannot identify exactly what was missed, tell me and add nothing.";

const AdvisorProjectsProblem = ({ kind, detail, excerpt, onRetry }) => {
    const [showExcerpt, setShowExcerpt] = useState(false);
    const message = kind === "truncated"
        ? "That reply was cut off partway through, so only the entries that arrived complete were added. Ask for the rest to continue the board."
        : kind === "truncated-empty"
            ? "That reply was cut off before a single entry finished, so nothing could be added. Ask again for a shorter batch — around ten at a time works."
            : kind === "partial"
                ? "Most of that batch went on the board. A few entries were written in a way that could not be read and were skipped — ask for those again."
                : kind === "refused"
                    ? "The host did not take these changes to the board, so they were not applied. The host's reason:"
                    : "The advisor tried to change the board but its instructions could not be read, so nothing was applied. Asking again usually fixes it.";

    return (
        <div style={{ marginTop: "0.75rem", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.35)", borderRadius: "10px", padding: "0.65rem 0.8rem" }}>
        <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "rgba(253,230,138,0.95)" }}>Board not fully updated</div>
        <p style={{ margin: "0.3rem 0 0", fontSize: "0.8rem", lineHeight: 1.5, color: "rgba(255,255,255,0.75)" }}>{message}</p>
        {detail && (
            <p data-no-translate style={{ margin: "0.3rem 0 0", fontSize: "0.75rem", lineHeight: 1.45, color: "rgba(255,255,255,0.4)" }}>
            {detail}
            </p>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.5rem" }}>
        {onRetry && (
            <button type="button" onClick={onRetry} style={{ background: "none", border: "1px solid rgba(245,158,11,0.5)", borderRadius: "6px", color: "rgba(253,230,138,0.95)", cursor: "pointer", fontSize: "0.78rem", fontWeight: 600, padding: "0.2rem 0.5rem" }}>
            Retry missing entries
            </button>
        )}
        {excerpt && (
            <button type="button" onClick={() => setShowExcerpt((value) => !value)} style={{ background: "none", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "6px", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: "0.78rem", fontWeight: 600, padding: "0.2rem 0.5rem" }}>
            {showExcerpt ? "Hide" : "Show"} what broke
            </button>
        )}
        {excerpt && (
            <ReportButton
            buildIncident={() => ({
                kind: "advisor-board",
                title: "Advisor's projects block could not be applied",
                fields: [["Problem", kind], ["Detail", detail], ["What broke", excerpt]],
            })}
            tone="rgba(245,158,11,0.5)"
            color="rgba(253,230,138,0.95)"
            />
        )}
        </div>
        {excerpt && showExcerpt && (
            <pre data-no-translate style={{ margin: "0.5rem 0 0", padding: "0.5rem", background: "rgba(0,0,0,0.35)", borderRadius: "6px", color: "rgba(255,255,255,0.6)", fontSize: "0.75rem", lineHeight: 1.45, maxHeight: "9rem", overflow: "auto", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {excerpt}
            </pre>
        )}
        </div>
    );
};

// Historical inline confirmation for previously auto-applied Chief Actions —
// the "review" half of "advisor creates, I review": nothing here is silent.
const AdvisorActionsCard = ({ items, onOpenActions }) => {
    const counts = items.reduce((acc, item) => {
        acc[item.change] = (acc[item.change] ?? 0) + 1;
        return acc;
    }, {});
    const summary = ["added", "updated", "removed"]
        .filter((change) => counts[change])
        .map((change) => `${counts[change]} ${change}`)
        .join(", ");

    return (
        <div style={{ marginTop: "0.75rem", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "10px", padding: "0.65rem 0.8rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
        <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#f4f4f5" }}>Actions {summary}</span>
        {onOpenActions && (
            <button type="button" onClick={onOpenActions} style={{ background: "none", border: "1px solid rgba(255,255,255,0.25)", borderRadius: "6px", color: "#e4e4e7", cursor: "pointer", fontSize: "0.78rem", fontWeight: 600, padding: "0.2rem 0.5rem" }}>
            Open Actions
            </button>
        )}
        </div>
        <ul style={{ margin: "0.4rem 0 0", paddingLeft: "1.1rem" }}>
        {items.map((item, index) => (
            <li key={index} style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.75)", lineHeight: 1.5 }}>
            {item.change === "removed" ? "Removed: " : item.change === "updated" ? "Updated: " : "Added: "}{item.title}
            </li>
        ))}
        </ul>
        </div>
    );
};

// A proposed Action is NOT yet on the board. Only a human Proceed click may
// queue it. Each card owns its transient error/busy state; accepted receipts
// are stored on the originating message and survive campaign reload.
// The native Actions board, not an in-memory receipt, controls each card's
// current state. Include targets of EDIT/REMOVE proposals too: those IDs need
// not be advisor-generated, and a resolved target must block Proceed.
const selectReviewedAdvisorActions = (actions) => {
    const found = {};
    for (const action of Array.isArray(actions) ? actions : []) {
        if (typeof action?.id !== "string" || !action.id) continue;
        found[action.id] = {
            id: action.id, title: action.title, text: action.text,
            kind: action.kind, source: action.source, status: action.status,
        };
    }
    return found;
};

const AdvisorActionProposalCard = ({ proposal, receipt, queueAction, targetAction, onDiscuss, onProceed, onCancel, onOpenActions, disabled }) => {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const currency=useSyncExternalStore(subscribeEconomicDisplayCurrency,getActiveEconomicDisplayCurrency);
    const name = proposal.title || proposal.text || (proposal.operation === "remove" ? "Remove this Action" : "Change this Action");
    const label = proposal.happened ? "It happened" : proposal.operation === "remove" ? "Remove proposed Action"
        : proposal.operation === "edit" ? "Proposed Action change" : "Proposed Action";
    const state = advisorActionCardState(proposal, receipt, queueAction, targetAction);
    const queued = state === "queued";
    const staleTarget = state === "target-unavailable" || state === "target-resolved";
    const canProceed = state === "proposed" || (state === "cancelled" && proposal.operation === "create");
    const canDiscuss = !proposal.happened && !["updated", "removed"].includes(state);
    const statusLabel = {
        queued: "On your list", cancelled: "Cancelled", resolved: "Carried out",
        updated: "Updated", removed: "Removed", conflict: "Review Actions",
        "no-longer-queued": "No longer in your Actions", "target-unavailable": "No longer there",
        "target-resolved": "Carried out already", proposed: "Proposed",
    }[state] || "Proposed";

    const doAction = async (handler, fallback) => {
        if (busy || disabled || !handler) return false;
        setBusy(true);
        setError("");
        try {
            const result = await handler();
            if (!result?.ok) {
                setError(result?.error || fallback);
                return false;
            }
            return true;
        } catch (failure) {
            setError(failure?.message || fallback);
            return false;
        } finally {
            setBusy(false);
        }
    };

    // Discuss still hands a prompt to the player's composer for review.
    // If the proposal was already queued, cancel the canonical order FIRST.
    // An unsuccessful cancellation must never leave a supposedly withdrawn
    // Action executing on the next time skip.
    const discuss = async () => {
        if (busy || disabled || !onDiscuss) return;
        if (queued) {
            const cancelled = await doAction(onCancel, "The Action could not be taken off your list.");
            if (!cancelled) return;
        }
        onDiscuss(staleTarget);
    };

    return (
        <div style={{ marginTop: "0.6rem", background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "9px", padding: "0.6rem 0.7rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
            <strong style={{ fontSize: "0.8rem" }}>{label}</strong>
            <span aria-live="polite" style={{ fontSize: "0.75rem", color: ["queued", "updated", "removed", "resolved"].includes(state) ? "#86efac" : "#e4e4e7" }}>
                {statusLabel}
            </span>
        </div>
        <div style={{ fontSize: "0.84rem", fontWeight: 700, marginTop: "0.4rem" }} data-no-translate>{name}</div>
        {proposal.text && proposal.text !== name && !proposal.happened && (
            <div data-no-translate style={{ fontSize: "0.78rem", opacity: 0.77, marginTop: "0.3rem" }}>{proposal.text}</div>
        )}
        {proposal.fiscalIntent&&<div style={{fontSize:"0.78rem",marginTop:"0.4rem"}}>
            {proposal.fiscalIntent.metric==="cashDeltaMinor" ? <>
              {BigInt(proposal.fiscalIntent.maxDeltaMinor)<0n?uiString("One-off expenditure"):uiString("One-off income")} · {uiString("Maximum")}: <span data-no-translate>{formatEconomicDisplayMinor(proposal.fiscalIntent.maxDeltaMinor.replace(/^-/,""),currency)}</span>
            </> : <>
              {BigInt(proposal.fiscalIntent.maxDeltaMinor)<0n?"Reduce":"Increase"} {proposal.fiscalIntent.metric==="revenueMinor"?"revenue":"ordinary expenditure"} by up to {formatEconomicDisplayMinor(proposal.fiscalIntent.maxDeltaMinor.replace(/^-/,""),currency)} / 30 days
            </>}
        </div>}
        {proposal.operation === "edit" && targetAction?.status === "planned" && (
            <div style={{ marginTop: "0.4rem", fontSize: "0.78rem", color: "#fde68a" }}>
                This changes an Action already on your list, <strong data-no-translate>{targetAction.title}</strong>. It adds no new one.
            </div>
        )}
        {proposal.targetId && (
            <div style={{ fontSize: "0.75rem", opacity: 0.55, marginTop: "0.3rem" }}>Existing Action: <span data-no-translate>{proposal.targetId}</span></div>
        )}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.4rem", marginTop: "0.6rem", flexWrap: "wrap" }}>
            {canDiscuss && (
                <button type="button" disabled={busy || disabled} onClick={discuss} style={{ border: "1px solid rgba(255,255,255,0.25)", borderRadius: "7px", background: "transparent", color: "#e4e4e7", padding: "0.3rem 0.55rem", cursor: busy || disabled ? "default" : "pointer" }}>Discuss</button>
            )}
            {queued && (
                <button type="button" disabled={busy || disabled} onClick={() => doAction(onCancel, "The Action could not be taken off your list.")} style={{ border: "1px solid rgba(251,191,36,0.4)", borderRadius: "7px", background: "rgba(251,191,36,0.08)", color: "#fde68a", padding: "0.3rem 0.55rem", cursor: busy || disabled ? "default" : "pointer" }}>{busy ? "Cancelling…" : proposal.happened ? "Undo" : "Cancel"}</button>
            )}
            {canProceed && (
                <button type="button" disabled={busy || disabled} onClick={() => doAction(onProceed, "The Action was not added.")} style={{ border: "1px solid rgba(147,197,253,0.6)", borderRadius: "7px", background: "rgba(59,130,246,0.22)", color: "#dbeafe", padding: "0.3rem 0.55rem", cursor: busy || disabled ? "default" : "pointer" }}>{busy ? "Processing…" : proposal.operation === "remove" ? "Proceed / Remove" : proposal.operation === "edit" ? "Proceed / Update" : proposal.happened ? "Put it on my Actions" : "Add to my Actions"}</button>
            )}
            {["resolved", "updated", "removed", "conflict", "no-longer-queued", "target-unavailable", "target-resolved"].includes(state) && onOpenActions && (
                <button type="button" onClick={onOpenActions} style={{ border: "1px solid rgba(255,255,255,0.22)", borderRadius: "7px", background: "transparent", color: "#e4e4e7", padding: "0.3rem 0.55rem", cursor: "pointer" }}>Open Actions</button>
            )}
        </div>
        {queued && <div style={{ fontSize: "0.75rem", marginTop: "0.35rem", color: "rgba(255,255,255,0.65)" }}>{proposal.happened ? "On your Actions. The next time skip writes it as done, and what follows from it." : "Added to your Actions. It happens in the next time skip."}</div>}
        {state === "conflict" && <div style={{ fontSize: "0.75rem", marginTop: "0.35rem", color: "#fde68a" }}>This Action has changed since. Look at it in your Actions first.</div>}
        {staleTarget && <div style={{ fontSize: "0.75rem", marginTop: "0.35rem", color: "#fde68a" }}>That Action is no longer on your list. Ask for a new one if you still want it.</div>}
        {error && <div role="alert" style={{ fontSize: "0.78rem", color: "#fca5a5", marginTop: "0.4rem" }}>{error}</div>}
        </div>
    );
};

// Puts the drafted letter in the recipient's diplomacy composer. It does NOT
// send it, deliberately: the player reads it over in the chat window, edits it
// if they want, and presses send there.
//
// It used to send — writing the letter AND generating the reply in one click,
// which meant a long wait on a button that said "Sending…", and a message the
// player never got to look at before it was in front of a foreign government.
// The button is a hand-off now, so it returns immediately and there is nothing
// to fail: at worst the chat opens with the text waiting in it.
const AdvisorDraftSend = ({ draft, onDraft }) => {
    const [handedOff, setHandedOff] = useState(false);
    // When the player sent a message from this very draft (advisorDrafts.js:
    // the message carries the draft's id), so it is not sent twice.
    const sentInChat = useRuntimeState("chat", (chats) => sentLetterDate(draft, chats));
    const texted = useRuntimeState("world", (world) => sentLetterDate(draft, [], world?.phone));
    const sentOn = sentInChat || texted;
    const onPhone = useRuntimeState("world", usesPhoneForChats);
    const resetTimer = useRef(null);

    useEffect(() => () => clearTimeout(resetTimer.current), []);

    const handleClick = () => {
        onDraft();
        setHandedOff(true);
        // Back to the plain label after a moment — the draft can be handed over
        // again (the player may have cleared the composer, or want it back).
        clearTimeout(resetTimer.current);
        resetTimer.current = setTimeout(() => setHandedOff(false), 3000);
    };

    return (
        <div>
        <button type="button" onClick={handleClick} style={{
            display: "flex", alignItems: "center", gap: "0.4rem",
            background: handedOff ? "rgba(52,211,153,0.12)" : "rgba(59,130,246,0.16)",
            border: `1px solid ${handedOff ? "rgba(52,211,153,0.4)" : "rgba(59,130,246,0.45)"}`,
            borderRadius: "8px",
            color: handedOff ? "rgba(167,243,208,0.95)" : "rgba(191,219,254,0.95)",
            cursor: "pointer",
            fontFamily: "sans-serif", fontSize: "0.8rem", fontWeight: 600, padding: "0.35rem 0.65rem",
            textAlign: "left",
        }}>
        {handedOff ? (onPhone ? "✓ On your phone. Press send there" : "✓ In Diplomacy — press send there") : onPhone ? `Text ${draft.country}` : `✉️ Draft to ${draft.targetType === "institution-council" ? `Council · ${draft.institutionId}` : draft.targetType === "institution-lifecycle" ? `hearing · ${draft.country || draft.institutionId}` : draft.country}`}
        </button>
        {sentOn && (
            <div style={{ color: "rgba(253,230,138,0.9)", fontFamily: "sans-serif", fontSize: "0.78rem", marginTop: "0.25rem" }}>
            Already sent to {draft.country}{sentOn === "earlier" ? "" : ` on ${formatGameDateReadable(sentOn) || sentOn}`}.
            </div>
        )}
        </div>
    );
};

// One recommended deployment, placed with a click. Deliberately routed through
// the SAME deployUnit the Forces panel calls, so a unit the advisor places and
// one the player places by hand are indistinguishable to the engine: both land
// as a translucent pending unit with a queued order for the AI to adjudicate.
const AdvisorDeployPlace = ({ deployment, placed, onPlace }) => {
    const [status, setStatus] = useState(placed ? "placed" : "idle");
    const [error, setError] = useState("");

    useEffect(() => { if (placed) setStatus("placed"); }, [placed]);

    const handleClick = async () => {
        if (status !== "idle") return;
        setStatus("placing");
        setError("");
        const result = await onPlace();
        setStatus(result?.ok ? "placed" : "idle");
        if (!result?.ok) setError(result?.error || "The unit could not be placed. Try again.");
    };

    const busy = status !== "idle";
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        <button type="button" onClick={handleClick} disabled={busy} style={{
            display: "flex", alignItems: "center", gap: "0.4rem",
            background: status === "placed" ? "rgba(52,211,153,0.12)" : "rgba(255,255,255,0.06)",
            border: `1px solid ${status === "placed" ? "rgba(52,211,153,0.4)" : "rgba(255,255,255,0.23)"}`,
            borderRadius: "8px",
            color: status === "placed" ? "rgba(167,243,208,0.95)" : "#f4f4f5",
            cursor: busy ? "default" : "pointer",
            fontFamily: "sans-serif", fontSize: "0.8rem", fontWeight: 600, padding: "0.35rem 0.65rem",
        }}>
        {status === "placed"
            ? `✓ ${deployment.name} placed`
            : status === "placing"
                ? `Placing ${deployment.name}…`
                : `Place ${deployment.name} here`}
        </button>
        {error && <span role="alert" style={{ color: "#fca5a5", fontSize: "0.78rem", lineHeight: 1.35 }}>{error}</span>}
        </div>
    );
};


// A formal institution action the Advisor recommends. The model only prepares
// this typed draft; nothing canonical happens until the human clicks here. The
// click then goes through the same native commit functions as Institutions UI,
// so current membership, lifecycle, proposal and ballot rules are revalidated.
const AdvisorInstitutionDraftAction = ({ draft, completed, onExecute }) => {
    const [status, setStatus] = useState(completed ? "completed" : "idle");
    const [error, setError] = useState("");

    useEffect(() => { if (completed) setStatus("completed"); }, [completed]);

    const handleClick = async () => {
        if (status !== "idle") return;
        setStatus("working");
        setError("");
        const result = await onExecute();
        if (result?.ok) setStatus("completed");
        else {
            setStatus("idle");
            setError(result?.error || "The institution action could not be completed.");
        }
    };

    const detail = draft.type === "table-proposal"
        ? draft.title
        : draft.type === "vote"
            ? `${draft.proposalId} · ${String(draft.choice || "").toUpperCase()}`
            : draft.type === "submit-proposal"
                ? draft.proposalId
                : `${draft.polity} · ${draft.requestedStatus}`;
    const busy = status !== "idle";

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        <button type="button" onClick={handleClick} disabled={busy} title={detail} style={{
            display: "flex", alignItems: "center", gap: "0.4rem",
            background: status === "completed" ? "rgba(52,211,153,0.12)" : "rgba(245,158,11,0.13)",
            border: `1px solid ${status === "completed" ? "rgba(52,211,153,0.4)" : "rgba(245,158,11,0.42)"}`,
            borderRadius: "8px",
            color: status === "completed" ? "rgba(167,243,208,0.95)" : "rgba(253,230,138,0.95)",
            cursor: busy ? "default" : "pointer",
            fontFamily: "sans-serif", fontSize: "0.8rem", fontWeight: 600, padding: "0.35rem 0.65rem",
            textAlign: "left",
        }}>
        {status === "completed"
            ? `✓ ${institutionDraftButtonLabel(draft)}`
            : status === "working"
                ? "Applying institution action…"
                : `${institutionDraftButtonLabel(draft)}`}
        </button>
        {error && <span style={{ color: "#fca5a5", fontSize: "0.78rem", lineHeight: 1.35 }}>{error}</span>}
        </div>
    );
};

const CHART_COLORS = ["#60a5fa","#34d399","#f472b6","#fbbf24","#94a3b8","#f87171","#38bdf8"];

const AdvisorChart = ({ config }) => {
    const canvasRef = useRef(null);
    const chartRef  = useRef(null);
    const isCartesian     = config.type !== "pie" && config.type !== "doughnut";
    const isPieOrDoughnut = config.type === "pie"  || config.type === "doughnut";
    const isPercent       = config.options?.unit === "percent";

    const coloredConfig = {
        ...config,
        data: {
            ...config.data,
            datasets: config.data.datasets.map((ds, i) => {
                const color     = CHART_COLORS[i % CHART_COLORS.length];
                const pieColors = (config.data.labels || []).map((_, j) => CHART_COLORS[j % CHART_COLORS.length]);
                return {
                    borderColor:      isPieOrDoughnut ? undefined : color,
                    backgroundColor:  isPieOrDoughnut ? pieColors : config.type === "line" ? `${color}26` : color,
                    borderWidth: 2,
                    pointRadius:      config.type === "line" ? 3 : undefined,
                    pointHoverRadius: config.type === "line" ? 5 : undefined,
                    tension:          config.type === "line" ? 0.4 : undefined,
                    ...ds,
                };
            }),
        },
    };

    const legendItems = (() => {
        if (!coloredConfig?.data?.datasets) return [];
        if (isPieOrDoughnut) {
            const labels = coloredConfig.data.labels || [];
            const colors = coloredConfig.data.datasets[0]?.backgroundColor || [];
            return labels.map((label, i) => ({ label, color: Array.isArray(colors) ? colors[i] : CHART_COLORS[i % CHART_COLORS.length] }));
        }
        return coloredConfig.data.datasets.map((ds, i) => ({
            label: ds.label || "",
            color: Array.isArray(ds.borderColor) ? ds.borderColor[0] : ds.borderColor || CHART_COLORS[i % CHART_COLORS.length],
        }));
    })();

    useEffect(() => {
        if (!canvasRef.current) return;
        if (chartRef.current) chartRef.current.destroy();
        const ctx = canvasRef.current.getContext("2d");
        chartRef.current = new Chart(ctx, {
            ...coloredConfig,
            options: {
                ...coloredConfig.options,
                responsive: true,
                maintainAspectRatio: false,
                layout: { padding: { top: 4, bottom: 4 } },
                plugins: {
                    ...coloredConfig.options?.plugins,
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: "rgba(17,17,19,0.95)",
                                     borderColor: "rgba(255,255,255,0.12)", borderWidth: 1,
                                     titleColor: "rgba(255,255,255,0.85)", bodyColor: "rgba(255,255,255,0.6)",
                                     padding: 10, cornerRadius: 8,
                                     ...coloredConfig.options?.plugins?.tooltip,
                                     callbacks: {
                                         label: (ctx) => ` ${ctx.parsed.y ?? ctx.parsed}${isPercent ? "%" : ""}`,
                                     ...coloredConfig.options?.plugins?.tooltip?.callbacks,
                                     },
                    },
                },
                scales: isCartesian ? {
                    x: { ticks: { color: "rgba(255,255,255,0.45)", font: { size: 10, family: "sans-serif" } }, grid: { color: "rgba(255,255,255,0.06)" }, border: { color: "rgba(255,255,255,0.08)" }, ...coloredConfig.options?.scales?.x },
                                     y: { ticks: { color: "rgba(255,255,255,0.45)", font: { size: 10, family: "sans-serif" }, callback: val => `${val}${isPercent ? "%" : ""}` }, grid: { color: "rgba(255,255,255,0.06)" }, border: { color: "rgba(255,255,255,0.08)" }, ...coloredConfig.options?.scales?.y },
                } : undefined,
            },
        });
        return () => { if (chartRef.current) chartRef.current.destroy(); };
    }, [config]);

    return (
        <div style={{ marginTop: "0.75rem", width: "100%", boxSizing: "border-box" }}>
        {legendItems.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem 0.85rem", marginBottom: "0.5rem" }}>
            {legendItems.map((item, i) => (
                <span key={i} style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.78rem", color: "rgba(255,255,255,0.5)" }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "2px", backgroundColor: item.color || "#60a5fa", flexShrink: 0 }} />
                {item.label}
                </span>
            ))}
            </div>
        )}
        <div style={{ position: "relative", width: "100%", height: "175px" }}>
        <canvas ref={canvasRef} />
        </div>
        </div>
    );
};

// The saved conversation could not be read: nothing is saved until it is, as
// the list in hand is not the player's. Module-level, like the saves that check
// it, which run from callbacks with no component state in reach; and each
// save's result goes to the panel for its "not saved" strip.
let advisorLoadFailed = false;
let onAdvisorSaveResult = null;

const saveAdvisorMessages = async (messages, threadId = CHIEF_ADVISOR_THREAD, options = {}, actorOptions) => {
    if (advisorLoadFailed) return false;
    const report=onAdvisorSaveResult;
    try {
        // The turn may be posting documents to this same file. Merge inside
        // its canonical write queue, modifying *only* this recipient's messages.
        await mutatePlayerAdvisorState((stored) => replaceAdvisorThread(stored, threadId, messages, options),actorOptions);
        report?.(true);
        return true;
    } catch (err) {
        console.error("Failed to save advisor conversation:", err);
        report?.(false);
        return false;
    }
};

// null when the read FAILED, never []: an empty conversation here would be
// saved over the real one by the next message.
const loadMessages = async () => {
    try {
        const saved = await readAdvisorMessages();
        advisorLoadFailed = false;
        return saved;
    } catch (err) {
        advisorLoadFailed = true;
        logDebugEvent("advisor", "The advisor conversation could not be loaded; nothing is saved until it is.", err, { problem: true });
        return null;
    }
};

// An advisor reply's prose, with each drafted letter's Send button rendered
// immediately under the letter it would send.
//
// The buttons used to be collected at the bottom of the message. In a reply that
// drafts one letter and then goes on to say three other things — or drafts two —
// that put "Send message to France" a long way from the France letter, and with
// two of them side by side there was nothing on the button to say which quote it
// belonged to. Here the pairing is positional and visible.
//
// A reply with no drafts renders as ONE markdown block, exactly as before: the
// split is only worth its cost when there is something to interleave.
// `written`: the advisor's own words, in the player's language already, so the
// interface translator leaves them alone (the draft buttons between them are
// interface, and are translated).
const AdvisorReplyBody = ({ text, drafts, onDraftMessage, written = false }) => {
    if (!drafts || drafts.length === 0) {
        return <Markdown className="advisor-markdown" written={written}>{text}</Markdown>;
    }

    const byQuote = new Map();
    drafts.forEach((draft, draftIndex) => {
        if (!Number.isInteger(draft.quoteIndex)) return;
        byQuote.set(draft.quoteIndex, [...(byQuote.get(draft.quoteIndex) ?? []), { draft, draftIndex }]);
    });

    const placed = new Set();
    const button = ({ draft, draftIndex }) => {
        placed.add(draftIndex);
        return (
            <AdvisorDraftSend
            key={`draft-${draftIndex}`}
            draft={draft}
            onDraft={() => onDraftMessage(draft)}
            />
        );
    };

    const segments = splitAtBlockquotes(text);
    const rendered = segments.map((segment, index) => (
        <React.Fragment key={index}>
        <Markdown className="advisor-markdown" written={written}>{segment.content}</Markdown>
        {segment.type === "quote" && (byQuote.get(segment.quoteIndex) ?? []).map(button)}
        </React.Fragment>
    ));

    // A draft whose quote is not in the rendered text — an older saved message
    // carrying an explicit "text" field, or a reply whose blockquote was lost to
    // a stripped fence. Never drop the button; fall back to the old position.
    const orphans = drafts
        .map((draft, draftIndex) => ({ draft, draftIndex }))
        .filter(({ draftIndex }) => !placed.has(draftIndex));

    // gap matches the 0.5rem a paragraph carries, so the interleaved blocks
    // still read as one continuous reply.
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {rendered}
        {orphans.map(button)}
        </div>
    );
};

// The moment the player is asking from: the events they have been shown and the
// date of the last of them — while a skip is being revealed, the reveal's front,
// not the end of the finished turn (runtime/unseenEvents.js, gameState.js
// viewAsSeen). The question is dated there, so the next one's catch-up picks up
// what the rest of the reveal showed.
const readSeenMoment = async (gameDate) => {
    try {
        const [events, world] = await Promise.all([
            readJson(JSON_URLS.events, { defaultValue: [] }),
            readJson(JSON_URLS.world, { defaultValue: {}, clone: false }),
        ]);
        const seen = await viewAsSeen({ world, events, game: { gameDate } });
        return { events: seen.events, world, date: seen.game?.gameDate || gameDate || "" };
    } catch {
        return { events: [], world: {}, date: gameDate || "" };
    }
};

// What the world did since the conversation last spoke (AI/conversationCatchUp.js):
// the time that passed, the newest events since, and the Game Master's changes by
// hand. A fresh conversation has nothing to catch up on — it reads the present.
// A note that cannot be built is no note: the question still goes.
const buildAdvisorCatchUp = async (messages, moment, { publicOnly = false } = {}) => {
    const previous = [...(Array.isArray(messages) ? messages : [])].reverse()
        .find((msg) => (msg.role === "user" || msg.role === "advisor") && !msg.streaming);
    if (!previous) return { text: "", label: "" };
    try {
        const { events, world, date } = moment;
        return buildCatchUpNote({
            previousDate: previous.time || "",
            currentDate: date || "",
            // Character contacts get PUBLIC timeline changes only. Private
            // Game Master edits, scoped intelligence events and receipts are
            // never injected through a system-side catch-up message.
            events: publicOnly ? publicCharacterEvents(events, { gameDate: date }) : events,
            gmChanges: publicOnly ? [] : previous.at ? gmChangesSince(world, previous.at) : [],
            // The advisor's receipt for its own last reply: a chart not drawn, a
            // block that half landed.
            replyProblems: !publicOnly && previous.role === "advisor" ? describeReplyProblems(previous) : [],
            compareDates: compareGameDates,
            formatDate: (value) => formatGameDateReadable(value),
        });
    } catch (error) {
        console.warn("[advisor] could not work out what changed since the last exchange:", error);
        return { text: "", label: "" };
    }
};

// No closure over component state, so hoisted rather than redefined on every
// AdvisorPanel render (and needed at module scope by the memoized row below).
//
// Through gameDates.js, not new Date(): "2016-01-01" parses as UTC midnight and
// toLocaleDateString shows it in local time, so every reply west of Greenwich was
// dated the day before — and a BC date not at all.
const formatAdvisorDate = (dateStr) => {
    if (!dateStr) return "";
    return formatGameDateReadable(dateStr, "D MMM YYYY") || String(dateStr);
};

// One chat bubble, memoized. AdvisorPanel's `input` (the composer text) used to
// live in the SAME component as the whole message history, so every keystroke
// re-rendered every bubble in the conversation: re-running parseAdvisorReply's
// regex/JSON.parse over each message's full text, re-parsing every markdown
// body, and — the expensive part — handing AdvisorChart a BRAND NEW config
// object each time (parseAdvisorReply's JSON.parse always returns a fresh
// reference), which tore down and rebuilt every historical Chart.js chart on
// every keystroke. None of that scales with the length of the conversation —
// it's exactly why a long chat felt laggy while a short one didn't. Wrapped
// here, a row only re-renders when ITS OWN message object actually changes (a
// new message appended, or the streaming placeholder being replaced); memo's
// default shallow prop comparison skips everything else, including every
// keystroke in the composer below.
// His message a reply answered: the nearest of his before it (recordChanges.jsx reads them together).
const questionBefore = (rows, at) => {
    for (let index = at - 1; index >= 0; index -= 1) {
        if (rows[index]?.msg?.role === "user") return String(rows[index].msg.text || "");
        if (rows[index]?.msg?.role === "advisor") return "";
    }
    return "";
};
const AdvisorMessageRow = React.memo(({ msg, msgIndex, question = "", latest = false, speakerName = "Advisor", canExecute = true, canDraft = true, canReviewActions = true, canReviewPublicStatements = false, threadId, allowedUnitTypes, chatDiffers, chatDir, actionStates, onOpenActions, onOpenProjects, onRetryProjects, onRetry, retrying, onDraftMessage, onDiscussPublicStatement, onDiscussAction, onProceedAction, onCancelAction, onExecuteInstitutionDraft, onPlaceDeployment }) => {
    const { text, chartConfig, chartProblem, messageDrafts: parsedDrafts, publicDrafts, publicProblems, institutionDrafts, deployments, deployProblems } = msg.role === "advisor"
        ? parseAdvisorReply(msg.text, { allowedUnitTypes: allowedUnitTypes ? allowedUnitTypes.split(",") : null, canPlaceDeployments: canExecute, streaming: Boolean(msg.streaming) })
        : { text: withoutFiledNote(msg.text), chartConfig: null, chartProblem: "", messageDrafts: null, institutionDrafts: null, deployments: null };
    // Each letter's own id (advisorDrafts.js draftIdOf), which the message sent
    // from it carries: how its button knows it went.
    const messageDrafts = Array.isArray(parsedDrafts)
        ? parsedDrafts.map((draft, index) => ({ ...draft, id: draftIdOf(msg.id, index) }))
        : parsedDrafts;
    const asWritten = msg.role === "advisor" && chatDiffers;

    // Not answered as he plays without the AI (runtime/aiSwitch.js): told as a word of the game's, not as a fault.
    const shownAs = msg.role === "error" && msg.withoutAi ? "advisor" : msg.role;

    return (
        <div className="oh-advisor-message-row" data-role={shownAs}>
        {/* The world moved on before this question; the advisor was told how
            (the whole note is in the tooltip). */}
        {msg.role === "user" && msg.catchUpLabel && (
            <span title={msg.catchUp} style={{ alignSelf: "center", color: "rgba(255,255,255,0.38)", fontSize: "0.75rem", marginBottom: "0.45rem" }}>
            {msg.catchUpLabel}
            </span>
        )}
        {msg.role !== "user" && (
            <span className="oh-advisor-speaker">
            {shownAs === "error" ? "That didn't work" : msg.role === "error" ? "Playing without AI" : speakerName}
            </span>
        )}
        {/* Player-typed text stays verbatim under UI translation. */}
        <div className="oh-advisor-message-body" data-role={shownAs} data-no-translate={msg.role === "user" || asWritten ? "" : undefined} dir={asWritten ? chatDir : undefined}>
        {msg.role === "user" && msg.requestMode && msg.requestMode !== "chat" && <div className="oh-advisor-request-label">{advisorModeLabel(msg.requestMode)}{msg.monthlyCeilingMinor !== undefined && <AskedCeiling minor={msg.monthlyCeilingMinor} />}</div>}
        {msg.role === "user" ? <LongWords text={text} /> : (
            <AdvisorReplyBody
            text={withoutCountLines(text)}
            written={msg.role === "advisor"}
            drafts={canDraft ? messageDrafts : null}
            onDraftMessage={canDraft ? onDraftMessage : undefined}
            />
        )}
        {canReviewPublicStatements && !msg.streaming && publicDrafts?.map((draft,index)=>draft&&<PublicStatementCard key={msg.id+":public:"+index} draft={draft} replyId={msg.id} threadId={threadId} index={index} onDiscuss={onDiscussPublicStatement}/>)}
        {canReviewPublicStatements && !msg.streaming && publicProblems?.length>0 && <div role="status" style={{fontSize:"0.8rem",opacity:0.75}}>{publicProblems.join(" ")}</div>}
        {chartConfig && <AdvisorChart config={chartConfig} />}
        {/* Not while streaming: a chart still arriving is not a broken one. */}
        {chartProblem && !msg.streaming && (
            <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.78rem", marginTop: "0.6rem" }}>
            The chart could not be drawn: {chartProblem}.
            </div>
        )}
        {msg.suggestionsNotApplied && !msg.streaming && (
            <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.78rem", marginTop: "0.6rem" }}>
            This official's suggested Actions or Projects were not applied. Authorize them through your chief advisor or the relevant panel.
            </div>
        )}
        {msg.actionsSummary &&<AdvisorActionsCard items={msg.actionsSummary} onOpenActions={onOpenActions} />}
        {msg.role === "advisor" && !msg.streaming && msg.requestMode === "action" && msg.typedStatus === "declined" && (
            <div role="status" style={{ marginTop: "0.5rem", fontSize: "0.78rem", opacity: 0.8 }}>{uiString("No Action was added.")}</div>
        )}
        {Array.isArray(msg.actionsProblems) && msg.actionsProblems.length > 0 && (
            <div role="alert" style={{ marginTop: "0.5rem", fontSize: "0.78rem", color: "#fca5a5" }}>Some Action proposals could not be reviewed: {msg.actionsProblems.join(" ")}</div>
        )}
        {canReviewActions && Array.isArray(msg.actionProposals) && msg.actionProposals.map((proposal) => (
            <AdvisorActionProposalCard
                key={proposal.id}
                proposal={proposal}
                receipt={msg.actionReceipts?.[proposal.id]}
                queueAction={actionStates?.[proposal.actionId]}
                targetAction={actionStates?.[proposal.targetId]}
                onDiscuss={(needsNewAction) => onDiscussAction(msg.id, proposal, needsNewAction)}
                onProceed={() => onProceedAction(msg.id, proposal.id)}
                onCancel={() => onCancelAction(msg.id, proposal.id)}
                onOpenActions={onOpenActions}
                disabled={retrying}
            />
        ))}
        {canReviewPublicStatements && !msg.streaming && (msg.requestMode === "project" || msg.typedProjectDraft?.amendment === true) && msg.typedProjectDraft &&
            <AdvisorTypedProjectCard key={msg.id} draft={msg.typedProjectDraft} threadId={threadId} replyId={msg.id} disabled={retrying} onOpenProjects={onOpenProjects} />}
        {msg.budgetReviewProblem && !msg.streaming && <div role="status" style={{fontSize:"0.8rem",opacity:.8}}>{msg.budgetReviewProblem}</div>}
        {msg.projectsSummary && <AdvisorProjectsCard items={msg.projectsSummary} onOpenProjects={onOpenProjects} />}
        {/* What the reply saved to the household, character sheet or science, with its Undo (recordChanges.jsx). */}
        <RecordChangeLine msg={msg} question={question} latest={latest} />
        {msg.projectsProblem && <AdvisorProjectsProblem kind={msg.projectsProblem} detail={msg.projectsDetail} excerpt={msg.projectsExcerpt} onRetry={onRetryProjects} />}
        {msg.role === "error" && msg.withoutAi && onRetry && <AskAgainWithAi onRetry={onRetry} retrying={retrying} />}
        {shownAs === "error" && <AdvisorErrorDetails message={msg.text} diagnostics={msg.diagnostics} onRetry={onRetry} retrying={retrying} />}
        {canExecute && institutionDrafts && institutionDrafts.length > 0 && (
            <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {institutionDrafts.map((draft, draftIndex) => (
                <AdvisorInstitutionDraftAction
                key={`${draft.type}:${draft.institutionId}:${draft.proposalId || draft.polity || draft.title || draftIndex}`}
                draft={draft}
                completed={!!msg.completedInstitutionDrafts?.includes(draftIndex)}
                onExecute={() => onExecuteInstitutionDraft(msgIndex, draftIndex, draft)}
                />
            ))}
            </div>
        )}
        {!msg.streaming && deployProblems?.length > 0 && (
            <div role="status" style={{ marginTop: "0.5rem", fontSize: "0.78rem", opacity: 0.75 }}>{deployProblems.join(" ")}</div>
        )}
        {canExecute && deployments && deployments.length > 0 && (
            <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {/* deployment.index, not the position here: placedDeployments is
                keyed on it, and it holds when the scenario's allowed types
                hide a button (advisorBlocks.js filterAdvisorDeployments). */}
            {deployments.map((deployment) => (
                <AdvisorDeployPlace
                key={deployment.index}
                deployment={deployment}
                placed={!!msg.placedDeployments?.includes(deployment.index)}
                onPlace={() => onPlaceDeployment(msgIndex, deployment.index, deployment)}
                />
            ))}
            </div>
        )}
        </div>
        {msg.time && msg.role !== "user" && (
            <span className="oh-advisor-message-time">
            {formatAdvisorDate(msg.day || msg.time)}
            </span>
        )}
        </div>
    );
});

// The advisor flagging a paper a turn put in the government's hands
// (runtime/reportDelivery.js documentNotices): one line, the document a click
// away. Shown once the reveal reaches the event it came with; gone if the paper
// is (an undone turn).
const selectReports = (world) => (Array.isArray(world?.reports) ? world.reports : []);
const noticeHow = (notice) => (notice.channel === "intelligence"
    ? `a copy our agents took${notice.from ? ` in ${notice.from}` : ""}; they do not know we have it`
    : notice.channel === "diplomacy"
    ? `from ${notice.from || "abroad"}, filed in our correspondence with them`
    : "for our government's eyes alone");

const AdvisorDocumentNotice = ({ notice }) => {
    const reports = useRuntimeState("world", selectReports);
    const unseen = useUnseenEventIds();
    const [open, setOpen] = useState(false);
    if (unseen.has(String(notice?.eventId ?? ""))) return null;
    const report = reports.find((entry) => String(entry?.id) === String(notice?.reportId));
    if (!report) return null;
    return (
        <div style={{ alignItems: "flex-start", display: "flex", flexDirection: "column" }}>
            <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.78rem", marginBottom: "0.25rem" }}>Advisor</span>
            <div className="oh-advisor-notice">
                <div>
                    A new paper on your desk: <span data-no-translate style={{ fontWeight: 800 }}>{report.title}</span>, {noticeHow(notice)}.
                </div>
                <button type="button" onClick={() => setOpen((value) => !value)} style={{ background: "none", border: "none", color: "#fde68a", cursor: "pointer", fontFamily: "inherit", fontSize: "0.8rem", fontWeight: 700, marginTop: "0.3rem", padding: 0 }}>
                    {open ? "Put it away" : "Read it"}
                </button>
                {open && (
                    <div data-no-translate style={{ borderTop: "1px solid rgba(255,255,255,0.08)", marginTop: "0.4rem", paddingTop: "0.45rem", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                        {report.dateline ? `${report.dateline}\n\n` : ""}{report.body}
                    </div>
                )}
            </div>
            {notice.time && (
                <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.75rem", marginTop: "0.25rem" }}>{formatAdvisorDate(notice.time)}</span>
            )}
        </div>
    );
};

// Notices a turn posted while the panel held its conversation (gameplay.js
// postDocumentNotices), and those an undo took back, merged in from the file —
// never the other way — so the panel's next save keeps them.
const mergeNotices = (current, stored) => {
    const storedNotices = (Array.isArray(stored) ? stored : []).filter((message) => message?.role === "notice");
    const storedIds = new Set(storedNotices.map((message) => message.id));
    const kept = current.filter((message) => message?.role !== "notice" || storedIds.has(message.id));
    const present = new Set(kept.filter((message) => message?.role === "notice").map((message) => message.id));
    const added = storedNotices.filter((message) => !present.has(message.id));
    if (!added.length && kept.length === current.length) return current;
    // A reply still streaming stays last: the panel finds it there.
    const last = kept.at(-1);
    return last?.streaming ? [...kept.slice(0, -1), ...added, last] : [...kept, ...added];
};

// A long conversation renders its recent tail first; older messages come in
// on demand, as a diplomacy thread's do (chat.jsx). advisor.json is never
// trimmed, and every reply shown runs the parse and the markdown renderer and
// mounts a Chart.js canvas per chart, so drawing it all made the drawer slow to
// open in a long campaign.
const ADVISOR_INITIAL_RENDER_WINDOW = 12;
const ADVISOR_RENDER_WINDOW_STEP = 20;

// The whole scrollable history, also memoized as a unit — so a keystroke in
// the composer (state that lives in AdvisorPanel, outside this component)
// never even reaches AdvisorMessageRow's own per-row check above.
//
// Only the last `visibleLimit` messages are drawn. `i` stays the index into
// the WHOLE transcript: placedDeployments and completedInstitutionDrafts are
// written back through it.
const AdvisorMessageList = React.memo(({ hidden = false, onOpenScene = null, liveSceneId = "", messages, groupMemberIds = [], visibleLimit, onShowEarlier, isLoading, speakerName = "Advisor", speakerNameFor = null, emptyMessage = "No messages yet. Ask your advisor something!", canExecute = true, canDraft = true, canReviewActions = true, canReviewPublicStatements = false, threadId, allowedUnitTypes, chatDiffers, chatDir, actionStates, onOpenActions, onOpenProjects, onRetryProjects, onRetry, retrying, onDraftMessage, onDiscussPublicStatement, onDiscussAction, onProceedAction, onCancelAction, onExecuteInstitutionDraft, onPlaceDeployment, containerRef, onScroll }) => {
    // Silent group-participation markers are persisted for resume/idempotence,
    // but never consume visible history slots or display empty bubbles.
    const silentTurnEnds = new Set(completedSilentGroupTurnIndices(messages, groupMemberIds));
    const visibleRows = messages.flatMap((msg, i) => [
        ...(msg.silent === true ? [] : [{ msg, i }]),
        ...(silentTurnEnds.has(i) ? [{ msg: { role: "group-pass" }, i }] : []),
    ]);
    // A synthetic all-pass notice must not become the latest recoverable reply.
    const visibleLastIndex = visibleRows.findLast(({ msg }) => msg.role !== "group-pass")?.i;
    return (
    <div className="oh-advisor-messages" hidden={hidden} style={hidden ? { display: "none" } : undefined} ref={containerRef} onScroll={onScroll}>
    {visibleRows.length === 0 && (
        <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.5)", marginTop: 0 }}>
        {emptyMessage}
        </p>
    )}

    {visibleRows.length > visibleLimit && (
        <button
            type="button"
            className="oh-tap-row oh-advisor-message-history"
            onClick={onShowEarlier}
        >
            {Math.min(visibleRows.length - visibleLimit, ADVISOR_RENDER_WINDOW_STEP) === 1
                ? "Show 1 earlier message"
                : `Show ${Math.min(visibleRows.length - visibleLimit, ADVISOR_RENDER_WINDOW_STEP)} earlier messages`}
        </button>
    )}

    {/* Retry failed turns and recover missing Project entries only on the
        newest affected reply; older errors must not reissue stale work. */}
    {visibleRows.map(({ msg, i }, visualIndex) => (visualIndex < visibleRows.length - visibleLimit ? null : msg.role === "notice"
        ? <AdvisorDocumentNotice key={msg.id || i} notice={msg} />
        : msg.scene?.status === "live"
        // A card whose scene is no longer the one going on (its end not saved over it) is shown as over.
        ? <SceneChatCard key={msg.id || i} scene={msg.scene.id === liveSceneId ? msg.scene : { ...msg.scene, status: "ended" }} onOpen={onOpenScene} />
        : msg.role === "group-pass"
        ? <div key={"group-pass-" + i} role="status" style={{ fontSize: "0.8rem", opacity: 0.65, padding: "0.3rem 0.5rem" }}>
            {uiString("All group members passed on this turn. No answer or execution was recorded.")}
          </div>
        : (
        <React.Fragment key={i}>
        {msg.scene ? <SceneChatCard scene={msg.scene} /> : null}
        <AdvisorMessageRow msg={msg} msgIndex={i} question={msg.role === "advisor" ? questionBefore(visibleRows, visualIndex) : ""} latest={i === visibleLastIndex} speakerName={speakerNameFor ? speakerNameFor(msg) : speakerName} canExecute={canExecute} canDraft={canDraft} canReviewActions={canReviewActions} canReviewPublicStatements={canReviewPublicStatements} threadId={threadId} allowedUnitTypes={allowedUnitTypes} chatDiffers={chatDiffers} chatDir={chatDir} actionStates={actionStates} onOpenActions={onOpenActions} onOpenProjects={onOpenProjects} onRetryProjects={i === visibleLastIndex && msg.projectsProblem ? onRetryProjects : undefined} onDraftMessage={onDraftMessage} onDiscussPublicStatement={onDiscussPublicStatement} onDiscussAction={onDiscussAction} onProceedAction={onProceedAction} onCancelAction={onCancelAction} onExecuteInstitutionDraft={onExecuteInstitutionDraft} onPlaceDeployment={onPlaceDeployment}
        onRetry={i === visibleLastIndex && msg.role === "error" ? onRetry : undefined} retrying={retrying} />
        </React.Fragment>
    )))}

    {!isLoading && messages.at(-1)?.role === "user" && (messages.at(-1)?.advisorRequest || messages.at(-1)?.commandRequest || (messages.at(-1)?.requestMode && messages.at(-1).requestMode !== "chat")) && (
        <div className="oh-advisor-typed-pending" role="status">
            {uiString("The selected request has not completed.")}
            <button type="button" className="oh-tap-row" onClick={onRetry}>{uiString("Retry")}</button>
        </div>
    )}
    {isLoading && !(messages[messages.length - 1]?.role === "advisor" && messages[messages.length - 1]?.streaming) && (
        <div style={{ display: "flex", alignItems: "flex-start", flexDirection: "column", gap: "0.25rem" }}>
        <span style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.4)" }}>{speakerName}</span>
        <div className="oh-advisor-thinking">
        <ThinkingDots />
        </div>
        </div>
    )}
    </div>
    );
});

// The scenario's deployable troop types (world.allowedUnitTypes), joined into
// one string: a primitive, so the memoized rows re-render only when the list
// itself changes. "" means every type is allowed.
const selectAllowedUnitTypes = (world) => (Array.isArray(world?.allowedUnitTypes) ? world.allowedUnitTypes.join(",") : "");

// The Bedroom's own bar's name, for the scene screen to read off each beat (runtime/scene.js readBeat).
const selectScene = (world) => world?.scene ?? null;
const selectPendingSceneCompletion = world => world?.pendingSceneCompletion ?? null;
// What he may go back to, and his sheet, for a power he uses from the box (runtime/rewind.js, powersInPlay.js).
const selectMoments = (world) => (world?.scene ? null : world?.moments ?? null);
const selectCharacterNow = (world) => world?.character ?? null;
// Whether he keeps a Bedroom (its rules for scenes), and the women he knows, for the scene picker.
const selectBedroomKept = (world) => keepsBedroom(world?.household?.bedroom);
// What each of his identities is called now, for the chats played as them.
const identitiesNamed = (world) => JSON.stringify((world?.character?.identities || []).map((one) => ({ id: one?.id, name: one?.name })));
const selectWomen = (world) => knownWomen(world?.household).join("\u0000");
// Who the Start a scene screen offers: the women of his Household, and those he is seeing who are on their card alone, and the Mirrors who know him.
const SEEING = ["talking", "dating", "girlfriend", "wife", "ex"];
const selectPickable = (world) => withoutFamily([...knownWomen(world?.household), ...(world?.circle?.people || []).filter((person) => person?.name && person.status !== "dead" && SEEING.includes(person.stage)).map((person) => person.name), ...mirrorsOf(world).filter((mirror) => mirror.knows === "yes").map((mirror) => mirror.name)], world?.circle).join("\u0000");
const selectCardNames = (world) => (world?.circle?.people || []).filter((person) => person?.name && person.status !== "dead").map((person) => person.name).join("\u0000");
// His current partner (the woman of his latest night), for SEX > with no name and a scene whose tally says only "Her".
const selectPartner = (world) => currentPartner(world?.household);
const selectHouseholdForScene = (world) => world?.household ?? null;

const AdvisorPanel = ({ isAdvisorOpen, mapRef, onClose, width, onResize, onResizeEnd, onOpenActions, onOpenProjects, requestedPrompt, onConsumeRequest, onFormSent }) => {
    const [messages, setMessages]   = useState([]);
    const [input, setInput]         = useState("");
    const [requestMode, setRequestMode] = useState("chat");
    const [budgetAmount,setBudgetAmount]=useState("");
    const [budgetCurrency,setBudgetCurrency]=useState(getActiveEconomicDisplayCurrency);
    const [budgetError,setBudgetError]=useState("");
    // Why a power can't do up in space what he wrote (space/age/teleport.js): his words stay in the box, and nothing is sent.
    const [powerHeld, setPowerHeld] = useState("");
    const [typed, setTyped]         = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [savedContacts, setContacts] = useState([]);
    const hisIdentities = useRuntimeState("world", identitiesNamed), contacts = React.useMemo(() => withIdentityNames(savedContacts, JSON.parse(hisIdentities)), [savedContacts, hisIdentities]);
    const [groups, setGroups] = useState([]);
    const [chiefProfile, setChiefProfile] = useState(null);
    const [activeThreadId, setActiveThreadId] = useState(CHIEF_ADVISOR_THREAD);
    const activeThreadIdRef = useRef(CHIEF_ADVISOR_THREAD);
    const contactDraftsRef = useRef(new Map());
    const threadSwitchingRef = useRef(false);
    const contactMutationRef = useRef(false);
    const [contactsBusy, setContactsBusy] = useState(false);
    const sideEffectPendingRef = useRef(0);
    const [sideEffectsBusy, setSideEffectsBusy] = useState(false);
    const actorGame=useRuntimeState("game");
    const actorAliases=useRuntimeState("world",world=>world?.polityOverrides??{});
    const actorCampaignId=getLibraryState()?.activeGameId;
    const campaignEpoch = useRef(0);
    useEffect(() => observeAdvisorCampaign(campaignEpoch, getLibraryState, subscribeToLibraryState), []);
    // This ref belongs to the mounted actor epoch. A late reply's closure
    // cannot adopt the next government's identity after a keyed remount.
    const actorContext=useRef({game:actorGame,campaignId:actorCampaignId});
    if (actorContext.current.campaignId===actorCampaignId &&
        (!actorContext.current.game?.country || (actorContext.current.game?.playerControl?.revision??0)===(actorGame?.playerControl?.revision??0))) {
        actorContext.current.game=actorGame;
    }
    const actorOptions=()=>playerWriteOptions(actorContext.current.game,actorContext.current.campaignId);
    const mutateAdvisorState=fn=>mutatePlayerAdvisorState(fn,actorOptions());
    const mutateActionsState=fn=>mutatePlayerActionsState(fn,actorOptions());
    const saveMessages=(rows,threadId,options)=>saveAdvisorMessages(rows,threadId,options,actorOptions());
    const oneLook = useRuntimeState("world", usesPhoneForChats), [allCommands, setAllCommands] = useState(false);
    const playerPolity=String(actorGame?.country||"");
    // Only the player's government, as text: the whole world re-rendered this panel on every write a turn made.
    const governmentText = useRuntimeState("world", (world) => JSON.stringify(getPoliticalProfile(world || {}, playerPolity)?.government ?? null), playerPolity);
    const politicalWorld = React.useMemo(() => {
        const government = JSON.parse(governmentText);
        return government ? { politicalActors: { byPolity: { [playerPolity]: { polityKey: playerPolity, government } } } } : {};
    }, [governmentText, playerPolity]);
    const offices = React.useMemo(() => politicalAdvisorOffices(politicalWorld, playerPolity), [politicalWorld, playerPolity]);
    const selectedContact = contacts.find((contact) => contact.id === activeThreadId) || null;
    const selectedGroup = groups.find((group) => group.id === activeThreadId) || null;
    const speakerNameFor = React.useCallback((msg) => msg.speakerId === CHIEF_ADVISOR_THREAD
        ? chiefProfile?.name || "Chief advisor"
        : msg.speakerId
            ? contacts.find((contact) => contact.id === msg.speakerId)?.name || "Former group member"
            : selectedContact?.name || chiefProfile?.name || "Advisor",
    [chiefProfile?.name, contacts, selectedContact?.name]);
    const recipientUnavailableReason = selectedGroup?.archived ? "This group chat is retired — restore to reply"
        : selectedGroup?.memberIds.some((id) => id !== CHIEF_ADVISOR_THREAD && !contacts.some((contact) => contact.id === id && !contact.archived && advisorRecipientType(contact) === ADVISOR_RECIPIENT_TYPES.MINISTER))
            ? "A group member is retired or no longer eligible — restore them before speaking"
        : selectedContact?.archived
        ? "This contact is retired — restore to reply"
        : selectedContact && !advisorRecipientType(selectedContact)
            ? "Unsupported recipient type — cannot open conversation"
            : "";
    const recipientLocked = Boolean(recipientUnavailableReason);
    const [visibleMessageLimit, setVisibleMessageLimit] = useState(ADVISOR_INITIAL_RENDER_WINDOW);
    const handleShowEarlier = React.useCallback(() => {
        setVisibleMessageLimit((current) => current + ADVISOR_RENDER_WINDOW_STEP);
    }, []);
    const allowedUnitTypes          = useRuntimeState("world", selectAllowedUnitTypes);
    const actionStates = useRuntimeState("actions",
        rows=>selectReviewedAdvisorActions(playerActionsFor(rows,actorGame,{polityOverrides:actorAliases})),
        playerPolity+"|"+(actorGame?.playerControl?.revision??0));
    // The scrollable history div, and whether it should be kept pinned to the
    // bottom as new content (streaming tokens, a new reply) arrives. Starts
    // true (a fresh reply should follow); flips false the moment the player
    // scrolls away from the bottom, so a still-streaming reply doesn't yank
    // them back down while they're reading up through the history. Reset to
    // true on the NEXT message the player sends — the pause is scoped to
    // "while I'm reading this one", not permanent.
    const messagesContainerRef      = useRef(null);
    const shouldAutoScrollRef       = useRef(true);
    const lastScrollTopRef          = useRef(0);
    const [awayFromNewest, setAwayFromNewest] = useState(false);
    // The transcript and the current runTurn, readable from a stable callback
    // (handleRetryTurn) without making that callback depend on either.
    const messagesRef               = useRef(messages);
    // Maintain the transcript ref synchronously. Streaming and canonical writes
    // must not depend on React flushing a queued functional state updater.
    const updateMessages = React.useCallback((change) => {
        const next = typeof change === "function" ? change(messagesRef.current) : change;
        messagesRef.current = next;
        setMessages(next);
        return next;
    }, []);
    const runTurnRef                = useRef(null);
    const turnInFlightRef           = useRef(false);
    const handleMessagesScroll = React.useCallback(() => {
        const el = messagesContainerRef.current;
        if (!el) return;
        const read = readScroll(el, lastScrollTopRef.current, shouldAutoScrollRef.current);
        lastScrollTopRef.current = read.top;
        shouldAutoScrollRef.current = read.following;
        setAwayFromNewest(read.away && !read.following);
    }, []);
    const handleToNewest = () => {
        shouldAutoScrollRef.current = true;
        setAwayFromNewest(false);
        toNewest(messagesContainerRef.current, true);
    };
    const [hasOpened, setHasOpened] = useState(isAdvisorOpen);
    const [hasBootstrapped, setHasBootstrapped] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);
    const [saveFailed, setSaveFailed] = useState(false);
    // In a shared game the host keeps this conversation with the player's seat:
    // a change it did not keep is said here, with its reason, until one is kept.
    const hostRefusal = useSyncExternalStore(subscribeSharedGameRole, sharedAdvisorRefusal, sharedAdvisorRefusal);
    const [storageRetrying, setStorageRetrying] = useState(false);
    useEffect(() => {
        onAdvisorSaveResult = (ok) => setSaveFailed(!ok);
        return () => { onAdvisorSaveResult = null; };
    }, []);
    // The scenario's opening questions as a form (runtime/startForm.js), read once from the world.
    const recoveryItems = useRuntimeState("world", world=>JSON.stringify(missingKit(world)));
    const [startIssue,setStartIssue]=useState(false);
    const [startForm, setStartForm] = useState(null);
    // The form as the world keeps it, to edit before it is sent, and his own stats to preset (runtime/person.js).
    const [startFormRaw, setStartFormRaw] = useState(null);
    const [personStats, setPersonStats] = useState([]);
    // The scenario's buttons for its typed commands over the message box (runtime/quickCommands.js).
    const [advisorCommands, setAdvisorCommands] = useState([]);
    // The names under "Become…" once it is pressed: his identities as they are now, [] where he has none (null: not pressed).
    const [identities, setIdentities] = useState(null);
    useEffect(() => {
        let live = true;
        readWorldStateView().then((world) => {
            if (!live) return;
            setStartForm(normalizeStartForm(world?.startForm));
            setStartFormRaw(world?.startForm ?? null);
            setPersonStats(presetStatsOf(world));
            setAdvisorCommands(normalizeQuickCommands(world?.quickCommands).advisor);
        }).catch(() => {});
        return () => { live = false; };
    }, []);
    // Into the message box, after what is typed: the player still sends it. (One that waits for a name leaves a space for it.)
    const putCommand = (text) => {
        const words = text.endsWith(">") ? `${text} ` : text;
        setInput((current) => (current.trim() ? `${current.replace(/\s+$/, "")}\n${words}` : words));
        setTyped(true);
        inputRef.current?.focus();
    };
    // The bar's button no longer counts it once it is sent (startFormWaiting.js).
    const formSent = hasBootstrapped && activeThreadId === CHIEF_ADVISOR_THREAD && startFormSent(startForm, messages);
    // While it waits with nothing said yet, all the room is the form's: its Send button was under the fold, with nothing beneath it.
    const formAlone = Boolean(startForm) && hasBootstrapped && activeThreadId === CHIEF_ADVISOR_THREAD && !messages.length && !isLoading;
    useEffect(() => { if (formSent) onFormSent?.(); }, [formSent, onFormSent]);
    const inputRef = useRef(null);
    const [isResizing, setIsResizing] = useState(false);
    const [handleHover, setHandleHover] = useState(false);
    const isMobile = useIsMobile();
    const win = useAdvisorWindow({ isMobile, open: isAdvisorOpen });
    const sharedSession = useSyncExternalStore(subscribeSharedGameRole, isSharedMultiplayerSession, () => false);
    // (Its words are for one person who plays: a country has no chat of space.)
    const player = useRuntimeState("game", (game) => game?.country) || "", hasGalaxy = useRuntimeState("world", (world) => galaxyOpen(world) && !isCountrys(world, player)) === true && !sharedSession, [galaxyPicked, setGalaxyPicked] = useState(false), inGalaxy = hasGalaxy && galaxyPicked;
    const canUseTypedModes = !recipientLocked && permitsTypedAdvisorRequest(activeThreadId, selectedContact, { sharedGame: sharedSession, meetingMode: Boolean(selectedGroup) });
    const fundingMode=useRuntimeState("world",world=>world?.projectFundingMode);
    const hisMoney=useHisMoney(playerPolity);
    useEffect(() => { setRequestMode("chat"); setBudgetAmount(""); setBudgetError(""); }, [activeThreadId, canUseTypedModes]);
    // On a touch screen the bin sits a thumb's width from the ✕, and one stray
    // tap would wipe the whole conversation, so there the first tap only asks
    // (the way deleting a chat does, chat.jsx). A mouse keeps the one click.
    const isTouch = useTouchPrimary();
    const [confirmingClear, setConfirmingClear] = useState(false);
    useEffect(() => {
        if (!confirmingClear) return undefined;
        const timer = setTimeout(() => setConfirmingClear(false), 4000);
        return () => clearTimeout(timer);
    }, [confirmingClear]);
    // On a phone the advisor is the whole screen, and whatever it hands the
    // player to would open underneath it: it steps aside for the Diplomacy
    // composer (handleDraftMessage), as it does for Actions and Projects
    // (main.jsx).
    const stepAsideRef = useRef(null);
    stepAsideRef.current = isMobile ? onClose : null;

    // Drag the drawer's left edge to resize it. The panel is docked right, so the
    // new width is simply (viewport width − pointer x); the parent (main.jsx) clamps
    // it, and persists it when told the drag is over. Pointer capture keeps the drag
    // alive if the cursor leaves the 10px handle. Works for mouse, touch and pen.
    const handleResizeStart = React.useCallback((e) => {
        if (typeof onResize !== "function") return;
        e.preventDefault();
        const target = e.currentTarget;
        try { target.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
        setIsResizing(true);
        const onMove = (ev) => onResize(window.innerWidth - ev.clientX);
        const onUp = () => {
            setIsResizing(false);
            onResizeEnd?.();
            target.removeEventListener("pointermove", onMove);
            target.removeEventListener("pointerup", onUp);
            target.removeEventListener("pointercancel", onUp);
        };
        target.addEventListener("pointermove", onMove);
        target.addEventListener("pointerup", onUp);
        target.addEventListener("pointercancel", onUp);
    }, [onResize, onResizeEnd]);
    // A reply already in the chat language must skip the UI translator, which
    // would render it back into the interface language.
    const chatDiffers = chatLanguageDiffersFromUi();
    const chatDir = chatTextDirection();

    useEffect(() => {
        if (isAdvisorOpen) setHasOpened(true);
    }, [isAdvisorOpen]);

    useEffect(() => {
        if (!isAdvisorOpen || hasBootstrapped) return;
        let cancelled = false;
        loadMessages().then((saved) => {
            if (cancelled) return;
            if (saved === null) {
                setLoadFailed(true);
            } else {
                setContacts(advisorContacts(saved));
                setGroups(advisorGroups(saved));
                setChiefProfile(chiefAdvisorProfile(saved));
                const chiefMessages = advisorMessagesFor(saved, CHIEF_ADVISOR_THREAD);
                updateMessages(chiefMessages);
                loadHistory(chiefMessages, CHIEF_ADVISOR_THREAD);
            }
            setHasBootstrapped(true);
        });
        return () => { cancelled = true; };
    }, [hasBootstrapped, isAdvisorOpen, updateMessages]);

    // A turn flags new papers in the file while the panel holds the conversation
    // (and an undo takes them back): merge them in (mergeNotices), so they show
    // and the panel's next save keeps them. Before the panel has loaded, the load
    // itself brings them. The open conversation's Action receipts follow the file
    // too (withSavedActionReceipts): an Undo that put the file back to before an
    // approval left the panel showing the receipt, and every save after offered it.
    useEffect(() => {
        if (!hasBootstrapped) return undefined;
        const onRuntimeUpdate = (event) => {
            if (event?.detail?.url !== JSON_URLS.advisor) return;
            setContacts(advisorContacts(event.detail.value));
            setGroups(advisorGroups(event.detail.value));
            setChiefProfile(chiefAdvisorProfile(event.detail.value));
            const threadId = activeThreadIdRef.current;
            const stored = advisorMessagesFor(event.detail.value, threadId);
            updateMessages((prev) => {
                const synced = withSavedActionReceipts(prev, stored);
                return threadId === CHIEF_ADVISOR_THREAD ? mergeNotices(synced, stored) : synced;
            });
        };
        window.addEventListener("oh:runtime-json-updated", onRuntimeUpdate);
        return () => window.removeEventListener("oh:runtime-json-updated", onRuntimeUpdate);
    }, [hasBootstrapped, updateMessages]);

    useEffect(() => {
        if (!shouldAutoScrollRef.current) return;
        // (At once while an answer is being written: a smooth way down is never done before the next words are there.)
        toNewest(messagesContainerRef.current, !messagesRef.current.at(-1)?.streaming);
    }, [messages]);

    // A starter message from outside (the Actions panel's "Help brainstorm
    // actions" button, a project card's "Ask advisor") lands in the input box,
    // not auto-sent — the player still reviews/edits it before it becomes a real
    // message. Waits for bootstrap so it never races the history-load effect
    // above into stomping on a restored draft-less session.
    //
    // APPENDED, never assigned over. This was setInput(requestedPrompt), so a
    // half-typed question was destroyed by pressing a button somewhere else in
    // the HUD — and the player's own words are the one thing in this panel that
    // cannot be got back. Two prompts stacked in the composer read oddly for a
    // moment; deleting the one you did not want is a keystroke, retyping the one
    // you did is not.
    useEffect(() => {
        if (!requestedPrompt || !hasBootstrapped) return;
        setInput((current) => {
            const typed = current.trim();
            if (!typed) return requestedPrompt;
            // Already sitting there (they pressed the same button twice): leave
            // the composer exactly as it is rather than stuttering the prompt.
            if (typed.includes(requestedPrompt.trim())) return current;
            return `${current.replace(/\s+$/, "")}\n\n${requestedPrompt}`;
        });
        onConsumeRequest?.();
        const el = inputRef.current;
        el?.focus();
        // Caret at the end, on the text that was just added.
        if (el) el.selectionStart = el.selectionEnd = el.value.length;
    }, [requestedPrompt, hasBootstrapped, onConsumeRequest]);

    const resizeTextarea = React.useCallback(() => {
        const el = inputRef.current;
        if (!el) {
            return;
        }

        el.style.height = "0";
        el.style.height = `${Math.min(el.scrollHeight, sized(300))}px`;
    }, []);

    React.useEffect(() => {
        resizeTextarea();
    }, [input, resizeTextarea]);

    // Recipient navigation does not replace the campaign's chief advisor.
    // Every contact has its own saved transcript and model history. Switching
    // while a reply is in flight is forbidden: its streaming UI and write receipt
    // must reach the conversation it was asked in.
    const selectRecipient = async (id) => {
        if (!hasBootstrapped || loadFailed || turnInFlightRef.current || sideEffectPendingRef.current || threadSwitchingRef.current) return;
        if (activeThreadIdRef.current === id) return;
        threadSwitchingRef.current = true;
        try {
            const saved = await readAdvisorMessages({ force: true });
            if (id !== CHIEF_ADVISOR_THREAD && !advisorContacts(saved).some((contact) => contact.id === id)
                && !advisorGroups(saved).some((group) => group.id === id)) {
                throw new Error("The selected Advisor recipient no longer exists.");
            }
            contactDraftsRef.current.set(activeThreadIdRef.current, input);
            const selectedMessages = advisorMessagesFor(saved, id);
            activeThreadIdRef.current = id;
            setActiveThreadId(id);
            setContacts(advisorContacts(saved));
            setGroups(advisorGroups(saved));
            setChiefProfile(chiefAdvisorProfile(saved));
            updateMessages(selectedMessages);
            setInput(contactDraftsRef.current.get(id) || "");
            setVisibleMessageLimit(ADVISOR_INITIAL_RENDER_WINDOW);
            loadHistory(selectedMessages, id, { character: advisorContacts(saved).some((contact) =>
                contact.id === id && advisorRecipientType(contact) !== ADVISOR_RECIPIENT_TYPES.MINISTER) });
            shouldAutoScrollRef.current = true;
        } catch (error) {
            setLoadFailed(true);
            logDebugEvent("advisor", "Advisor contact could not be selected.", error, { problem: true });
        } finally {
            threadSwitchingRef.current = false;
        }
    };
    // The phone's Messages opening one of these conversations (phoneOpen.js), once the panel has its threads.
    React.useEffect(() => {
        if (!hasBootstrapped) return undefined;
        const take = () => {
            const id = takePhoneAdvisorThread();
            if (id) void selectRecipient(id);
        };
        take();
        return onPhoneAdvisorThread(take);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hasBootstrapped]);

    const createRecipient = async (draft) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || contactMutationRef.current || threadSwitchingRef.current || loadFailed || saveFailed) throw new Error("Cannot add a recipient while the Advisor is busy.");
        contactMutationRef.current = true;
        setContactsBusy(true);
        const random = globalThis.crypto?.randomUUID?.().replace(/-/g, "")
            || `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 15)}`;
        const id = `advisor-${random}`;
        try {
            await mutateAdvisorState((all) => createAdvisorContact(all, { ...draft, id }));
            setContacts(advisorContacts(await readAdvisorMessages({ force: true })));
        } finally {
            contactMutationRef.current = false;
            setContactsBusy(false);
        }
        await selectRecipient(id);
    };

    // One of his identities' own chats, asked for from his Identities tab: opened, or made the first time. It plays the
    // game as that man (AI/main.jsx), so it is the kind of contact that reads what the chief reads.
    const identityChatRef = useRef(null);
    identityChatRef.current = async ({ identityId, name }) => {
        const saved = await readAdvisorMessages({ force: true });
        const chat = identityChatOf(saved, identityId);
        if (chat) return selectRecipient(chat.id);
        return createRecipient({ name: name || "Identity", title: "Played as", personality: "", recipientType: ADVISOR_RECIPIENT_TYPES.MINISTER, identityId });
    };
    React.useEffect(() => {
        if (!hasBootstrapped) return undefined;
        const take = () => {
            const request = takeIdentityChat();
            if (request) void identityChatRef.current?.(request).catch((error) => logDebugEvent("advisor", "An identity's chat could not be opened.", error, { problem: true }));
        };
        take();
        return onIdentityChat(take);
    }, [hasBootstrapped]);

    const createGroup = async (draft) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || contactMutationRef.current || threadSwitchingRef.current || loadFailed || saveFailed) throw new Error("Cannot create a group while the Advisor is busy.");
        contactMutationRef.current = true;
        setContactsBusy(true);
        const random = globalThis.crypto?.randomUUID?.().replace(/-/g, "")
            || `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 15)}`;
        const id = `advisor-group-${random}`;
        try {
            await mutateAdvisorState((all) => createAdvisorGroup(all, { ...draft, id }));
            setGroups(advisorGroups(await readAdvisorMessages({ force: true })));
        } finally {
            contactMutationRef.current = false;
            setContactsBusy(false);
        }
        await selectRecipient(id);
    };
    const reviseGroup = async (id, draft) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || contactMutationRef.current || threadSwitchingRef.current || loadFailed || saveFailed) throw new Error("Cannot edit a group while the Advisor is busy.");
        contactMutationRef.current = true;
        setContactsBusy(true);
        try {
            await mutateAdvisorState((all) => reviseAdvisorGroup(all, id, draft));
            setGroups(advisorGroups(await readAdvisorMessages({ force: true })));
        } finally {
            contactMutationRef.current = false;
            setContactsBusy(false);
        }
    };
    const retireGroup = async (id, archived) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || contactMutationRef.current || threadSwitchingRef.current || loadFailed || saveFailed) throw new Error("Cannot retire a group while the Advisor is busy.");
        contactMutationRef.current = true;
        setContactsBusy(true);
        try {
            await mutateAdvisorState((all) => archiveAdvisorGroup(all, id, archived));
            setGroups(advisorGroups(await readAdvisorMessages({ force: true })));
        } finally {
            contactMutationRef.current = false;
            setContactsBusy(false);
        }
        if (archived && activeThreadIdRef.current === id) await selectRecipient(CHIEF_ADVISOR_THREAD);
    };

    const reorderRecipients = async (sourceId, targetId) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || contactMutationRef.current || threadSwitchingRef.current || loadFailed || saveFailed) throw new Error("Cannot reorder contacts while the Advisor is busy.");
        contactMutationRef.current = true;
        setContactsBusy(true);
        try {
            await mutateAdvisorState((all) => reorderAdvisorContact(all, sourceId, targetId));
            setContacts(advisorContacts(await readAdvisorMessages({ force: true })));
        } finally {
            contactMutationRef.current = false;
            setContactsBusy(false);
        }
    };

    const reviseRecipient = async (id, draft) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || contactMutationRef.current || threadSwitchingRef.current || loadFailed || saveFailed) throw new Error("Cannot edit a recipient while the Advisor is busy.");
        contactMutationRef.current = true;
        setContactsBusy(true);
        try {
            await mutateAdvisorState((all) => reviseAdvisorContact(all, id, draft));
            setContacts(advisorContacts(await readAdvisorMessages({ force: true })));
        } finally {
            contactMutationRef.current = false;
            setContactsBusy(false);
        }
    };

    const saveChiefProfile = async (draft) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || contactMutationRef.current || threadSwitchingRef.current || loadFailed || saveFailed) throw new Error("Cannot edit the chief advisor while the Advisor is busy.");
        contactMutationRef.current = true;
        setContactsBusy(true);
        try {
            await mutateAdvisorState((all) => saveChiefAdvisorProfile(all, draft));
            setChiefProfile(chiefAdvisorProfile(await readAdvisorMessages({ force: true })));
        } finally {
            contactMutationRef.current = false;
            setContactsBusy(false);
        }
    };

    const restoreChiefProfile = async () => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || contactMutationRef.current || threadSwitchingRef.current || loadFailed || saveFailed) throw new Error("Cannot restore the chief advisor while the Advisor is busy.");
        contactMutationRef.current = true;
        setContactsBusy(true);
        try {
            await mutateAdvisorState((all) => resetChiefAdvisorProfile(all));
            setChiefProfile(chiefAdvisorProfile(await readAdvisorMessages({ force: true })));
        } finally {
            contactMutationRef.current = false;
            setContactsBusy(false);
        }
    };

    const retireRecipient = async (id, archived) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || contactMutationRef.current || threadSwitchingRef.current || loadFailed || saveFailed) throw new Error("Cannot retire a recipient while the Advisor is busy.");
        contactMutationRef.current = true;
        setContactsBusy(true);
        try {
            await mutateAdvisorState((all) => archiveAdvisorContact(all, id, archived));
            setContacts(advisorContacts(await readAdvisorMessages({ force: true })));
        } finally {
            contactMutationRef.current = false;
            setContactsBusy(false);
        }
        if (archived && activeThreadIdRef.current === id) await selectRecipient(CHIEF_ADVISOR_THREAD);
    };

    // One turn with the advisor, from either entry point: the composer
    // (handleSend) or the Retry button on a failed turn (handleRetryTurn).
    //
    // `replaceTrailingError` is what makes a retry a retry rather than a second
    // question: the failed attempt's error bubble is dropped and the player's
    // original question stays where it is, so the transcript reads as one
    // exchange. sendMessage pops its own history entry when a call throws (see
    // main.jsx), so the model never sees the question twice either.
    //
    // One turn at a time, checked through a ref: `isLoading` is this render's
    // value and was set only after the awaits below, so a quick double-click on
    // Retry sent the question twice, spending two requests, doubling the
    // reply and queueing its actions twice.
    const runTurn = async (text, options) => {
        if (earthWaitsFor("advisor")) return;
        if (!text || !hasBootstrapped || loadFailed || saveFailed || turnInFlightRef.current || sideEffectPendingRef.current || contactMutationRef.current || threadSwitchingRef.current || recipientLocked) return;
        turnInFlightRef.current = true;
        setIsLoading(true);
        try {
            await askAdvisor(text, options);
        } finally {
            turnInFlightRef.current = false;
            setIsLoading(false);
        }
    };

    const askAdvisor = async (text, { replaceTrailingError = false, requestMode: requestedMode = "chat", monthlyCeilingMinor: requestedCeiling, opening = false } = {}) => {
        const threadId = activeThreadIdRef.current;
        const group = groups.find((entry) => entry.id === threadId && !entry.archived) || null;
        const recipient = threadId === CHIEF_ADVISOR_THREAD || group ? null
            : contacts.find((contact) => contact.id === threadId && !contact.archived);
        if (threadId !== CHIEF_ADVISOR_THREAD && !recipient && !group) throw new Error("This recipient is unavailable.");
        // The campaign the question is asked in. Its orders, projects and
        // transcript are written through endpoints that follow the open
        // campaign, so a reply that lands after a switch writes nothing.
        const campaignId = String(getLibraryState()?.activeGameId || "").trim();
        const startedAt = campaignEpoch.current;
        const leftCampaign = () => startedAt !== campaignEpoch.current || campaignChanged(campaignId, getLibraryState()?.activeGameId);

        // `round` rides along with the date for applyAdvisorProjects — see its
        // comment for why a project update without one reads as stale.
        const commandGame = await readJson(JSON_URLS.game, {
            defaultValue: { gameDate: null, round: 0 },
            force: true,
        }).catch(() => ({ gameDate: null, round: 0 }));

        const { gameDate, round: gameRound, country: playerCountry } = commandGame;
        if (leftCampaign()) return;
        const capturedOptions = actorOptions();
        // Written once, for a new question, and kept on it; a retry sends the
        // note its question was first sent with.
        const askedBefore = replaceTrailingError
            ? [...messagesRef.current].reverse().find((msg) => msg.role === "user")
            : null;
        const requestMode = replaceTrailingError ? askedBefore?.requestMode ?? "chat" : requestedMode;
        const typedRequest = requestMode !== "chat";
        const monthlyCeilingMinor = requestMode === "project" ? (replaceTrailingError ? askedBefore?.monthlyCeilingMinor : requestedCeiling) : undefined;
        const moment = await readSeenMoment(gameDate);
        if (leftCampaign() || activeThreadIdRef.current !== threadId) return;
        const chiefChat = !typedRequest && !group && threadId === CHIEF_ADVISOR_THREAD && !isSharedMultiplayerSession();
        // A political decision waiting for his go-ahead takes "Go ahead", "Confirm" or "Yes" first (main.jsx).
        const localOrder = chiefChat && (replaceTrailingError ? Boolean(askedBefore?.commandRequest) : !opening && !awaitingPoliticalReview(text, threadId) && advisorIntent(text, moment.world));
        const token = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
        const pending = chiefChat && !localOrder
            ? (replaceTrailingError ? askedBefore?.advisorRequest : advisorRequest(null,commandGame,campaignId,opening || "change-"+token(),Boolean(opening)))
            : null;
        const request = localOrder && (replaceTrailingError ? askedBefore?.commandRequest : {
            id: "order-" + (globalThis.crypto?.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2)),
            actor: actorStamp(commandGame), campaignId,
            ...(localOrder.confirm ? { proposalId: heldProposalId(moment.world, playerCountry) } : {}),
        });
        const askedOn = moment.date || gameDate;
        // Asked with the last events still to be read, a reply knows no more than he has read (`time`), and all that it does is
        // done on the day the game is at: that day is the one shown under it, as in his records (BUGS.md B-179).
        const doneOn = gameDate && askedOn !== gameDate ? { day: gameDate } : null;
        const catchUp = localOrder ? { text: "", label: "" } : replaceTrailingError
            ? { text: askedBefore?.catchUp || "", label: askedBefore?.catchUpLabel || "" }
            : await buildAdvisorCatchUp(messagesRef.current, moment, {
                publicOnly: Boolean(recipient && advisorRecipientType(recipient) !== ADVISOR_RECIPIENT_TYPES.MINISTER),
            });

        // A fresh question re-engages auto-scroll even if the player had
        // paused it reading up through history — the pause is scoped to the
        // reply they scrolled away from, not the whole session.
        shouldAutoScrollRef.current = true;
        // How his records stand as he sends this, for his power to go back to (runtime/rewind.js); then a power he uses
        // (POWER > name: what he does), whose part the game does before a word is written (runtime/powersInPlay.js).
        // Once, for a new message: a retry is the same one.
        let momentId = "", heldUp = "";
        if (!replaceTrailingError && !typedRequest && threadId === CHIEF_ADVISOR_THREAD && !isSharedMultiplayerSession()
            && /^POWER\s*>/i.test(text)) {
            momentId = `moment-${globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
            const queued = await readJson(JSON_URLS.actions, { defaultValue: [], force: true }).catch(() => []);
            let kept = false;
            await mutateWorldState(async (world) => {
                assertActorStamp(actorStamp(commandGame), await readJson(JSON_URLS.game, {force:true}));
                if (leftCampaign() || isSimulationBusy() || world.activeInteractive || unseenEvents.unseenFor(world).size || isSharedMultiplayerSession()) return null;
                const use = readPowerUse(text, world?.character);
                if (!use || !powersToldLast(world?.character)) return null;
                // (Never to before his life began: the message that opens the game is no moment.)
                const before = !messagesRef.current.some((message) => message?.role === "advisor") ? world : withMoment(world, { id: momentId, text, date: gameDate, actions: (Array.isArray(queued) ? queued : []).map((action) => String(action?.id ?? "")) });
                const used = applyPowerUse(before, use, { date: gameDate }).world;
                // (Another world, by its name, or somebody of his crew.)
                const inSpace = usedInSpace(used, use, { date: gameDate }, playerCountry || "");
                heldUp = inSpace?.problem || "";
                if (heldUp) return null;
                kept = before !== world;

                return withRecordChange(world, inSpace?.world || used, { source: `Power: ${use.power.name}`, date: gameDate, round: Number(gameRound) || 0, player: playerCountry || "" });
            }, capturedOptions);
            if (!kept) momentId = "";
            if (leftCampaign()) return;
            if (heldUp) { setPowerHeld(heldUp); setInput(text); return; }
        }
        updateMessages(prev => (replaceTrailingError
            ? (prev[prev.length - 1]?.role === "error" ? prev.slice(0, -1) : prev.slice())
            : [...prev, {
                role: "user",
                text,
                ...(request ? { commandRequest: request } : {}),
                ...(pending ? { advisorRequest:pending } : {}),
                ...(momentId ? { moment: momentId } : {}),
                time: askedOn,
                // When it was asked, by the clock: the next question's catch-up
                // counts the Game Master's changes from here.
                at: new Date().toISOString(),
                ...(catchUp.text ? { catchUp: catchUp.text, catchUpLabel: catchUp.label } : {}),
                ...(typedRequest ? { requestMode } : {}),
                ...(monthlyCeilingMinor !== undefined ? { monthlyCeilingMinor } : {}),
            }]));
        // Streaming: the ThinkingDots show until the first token, then a live
        // advisor bubble fills as tokens arrive. It carries a `streaming` flag so
        // it can be found and finalised; intermediate text is NOT persisted.
        const showStreaming = (fullText) => updateMessages(prev => {
            const next = prev.slice();
            const last = next[next.length - 1];
            if (last && last.role === "advisor" && last.streaming) {
                next[next.length - 1] = { ...last, text: stripAdvisorMemory(storySoFar(fullText)) };
            } else {
                next.push({ role: "advisor", text: stripAdvisorMemory(storySoFar(fullText)), time: askedOn, ...doneOn, streaming: true });
            }
            return next;
        });

        try {
            normalizeAdvisorRequestMode(requestMode);
            if (localOrder) {
                const ensureCurrent = async () => {
                    const live = await readJson(JSON_URLS.game, { force: true });
                    if (!request || !campaignId || request.campaignId !== campaignId || leftCampaign()
                        || activeThreadIdRef.current !== threadId || isSimulationBusy() || isSharedMultiplayerSession()) {
                        throw new Error("This order is no longer current. Check your receipts before sending a new order.");
                    }
                    assertActorStamp(request.actor, live);
                };
                await ensureCurrent();
                if (!await saveAdvisorMessages(messagesRef.current, threadId, {}, capturedOptions)) throw new Error("Could not save this order.");
                let outcome;
                await mutateWorldState(async world => {
                    await ensureCurrent();
                    if (unseenEvents.unseenFor(world).size || askedOn !== gameDate) throw new Error(TURN_RUNNING_NOTE);
                    if (world.activeInteractive || world.scene) throw new Error("Finish the current scene first.");
                    outcome = executeAdvisorCommand(world, text, {
                        player: playerCountry, date: gameDate, round: gameRound, id: request.id, chief: true, shared: false,
                        events: moment.events,
                    });
                    if (!outcome) throw new Error("The Advisor or order changed. Please check before sending again.");
                    if (outcome.fileLines?.length) {
                        outcome = await confirmBusinessTransfer(world, outcome, {
                            player: playerCountry, date: gameDate, round: gameRound, id: request.id, proposalId: request.proposalId,
                        });
                        await ensureCurrent();
                    }
                    return outcome.world === world ? null : outcome.world;
                }, capturedOptions);
                await ensureCurrent();
                // "Do it": the proposal held from the discussion is filed now, as lines he approved (runtime/advisorProposals.js).
                if (outcome?.fileLines?.length) {
                    try { await fileRecordLines({ lines: outcome.fileLines, messageId: request.id + "-reply", source: "Advisor (confirmed proposal)" }); }
                    catch { outcome = { ...outcome, text: outcome.text + " The changes could not be filed. Nothing was changed." }; }
                }
                const next = updateMessages(prev => [...prev, {
                    id: request.id + "-reply", role: "advisor", text: outcome.text, time: askedOn, ...doneOn, at: new Date().toISOString(),
                    ...(outcome.recordChangeId ? { recordChangeId: outcome.recordChangeId } : {}),
                }]);
                loadHistory(next, threadId);
                await saveAdvisorMessages(next, threadId, {}, capturedOptions);
                return;
            }
            if (typedRequest) {
                if (!permitsTypedAdvisorRequest(threadId, recipient, { sharedGame: isSharedMultiplayerSession(), meetingMode: Boolean(group) })) {
                    throw new Error("This conversation cannot prepare the selected typed Advisor request.");
                }
                // Persist the native request type before dispatch, including on
                // a retry. A crash/reload must not silently turn it into Chat.
                if (!(await saveMessages(messagesRef.current, threadId))) throw new Error("The typed Advisor request could not be saved.");
                if (leftCampaign()) return;
            }
            if (group) {
                const speakerChunk = (speakerId, _delta, full) => updateMessages((prev) => {
                    const next = prev.slice();
                    const last = next[next.length - 1];
                    const bubble = { role: "advisor", speakerId, text: stripAdvisorMemory(full), time: askedOn, ...doneOn, streaming: true };
                    if (last?.role === "advisor" && last.streaming && last.speakerId === speakerId) next[next.length - 1] = bubble;
                    else next.push(bubble);
                    return next;
                });
                const speakerComplete = async (record) => {
                    if (leftCampaign()) throw new Error("Another game was opened during the group chat.");
                    // Re-read the canonical roster after generation: a member may
                    // have been retired by another panel while the AI was thinking.
                    const latest = await readAdvisorMessages({ force: true });
                    const currentGroup = advisorGroupForReply(latest, threadId);
                    if (!currentGroup.memberIds.includes(record.speakerId)) {
                        throw new Error("This speaker is no longer invited to the group chat.");
                    }
                    const currentRecipient = record.speakerId === CHIEF_ADVISOR_THREAD ? null
                        : advisorContacts(latest).find((item) => item.id === record.speakerId && !item.archived
                            && advisorRecipientType(item) === ADVISOR_RECIPIENT_TYPES.MINISTER);
                    if (record.speakerId !== CHIEF_ADVISOR_THREAD && !currentRecipient) {
                        throw new Error("This group participant is no longer an active government Advisor / Minister.");
                    }
                    const replyId = `advisor-reply-${globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`}`;
                    const completed = {
                        ...(record.silent === true
                            ? { role: "advisor", speakerId: record.speakerId, silent: true, text: "", id: replyId }
                            : await prepareAdvisorGroupMemberReply({
                                ...record, replyId, recipient: currentRecipient, discussionOnly: true,
                                allowedUnitTypes: Array.isArray(moment.world?.allowedUnitTypes) ? moment.world.allowedUnitTypes : null,
                                gameDate, round: gameRound, playerCountry, mutateWorldState, applyProjectOpsToWorld, loadStatDefinition: loadStatSheetDefinition,
                                currentActions: await readJson(JSON_URLS.actions, { force: true }),
                            })),
                        // What the reply saved to the records (runtime/recordChanges.js), shown under it with its Undo.
                        ...(record.recordChangeId ? { recordChangeId: record.recordChangeId } : {}),
                        time: askedOn, ...doneOn, at: new Date().toISOString(),
                    };
                    if (leftCampaign()) throw new Error("Another game was opened before the reply was saved.");
                    const next = updateMessages((prev) => {
                        const rows = prev.slice();
                        const last = rows[rows.length - 1];
                        if (last?.role === "advisor" && last.streaming && last.speakerId === record.speakerId) {
                            rows[rows.length - 1] = completed;
                        } else {
                            rows.push(completed);
                        }
                        return rows;
                    });
                    // Persist EACH member before inviting the next to answer.
                    // A failed save cannot count as a completed participation decision.
                    if (!(await saveMessages(next, threadId))) {
                        throw new Error("The group reply was not saved; its participation decision cannot be treated as complete.");
                    }
                    return completed;
                };
                const batchComplete = async (rawRecords) => {
                    if (leftCampaign()) throw new Error("Another game was opened during the group chat.");
                    const latest = await readAdvisorMessages({ force: true });
                    const currentGroup = advisorGroupForReply(latest, threadId);
                    const members = advisorContacts(latest);
                    for (const record of rawRecords) {
                        if (!currentGroup.memberIds.includes(record.speakerId)) {
                            throw new Error("Uninvited speaker in group batch.");
                        }
                        if (record.speakerId !== CHIEF_ADVISOR_THREAD
                            && !members.some((person) => person.id === record.speakerId && !person.archived
                                && advisorRecipientType(person) === ADVISOR_RECIPIENT_TYPES.MINISTER)) {
                            throw new Error("An invited group participant is no longer an active government advisor.");
                        }
                    }
                    // Complete native parsing, stable IDs and per-speaker
                    // validation BEFORE opening the canonical world write queue.
                    const staged = stageAdvisorGroupBatch(rawRecords, {
                        allowedUnitTypes: Array.isArray(moment.world?.allowedUnitTypes) ? moment.world.allowedUnitTypes : null,
                        currentActions: await readJson(JSON_URLS.actions, { force: true }),
                        round: gameRound,
                        makeReplyId: () => "advisor-reply-" + (globalThis.crypto?.randomUUID?.()
                            || Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 14)),
                    });
                    if (leftCampaign()) throw new Error("Campaign changed before group Project validation.");
                    // Group proposals are discussion only. Keep action cards for explicit review.
                    const at = new Date().toISOString();
                    const completed = staged.map(({ projectOps, ...record }) => {
                        return { ...record, time: askedOn, ...doneOn, at, ...(projectOps?.length ? { suggestionsNotApplied: true } : {}) };
                    });
                    if (leftCampaign()) throw new Error("Another game was opened before the replies were saved.");
                    const next = updateMessages((prev) => [...prev, ...completed]);
                    // All speakers in a shared provider response are persisted
                    // together, never one at a time while validating peers.
                    if (!(await saveMessages(next, threadId))) {
                        throw new Error("The group's replies were not saved. Try again.");
                    }
                    return completed;
                };
                await sendAdvisorGroupMessage({ threadId, messages: messagesRef.current,
                    onSpeakerChunk: speakerChunk, onSpeakerComplete: speakerComplete,
                    onBatchComplete: batchComplete, shouldAbort: leftCampaign });
                if (!leftCampaign()) await saveMessages(messagesRef.current, threadId);
                return;
            }
            // What the reply saves to the records is entered in the history of changes under this id
            // (runtime/recordChanges.js), and shown under the reply with its Undo.
            const shouldAbort=()=>leftCampaign() || activeThreadIdRef.current!==threadId;
            if (chiefChat) {
                if (replaceTrailingError) advisorRequest(askedBefore,commandGame,campaignId);
                if (!await saveAdvisorMessages(messagesRef.current, threadId, {}, capturedOptions))
                    throw Error("Could not save this request.");
                if (shouldAbort()) return;
                assertActorStamp(pending.actor,await readJson(JSON_URLS.game,{force:true}));
                if (shouldAbort() || isSharedMultiplayerSession()) return;
            }
            const recordChangeId = pending?.id || "change-"+token();
            const messageId = pending ? "advisor-reply-"+pending.id : undefined;
            const fileAdvisorStartup=async turn=>{
                const step=turn.steps[0];
                let alreadySaved=false;
                const saved=await mutateWorldState(async world=>{
                    if (shouldAbort() || !await turn.guard(world) || shouldAbort()) return null;
                    // The world can commit before the chat transcript. A replay
                    // acknowledges the same setup without reapplying the outfit.
                    alreadySaved=world.advisorSetup?.initial===turn.turnId && world.advisorSetup.finished;
                    if (alreadySaved) return null;
                    const next=finishKit(world,turn.turnId,step.lines);
                    return next===world ? null : next;
                },capturedOptions);
                if (!alreadySaved && saved?.advisorSetup?.initial!==turn.turnId) return null;
                return {results:[{id:step.id,status:"saved",text:uiString("Starting belongings saved.")}]};
            };
            let onlyAsked = false;
            const raw = await sendMessage(text, { threadId, recipient, requestMode, monthlyCeilingMinor, retryTypedRequest: replaceTrailingError && typedRequest,
                messageId, shouldAbort, ...(pending?.opening ? {startup:true,fileAdvisorStartup} : {}),
                onChunk: (_delta, full) => showStreaming(full), onRaw: (full) => { onlyAsked = marksAsked(full); }, catchUp: catchUp.text, recordChangeId });
            if (leftCampaign()) {
                logDebugEvent("advisor", "Advisor reply dropped: the campaign was switched while it was being written, so none of its orders or projects were applied.");
                return;
            }
            // The hidden ADVISOR_MEMORY line (AI/advisorMemory.js) is kept on the
            // message, never in its text: loadHistory sends the newest one ahead
            // of the history after a reload.
            const { reply: rawReply, memory } = typedRequest ? raw : splitAdvisorMemory(raw);
            // A chief or minister can have promised a reviewable Action but
            // omitted its structured fence. A bounded format check repairs
            // only that missing paperwork, or reports an unresolved omission.
            // Characters, group batches and existing/malformed fences retain
            // their current native rules and never use this path.
            const canProposeActions = (!typedRequest || requestMode === "action") && (threadId === CHIEF_ADVISOR_THREAD
                || advisorRecipientType(recipient) === ADVISOR_RECIPIENT_TYPES.MINISTER);
            const completion = typedRequest ? { reply: rawReply, status: "typed", problem: "" } : await completeAdvisorActionReply({
                reply: rawReply,
                // (Not in one person's life sim, where a card is his to ask for: AI/main.jsx LIFE_ACTIONS_DIRECTIVE. The
                // check was a second request after every reply, and wrote cards he had not asked for. HazePURPLEx,
                // 2026-12-17: 22 seconds more on one reply.)
                canPropose: /^(?:please )?(?:prepare|draft|propose|queue) (?:an? )?actions?\b/i.test(text) && canProposeActions && !lifeFocusOn(moment.world, actorGame?.country || ""),
                allowedUnitTypes: Array.isArray(moment.world?.allowedUnitTypes) ? moment.world.allowedUnitTypes : null,
                check: ({ delivered }) => checkAdvisorActionCompleteness({
                    playerRequest: text,
                    advisorReply: parseAdvisorReply(rawReply).text,
                    delivered,
                }),
            });
            if (leftCampaign()) return;
            const reply = completion.reply;
            logDebugEvent("advisor", "Advisor Action completeness reviewed.", {
                status: completion.status,
                problem: completion.problem || "(none)",
            }, { verbose: true });
            // No reply is authority to write an Action. Persist one durable
            // message-bound proposal per valid fenced op, then wait for Proceed.
            const replyId = messageId || `advisor-reply-${globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`}`;
            // Parse once for BOTH the displayed text and persisted proposals.
            // A provider may emit multiple fenced Action arrays; each must be
            // reviewable, with none silently left as raw JSON in the message.
            const { actionsProposal, actionBlockProblems, chartProblem, draftProblems, institutionDraftProblems, deployProblems, budgetProposal, budgetProblem } = parseAdvisorReply(reply, {
                allowedUnitTypes: Array.isArray(moment.world?.allowedUnitTypes) ? moment.world.allowedUnitTypes : null,
                canPlaceDeployments: threadId === CHIEF_ADVISOR_THREAD,
            });
            const { proposals: offered, problems: invalidProposals, repeatProblems } =
                canProposeActions
                    ? reviewAdvisorActionProposals(actionsProposal, replyId,
                        await readJson(JSON_URLS.actions, { force: true }), { round: gameRound })
                    : { proposals: [], problems: [], repeatProblems: [] };
            // What it says has already happened goes on his Actions by itself, in a one-person game: he pasted it there by hand.
            const happened = chiefChat && lifeFocusOn(moment.world, actorGame?.country || "")
                ? happenedProposals(summariesIn(rawReply), replyId, await readActionsState({ force: true }), { round: gameRound, from: Array.isArray(actionsProposal) ? actionsProposal.length : 0 }) : [];
            const actionProposals = [...offered, ...happened];
            const actionsProblems = [
                ...(completion.problem ? [completion.problem] : []),
                ...actionBlockProblems, ...invalidProposals, ...repeatProblems,
            ];
            const { json: projectsProposal } = extractProjectBlocks(reply, { salvageTruncated: true });
            let budgetDraft = null;
            let budgetReviewProblem = budgetProblem || "";
            if (budgetProposal && !typedRequest && permitsTypedAdvisorRequest(threadId, recipient, {sharedGame:isSharedMultiplayerSession()})) {
                try {
                    const game = await readJson(JSON_URLS.game, { force: true });
                    if (game.gameDate !== gameDate || game.round !== gameRound || leftCampaign()) throw new Error("Another game was opened before the Project was approved.");
                    const world = await readWorldStateView({force:true});
                    const definition = await loadStatSheetDefinition();
                    if (leftCampaign() || isSimulationBusy()) throw new Error("Another game was opened before the Project was approved.");
                    budgetDraft = reviewAdvisorBudgetRecommendation(budgetProposal,{world,game,statDefinition:definition});
                } catch(error) { budgetReviewProblem=String(error.message||error); }
            }
            if (leftCampaign() || activeThreadIdRef.current !== threadId) return;
            logDebugEvent("advisor", "Advisor reply blocks reviewed.", {
                actionsBlock: actionsProposal ? `${Array.isArray(actionsProposal) ? actionsProposal.length : 1} op(s)` : "(none in the reply)",
                actionsProposed: `${actionProposals.length} pending review (zero auto-queued)`,
                actionsProblems: actionsProblems.length ? actionsProblems : "(none)",
                projectsBlock: projectsProposal ? `${Array.isArray(projectsProposal) ? projectsProposal.length : 1} op(s)` : "(none in the reply)",
                projectsApplied: "none, explicit review required",
            }, { verbose: true });
            const next = updateMessages(prev => {
                const next = prev.slice();
                const last = next[next.length - 1];
                const actionSuggestionsBlocked = threadId !== CHIEF_ADVISOR_THREAD && advisorRecipientType(recipient) !== ADVISOR_RECIPIENT_TYPES.MINISTER && actionsProposal;
                const projectsNotApplied = Boolean(projectsProposal);
                // Keep the upstream localization fix: the notice is UI metadata, not part of the
                // reply text or the future model context. Ordinary Action proposals stay reviewable.
                const suggestionsNotApplied = Boolean(actionSuggestionsBlocked || projectsNotApplied);
                const finalMessage = { id: replyId, role: "advisor", text: reply, time: askedOn, ...doneOn, at: new Date().toISOString(), recordChangeId,
                    ...(typedRequest ? { requestMode, typedStatus: raw.status, ...(raw.projectDraft ? { typedProjectDraft: raw.projectDraft } : {}) } : {}),
                    ...(budgetDraft ? {requestMode:"chat",typedProjectDraft:budgetDraft} : {}),
                    ...(budgetReviewProblem ? {budgetReviewProblem} : {}), ...(suggestionsNotApplied ? { suggestionsNotApplied: true } : {}), ...(memory ? { memory } : {}), ...(chartProblem ? { chartProblem } : {}), ...(actionsProblems.length ? { actionsProblems } : {}), ...(actionProposals.length ? { actionProposals } : {}), ...(draftProblems.length ? { draftProblems } : {}), ...(institutionDraftProblems.length ? { institutionDraftProblems } : {}), ...(deployProblems.length ? { deployProblems } : {}) };
                // Finalise the streaming bubble, or append the full reply if the
                // provider never streamed a chunk.
                if (last && last.role === "advisor" && last.streaming) {
                    next[next.length - 1] = finalMessage;
                } else {
                    next.push(finalMessage);
                }
                return next;
            });
            await saveAdvisorMessages(next, threadId, {}, capturedOptions);
            // (One he only asked about waits for his Proceed, as any proposal does.)
            if (happened.length && !onlyAsked) void queueHappened(replyId, happened, threadId, campaignId, gameRound, capturedOptions);
        } catch (err) {
            if (leftCampaign() || threadId !== activeThreadIdRef.current) return;
            if (localOrder && request) {
                const now = await readJson(JSON_URLS.game, { force: true }).catch(() => null);
                try { assertActorStamp(request.actor, now); } catch { return; }
                if (leftCampaign()) return;
            }
            const updated = updateMessages(prev => {
                const last = prev[prev.length - 1];
                const base = last && last.role === "advisor" && last.streaming ? prev.slice(0, -1) : prev.slice();
                // Keep whatever the transport managed to learn about the failure,
                // so the report button still has it after a reload.
                const updated = [...base, {
                    role: "error",
                    // (His opening form is filed by the game itself: only the story's first page is the AI's.)
                    text: err?.aiOff && startFormSent(startForm, [{ role: "user", text }]) ? "Your life is set up from your answers. Without AI there is no opening story: press Play, or skip to a later day, and it begins." : err.message,
                    ...(err?.aiOff ? { withoutAi: true } : {}),
                    time: askedOn,
                    ...(err?.diagnostics ? { diagnostics: err.diagnostics } : {}),
                }];
                return updated;
            });
            await saveAdvisorMessages(updated, threadId, {}, capturedOptions);
        }
    };

    // The microphone (AdvisorMic) passes what it heard; a click passes its event.
    // He goes back to the moment before one of today's messages (runtime/rewind.js): his records as they stood, the orders
    // queued since taken off, and in the chat, in place of what never happened, what only he remembers of it.
    const rewindTo = async (id) => {
        if (turnInFlightRef.current || scene || sceneBusy) return;
        const at = messagesRef.current.findIndex((message) => message?.moment === id);
        if (at < 0) return;
        turnInFlightRef.current = true;
        setRewindOpen(false);
        setIsLoading(true);
        try {
            const game = await readJson(JSON_URLS.game, { force: true });
            let moment = null;
            await mutateWorldState((world) => {
                const back = backTo(world, id);
                if (!back) return null;
                moment = back.moment;
                return withRecordChange(world, back.world, { source: "Rewind", date: String(game?.gameDate || ""), round: Number(game?.round) || 0, player: String(game?.country || ""), undoable: false });
            }, { asItWas: true });
            if (!moment) return;
            const queued = new Set(moment.actions);
            await mutateActionsState((actions) => (Array.isArray(actions) ? actions.filter((action) => !action?.id || queued.has(String(action.id))) : actions));
            const gone = messagesRef.current.slice(at);
            const next = updateMessages((prev) => [...prev.slice(0, at), { id: `rewind-${id}`, role: "advisor", text: rewindNote(moment, gone), time: String(game?.gameDate || ""), at: new Date().toISOString(), rewind: true }]);
            await saveMessages(next, CHIEF_ADVISOR_THREAD);
            loadHistory(next, CHIEF_ADVISOR_THREAD);
        } catch (error) {
            setSceneError(String(error?.message || error));
        } finally {
            turnInFlightRef.current = false;
            setIsLoading(false);
        }
    };
    const handleSend = (spoken) => {
        const text = (typeof spoken === "string" ? spoken : input).trim();
        if (!text || !hasBootstrapped || loadFailed || saveFailed || turnInFlightRef.current || sideEffectPendingRef.current || contactMutationRef.current || threadSwitchingRef.current || recipientLocked) return;
        // Asking for sex there and then (SEX >, "sex", "sleep with Clem", "take her to bed") starts it on the scene screen
        // at once: with whom he named, else the woman the story is with, else the picker. The Advisor never writes it in the chat.
        const sceneAsk = requestMode === "chat" && bedroomKept && !scene && activeThreadId === CHIEF_ADVISOR_THREAD ? readSceneIntent(text, everyoneKnown) : null;
        // Going back to earlier today (a power of his: runtime/rewind.js): he picks the moment.
        if (activeThreadId === CHIEF_ADVISOR_THREAD && goesBack && (/^\s*REWIND\s*$/i.test(text) || readPowerUse(text, characterRef.current)?.power.act === "back")) {
            setInput("");
            setRewindOpen(true);
            return;
        }
        if (sceneAsk) {
            setInput("");
            const lastReply = [...messages].reverse().find((message) => message?.role === "advisor" && !message.scene)?.text || "";
            const withWhom = sceneAsk.with.length ? sceneAsk.with : [womanInStory(lastReply, everyoneKnown)].filter(Boolean);
            // Nobody named, and nobody in the story just now: asked, with his latest partner picked, never begun with her.
            if (withWhom.length) startScene({ ...sceneAsk, with: withWhom }); else setScenePicker({ ...sceneAsk, with: [partner].filter(Boolean) });
            return;
        }
        // (He has stopped the Earth: his words stay in the box, under the line that says so.)
        if (earthWaitsFor("advisor")) return;
        // Anything else sent puts an earlier offer away.
        if (sexOffer) setSexOffer(null);
        if (requestMode !== "chat" && !canUseTypedModes) return;
        const { mode, text: routedText } = routeAdvisorRequest(text, requestMode, { allowed: canUseTypedModes });
        let monthlyCeilingMinor;
        try {
            monthlyCeilingMinor=mode==="project" && fundingMode!=="nonmonetary" ? parseProjectBudgetInput(budgetAmount,hisMoney?"USD":budgetCurrency) : undefined;
        }catch(error){setBudgetError(String(error.message||error));return;}
        setInput("");
        setPowerHeld("");
        setRequestMode("chat");
        setBudgetAmount("");
        setBudgetError("");
        return runTurn(routedText, { requestMode: mode, monthlyCeilingMinor });
    };

    // Asks the last question again. Reads the transcript through a ref and calls
    // runTurn through one, so this stays a stable reference across renders —
    // AdvisorMessageList is memoized on its props, and a callback that changed
    // identity every message would re-render the whole history each time (see
    // AdvisorMessageRow's comment).
    const handleRetryTurn = React.useCallback(() => {
        const lastQuestion = [...messagesRef.current].reverse().find((msg) => msg.role === "user")?.text;
        if (!lastQuestion) return;
        runTurnRef.current?.(lastQuestion, { replaceTrailingError: true });
    }, []);

    useEffect(() => { messagesRef.current = messages; }, [messages]);

    // Retry for a conversation that could not be read: once it is, what was
    // said meanwhile (kept here, unsaved) follows it and is saved with it.
    const retryLoad = async () => {
        setStorageRetrying(true);
        try {
            const saved = await loadMessages();
            if (saved === null) return;
            setLoadFailed(false);
            // Not the notices: a turn's arrive in the file and were merged in
            // here (mergeNotices), so the stored copy already holds them.
            const threadId = activeThreadIdRef.current;
            const savedThread = advisorMessagesFor(saved, threadId);
            const storedIds = new Set(savedThread.map((message) => message?.id).filter(Boolean));
            const said = messagesRef.current.filter((message) => !(message?.id && storedIds.has(message.id)));
            const merged = [...savedThread, ...said];
            setContacts(advisorContacts(saved));
            setChiefProfile(chiefAdvisorProfile(saved));
            updateMessages(merged);
            loadHistory(merged, threadId, { character: advisorContacts(saved).some((contact) =>
                contact.id === threadId && advisorRecipientType(contact) !== ADVISOR_RECIPIENT_TYPES.MINISTER) });
            if (said.length) await saveMessages(merged, threadId);
        } finally {
            setStorageRetrying(false);
        }
    };

    // Retry for a save that failed: the conversation as it stands now.
    const retrySave = async () => {
        setStorageRetrying(true);
        try {
            await saveMessages(messagesRef.current, activeThreadIdRef.current);
        } finally {
            setStorageRetrying(false);
        }
    };
    useEffect(() => { runTurnRef.current = runTurn; });

    // The scene screen (GameUI/scene.jsx, runtime/scene.js): a scene played on its own screen, kept on the world while
    // it lasts (world.scene), its beats from its own task (AI/gameplay.js playSceneBeat); nothing comes to this chat
    // until it ends, and then one summary, its records filed as a reply's are, with its own Undo. Started from SEX >,
    // The bedroom's Start a scene, an evening's Go to my place, or a reply that opens a scene here (Play it on the scene screen).
    const sceneStored = useRuntimeState("world", selectScene);
    const pendingSceneCompletion = useRuntimeState("world", selectPendingSceneCompletion);
    const completionWrite = useRef(null);
    const bedroomKept = useRuntimeState("world", selectBedroomKept);
    const womenKnown = useRuntimeState("world", selectWomen);
    const pickable = useRuntimeState("world", selectPickable);
    const scene = React.useMemo(() => runOfScene(sceneStored), [sceneStored]);
    // Everyone he knows, for a name he types: the women of his Household, and everyone with a card.
    const cardNames = useRuntimeState("world", selectCardNames);
    const everyoneKnown = React.useMemo(() => [...new Set([...(womenKnown ? womenKnown.split("\u0000") : []), ...(cardNames ? cardNames.split("\u0000") : [])])], [womenKnown, cardNames]);
    const [rewindOpen, setRewindOpen] = useState(false);
    const moments = useRuntimeState("world", selectMoments);
    const goesBack = useRuntimeState("world", canGoBack);
    const characterNow = useRuntimeState("world", selectCharacterNow);
    const characterRef = useRef(characterNow);
    useEffect(() => { characterRef.current = characterNow; }, [characterNow]);
    const [sceneHidden, setSceneHidden] = useState(false);
    const [ending, setEnding] = useState(null);
    const [sceneBusy, setSceneBusy] = useState("");
    // The night's write-up as it comes in: it is asked for once everything is saved (AI/gameplay.js endScene), so nothing waits on it. How many are being
    // written (he can have ended another by then), and the words so far of the last.
    const [writeUps, setWriteUps] = useState(0);
    const [writeUp, setWriteUp] = useState("");
    const endingShown = ending ? <SceneEnding scene={ending} writing={sceneBusy === "end" || writeUps > 0} text={writeUp} player={actorGame?.country || ""} onClose={() => setEnding(null)} /> : null;
    const [sceneError, setSceneError] = useState("");
    // How he is ending it, while he looks over its counts and before anything is filed ({ how }); null for no look.
    const [looking, setLooking] = useState(null);
    const putRight = (change) => putNightRight(String(scene?.start || ""), change).catch((error) => setSceneError(String(error?.message || error)));
    const lookFirst = (how) => { if (sceneBusy) return; if (!scene?.happened) { void finishScene(how); return; } setSceneError(""); setLooking({ how }); };
    // (`agreed`: ticked by him on that page. What the two of them close it on goes by the scene as he has put it right.)
    const keepNight = (world, agreed = false) => {
        const { how } = looking, participant = agreed ? closingParticipant(world, world.scene) : "";
        setLooking(null);
        void finishScene(participant ? { mutualRun: runOfScene(world.scene), participant } : how);
    };
    const lookShown = looking && scene && !sceneBusy ? <SceneLook played={looking.how === PLAY_THE_REST} player={actorGame?.country || ""} error={sceneError} change={putRight} onKeep={keepNight} /> : null;
    const [scenePicker, setScenePicker] = useState(null);
    // The offer to carry on, on the scene screen, what a reply played in the chat after all ({ id }); null for none.
    const [sexOffer, setSexOffer] = useState(null);
    // The move that could not be answered, with its settings, for Try again.
    const [sceneFailed, setSceneFailed] = useState(null);
    const sceneStop = useRef(null);
    // What the next beat has written so far, shown as it streams in, and the move it answers, shown at once.
    const [sceneDraft, setSceneDraft] = useState({ move: "", text: "" });
    const partner = useRuntimeState("world", selectPartner);
    const householdForScene = useRuntimeState("world", selectHouseholdForScene);
    const sceneShown = Boolean(scene && !sceneHidden);
    // "Back to chat", from wherever the scene was started: the chat is opened where it is shut (main.jsx).
    const backToChat = () => { setSceneHidden(true); if (!isAdvisorOpen) window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "advisor" } })); };
    const sceneStep = async (move, settings = {}) => {
        if (sceneBusy) return;
        setSceneBusy("beat");
        setSceneError("");
        setSceneFailed(null);
        setSceneDraft({ move: String(move || ""), text: "" });
        const stop = new AbortController();
        sceneStop.current = stop;
        try {
            await playSceneBeat({ move, ...settings, signal: stop.signal, onText: (text) => setSceneDraft((draft) => ({ ...draft, text })) });
        } catch (error) {
            setSceneFailed({ move, settings });
            setSceneError(stop.signal.aborted ? "Stopped. Nothing from it was kept." : String(error?.message || error));
        } finally {
            sceneStop.current = null;
            setSceneBusy("");
            setSceneDraft({ move: "", text: "" });
        }
    };
    // A reply of the Advisor's that opens a scene (its tally with nothing counted) puts it on the screen at once, that
    // reply its first beat: any way he starts one in the chat starts it here (the owner, 2026-12-14). Once per reply.
    const scenesOpenedFrom = useRef(new Set());
    useEffect(() => {
        if (scene || !bedroomKept || activeThreadId !== CHIEF_ADVISOR_THREAD || isLoading) return;
        const last = messages.at(-1);
        if (!last || last.role !== "advisor" || last.streaming || !last.id || scenesOpenedFrom.current.has(last.id)) return;
        // (Where its tally only says "Her", the woman the story is with, before the last one he slept with: the scene
        // opened with the old partner's name, "when u swap to partner to partner sometimes it shows old name", HazePURPLEx, 2026-12-18.)
        const opened = sceneFromAdvisorReply(last.text, { household: householdForScene, date: actorGame?.gameDate || "", id: last.id, inStory: womanInStory(last.text, everyoneKnown) });
        scenesOpenedFrom.current.add(last.id);
        if (!opened) return;
        // A story may suggest a scene. The player chooses whether to start it.
        setSexOffer({ with: opened.with.map(onRecord) });
    }, [scene, bedroomKept, activeThreadId, isLoading, messages, householdForScene, actorGame?.gameDate, everyoneKnown]);
    // A message into the chief's chat, or in place of one there (`replaces`: its id): the panel's own list once it holds
    // the conversation, else the stored one (never an empty list saved over the real conversation).
    const postToChief = async (message, { replaces = "", writeOptions = actorOptions() } = {}) => {
        const place = (list) => {
            const at = replaces ? list.findIndex((entry) => entry?.id === replaces) : -1;
            return at >= 0 ? list.flatMap((entry, i) => (i === at ? [message] : entry?.id === replaces ? [] : [entry])) : [...list, message];
        };
        // Merge the single card against the latest stored thread, not a
        // potentially stale UI snapshot. A null write is not an acknowledgement.
        const saved = await mutatePlayerAdvisorState(stored =>
            replaceAdvisorThread(stored, CHIEF_ADVISOR_THREAD, place(advisorMessagesFor(stored, CHIEF_ADVISOR_THREAD)), {}), writeOptions);
        if (!saved) throw new Error("The Advisor summary could not be saved. It will be retried.");
        if (hasBootstrapped && !loadFailed && activeThreadIdRef.current === CHIEF_ADVISOR_THREAD) {
            updateMessages(prev => place(prev));
        }
    };
    // A name as he typed it ("Clem") as the records know her (Clemency Ashworth).
    const onRecord = (name) => knownAs(name, everyoneKnown) || name;
    // Whether a scene with them may be played at all (runtime/sceneGate.js), read from the world as it stands.
    const gateFor = async (names) => {
        const [world, game] = await Promise.all([readWorldStateView({ force: true }), readJson(JSON_URLS.game, { force: true })]);
        // (With the Earth stopped, only with whoever is up there with him.)
        const date = String(game?.gameDate || "");
        return hearsHim(world, date, names) ? sceneGate(world, names, { date }) : { ok: false, problem: EARTH_WAITS.scene, needsAge: [] };
    };
    const checkScene = (names) => gateFor(names.map(onRecord)).catch((error) => ({ ok: false, problem: String(error?.message || error), needsAge: [] }));
    // The scene's card in the chat: "A night with Clem", open while it lasts; the night's result in its place at the end.
    // i18n-ignore: chat text the Advisor reads.
    const sceneCard = (scene) => ({ id: `scene-${scene.id}`, role: "advisor", text: sceneOpeningText(scene), time: actorGame?.gameDate || "", at: new Date().toISOString(), scene: { id: scene.id, with: scene.with, status: "live" } });
    // `ages`: { name: age } he has given in the picker for those whose age was on no record, kept with them from now on.
    const startScene = async ({ with: women, place, plan = "", ages = {}, opener = "", form = "" }) => {
        if (pendingSceneCompletion) {
            try { await flushSceneCompletion(pendingSceneCompletion); } catch (error) { setSceneError(String(error?.message || error)); return; }
        }
        const names = women.map(onRecord);
        const known = new Set(everyoneKnown.map((name) => name.trim().toLowerCase())), fresh = names.filter((name) => !known.has(name.trim().toLowerCase()));
        const given = Object.entries(ages).filter(([, age]) => Number(age) > 0);
        if (given.length) {
            await mutateWorldState((latest) => given.reduce((world, [name, age]) => withSaidAge(world, name, age, actorGame?.gameDate || ""), latest));
        }
        const gate = await gateFor(names);
        if (!gate.ok) { setScenePicker({ with: names, place, plan, opener, form }); return; }
        const chief = await readAdvisorMessages({ force: true }).catch(() => []);
        // i18n-ignore: chat text the Advisor reads.
        const before = sceneBuildUp(advisorMessagesFor(chief, CHIEF_ADVISOR_THREAD), { him: actorGame?.country || "He" });
        const scene = newScene({ with: names, place, plan, opener, date: actorGame?.gameDate || "", before, fresh });
        if (!scene) return;
        // (Which of his lives he is: the one he picked, or the one he was last.)
        await mutateWorldState((latest) => ({ ...latest, scene: hasYourStats(latest) ? { ...scene, form: lifeOn(latest) || form || lastForm(latest) } : scene }));
        await postToChief(sceneCard(scene)).catch(() => {});
        setScenePicker(null);
        setSceneHidden(false);
        await sceneStep("");
    };
    // Who a scene would be with, as the story stands: whoever its latest reply is about. Offered under the chat with who, how old and where; nobody in it: the picker.
    const offerScene = () => {
        const lastReply = [...messages].reverse().find((message) => message?.role === "advisor" && !message.scene)?.text || "";
        const withWhom = [womanInStory(lastReply, everyoneKnown)].filter(Boolean).map(onRecord);
        if (withWhom.length) setSexOffer({ with: withWhom }); else setScenePicker({ with: [partner].filter(Boolean), place: "" });
    };
    // A reply that played it in the chat after all, against its rules: offered the screen once (runtime/scene.js
    // playedInChat, by its tally line). His own messages are never held back.
    const repliesOffered = useRef(new Set());
    useEffect(() => {
        if (scene || !bedroomKept || activeThreadId !== CHIEF_ADVISOR_THREAD || isLoading) return;
        const last = messages.at(-1);
        if (!last || last.role !== "advisor" || last.streaming || last.scene || !last.id || repliesOffered.current.has(last.id)) return;
        if (!playedInChat(last.text)) return;
        repliesOffered.current.add(last.id);
        offerScene();
    }, [scene, bedroomKept, activeThreadId, isLoading, messages]);
    // The world commits the ending and journal first, with a durable chat
    // outbox. Upsert the same message ID on retry and clear only on success.
    const flushSceneCompletion = (message) => {
        if (!message?.id) return Promise.resolve();
        const campaign = actorCampaignId;
        // (The written card has the plain one's id and a time of its own: each is sent once, in that order.)
        const same = (other) => other?.id === message.id && other.at === message.at, before = completionWrite.current;
        if (same(before)) return before.promise;
        const promise = (async () => {
            await before?.promise.catch(() => {});
            if (campaignChanged(campaign, getLibraryState()?.activeGameId)) return;
            const writeOptions = actorOptions();
            await postToChief(message, { replaces: message.id, writeOptions });
            if (campaignChanged(campaign, getLibraryState()?.activeGameId)) return;
            await mutateWorldState(world => same(world?.pendingSceneCompletion)
                ? { ...world, pendingSceneCompletion: null } : null, writeOptions);
        })().finally(() => {
            if (same(completionWrite.current)) completionWrite.current = null;
        });
        completionWrite.current = { id: message.id, at: message.at, promise };
        return promise;
    };
    useEffect(() => {
        // (Not the plain card while the written one is on its way: finishScene sends that itself.)
        if (!pendingSceneCompletion || !hasBootstrapped || loadFailed || sceneBusy === "end" || writeUps > 0) return;
        void flushSceneCompletion(pendingSceneCompletion).catch(error => setSceneError(String(error?.message || error)));
    }, [pendingSceneCompletion, hasBootstrapped, loadFailed, actorCampaignId, sceneBusy, writeUps]);

    const finishScene = async (how) => {
        if (sceneBusy) return;
        setSceneBusy("end");
        setSceneError("");
        // What the night changed, and the cells first where there is an egg to reach (sceneEnding.jsx).
        setEnding(sceneStored);
        setWriteUps((count) => count + 1);
        setWriteUp("");
        let counted = false;
        const letGo = () => { if (counted) return; counted = true; setSceneHidden(false); setSceneBusy(""); };
        try {
            setSceneDraft({ move: "", text: "" });
            // (Saved: he can go on, to another scene too, while it is written up.)
            const ended = await endScene({ how, onText: setWriteUp, onCounted: letGo });
            if (!ended?.completion) throw new Error("The scene changed before its ending could be saved.");
            letGo();
            await flushSceneCompletion(ended.completion);
        } catch (error) {
            if (!counted) setEnding(null);
            setSceneError(String(error?.message || error));
        } finally {
            setWriteUps((count) => count - 1);
            if (!counted) setSceneBusy("");
        }
    };
    // "Cancel scene": off the world with nothing written or filed (gameplay.js cancelScene), and no reply in the chat so
    // far opens it again. Its card says so, and counts as a scene ended tonight (runtime/scene.js sceneEndedOn).
    const cancelSceneNow = async () => {
        if (sceneBusy) return;
        setSceneBusy("end");
        setSceneError("");
        try {
            const was = runOfScene(sceneStored);
            messages.forEach((message) => { if (message?.id) scenesOpenedFrom.current.add(message.id); });
            if (!was || !(await cancelScene(was.start))) return;
            const id = String(sceneStored?.id || was.start);
            // i18n-ignore: chat text the Advisor reads.
            await postToChief({ id: `scene-${id}`, role: "advisor", text: `The night with ${was.with.join(" and ")} was cancelled: nothing from it was filed.`, time: actorGame?.gameDate || "", at: new Date().toISOString(),
                scene: { id, with: was.with, status: "ended", nothing: true, tally: [], acts: [] } }, { replaces: `scene-${id}` });
            setSceneHidden(false);
        } catch (error) {
            setSceneError(String(error?.message || error));
        } finally {
            setSceneBusy("");
        }
    };
    // The scene screen's "Add to what she likes": on her profile at once, so the next night marks it.
    const addHerLike = (name, like) => mutateWorldState((latest) => ({ ...latest, household: withHerLike(latest?.household, name, like) })).catch((error) => setSceneError(String(error?.message || error)));
    // Her card's "Start a scene with her" (household.jsx) asks for the picker.
    useEffect(() => {
        const onAsk = () => {
            const asked = takeSceneRequest();
            if (!asked) return;
            // One is under way already: that one is shown.
            if (sceneStartRef.current.busy()) { setSceneHidden(false); return; }
            // A plan's "Start the night": straight to the screen.
            if (asked.start && asked.with.length) sceneStartRef.current.start(asked);
            else setScenePicker(asked);
        };
        // (One asked for before this panel was loaded is waiting.)
        onAsk();
        window.addEventListener(SCENE_ASKED, onAsk);
        return () => window.removeEventListener(SCENE_ASKED, onAsk);
    }, []);
    // The latest startScene for the listener above (registered once).
    const sceneStartRef = useRef({ start: () => {}, busy: () => true });
    // The story's date where the chat has gone ahead of the clock (runtime/storyDate.js), for Catch up.
    const storyAheadOf = React.useMemo(() => (activeThreadId === CHIEF_ADVISOR_THREAD && !inSharedGame() ? storyAhead(messages, actorGame?.gameDate || "") : ""), [activeThreadId, messages, actorGame?.gameDate]);
    sceneStartRef.current = { start: startScene, busy: () => Boolean(scene || sceneBusy) };

    const handleKeyDown = (e) => {
        if (isComposerSendKey(e, { touch: isTouch })) { e.preventDefault(); handleSend(); }
    };

    // Recover only missed project operations from the newest problematic reply. A
    // stable reference (no deps) so it never breaks AdvisorMessageList's
    // memoization — see the comment on that component for why that matters.
    // Puts the follow-up in the composer rather than sending it: the player may
    // want to narrow what they are asking for, and this file has never auto-sent
    // anything on the player's behalf (see the requestedPrompt effect above).
    const handleRetryProjects = React.useCallback(() => {
        setRequestMode("chat");
        setInput(uiString(RETRY_PROJECTS_TEXT));
        inputRef.current?.focus();
    }, []);

    // Discuss is a local composer handoff: it neither sends a message nor
    // writes an Action. Preserve any draft the player was already typing.
    const handleDiscussPublicStatement = React.useCallback((draft) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || threadSwitchingRef.current) return;
        setRequestMode("chat");
        const subject = String(draft?.title || "this statement").trim().slice(0,180);
        const prompt = "Let's discuss the proposed public statement "+JSON.stringify(subject)+" before publication. Prepare a fresh draft if we agree on revisions.";
        setInput(current => current.trim() ? current.trimEnd()+"\n\n"+prompt : prompt);
        inputRef.current?.focus();
    }, []);
    const handleDiscussAction = React.useCallback((_messageId, proposal, needsNewAction = false) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || threadSwitchingRef.current) return;
        setRequestMode("chat");
        const subject = String(proposal?.title || proposal?.text || "this Action").trim().slice(0, 240);
        const prompt = needsNewAction
            ? `Assess whether any separate new work is actually needed concerning "${subject}". If so, propose a fresh Action for my review. Do not reuse an old order ID or treat an Action's normal resolution as a system failure.`
            : `Let's discuss the proposed Action "${subject}" before I authorize it.`;
        setInput((current) => current.trim() ? `${current.replace(/\s+$/, "")}\n\n${prompt}` : prompt);
        inputRef.current?.focus();
    }, []);

    // Puts what a reply says has already happened on his Actions, once no time skip is running. Its card has the Undo.
    const queueHappened = async (messageId, proposals, threadId, campaignId, round, options) => {
        try {
            while (isSimulationBusy()) await new Promise((resolve) => { const off = onSimulationsIdle(() => { off(); resolve(); }); if (!isSimulationBusy()) { off(); resolve(); } });
            for (const proposal of proposals) {
                if (campaignChanged(campaignId, getLibraryState()?.activeGameId)) return;
                const receipt = await approveAdvisorAction({
                    threadId, messageId, proposalId: proposal.id, readAdvisorMessages,
                    mutateActionsState: (fn) => mutatePlayerActionsState(fn, options), mutateAdvisorState: (fn) => mutatePlayerAdvisorState(fn, options),
                    normalizeAction: normalizeActionEntry, repeatOf: (queue, title) => repeatedOrder(queue, title, { round: Number(round) || 0 }),
                    assertReady: () => assertNoTurnRunning({ kind: "space" }),
                });
                updateMessages((previous) => mergeAdvisorActionReceiptIntoView(previous, threadId, messageId, proposal.id, receipt));
            }
        } catch (error) {
            logDebugEvent("advisor", "What a reply says has happened could not be put on his Actions; its card still offers it.", String(error?.message || error));
        }
    };

    // Cancel is a native queue mutation, not a cosmetic toggle. The original
    // proposal, recipient authority and the exact still-planned order are all
    // revalidated before anything is removed.
    const handleCancelAction = React.useCallback(async (messageId, proposalId) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || threadSwitchingRef.current || advisorLoadFailed) {
            return { ok: false, error: "The Advisor is busy. Try again when the current operation finishes." };
        }
        const threadId = activeThreadIdRef.current;
        const campaignId = String(getLibraryState()?.activeGameId || "").trim();
        sideEffectPendingRef.current += 1;
        setSideEffectsBusy(true);
        try {
            assertNoTurnRunning({ kind: "space" });
            if (campaignChanged(campaignId, getLibraryState()?.activeGameId)) {
                throw new Error("Another game was opened before the Action could be cancelled.");
            }
            const receipt = await cancelApprovedAdvisorAction({
                threadId, messageId, proposalId,
                readAdvisorMessages, mutateActionsState, mutateAdvisorState,
                sharedGame: inSharedGame(),
                readActions: () => readActionsState({ force: true }),
                requestFromHost,
                assertReady: () => assertNoTurnRunning({ kind: "space" }),
            });
            if (campaignChanged(campaignId, getLibraryState()?.activeGameId)) {
                throw new Error("Another game was opened while the Action was being cancelled. Open the right one again.");
            }
            updateMessages((previous) => mergeAdvisorActionReceiptIntoView(previous, threadId, messageId, proposalId, receipt));
            logDebugEvent("advisor", "Player cancelled Advisor Action proposal " + proposalId + ".", {
                messageId, actionId: receipt.actionId,
            }, { verbose: true });
            return { ok: true, receipt };
        } catch (error) {
            console.warn("[advisor] the Action cancellation was not fully confirmed:", error);
            return { ok: false, error: (error?.message || String(error)) + " If the Action is already absent from the board, do not repeat a separate manual removal." };
        } finally {
            sideEffectPendingRef.current -= 1;
            if (!sideEffectPendingRef.current) setSideEffectsBusy(false);
        }
    }, [updateMessages]);

    // Canonical approval: re-fetch the stored message and recipient, then
    // re-plan against the latest queue IN its existing canonical write queue.
    // An already-saved Action ID is idempotent after a click retry/reload.
    const handleProceedAction = React.useCallback(async (messageId, proposalId) => {
        if (turnInFlightRef.current || sideEffectPendingRef.current || threadSwitchingRef.current || advisorLoadFailed) {
            return { ok: false, error: "The Advisor is busy. Try again when the current operation finishes." };
        }
        const threadId = activeThreadIdRef.current;
        const campaignId = String(getLibraryState()?.activeGameId || "").trim();
        sideEffectPendingRef.current += 1;
        setSideEffectsBusy(true);
        try {
            assertNoTurnRunning({ kind: "space" });
            const { round } = await readJson(JSON_URLS.game, { defaultValue: { round: 0 }, force: true });
            if (campaignChanged(campaignId, getLibraryState()?.activeGameId)) {
                throw new Error("Another game was opened before the Action could be added.");
            }
            const receipt = await approveAdvisorAction({
                threadId, messageId, proposalId,
                readAdvisorMessages, mutateActionsState, mutateAdvisorState,
                normalizeAction: normalizeActionEntry,
                repeatOf: (queue, title) => repeatedOrder(queue, title, { round: Number(round) || 0 }),
                sharedGame: inSharedGame(),
                readActions: () => readActionsState({ force: true }),
                requestFromHost,
                assertReady: ()=>{
                    assertNoTurnRunning({ kind: "space" });
                    if(campaignChanged(campaignId,getLibraryState()?.activeGameId))throw new Error("Another game was opened before the Action could be added.");
                },
                assertFiscalAvailable: async()=>{
                    const [world,game]=await Promise.all([readWorldStateView(),readJson(JSON_URLS.game,{force:true})]);
                    if(campaignChanged(campaignId,getLibraryState()?.activeGameId)||isSharedMultiplayerSession()
                        ||unseenEvents.unseenFor(world).size||world.activeInteractive||nationalTreasuryView(world,game).status!=="settled"){
                        throw new Error("Native fiscal Actions require a fully revealed, settled government Treasury.");
                    }
                },
            });
            if (campaignChanged(campaignId, getLibraryState()?.activeGameId)) {
                throw new Error("Another game was opened while you were looking at the Action. Open the right one again.");
            }
            updateMessages((previous) => mergeAdvisorActionReceiptIntoView(previous, threadId, messageId, proposalId, receipt));
            logDebugEvent("advisor", `Player confirmed Advisor Action proposal ${proposalId}: ${receipt.status}.`, {
                messageId, actionId: receipt.actionId,
            }, { verbose: true });
            return { ok: true };
        } catch (error) {
            console.warn("[advisor] the Action proposal was not fully confirmed:", error);
            return { ok: false, error: `${error?.message || String(error)} If a write succeeded before an error, retrying uses the same Action ID.` };
        } finally {
            sideEffectPendingRef.current -= 1;
            if (!sideEffectPendingRef.current) setSideEffectsBusy(false);
        }
    }, [updateMessages]);

    // Hands the drafted letter to the diplomacy panel: opens (or reuses) the
    // chat with that country and drops the text in its composer, where the
    // player sends it themselves. Nothing is written to the transcript here, so
    // there is no state to persist and nothing that can half-succeed.
    const handleDraftMessage = React.useCallback((draft) => {
        // The letter as the advisor wrote it. What is eventually SENT is logged
        // separately by the diplomacy path (AI/main.jsx), after whatever the
        // player edited in the composer — and the pair is the only way to answer
        // "the advisor drafted one thing and something else went out".
        const target = draft.targetType === "institution-council"
            ? { targetType: "institution-council", institutionId: draft.institutionId, threadId: draft.threadId || "", name: draft.country || draft.institutionId }
            : draft.targetType === "institution-lifecycle"
                ? { targetType: "institution-lifecycle", institutionId: draft.institutionId, caseId: draft.caseId, threadId: draft.threadId || "", name: draft.country || draft.institutionId }
                : { targetType: "private", country: draft.country, name: draft.country };
        const destination = target.targetType === "private"
            ? draft.country
            : `${target.targetType === "institution-council" ? "Council" : "hearing"} ${draft.institutionId}${draft.caseId ? ` / ${draft.caseId}` : ""}`;
        logDebugEvent("advisor", `Draft handed to the Diplomacy composer for ${destination}.`, draft.text, { verbose: true });
        // With its id: the message the player sends from it says which draft it was.
        requestDiplomaticChat(target, { draft: draft.text, fromDraft: draft.id || "" });
        stepAsideRef.current?.();
    }, []);

    // Executes one typed formal institution draft ONLY after the human clicks
    // its button. This is the player-authority boundary: the Advisor may prepare
    // the operation, but these native commit seams re-read and revalidate the
    // current institution before any canonical mutation is published.
    const handleExecuteInstitutionDraft = React.useCallback(async (msgIndex, draftIndex, draft) => {
        if (activeThreadIdRef.current !== CHIEF_ADVISOR_THREAD) {
            return { ok: false, error: "Additional officials advise only. Authorize an institutional action through the appropriate game panel." };
        }
        sideEffectPendingRef.current += 1;
        setSideEffectsBusy(true);
        const threadId = activeThreadIdRef.current;
        try {
            // The institution lives in the world a running turn writes back.
            assertNoTurnRunning();
            const game = await readJson(JSON_URLS.game, {
                defaultValue: { gameDate: "", country: "" },
                force: true,
            });
            const playerCountry = String(game?.country || "").trim();
            const date = String(game?.gameDate || "").trim();
            const expectedGameId = String(getLibraryState()?.activeGameId || "").trim();
            if (!playerCountry) throw new Error("No game is open.");

            if (draft.type === "table-proposal") {
                await commitInstitutionalPlayerProposal({
                    institutionId: draft.institutionId,
                    playerCountry,
                    date,
                    expectedGameId,
                    proposal: {
                        type: draft.proposalType || "resolution",
                        title: draft.title,
                        summary: draft.summary || "",
                    },
                });
            } else if (draft.type === "submit-proposal") {
                await commitWithVotingRuleBackfill(() => commitInstitutionalPlayerVoteRequest({
                    institutionId: draft.institutionId,
                    proposalId: draft.proposalId,
                    playerCountry,
                    date,
                    expectedGameId,
                }), { institutionId: draft.institutionId, proposalId: draft.proposalId, expectedGameId });
            } else if (draft.type === "vote") {
                await commitInstitutionGovernanceCommand({
                    institutionId: draft.institutionId,
                    playerCountry,
                    date,
                    expectedGameId,
                    command: {
                        type: "vote",
                        proposalId: draft.proposalId,
                        polity: playerCountry,
                        choice: draft.choice,
                        reason: draft.reason || "",
                        authority: "player",
                        finalizeWhenComplete: true,
                        implementWhenPassed: true,
                    },
                });
            } else if (draft.type === "invite") {
                await commitInstitutionLifecycleCommand({
                    playerCountry,
                    date,
                    expectedGameId,
                    command: {
                        type: "invite",
                        institutionId: draft.institutionId,
                        initiatedBy: playerCountry,
                        polity: draft.polity,
                        requestedStatus: draft.requestedStatus || "member",
                        reason: draft.reason || "",
                        authority: "player",
                    },
                });
            } else {
                throw new Error(`Unsupported Advisor institution draft ${draft.type || "<blank>"}.`);
            }

            logDebugEvent("advisor", `Player confirmed Advisor institution action: ${draft.type}.`, JSON.stringify(draft), { verbose: true });
            const next = updateMessages((prev) => {
                const next = prev.slice();
                const target = next[msgIndex];
                if (!target) return prev;
                const completed = new Set(target.completedInstitutionDrafts || []);
                completed.add(draftIndex);
                next[msgIndex] = { ...target, completedInstitutionDrafts: [...completed] };
                return next;
            });
            await saveMessages(next, threadId);
            return { ok: true };
        } catch (err) {
            console.warn("[advisor] could not execute the recommended institution action:", err);
            return { ok: false, error: err?.message || String(err) };
        } finally {
            sideEffectPendingRef.current -= 1;
            if (!sideEffectPendingRef.current) setSideEffectsBusy(false);
        }
    }, [updateMessages]);

    // Places one deployment the advisor recommended, through the very same
    // deployUnit the Forces panel uses — so it lands as a pending unit with a
    // queued order for the AI to adjudicate, exactly like a hand-placed one, and
    // then flies the map there so the player sees it. Marked on the ADVISOR
    // message (not local state) so the button stays "✓ placed" across a reload.
    // Stable reference, for the same memoization reason as handleDraftMessage.
    const handlePlaceDeployment = React.useCallback(async (msgIndex, deployIndex, deployment) => {
        if (activeThreadIdRef.current !== CHIEF_ADVISOR_THREAD) {
            return { ok: false, error: "Additional officials advise only. Authorize a deployment through the Forces panel." };
        }
        sideEffectPendingRef.current += 1;
        setSideEffectsBusy(true);
        const threadId = activeThreadIdRef.current;
        try {
            const { deployUnit } = await import("../Map/unitsController.js");
            // Null: nothing was placed, as a turn is running or the scenario
            // does not allow that troop type (unitsController.js).
            const placed = await deployUnit({
                type: String(deployment.type).toLowerCase(),
                strength: Math.max(1, Math.min(100, Number(deployment.strength) || 100)),
                name: String(deployment.name).trim(),
                composition: String(deployment.composition ?? "").trim(),
                lng: Number(deployment.lng),
                lat: Number(deployment.lat),
            });
            if (placed === null) {
                if (isSimulationBusy()) return { ok: false, error: TURN_RUNNING_NOTE };
                throw new Error("This scenario does not allow that troop type, so the unit was not placed.");
            }
            // Not saved: no flight to a unit that is not there, no "placed" mark.
            if (!placed?.ok) return { ok: false, error: placed?.error };
            if (!flyFlat({ lng: Number(deployment.lng), lat: Number(deployment.lat), zoom: 4.5 })) mapRef?.current?.getMap?.()?.flyTo?.({
                center: [Number(deployment.lng), Number(deployment.lat)],
                zoom: 4.5,
            });
            const next = updateMessages((prev) => {
                const next = prev.slice();
                const target = next[msgIndex];
                if (!target) return prev;
                next[msgIndex] = {
                    ...target,
                    placedDeployments: [...(target.placedDeployments || []), deployIndex],
                };
                return next;
            });
            await saveMessages(next, threadId);
            return { ok: true };
        } catch (err) {
            console.warn("[advisor] could not place the recommended deployment:", err);
            return { ok: false, error: err?.message || String(err) };
        } finally {
            sideEffectPendingRef.current -= 1;
            if (!sideEffectPendingRef.current) setSideEffectsBusy(false);
        }
    }, [mapRef, updateMessages]);

    // Before the panel's first opening: only a scene kept on the world (a save loaded mid-scene) or one asked for.
    if (!hasOpened) return sceneShown || scenePicker || ending ? (
        <>
        {endingShown}{lookShown}
        {sceneShown ? <SceneScreen key={scene?.start || "none"} run={scene} busy={sceneBusy} error={sceneError} draft={sceneDraft} onAddLike={addHerLike} player={actorGame?.country || ""} onSend={(move, settings) => sceneStep(move, settings)} onEnd={lookFirst} onPutRight={putRight} onCancel={cancelSceneNow} onClose={backToChat} onStop={() => sceneStop.current?.abort()} onRetry={sceneFailed ? () => sceneStep(sceneFailed.move, sceneFailed.settings) : null} onAgain={() => sceneStep("", { again: true })} onTakeBack={() => void takeBackSceneBeat(scene?.start).catch((error) => setSceneError(String(error?.message || error)))} /> : null}
        {scenePicker ? <SceneStart initial={scenePicker} women={pickable ? pickable.split("\u0000") : []} check={checkScene} busy={Boolean(sceneBusy)} player={actorGame?.country || ""} onStart={(chosen) => startScene(chosen)} onCancel={() => setScenePicker(null)} /> : null}
        </>
    ) : null;

    // The scene's, Clear, its place and the way out.
    const headerButtons = <>
        {(() => {
            const pill = { background: "#2a1620", border: "1px solid rgba(251,113,133,0.55)", borderRadius: "8px", color: "#fecdd3", cursor: "pointer", fontFamily: "sans-serif", fontSize: "0.84rem", fontWeight: 600, padding: "0.3rem 0.6rem", marginRight: "0.5rem" };
            if (scene) return sceneHidden ? <button type="button" className="oh-tap" style={pill} onClick={() => setSceneHidden(false)}>Continue in the scene</button> : null;
            return null;
        })()}
        <button
        className="oh-tap"
        onClick={async () => {
            if (!hasBootstrapped || loadFailed || saveFailed || contactMutationRef.current || turnInFlightRef.current || sideEffectPendingRef.current || threadSwitchingRef.current) return;
            if (!confirmingClear) { setConfirmingClear(true); return; }
            setConfirmingClear(false);
            const threadId = activeThreadIdRef.current;
            threadSwitchingRef.current = true;
            try {
                updateMessages([]);
                startChat(threadId);
                await saveMessages([], threadId, { clearNotices: true });
            } finally {
                threadSwitchingRef.current = false;
            }
        }}
        disabled={!hasBootstrapped || loadFailed || isLoading || sideEffectsBusy}
        title={confirmingClear ? "Press again to clear the chat" : "Clear chat"}
        aria-label={confirmingClear ? "Confirm clearing the chat" : "Clear chat"}
        style={confirmingClear
            ? { background: "rgba(239,68,68,0.18)", border: "1px solid rgba(239,68,68,0.55)", borderRadius: "8px", color: "#fca5a5", cursor: "pointer", fontFamily: "sans-serif", fontSize: "0.8rem", fontWeight: 600, lineHeight: 1, padding: "0 0.6rem", display: "flex", alignItems: "center" }
            : { background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: "1.35rem", lineHeight: 1, padding: 0, display: "flex", alignItems: "center" }}
        >{confirmingClear ? "Clear?" : <BinIcon />}</button>
        {!isMobile && <AdvisorTurn />}
        {/* The way out. On a phone the advisor is the whole screen and this ✕
            (or Back) is all that closes it, so it is finger-sized there. */}
        {onClose && (
            <button
            className="oh-tap"
            onClick={onClose}
            title="Close advisor"
            aria-label="Close advisor"
            style={{ background: "none", border: "none", color: "rgba(255,255,255,0.55)", cursor: "pointer", fontSize: "1.35rem", lineHeight: 1, padding: "0 0 0 0.5rem", display: "flex", alignItems: "center" }}
            >✕</button>
        )}
    </>;
    return (
        <>
        <MarkdownStyleInjector />
        {win.target}
        <div className="oh-advisor-drawer" ref={win.box} onPointerDown={win.onPointerDown} data-off={win.off ? "" : undefined} data-moving={win.moving ? "" : undefined} data-phone={isMobile ? "" : undefined} data-one-look={oneLook ? "" : undefined} style={{
            // Pinned to the top and the bottom rather than given a height. 100vh
            // is the height a phone shows with its address bar HIDDEN, so while
            // the bar showed, a 100vh drawer anchored at the bottom ran off the
            // top of the screen and took its ✕ with it. Top and bottom together
            // are always exactly the screen.
            position: "fixed", top: 0, bottom: 0, right: 0,
            // Slide via transform: the old right: calc(-min(...) - 1rem) was
            // INVALID CSS (a min() can't be negated like that), so the closed
            // position was silently dropped and the drawer never slid away.
            // Closed, it sits exactly its own width off-screen: the HUD beside it
            // slides that same distance (main.jsx), so they move as one. The
            // shadow, which would show past the edge, fades out with it instead.
            transform: isAdvisorOpen ? "translateX(0)" : "translateX(100%)",
            // Phones: the whole screen, clear of the notch and the home
            // indicator, with nothing riding beside it (main.jsx leaves the HUD
            // where it is). Desktop: a drawer the player can drag wider; on a
            // notched phone held sideways it grows by the right-hand inset and
            // pads it, so its content keeps its width clear of the notch (every
            // inset is 0 on a desktop).
            ...(isMobile
                ? { left: 0, paddingTop: SAFE_TOP, paddingBottom: SAFE_BOTTOM, paddingLeft: SAFE_LEFT, paddingRight: SAFE_RIGHT, boxSizing: "border-box" }
                : { width: `calc(${width || ADVISOR_PANEL_WIDTH} + ${SAFE_RIGHT})`, paddingTop: SAFE_TOP, paddingBottom: SAFE_BOTTOM, paddingRight: SAFE_RIGHT, boxSizing: "border-box", borderLeft: "1px solid rgba(255,255,255,0.1)" }),
            backdropFilter: "blur(8px)",
            // Phones: above every HUD button/panel (toolbar 9999, forces 10000,
            // library panels 10031) so nothing covers the full-screen sheet;
            // below the editor (10050) and server-down (10060) overlays.
            // Desktop: the drawer can be dragged wide, so it sits under every
            // HUD button, panel and menu (9998 and up: Actions, Projects,
            // diplomacy chat, timeline panels, settings) and over only the map
            // and the session pill (9996).
            zIndex: isMobile ? 10040 : win.off ? 10002 : 9997,
            boxShadow: isAdvisorOpen ? "-4px 0 24px rgba(0,0,0,0.4)" : "none",
            transition: `transform ${ADVISOR_SLIDE}, box-shadow ${ADVISOR_SLIDE}`,
            display: "flex", flexDirection: "column",
            color: "white", fontFamily: "sans-serif", overflow: "hidden",
            // Off the side: a window of its own (advisorPlace.js), over the panels and bars.
            ...win.style,
        }}
        // The drawer itself never scrolls: what it holds scrolls in its own boxes. Hidden overflow can still be scrolled by
        // the browser, to bring a field just typed in into view, and then nothing could scroll it back: the header and
        // the start form's first questions sat off the top, out of reach (HazePURPLEx's recording, 2026-12-13).
        onScroll={(event) => { if (event.target === event.currentTarget && event.currentTarget.scrollTop) event.currentTarget.scrollTop = 0; }}>
        {/* Drag the left edge to resize the drawer (main.jsx clamps + persists).
            Not on a phone, where it is the whole screen. */}
        {win.handles}
        {typeof onResize === "function" && !isMobile && !win.off && (
            <div
                onPointerDown={handleResizeStart}
                onPointerEnter={() => setHandleHover(true)}
                onPointerLeave={() => setHandleHover(false)}
                title="Drag to resize"
                style={{
                    position: "absolute", left: 0, top: 0, bottom: 0, width: "10px",
                    cursor: "ew-resize", zIndex: 30, touchAction: "none",
                    display: "flex", alignItems: "center", justifyContent: "center",
                }}
            >
                <div style={{
                    width: "3px", height: "42px", borderRadius: "2px",
                    backgroundColor: isResizing
                        ? "rgba(96,165,250,0.95)"
                        : handleHover ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.22)",
                    transition: "background-color 0.15s",
                }} />
            </div>
        )}
        {/* The galaxy's own chat, once it is open: this one is told nothing of it (Space/GalaxyAdvisor.jsx). */}
        {hasGalaxy && <AdvisorTabs galaxy={inGalaxy} onPick={setGalaxyPicked} />}
        {hasGalaxy && <React.Suspense fallback={null}><GalaxyAdvisor key={actorCampaignId} hidden={!inGalaxy} called={chiefProfile?.name || ""} onClose={onClose} /></React.Suspense>}
        <div style={{ display: inGalaxy ? "none" : "contents" }}>
        {/* Advisor is its own system. Country/Stats lives in the separate flag drawer. */}
        {/* (In the one look whoever he talks to is the heading, and these are beside it: advisorLook.css.) */}
        {!oneLook && <div className="oh-advisor-header">
        <span className="oh-advisor-header-mark" aria-hidden="true">◇</span>
        <span className="oh-advisor-header-title">Advisor</span>
        <div style={{ flex: 1 }} />
        {headerButtons}
        </div>}

        <AdvisorRecipients
            actions={oneLook ? headerButtons : null}
            contacts={contacts}
            groups={groups}
            activeId={activeThreadId}
            chiefProfile={chiefProfile}
            offices={offices}
            statusOf={(contact) => advisorOfficeStatus(contact, politicalWorld)}
            busy={!hasBootstrapped || isLoading || contactsBusy || sideEffectsBusy || saveFailed || storageRetrying || threadSwitchingRef.current || loadFailed}
            onSelect={selectRecipient}
            onCreate={createRecipient}
            onRevise={reviseRecipient}
            onArchive={retireRecipient}
            onReorder={reorderRecipients}
            onCreateGroup={createGroup}
            onReviseGroup={reviseGroup}
            onArchiveGroup={retireGroup}
            onSaveChief={saveChiefProfile}
            onResetChief={restoreChiefProfile}
        />

        {loadFailed ? (
            <StorageProblemNotice title="Could not load your conversation with the advisor." detail="Nothing new is saved until it loads." onRetry={retryLoad} retrying={storageRetrying} retryIcon={<RetryIcon />} />
        ) : saveFailed ? (
            <StorageProblemNotice title="Your latest messages were not saved." detail="They are kept here until a save works." onRetry={retrySave} retrying={storageRetrying} retryIcon={<RetryIcon />} />
        ) : hostRefusal ? (
            <StorageProblemNotice title="The host did not keep your latest change to this conversation." detail={hostRefusal} />
        ) : null}
        {pendingSceneCompletion && sceneError && !sceneShown && hasBootstrapped && !loadFailed ? (
            <StorageProblemNotice title="A saved scene summary is awaiting delivery."
                detail="Its records are already saved. Retry the delivery without generating the scene again."
                retrying={sceneBusy === "end"} onRetry={async () => {
                    if (sceneBusy) return;
                    setSceneBusy("end");
                    try { await flushSceneCompletion(pendingSceneCompletion); setSceneError(""); }
                    catch (error) { setSceneError(String(error?.message || error)); }
                    finally { setSceneBusy(""); }
                }} />
        ) : null}

        <div style={{ display: "flex", flex: 1, flexDirection: "column", minHeight: 0 }}>
        {/* Messages — memoized as its own component so typing below (state that
            lives in AdvisorPanel) doesn't re-render the whole history on every
            keystroke. See AdvisorMessageRow's comment for why that mattered. */}
        {/* The start form scrolls on its own, and never takes more than most of the panel: a long one (Fate's) could
            not shrink, pushed the conversation to nothing and ran off the panel's foot, out of reach ("when you first set
            up char, the chat at the top cant be scrolled", HazePURPLEx, 2026-12-13). */}
        {startIssue && <p role="alert">{uiString("The starting records could not be saved. Please retry the form.")}</p>}
        {startForm && hasBootstrapped && !sharedSession && activeThreadId===CHIEF_ADVISOR_THREAD && startFormSent(startForm,messages) &&
            <AdvisorRecovery key={actorCampaignId} items={JSON.parse(recoveryItems || "[]")}
                disabled={isLoading || saveFailed || loadFailed || recipientLocked}
                restore={async selected=>{
                    const stamp=actorStamp(actorGame);
                    const id="recovery-"+(globalThis.crypto?.randomUUID?.() || Date.now());
                    const saved=await mutateWorldState(async world=>{
                        assertActorStamp(stamp,await readJson(JSON_URLS.game,{force:true}));
                        if (isSharedMultiplayerSession() || isSimulationBusy() || world.scene || world.activeInteractive ||
                            unseenEvents.unseenFor(world).size || turnInFlightRef.current) return null;
                        const next=installKit(world,actorGame,id,selected);
                        return next===world ? null : next;
                    },actorOptions());
                    if (saved?.advisorSetup?.repair!==id) throw Error("Recovery unavailable.");
                }}/>}
        {startForm && hasBootstrapped && activeThreadId === CHIEF_ADVISOR_THREAD && !startFormSent(startForm, messages) && (
            <div className="oh-advisor-start-form" style={{ flex: "0 1 auto", maxHeight: messages.length ? "min(72%, calc(100% - 21rem))" : "none", minHeight: "9rem", overflowY: "auto", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch" }}>
            <StartFormPanel form={withPlayerName(startForm, actorGame?.country)} raw={startFormRaw} stats={personStats} disabled={isLoading || loadFailed || saveFailed || recipientLocked} onSaveForm={async (next) => {
                // This game's own form, rewritten before it is sent (startFormBuilder.jsx); the scenario keeps its own.
                const kept = normalizeStartForm(next);
                if (!kept) return false;
                try {
                    await mutateWorldState((world) => ({ ...world, startForm: next }));
                } catch { return false; }
                setStartFormRaw(next);
                setStartForm(kept);
                return true;
            }} onSend={async (text, lines = []) => {
                if (!sharedSession && londonForm(await readWorldStateView())) {
                    if (turnInFlightRef.current || sideEffectPendingRef.current) return;
                    setStartIssue(false);
                    sideEffectPendingRef.current++;
                    let id;
                    try {
                        const stamp=actorStamp(actorGame);
                        const options=actorOptions();
                        const apply=await prepareHouseholdFiling(lines.join("\n"),{advisor:true},actorGame);
                        id="change-"+(globalThis.crypto?.randomUUID?.() || Date.now());
                        const saved=await mutateWorldState(async world=>{
                            assertActorStamp(stamp,await readJson(JSON_URLS.game,{force:true}));
                            if (!londonForm(world) || isSharedMultiplayerSession() || isSimulationBusy() ||
                                world.scene || world.activeInteractive || activeThreadIdRef.current!==CHIEF_ADVISOR_THREAD) return null;
                            if (world.advisorSetup?.initial) return world;
                            const after=installKit(apply(world).world,actorGame,id);
                            return withRecordChange(world,after,{id:"setup-"+id,player:stamp.country,date:stamp.gameDate,
                                round:stamp.round,source:"Starting belongings",undoable:false});
                        },options);
                        if (!saved?.advisorSetup?.initial) throw Error("Setup unavailable.");
                        id=saved.advisorSetup.initial;
                    } catch { setStartIssue(true); return; }
                    finally { sideEffectPendingRef.current--; }
                    return runTurn(text+startFormFiledNote(lines),{requestMode:"chat",opening:id});
                }
                // The form's own record lines are the game's to file, before the Advisor reads the answers.
                let filed = [];
                if (lines.length) {
                    try { filed = (await fileRecordLines({ lines })).saved ? lines : []; } catch { filed = []; }
                    // Where each of his bars stands as he begins: easing down never takes one under it (yourStats.js).
                    if (filed.length) await mutateWorldState((world) => (hasYourStats(world) ? withYourStatsBegun(world) : null)).catch(() => {});
                }
                return runTurn(`${text}${startFormFiledNote(filed)}`, { requestMode: "chat" });
            }} />
            </div>
        )}
        {activeThreadId === CHIEF_ADVISOR_THREAD && <WornIdentityBanner />}
        {selectedContact?.identityId && <WornIdentityBanner as={selectedContact.name} />}
        {activeThreadId === CHIEF_ADVISOR_THREAD && <CatchUpStrip date={storyAheadOf} gameDate={actorGame?.gameDate || ""} />}
        <AdvisorMessageList
        hidden={formAlone}
        onOpenScene={() => setSceneHidden(false)}
        liveSceneId={sceneStored?.id || ""}
        messages={messages}
        groupMemberIds={selectedGroup?.memberIds || []}
        speakerName={selectedGroup?.name || selectedContact?.name || chiefProfile?.name || "Advisor"}
        speakerNameFor={speakerNameFor}
        emptyMessage={selectedGroup ? "No group conversation yet. Ask the participants a question to start." : selectedContact && advisorRecipientType(selectedContact) !== ADVISOR_RECIPIENT_TYPES.MINISTER ? "No messages yet. Start your conversation." : "No messages yet. Ask your advisor something!"}
        canExecute={activeThreadId === CHIEF_ADVISOR_THREAD}
        canReviewPublicStatements={!recipientLocked && permitsPublicDraft(activeThreadId, selectedContact, { meetingMode: Boolean(selectedGroup), sharedGame: sharedSession })}
        threadId={activeThreadId}
        canDraft={Boolean(selectedGroup) || activeThreadId === CHIEF_ADVISOR_THREAD || advisorRecipientType(selectedContact) === ADVISOR_RECIPIENT_TYPES.MINISTER}
        canReviewActions={!recipientLocked && (Boolean(selectedGroup) || activeThreadId === CHIEF_ADVISOR_THREAD || advisorRecipientType(selectedContact) === ADVISOR_RECIPIENT_TYPES.MINISTER)}
        visibleLimit={visibleMessageLimit}
        onShowEarlier={handleShowEarlier}
        isLoading={isLoading}
        allowedUnitTypes={allowedUnitTypes}
        actionStates={actionStates}
        chatDiffers={chatDiffers}
        chatDir={chatDir}
        onOpenActions={onOpenActions}
        onOpenProjects={onOpenProjects}
        onRetryProjects={handleRetryProjects}
        onRetry={handleRetryTurn}
        retrying={isLoading}
        onDraftMessage={handleDraftMessage}
        onDiscussPublicStatement={handleDiscussPublicStatement}
        onDiscussAction={handleDiscussAction}
        onProceedAction={handleProceedAction}
        onCancelAction={handleCancelAction}
        onExecuteInstitutionDraft={handleExecuteInstitutionDraft}
        onPlaceDeployment={handlePlaceDeployment}
        containerRef={messagesContainerRef}
        onScroll={handleMessagesScroll}
        />
        <Newest shown={awayFromNewest && !formAlone} onPress={handleToNewest} />

        {/* Sex plays only on the scene screen: what is heading there is offered to it, or carried on here. */}
        {sexOffer && !scene && !scenePicker && activeThreadId === CHIEF_ADVISOR_THREAD ? <SceneOffer with={sexOffer.with} check={checkScene} busy={Boolean(sceneBusy)}
            onStart={(chosen) => { setSexOffer(null); void startScene(chosen); }} onChange={() => { setSexOffer(null); setScenePicker({ with: sexOffer.with, place: "" }); }} onClose={() => setSexOffer(null)} /> : null}
        {/* Native event cards (GameUI/nativeEvents): the chief Advisor's thread, the same cards as the timeline's. A click
            is the choice: nothing goes into the chat or to the AI. */}
        {activeThreadId === CHIEF_ADVISOR_THREAD && !scene && <NativeEventsHost />}
        {activeThreadId === CHIEF_ADVISOR_THREAD && !scene && <LifeCardsHost />}
        {/* Input: mode is a per-message request, never execution authority. */}
        {canUseTypedModes && <AdvisorRequestToolbar mode={requestMode} onChange={setRequestMode}
            disabled={isLoading || recipientLocked || !hasBootstrapped || loadFailed || saveFailed || sideEffectsBusy || contactsBusy} />}
        {canUseTypedModes && requestMode==="project" && fundingMode!=="nonmonetary" && <ProjectBudgetInput amount={budgetAmount} onAmount={value=>{setBudgetAmount(value);setBudgetError("");}} currency={budgetCurrency} onCurrency={value=>{setBudgetCurrency(value);setBudgetError("");}} hisMoney={hisMoney} compact disabled={isLoading}/>}
        {!scene && <EarthWaits kind="advisor" style={{ color: "#fcd9a8", fontSize: ".82rem", lineHeight: 1.45, margin: 0, padding: ".5rem 1rem" }} />}
        {budgetError && <div role="alert" className="oh-advisor-typed-error">{budgetError}</div>}
        {powerHeld && <div role="alert" className="oh-advisor-typed-error">{powerHeld}</div>}
        {advisorCommands.length > 0 && activeThreadId === CHIEF_ADVISOR_THREAD && (
            <div className="oh-advisor-commands" data-oh-advisor-commands="" data-all={allCommands ? "" : undefined}>
            <div>
                {advisorCommands.map((command) => (
                    <button key={command.label} type="button" title={command.text} disabled={recipientLocked}
                        aria-expanded={asksWho(command) ? Boolean(identities) : undefined}
                        onClick={() => {
                            // (Who he can be is picked by name: "AS >" by itself stood in the box, and said nothing of what goes after it.)
                            if (asksWho(command)) {
                                if (identities) setIdentities(null);
                                else void readWorldStateView().then((world) => setIdentities(normalizeCharacter(world?.character).identities.map((identity) => identity.name).filter(Boolean))).catch(() => setIdentities([]));
                                return;
                            }
                            putCommand(command.text);
                        }}
                        className="oh-advisor-command">
                        {command.label}
                    </button>
                ))}
            </div>
                <button type="button" className="oh-advisor-command oh-advisor-command-all" aria-expanded={allCommands} onClick={() => setAllCommands((all) => !all)}>{allCommands ? "Fewer" : "All"}</button>
            </div>
        )}
        {advisorCommands.length > 0 && activeThreadId === CHIEF_ADVISOR_THREAD && identities && (
            <div className="oh-advisor-commands" data-all="" role="group" aria-label="Who to become">
            <div>
                {identities.map((name) => (
                    // i18n-ignore: a typed command, read by the game.
                    <button key={name} type="button" className="oh-advisor-command" disabled={recipientLocked} data-no-translate
                        onClick={() => { putCommand(`AS > ${name}`); setIdentities(null); }}>
                        {name}
                    </button>
                ))}
                {identities.length === 0 && <span className="oh-advisor-command">You have no other identity yet. New identity makes one.</span>}
            </div>
            </div>
        )}
        <AiOffNote style={{ margin: "0.6rem 0.82rem 0" }} />
        <div className="oh-advisor-composer" data-request-toolbar={canUseTypedModes ? "true" : undefined}>
        <div className="oh-advisor-composer-field">
        <textarea
        className="oh-advisor-composer-input"
        ref={inputRef}
        placeholder={recipientUnavailableReason || undefined}
        rows={1} value={input}
        disabled={recipientLocked}
        enterKeyHint="enter"
        onChange={e => {
            setInput(e.target.value);
            setTyped(Boolean(e.target.value.trim()));
            resizeTextarea();
        }}
        onKeyDown={handleKeyDown}

        />
        <AdvisorMic
        disabled={isLoading || recipientLocked || !hasBootstrapped || loadFailed || saveFailed}
        hidden={typed && Boolean(input.trim())}
        input={input}
        onInput={(text) => { setTyped(false); setInput(text); }}
        onSend={handleSend}
        threadKey={activeThreadId}
        />
        </div>
        <button
        type="button"
        className="oh-advisor-send"
        aria-label="Send message"
        title="Send message"
        onClick={handleSend}
        disabled={isLoading || recipientLocked || !hasBootstrapped || loadFailed || saveFailed || !input.trim()}
        >
          <svg aria-hidden="true" focusable="false" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5m-7 7 7-7 7 7" />
          </svg>
        </button>
        </div>
        </div>
        </div>
        </div>
        {sceneShown ? (
            <SceneScreen key={scene?.start || "none"} run={scene} busy={sceneBusy} error={sceneError} draft={sceneDraft} onAddLike={addHerLike} player={actorGame?.country || ""}
            onSend={(move, settings) => sceneStep(move, settings)}
            onEnd={lookFirst} onPutRight={putRight} onCancel={cancelSceneNow}
            onClose={backToChat} onStop={() => sceneStop.current?.abort()} onRetry={sceneFailed ? () => sceneStep(sceneFailed.move, sceneFailed.settings) : null} onAgain={() => sceneStep("", { again: true })} onTakeBack={() => void takeBackSceneBeat(scene?.start).catch((error) => setSceneError(String(error?.message || error)))} />
        ) : null}
        {endingShown}{lookShown}
        {rewindOpen ? <RewindPicker moments={(moments || []).filter((moment) => moment.date === actorGame?.gameDate && messages.some((message) => message?.moment === moment.id))} busy={isLoading} onPick={(id) => void rewindTo(id)} onCancel={() => setRewindOpen(false)} /> : null}
        {scenePicker ? (
            <SceneStart initial={scenePicker} women={pickable ? pickable.split("\u0000") : []} check={checkScene} busy={Boolean(sceneBusy)} player={actorGame?.country || ""}
            onStart={(chosen) => startScene(chosen)} onCancel={() => setScenePicker(null)} />
        ) : null}
        </>
    );
};

export { AdvisorPanel };
