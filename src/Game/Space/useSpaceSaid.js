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
// `write(change, done)`: `change(world)` gives { world, problem, says }, `says` what came of it, for the history where nothing else tells it. (What leaves the ground by it never takes him off the map he is on: SpaceHost.jsx says when it is up.)
export const useSpaceSaid = ({ player, date, round }) => {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const write = async (change, done) => {
    setBusy(true); setError("");
    try {
      assertNoTurnRunning({ kind: "space" });
      let problem = "", jumps = false;
      await mutateWorldState((now) => {
        const next = change(now);
        problem = next.problem || "";
        jumps = !problem && sentToStar(now, next.world, date);
        return next.world === now ? now : withRecordChange(now, devModeOn(next.world) ? withAllBuilt(next.world, date) : withHeldUp(now, next.world, player, date), { source: SPACE_SOURCE, date, round, player, says: next.says });
      });
      if (problem) setError(problem); else { done?.(); if (jumps) spaceSound().jump(); }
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
