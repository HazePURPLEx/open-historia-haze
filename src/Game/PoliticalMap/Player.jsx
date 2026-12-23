/*! Open Historia — watching days go by on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A war he can watch, the days since the game began on a slider, and a vote counted region by region (docs/integration/the-map).
// All of it has happened already: playing it twice, or never, changes nothing.
import React from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { SIDES } from "./paint.js";

const percent = (value) => `${value.toFixed(1)}%`;

// `watch`: { kind: "war", "back" or "vote", at, last, playing }. `date`: of a day; `count`: a vote's { name, row, sides }.
export function Player({ watch: { kind, at, last, playing }, date = "", count = null, bar = null, onPlay, onGo, onClose }) {
  const over = at >= last;
  return <div className="oh-flat-player" data-kind={kind} ref={bar}>
    <div className="oh-flat-player-row">
      <button type="button" onClick={onPlay}>{playing && !over ? "Pause" : over && kind !== "back" ? "Again" : "Play"}</button>
      {kind !== "vote" && <input type="range" min={0} max={last} value={at} onChange={(event) => onGo(Number(event.target.value))} aria-label="Day" aria-valuetext={date ? formatGameDateReadable(date) : undefined} />}
      {kind === "vote" && <b data-no-translate>{count.name}</b>}
      {!over && <button type="button" onClick={() => onGo(last)}>To the end</button>}
      <button type="button" aria-label="Stop watching" className="oh-flat-player-close" onClick={onClose}>✕</button>
    </div>
    {kind !== "vote" && <b className="oh-flat-player-date" data-no-translate>{formatGameDateReadable(date)}</b>}
    {count?.row && <div className="oh-flat-count" aria-live="polite">
      <span className="oh-flat-count-bar" aria-hidden="true">{count.row.soFar.slice(0, 2).map((side, n) => <i key={side.name} style={{ background: SIDES[n], width: `${side.share}%` }} />)}</span>
      <span className="oh-flat-count-sides" data-no-translate>{count.row.soFar.slice(0, 2).map((side) => <span key={side.name}>{side.name} <b>{percent(side.share)}</b></span>)}</span>
      <span><span data-no-translate>{count.row.counted}%</span> <span>counted</span>{count.latest && <>. <span data-no-translate>{count.latest}</span></>}{count.won && <>. <b data-no-translate>{count.won}</b> <span>wins</span></>}</span>
    </div>}
  </div>;
}
