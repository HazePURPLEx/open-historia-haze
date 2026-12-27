/*! Open Historia — Plan's "Your word" © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he has said he will do for somebody and has still to do: his plans with them, and what is in his log for a day to come.
import React, { useMemo } from "react";
import { comingUp, promisedAhead } from "../../../runtime/comingUp.js";
import { notMetOnRecord } from "../../../runtime/phoneTexts.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { Names } from "./PlanName.jsx";
import { peopleOfPlan } from "./plan.js";

export function YourWord({ game }) {
  const world = useRuntimeState("world", (value) => value), rows = useMemo(() => promisedAhead(comingUp(world, game.gameDate, { player: game.country }), (name) => notMetOnRecord(world, name)), [world, game.gameDate, game.country]);
  return <section aria-label="Your word"><small>Your word</small>
    <div className="ohc-card">{rows.length === 0 ? <p>Nothing you've still to do for anybody. A plan with somebody comes here until it's done.</p>
      : rows.map((row, at) => <p key={`${row.date}${row.what}${at}`} className="pol-line oh-plan-word">
        {row.with ? <span><span>To</span> <Names names={peopleOfPlan(row)} /></span> : <span>You said</span>}
        <b><span data-no-translate>{row.what}</span><em data-no-translate>{[formatGameDateReadable(row.date, "D MMM"), row.more].filter(Boolean).join(", ")}</em></b>
      </p>)}</div>
  </section>;
}
