/*! Open Historia — what he last did on the Net, and taking it back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useMemo } from "react";
import { lastPress } from "./useNet.js";

// `net`: what useNet gives. Nothing where there is nothing to take back.
export function LastPress({ net }) {
  const { world, date, busy, undo } = net, last = useMemo(() => lastPress(world, date), [world, date]);
  if (!last) return null;
  return <div className="oh-net-last">
    <p data-no-translate>{last.notes.join(". ")}.</p>
    <button type="button" disabled={busy} onClick={() => void undo(last.id)}>{last.later ? `Undo (and ${last.later} later)` : "Undo"}</button>
  </div>;
}
