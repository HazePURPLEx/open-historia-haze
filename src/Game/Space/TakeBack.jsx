/*! Open Historia — the last thing he did in space, and taking it back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// At the foot of the card where he gave the order, for as long as it is the same day. It is the Undo of the history of changes (runtime/recordChanges.js), which
// stays as it was under You: this is only nearer. Nothing stands here where that history can't take it back, or once he has put it away.
import React, { useMemo, useState } from "react";
import { lastOrder } from "./lastOrder.js";
import { Refused, useOwn } from "./ownSaid.jsx";
import { SPACE_SOURCE } from "./useSpaceSaid.js";

export function TakeBack({ world, when, said: every }) {
  const said = useOwn(every), last = useMemo(() => lastOrder(world?.recordChanges, when.date, SPACE_SOURCE), [world?.recordChanges, when.date]), [away, setAway] = useState("");
  if (!last || last.id === away) return null;
  return <div className="oh-space-back" role="status">
    <span>Your last order{last.says && <em data-no-translate="">{last.says}</em>}</span>
    <button type="button" className="oh-win-quiet" disabled={said.busy} title={last.more ? "What you did with the same records after it goes back too." : undefined} onClick={() => void said.back(last.id)}>{last.more ? `Take it back, and ${last.more} after it` : "Take it back"}</button>
    <button type="button" aria-label="Keep it" title="Keep it" onClick={() => setAway(last.id)}>×</button>
    <Refused said={said} />
  </div>;
}
