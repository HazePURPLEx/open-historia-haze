/*! Open Historia — writing down what he does on the Space screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each press is a line of his own, entered in the history of changes with its Undo, and refused while a turn is being worked out (as power/useSaid.js).
// In Dev mode what he begins to build by it is finished with it.
import { useState } from "react";
import { devModeOn } from "../../runtime/devMode.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { undoRecordChange, withRecordChange } from "../../runtime/recordChanges.js";
import { withAllBuilt } from "../../runtime/space/age/allBuilt.js";
import { withHeldUp } from "../../runtime/space/age/tree.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { spaceSound } from "../../runtime/spaceSound.js";
import { sentToStar } from "./sentToStar.js";

export const SPACE_SOURCE = "You (Space)";
// `write(change, done)`: `change(world)` gives { world, problem }. `onUp`: something left the ground by it (not with `stay`: he has more to send).
export const useSpaceSaid = ({ player, date, round, onUp }) => {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const write = async (change, done, { stay = false } = {}) => {
    setBusy(true); setError("");
    try {
      assertNoTurnRunning({ kind: "space" });
      let problem = "", up = false, jumps = false;
      await mutateWorldState((now) => {
        const next = change(now), had = new Set((now.strikes || []).map((one) => one.id));
        problem = next.problem || "";
        up = (next.world.strikes || []).some((one) => !had.has(one.id));
        jumps = !problem && sentToStar(now, next.world, date);
        return next.world === now ? now : withRecordChange(now, devModeOn(next.world) ? withAllBuilt(next.world, date) : withHeldUp(now, next.world, player, date), { source: SPACE_SOURCE, date, round, player });
      });
      if (problem) setError(problem); else { done?.(); if (jumps) spaceSound().jump(); if (up && !stay) onUp?.(); }
    } catch (caught) { setError(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  // Taking one back, by its entry in the history (TakeBack.jsx).
  const back = async (id) => {
    setBusy(true); setError("");
    try {
      assertNoTurnRunning({ kind: "space" });
      let blocked = "";
      await mutateWorldState((now) => { const done = undoRecordChange(now, id); blocked = done.blocked || ""; return blocked ? null : done.world; }, { asItWas: true });
      if (blocked) setError(blocked);
    } catch (caught) { setError(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  return { busy, error, back, clear: () => setError(""), write };
};
