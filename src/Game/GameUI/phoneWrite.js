/*! Open Historia — a change made from his phone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What an app of his phone changes (phoneCalendar.jsx, phoneBank.jsx, phoneGifts.jsx): never while a turn is being worked
// out nor in a shared game, and told in the history of changes as his own, so it can be undone there.
import { useState } from "react";
import { mutateWorldState, readGameData } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";

// `change(world, { player, date, round })` gives the world as it is to be, or a { problem } to be told.
export const writeFromPhone = async (change) => {
  if (inSharedGame()) throw new Error("The host keeps this in a shared game.");
  assertNoTurnRunning();
  const game = await readGameData({ force: true });
  const at = { player: String(game?.country ?? ""), date: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 };
  let problem = "";
  await mutateWorldState((world) => {
    const next = change(world, at);
    if (next?.problem) { problem = next.problem; return null; }
    return next ? withRecordChange(world, next, { source: "You (Phone)", ...at }) : null;
  });
  if (problem) throw new Error(problem);
};
// The same for a screen: { busy, error, write } where write says whether it was done.
export const usePhoneWrite = () => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      await writeFromPhone(change);
      return true;
    } catch (failure) {
      setError(String(failure?.message || failure));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, write };
};
