/*! Open Historia — native event cards, connected to the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Integration (Agent 4). The same cards in the Advisor and on the timeline: built from the live world each render
// (never saved), and a choice saved through the regular world writer. Shows nothing with "Event cards" off in the
// game's setup, in a game it never switched on, or once the game is shared.
//
// A choice takes the turn lock first (enterSimulation): a click during a time skip waits for the skip to land and is
// then checked against the world as it stands, so the skip's save can never undo it. A refusal is said on the card.
import React, { useMemo, useState, useSyncExternalStore } from "react";
import { partText } from "../../../runtime/nativeEvents/cards.js";
import NativeEventCards from "./NativeEventCards.jsx";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { readGameData, mutateWorldState } from "../../../runtime/gameState.js";
import { getLibraryState } from "../../../runtime/library.js";
import { uiString } from "../../../runtime/translator.js";
import { hostingSharedGame } from "../../../runtime/humanPolities.js";
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { enterSimulation, endSimulation } from "../../AI/simulationStatus.js";
import { chooseNativeEvent, nativeEventCards, nativeEventsOn, refusalText } from "../../../runtime/nativeEvents/host/session.js";
import { nativeEventsSwitchOn } from "../../../runtime/nativeEvents/host/switch.js";
import { dismissCard, subscribeDismissed, withoutDismissed } from "../../../runtime/nativeEvents/host/dismissed.js";
import { useActiveFeatures } from "../../../runtime/gameFeatures.js";

const campaign = () => {
  try { return String(getLibraryState()?.activeGameId ?? "").trim(); } catch { return ""; }
};
// The same campaign, active game and shared check the time skip uses (QA P2-3), read at render and again at save.
const liveOptions = () => {
  const campaignId = campaign();
  return { campaignId, activeId: campaignId, shared: hostingSharedGame() || inSharedGame() };
};

// Counts each card put away, so every list showing cards renders again.
let dismissedCount = 0;
subscribeDismissed(() => { dismissedCount += 1; });
const dismissedVersion = () => dismissedCount;

// The private reminder is a view of the receipt. It never enters the shared diary or a summary.
export function NativeReminders() {
  const world = useRuntimeState("world");
  const game = useRuntimeState("game");
  useActiveFeatures();
  if (!nativeEventsSwitchOn() || !nativeEventsOn(world) || !game) return null;
  const { cards, reminders } = nativeEventCards(world, game, liveOptions());
  return reminders.map(r => {
    const card = cards.find(c => c.occurrenceId === r.occurrenceId);
    return card ? <p key={r.occurrenceId} data-no-translate="">{partText(card.body, uiString)}</p> : null;
  });
}

export default function NativeEventsHost({ compact = false }) {
  const world = useRuntimeState("world");
  const game = useRuntimeState("game");
  const features = useActiveFeatures();
  const [refused, setRefused] = useState(null);
  // A card the player put away (its ×) goes at once, here and on the timeline: one version count for both.
  const putAway = useSyncExternalStore(subscribeDismissed, dismissedVersion, dismissedVersion);
  // "Event cards" off in the game's setup: none shown.
  const cards = useMemo(() => (nativeEventsSwitchOn() && nativeEventsOn(world) && game ? withoutDismissed(nativeEventCards(world, game, liveOptions()).cards, campaign()) : []), [world, game, features, putAway]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!cards.length) return null;
  const onDismiss = ({ occurrenceId }) => {
    if (refused?.occurrenceId === occurrenceId) setRefused(null);
    dismissCard(campaign(), occurrenceId);
  };
  // Keep unresolved choices within reach, even after a long campaign.
  const visible = compact ? cards : [
    ...cards.filter(c => c.status === "pending"),
    ...cards.filter(c => c.status !== "pending").reverse(),
  ];
  const onChoose = async ({ occurrenceId, optionId }) => {
    let reason = "";
    setRefused(null);
    const expectedGameId = campaign();
    await enterSimulation();
    try {
      const current = await readGameData({ force: true });
      await mutateWorldState((latest) => {
        if (!expectedGameId || campaign() !== expectedGameId || !nativeEventsSwitchOn()) {
          reason = "stale";
          return null;
        }
        const done = chooseNativeEvent(latest, current, { occurrenceId, optionId }, liveOptions());
        reason = done.ok ? "" : done.reason || "unknown";
        return done.ok ? done.world : null;
      }, { expectedGameId });
    } catch (error) {
      reason = "unknown";
      console.error("Native events: the choice could not be saved.", error);
    } finally {
      endSimulation();
    }
    setRefused(reason ? { occurrenceId, reason } : null);
  };
  return (
    <div data-native-events="" className={compact ? undefined : "oh-ne-advisor"}>
      <NativeEventCards cards={visible} onChoose={onChoose} onDismiss={onDismiss} compact={compact} />
      {refused ? <p className="oh-ne-status oh-ne-refused" role="alert">{uiString(refusalText(refused.reason))}</p> : null}
    </div>
  );
}
