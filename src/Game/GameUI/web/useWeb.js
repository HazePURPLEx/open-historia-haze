/*! Open Historia — a change of his to the Architect's web © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each goes through the record of changes, so that he can undo it, like any other change he makes by hand.
import { useState } from "react";
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";

const selectGame = (game) => ({ date: String(game?.gameDate ?? ""), player: String(game?.country ?? ""), round: Number(game?.round) || 0 });
// { world, date, player, round, busy, error, locked, write }. `write(change)`: `change` is the world as it is to { world, problem } (theWeb.js); a problem is said and nothing is kept.
export const useWeb = () => {
  const world = useRuntimeState("world", (value) => value), { date = "", player = "", round = 0 } = useRuntimeState("game", selectGame) || {}, [busy, setBusy] = useState(false), [error, setError] = useState("");
  const write = async (change) => {
    setBusy(true); setError("");
    let refused = "";
    try {
      assertNoTurnRunning();
      await mutateWorldState((now) => { const done = change(now, { date, player }); refused = done.problem || ""; return refused || done.world === now ? null : withRecordChange(now, done.world, { source: "You (Your web)", date, round, player }); });
    } catch (caught) { refused = String(caught?.message || caught); }
    setBusy(false); setError(refused);
    return !refused;
  };
  return { world, date, player, round, busy, error, setError, locked: inSharedGame(), write };
};
