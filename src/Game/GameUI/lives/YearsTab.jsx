/*! Open Historia — the years to come, as he remembers them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we also need to improve the whole time travel aspect" (HazePURPLEx, 2026-12-24 03:48). He has lived these years once: what the calendar has
// ahead is what he remembers, and every line of it is something to use. Below, where the world has already left what he knew. For him alone:
// a time skip is never told that anybody remembers another way (regions/his/historyChanged.js).
import React, { useMemo, useState } from "react";
import { futureKnowledgeOf } from "../../../runtime/foresight.js";
import { getActiveWorldDirection } from "../../../runtime/gameFeatures.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { changedSoFar, wordsFor, yearsAhead } from "../../../runtime/lives.js";
import { polityDisplayName } from "../../../runtime/polityNames.js";
import { HISTORY_WORDS, historyWord } from "../../../runtime/regions/his/historyChanged.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { draftAction } from "../plan/plan.js";
import { Link } from "../window/Link.jsx";
import "./lives.css";

const FEW = 12, dateOf = (game) => String(game?.gameDate ?? "");
export function YearsTab() {
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", dateOf) || "", [shown, setShown] = useState(FEW), [open, setOpen] = useState("");
  const all = useMemo(() => yearsAhead(world, getActiveWorldDirection()?.scriptedEvents || [], { date, days: 366 * 12 }), [world, date]);
  const moved = useMemo(() => changedSoFar(world, { date }), [world, date]), { year } = futureKnowledgeOf(world, { now: date });
  const day = (on) => formatGameDateReadable(on, "D MMM YYYY");
  return <div className="oh-life" data-life="years">
    <section className="ohc-card" aria-label="What's coming"><small>What's coming</small>
      <p>{year ? <><span>You came back from</span> <b data-no-translate>{year}</b><span>, and you have lived these years once. They happen as you remember unless something of yours has changed them.</span></> : "You know how these years go. They happen as you remember unless something of yours has changed them."}</p>
      {all.length === 0 ? <p>Nothing you remember is ahead of you in this world's calendar.</p> : <div className="oh-years">{all.slice(0, shown).map((beat) => <div key={beat.id}>
        <time><b data-no-translate>{day(beat.date)}</b><em>{beat.days === 1 ? "tomorrow" : beat.days < 60 ? `in ${beat.days} days` : beat.days < 700 ? `in ${Math.round(beat.days / 30.4)} months` : `in ${Math.round(beat.days / 365.25)} years`}</em></time>
        <div><button type="button" className="oh-years-title" aria-expanded={open === beat.id} onClick={() => setOpen((was) => (was === beat.id ? "" : beat.id))} data-no-translate>{beat.title}</button>{open === beat.id && <p data-no-translate>{beat.text}</p>}</div>
        <span>{beat.vote && <Link to={{ kind: "vote", id: beat.vote }}>The vote</Link>}{!inSharedGame() && <button type="button" className="oh-win-quiet" onClick={() => draftAction(wordsFor(beat, day(beat.date)))}>Use it</button>}</span>
      </div>)}</div>}
      {all.length > shown && <button type="button" className="oh-win-quiet" onClick={() => setShown((was) => was + FEW)}>{`Further ahead (${all.length - shown})`}</button>}
    </section>
    <section className="ohc-card" aria-label="What you've changed"><small>What you've changed</small>
      {moved.length === 0 ? <p>Nothing yet. Every vote and every leader so far is the one you remember.</p>
        : moved.slice(0, 20).map((row) => <p key={row.country} className="pol-line"><span><Link to={{ kind: "place", name: row.country }}>{polityDisplayName(row.country)}</Link></span><b>{historyWord(Math.max(HISTORY_WORDS[0][0], row.value))}<em data-no-translate>{row.why.join("; ")}</em></b></p>)}
    </section>
  </div>;
}
