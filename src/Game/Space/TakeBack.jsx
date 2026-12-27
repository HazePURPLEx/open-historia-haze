/*! Open Historia — the last thing he did in space, and taking it back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// At the foot of the card where he gave the order, for as long as it is the same day. It is the Undo of the history of changes (runtime/recordChanges.js), which
// stays as it was under You: this is only nearer. Nothing stands here where that history can't take it back, or once he has put it away.
import React, { useMemo, useState } from "react";
import { normalizeRecordChanges, undoPlanFor } from "../../runtime/recordChanges.js";
import { SPACE_SOURCE } from "./useSpaceSaid.js";

const lastOf = (recordChanges, date) => {
  const last = normalizeRecordChanges(recordChanges).findLast((one) => one.source === SPACE_SOURCE && !one.undone); if (!last || last.date !== date) return null;
  const { entries, blocked } = undoPlanFor({ recordChanges }, last.id); return blocked ? null : { id: last.id, says: last.notes.find((note) => !/: .* → /.test(note)) || last.notes[0], more: entries.length - 1 };
};
// (What he did, before a number that moved with it: "Fame: 0 → 7".)
export function TakeBack({ world, when, said }) {
  const last = useMemo(() => lastOf(world?.recordChanges, when.date), [world?.recordChanges, when.date]), [away, setAway] = useState("");
  if (!last || last.id === away) return null;
  return <div className="oh-space-back" role="status">
    <span>Your last order{last.says && <em data-no-translate="">{last.says}</em>}</span>
    <button type="button" className="oh-win-quiet" disabled={said.busy} title={last.more ? "What you did with the same records after it goes back too." : undefined} onClick={() => void said.back(last.id)}>{last.more ? `Take it back, and ${last.more} after it` : "Take it back"}</button>
    <button type="button" aria-label="Keep it" title="Keep it" onClick={() => setAway(last.id)}>×</button>
  </div>;
}
