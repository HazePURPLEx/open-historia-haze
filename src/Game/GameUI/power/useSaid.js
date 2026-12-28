/*! Open Historia — writing down what he does on the Power screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each press there is a line of his own, entered in the history of changes with its Undo, and refused while a turn is being worked out.
import { useState } from "react";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";

// { busy, error, setError, write(change, done) }: `change(world)` gives { world, problem }, and `done` runs once it is saved.
export const useSaid = ({ player, date, round, source = "You (Power)" }) => {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const write = async (change, done) => {
    setBusy(true); setError("");
    try {
      assertNoTurnRunning();
      let problem = "";
      await mutateWorldState((now) => {
        const next = change(now);
        problem = next.problem || "";
        return next.world === now ? now : withRecordChange(now, next.world, { source, date, round, player });
      });
      if (problem) setError(problem); else done?.();
    } catch (caught) { setError(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  return { busy, error, setError, write };
};
