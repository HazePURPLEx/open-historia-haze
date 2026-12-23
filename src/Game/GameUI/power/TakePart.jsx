/*! Open Historia — taking a country, on the Power screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He demands it, with something behind him (runtime/takeover.js, races.js kind "rule"): what that is today, how steady the country is, and
// how they would answer, all before he presses. Nothing is lost by asking: if they hold out, he can ask again.
import React, { useState } from "react";
import { withThe } from "../../../runtime/hisOffice.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { canMarchOn } from "../../../runtime/hisPart.js";
import { takenByArmy } from "../../../runtime/leadersChanged.js";
import { raceFor, withStand } from "../../../runtime/races.js";
import { behindHim } from "../../../runtime/takeover.js";
import { openVotes, sharesOf } from "../../../runtime/votes.js";
import { useSaid } from "./useSaid.js";

const FRONTS = 5; // names to put in front of it
const taken = (world, country) => takenByArmy(world).includes(country) || (world?.votes || []).some((entry) => entry?.race?.kind === "rule" && entry.race.him && entry.race.country === country && entry.result?.side === entry.race.who);

// What is behind him, against how steady they are.
function Behind({ behind }) {
  return <>
    {behind.rows.map((one) => <div className="pol-line" key={one.key}><span>{one.name}{one.why.length > 0 && <em data-no-translate>{one.why.slice(0, 3).join(", ")}</em>}</span><b data-no-translate>{one.got}</b></div>)}
    <div className="pol-line oh-power-sum"><span>Behind you</span><b data-no-translate>{behind.sum}</b></div>
    <div className="pol-line"><span>How steady they are</span><b data-no-translate>{behind.steady}</b></div>
  </>;
}

export function TakePart({ world, place, when, player, round, leads, front, mine, names }) {
  const { date } = when, { busy, error, write } = useSaid({ player, date, round });
  const [open, setOpen] = useState(false), [who, setWho] = useState(""), [as, setAs] = useState("");
  const change = (name) => void write((now) => withStand(now, { for: "rule", country: place, front: name }, when));
  if (leads) return front || taken(world, place) ? <article className="ohc-card oh-stand">
    <small>Who fronts it</small>
    <p>{front ? <><span data-no-translate>{front}</span> <span>leads it in name. Every decision is yours.</span></> : "You do. Put somebody else in front, and every decision is still yours."}</p>
    <div className="oh-person-press">{front && <button type="button" disabled={busy} onClick={() => change(player)}>Lead it yourself</button>}{mine.filter((name) => name !== front).slice(0, FRONTS).map((name) => <button type="button" key={name} disabled={busy} data-no-translate onClick={() => change(name)}>{name}</button>)}</div>
    {error && <p className="oh-war-error" role="alert">{error}</p>}
  </article> : null;
  const made = openVotes(world, when).find((vote) => vote.race?.kind === "rule" && vote.country === place), row = { for: "rule", country: place, front: who, as };
  const { behind, answer, problem } = made ? { behind: behindHim(world, place, { date, player, as: made.race.as }) } : open ? raceFor(world, row, when) : {};
  const armed = Boolean(made) && behind.rows.some((one) => one.key === "guns" && one.got > 0) && canMarchOn(world).includes(place);
  const identities = (world?.character?.identities || []).map((one) => one.name).filter(Boolean);
  return <article className="ohc-card oh-stand">
    <small>Take it</small>
    {made ? <>
      <div className="pol-line"><span><b><span>You&apos;ve demanded</span> <span data-no-translate>{withThe(names(place))}</span></b><em data-no-translate>{sharesOf(made, world).map((side) => `${side.name} ${side.share.toFixed(1)}`).join(", ")}</em></span>
        <b><span data-no-translate>{formatGameDateReadable(made.date, "D MMM")}</span> <button type="button" className="oh-power-quiet" disabled={busy} onClick={() => void write((now) => withStand(now, { do: "withdraw", for: "rule" }, when))}>Call it off</button></b></div>
      <div className="oh-take"><Behind behind={behind} /></div>
      <p>Ahead on the day and it&apos;s yours. Bring more before then, or make them more afraid.{armed ? " " : ""}{armed && <span>If they hold out, you can ask again, or send your army in under Wars.</span>}</p>
    </> : <>
      <p>Vote or no vote. You demand it, with something behind you: people in the streets, robots, money they owe, things they need.</p>
      <div className="oh-person-press"><button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Not now" : "What have I got behind me?"}</button></div>
      {open && problem && <p>{problem}</p>}
      {open && behind && <form className="oh-take" onSubmit={(event) => { event.preventDefault(); void write((now) => withStand(now, row, when), () => setOpen(false)); }}>
        <Behind behind={behind} />
        <p><b>{answer.says}</b></p>
        <div className="oh-stand-ask">
          {mine.length > 0 && <label><span>Who fronts it</span><select value={who} onChange={(event) => setWho(event.target.value)}><option value="">You</option>{mine.map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>}
          {identities.length > 0 && <label><span>In whose name</span><select value={as} onChange={(event) => setAs(event.target.value)}><option value="">Your own</option>{identities.map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>}
        </div>
        <div className="oh-person-press"><button type="submit" data-strong="" disabled={busy}>Make the demand</button></div>
      </form>}
    </>}
    {error && <p className="oh-war-error" role="alert">{error}</p>}
  </article>;
}
