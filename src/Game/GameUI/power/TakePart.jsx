/*! Open Historia — taking a country, on the Power screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He demands it, with something behind him (runtime/takeover.js, races.js kind "rule"): what that is today, how steady the country is, and
// how they would answer, all before he presses. Nothing is lost by asking: if they hold out, he can ask again.
import React, { useState } from "react";
import { withThe } from "../../../runtime/hisOffice.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { raceFor, withStand } from "../../../runtime/races.js";
import { openVotes, sharesOf } from "../../../runtime/votes.js";
import { useSaid } from "./useSaid.js";

export function TakePart({ world, place, when, player, round, leads, front, mine, names }) {
  const { date } = when, { busy, error, write } = useSaid({ player, date, round });
  const [open, setOpen] = useState(false), [who, setWho] = useState(""), [as, setAs] = useState("");
  if (leads) return front ? <article className="ohc-card"><small>Who fronts it</small><p><span data-no-translate>{front}</span> <span>leads it in name. Every decision is yours.</span></p></article> : null;
  const made = openVotes(world, when).find((vote) => vote.race?.kind === "rule" && vote.country === place), row = { for: "rule", country: place, front: who, as };
  const { behind, answer, problem } = made || open ? raceFor(world, made ? { ...row, as: made.race.as } : row, when) : {};
  const identities = (world?.character?.identities || []).map((one) => one.name).filter(Boolean);
  return <article className="ohc-card oh-stand">
    <small>Take it</small>
    {made ? <>
      <div className="pol-line"><span><b><span>You&apos;ve demanded</span> <span data-no-translate>{withThe(names(place))}</span></b><em data-no-translate>{sharesOf(made, world).map((side) => `${side.name} ${side.share.toFixed(1)}`).join(", ")}</em></span>
        <b><span data-no-translate>{formatGameDateReadable(made.date, "D MMM")}</span> <button type="button" className="oh-power-quiet" disabled={busy} onClick={() => void write((now) => withStand(now, { do: "withdraw", for: "rule" }, when))}>Call it off</button></b></div>
      <p>Ahead on the day and it&apos;s yours. Bring more before then, or make them more afraid.</p>
    </> : <>
      <p>Vote or no vote. You demand it, with something behind you: people in the streets, robots, money they owe, things they need.</p>
      <div className="oh-person-press"><button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Not now" : "What have I got behind me?"}</button></div>
      {open && problem && <p>{problem}</p>}
      {open && behind && <div className="oh-take">
        {behind.rows.map((one) => <div className="pol-line" key={one.key}><span>{one.name}{one.why.length > 0 && <em data-no-translate>{one.why.slice(0, 3).join(", ")}</em>}</span><b data-no-translate>{one.got}</b></div>)}
        <div className="pol-line oh-power-sum"><span>Behind you</span><b data-no-translate>{behind.sum}</b></div>
        <div className="pol-line"><span>How steady they are</span><b data-no-translate>{behind.steady}</b></div>
        <p><b>{answer.says}</b></p>
        <div className="oh-stand-ask">
          {mine.length > 0 && <label><span>Who fronts it</span><select value={who} onChange={(event) => setWho(event.target.value)}><option value="">You</option>{mine.map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>}
          {identities.length > 0 && <label><span>In whose name</span><select value={as} onChange={(event) => setAs(event.target.value)}><option value="">Your own</option>{identities.map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>}
        </div>
        <div className="oh-person-press"><button type="button" data-strong="" disabled={busy} onClick={() => void write((now) => withStand(now, row, when), () => setOpen(false))}>Make the demand</button></div>
      </div>}
    </>}
    {error && <p className="oh-war-error" role="alert">{error}</p>}
  </article>;
}
