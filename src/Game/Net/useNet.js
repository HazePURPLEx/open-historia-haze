/*! Open Historia — a press on the Net, written down © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each goes through the record of changes, so that he can undo it, and none while a skip is being worked out.
import { useCallback, useState } from "react";
import { mutateWorldState } from "../../runtime/gameState.js";
import { normalizeRecordChanges, undoPlanFor, undoRecordChange, withRecordChange } from "../../runtime/recordChanges.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";

export const NET_SOURCE = "You (The Net)";
const selectWorld = (world) => world, selectDate = (game) => String(game?.gameDate ?? "").slice(0, 10), selectPlayer = (game) => String(game?.country ?? ""), selectRound = (game) => Number(game?.round) || 0;
// The last thing he did there today that can still be taken back: { id, notes, later }, `later` how many other changes would go with it; or null.
export const lastPress = (world, date) => {
  const last = normalizeRecordChanges(world?.recordChanges).findLast((entry) => entry.source === NET_SOURCE && entry.date === date && !entry.undone);
  if (!last) return null;
  const plan = undoPlanFor(world, last.id);
  return plan.blocked ? null : { id: last.id, notes: last.notes, later: plan.entries.length - 1 };
};
// { world, date, player, round, busy, error, write, undo }. `write(change)`: `change(world, { date, player })` gives { world, problem }
// (runtime/net/). A problem is said and nothing is kept. Both give whether it was done.
export const useNet = () => {
  const world = useRuntimeState("world", selectWorld), date = useRuntimeState("game", selectDate) || "", player = useRuntimeState("game", selectPlayer) || "", round = useRuntimeState("game", selectRound) || 0;
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const save = useCallback(async (change, options) => {
    let problem = "";
    setBusy(true); setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((now) => { const done = change(now); problem = done.problem || ""; return problem || done.world === now ? null : done.world; }, options);
    } catch (caught) { problem = String(caught?.message || caught); }
    setBusy(false); setError(problem);
    return !problem;
  }, []);
  const write = useCallback((change) => save((now) => { const done = change(now, { date, player }); return done.problem || done.world === now ? done : { world: withRecordChange(now, done.world, { source: NET_SOURCE, date, round, player }) }; }), [save, date, player, round]);
  const undo = useCallback((id) => save((now) => { const done = undoRecordChange(now, id); return done.blocked ? { problem: done.blocked } : { world: done.world }; }, { asItWas: true }), [save]);
  return { world, date, player, round, busy, error, write, undo };
};
