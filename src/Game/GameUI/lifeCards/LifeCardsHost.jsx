/*! Open Historia — the small cards of daily life, connected to the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same cards in the Advisor and on the timeline (runtime/lifeCards/deal.js), looking as the other event cards do. They show while
// "Event cards" is on in the game's setup. A choice takes the turn lock first, as theirs does (nativeEvents/NativeEventsHost.jsx).
import React, { useMemo, useState, useSyncExternalStore } from "react";
import NativeEventCards from "../nativeEvents/NativeEventCards.jsx";
import { enterSimulation, endSimulation } from "../../AI/simulationStatus.js";
import { useAiOff, aiOff } from "../../../runtime/aiSwitch.js";
import { useActiveFeatures } from "../../../runtime/gameFeatures.js";
import { mutateWorldState, readGameData } from "../../../runtime/gameState.js";
import { getLibraryState } from "../../../runtime/library.js";
import { CARD_PROBLEM_TEXTS, chooseLifeCard, lifeCardsShown } from "../../../runtime/lifeCards/deal.js";
import { chooseScheme, schemeCardsShown } from "../../../runtime/schemes/deal.js";
import { dismissCard, dismissedCards, subscribeDismissed, withoutDismissed } from "../../../runtime/nativeEvents/host/dismissed.js";
import { nativeEventsSwitchOn } from "../../../runtime/nativeEvents/host/switch.js";
import { uiString } from "../../../runtime/translator.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";

const campaign = () => { try { return String(getLibraryState()?.activeGameId ?? "").trim(); } catch { return ""; } };
const putAwayCount = () => dismissedCards(campaign()).size;

export default function LifeCardsHost({ compact = false, only = "" }) {
  const world = useRuntimeState("world"), game = useRuntimeState("game"), features = useActiveFeatures(), off = useAiOff();
  const putAway = useSyncExternalStore(subscribeDismissed, putAwayCount, putAwayCount);
  const [refused, setRefused] = useState(null);
  // (What people are up to comes first: runtime/schemes/deal.js.)
  const cards = useMemo(() => (nativeEventsSwitchOn() && (world?.lifeCards || world?.schemes) && game ? withoutDismissed([...schemeCardsShown(world, { player: game.country, date: game.gameDate }), ...(only ? [] : lifeCardsShown(world, { player: game.country, date: game.gameDate, ai: !off }))], campaign()) : []), [world, game, features, off, putAway, only]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!cards.length) return null;
  const onChoose = async ({ occurrenceId, optionId }) => {
    const expectedGameId = campaign();
    let problem = "";
    setRefused(null);
    await enterSimulation();
    try {
      const now = await readGameData({ force: true });
      await mutateWorldState((latest) => {
        if (!expectedGameId || campaign() !== expectedGameId) { problem = CARD_PROBLEM_TEXTS.gone; return null; }
        const when = { player: now.country, date: now.gameDate, round: Number(now.round) || 0 }, theirs = latest?.schemes?.open?.some((one) => one.id === occurrenceId);
        const done = theirs ? chooseScheme(latest, { id: occurrenceId, option: optionId }, when) : chooseLifeCard(latest, { id: occurrenceId, option: optionId }, { ...when, ai: !aiOff() });
        problem = done.problem || "";
        return problem ? null : done.world;
      }, { expectedGameId });
    } catch (error) {
      problem = CARD_PROBLEM_TEXTS.cannot;
      console.error("Life cards: the choice could not be saved.", error);
    } finally {
      endSimulation();
    }
    if (problem) setRefused({ id: occurrenceId, problem });
  };
  return (
    <div data-life-cards="" className={compact || only ? undefined : "oh-ne-advisor"}>
      <NativeEventCards cards={cards} onChoose={onChoose} onDismiss={({ occurrenceId }) => dismissCard(campaign(), occurrenceId)} compact={compact} />
      {refused ? <p className="oh-ne-status oh-ne-refused" role="alert">{uiString(refused.problem)}</p> : null}
    </div>
  );
}
