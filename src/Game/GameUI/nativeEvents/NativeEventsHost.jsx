/*! Open Historia — native event cards, connected to the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Integration (Agent 4). The same cards in the Advisor and on the timeline: built from the live world each render
// (never saved), and a choice saved through the regular world writer. Shows nothing in a game that was not switched
// on (runtime/nativeEvents/host/switch.js), and nothing in a shared game.
import React, { useMemo, useState } from "react";
import NativeEventCards from "./NativeEventCards.jsx";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { getLibraryState } from "../../../runtime/library.js";
import { chooseNativeEvent, nativeEventCards, nativeEventsOn } from "../../../runtime/nativeEvents/host/session.js";

const campaign = () => {
  try { return String(getLibraryState()?.activeGameId ?? "").trim(); } catch { return ""; }
};

export default function NativeEventsHost({ compact = false }) {
  const world = useRuntimeState("world");
  const game = useRuntimeState("game");
  const [refused, setRefused] = useState("");
  const options = useMemo(() => ({ campaignId: campaign() }), [game?.gameDate]); // eslint-disable-line react-hooks/exhaustive-deps
  const cards = useMemo(() => (nativeEventsOn(world) && game ? nativeEventCards(world, game, options).cards : []), [world, game, options]);
  if (!cards.length) return null;
  // The choice is taken again on the world as it stands when saved: the click carries the two ids only.
  const onChoose = async ({ occurrenceId, optionId }) => {
    let reason = "";
    await mutateWorldState((latest) => {
      const done = chooseNativeEvent(latest, game, { occurrenceId, optionId }, options);
      reason = done.ok ? "" : done.reason;
      return done.ok ? done.world : null;
    });
    setRefused(reason);
  };
  return (
    <div data-native-events="" data-refused={refused || undefined}>
      <NativeEventCards cards={cards} onChoose={onChoose} compact={compact} />
    </div>
  );
}
