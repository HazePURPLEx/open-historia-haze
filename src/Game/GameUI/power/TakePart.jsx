/*! Open Historia — taking a country, on the Power screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He demands it, with something behind him (runtime/takeover.js, races.js kind "rule"): what that is today, how steady the country is, and
// how they would answer, all before he presses. He may say what follows if they refuse: it is worth as much as what it rests on and as his word,
// and it is what holds them off him (runtime/standoff.js).
import React, { useState } from "react";
import { normalizeCircle, worksForHim } from "../../../runtime/circle.js";
import { doorsBehind, OTHERS } from "../../../runtime/fromBehind.js";
import { withThe } from "../../../runtime/hisOffice.js";
import { addGameDays, formatGameDateReadable } from "../../../runtime/gameDates.js";
import { canMarchOn } from "../../../runtime/hisPart.js";
import { armyOf } from "../../../runtime/warForces.js";
import { frontedFor, leaderOf, takenByArmy } from "../../../runtime/leadersChanged.js";
import { raceFor, takeFromBehind, withStand } from "../../../runtime/races.js";
import { behindRace, heldNow, howNow, lawyerOf, threatOpen } from "../../../runtime/standoff.js";
import { answerOf, THREATS, TO_DO_IT } from "../../../runtime/takeover.js";
import { DOORS } from "../../../runtime/theWeb.js";
import { holdOf } from "../../../runtime/theHouse.js";
import { openVotes, sharesOf } from "../../../runtime/votes.js";
import { useSaid } from "./useSaid.js";

const FRONTS = 5; // names to put in front of it
// What he says follows if they refuse, of what he has something for.
function OrElse({ can, value, onChange }) {
  return <label><span>Or else</span><select value={value} onChange={(event) => onChange(event.target.value)}><option value="">Nothing. Just the demand</option>{can.map((key) => <option key={key} value={key}>{THREATS[key].name}</option>)}</select></label>;
}
// Who gets him out when the police have him: one of his own people, or an ordinary one.
function Lawyer({ world, busy, onChange }) {
  const people = normalizeCircle(world?.circle).people.filter((one) => worksForHim(one) && one.status === "active").map((one) => one.name);
  return <label><span>Your lawyer</span><select value={lawyerOf(world)} disabled={busy} onChange={(event) => onChange(event.target.value)}><option value="">An ordinary one</option>{people.map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>;
}
// What they have done to him for it so far.
const Hits = ({ hits }) => (hits?.length ? <div className="oh-take-hits">{hits.map((one) => <p key={one.date}><b data-no-translate>{formatGameDateReadable(one.date, "D MMM")}</b> {one.on === "him" ? <span>{one.lost ? "There was a warrant out for you, and it's lost" : one.warrant ? "There's a warrant out for you" : "The police came for you"}</span> : <span data-no-translate>{one.what}</span>}</p>)}</div> : null);
const taken = (world, country) => takenByArmy(world).includes(country) || (world?.votes || []).some((entry) => entry?.race?.kind === "rule" && entry.race.him && entry.race.country === country && entry.result?.side === entry.race.who);

// What is behind him, against how steady they are.
function Behind({ behind }) {
  return <>
    {behind.rows.map((row) => ({ ...row, why: [...(row.above || []), ...row.why] })).map((one) => <div className="pol-line" key={one.key}><span>{one.name}{one.why.length > 0 && <em data-no-translate>{(one.key === "doors" ? one.why : one.why.slice(0, 3)).join(", ")}</em>}</span><b data-no-translate>{one.got}</b></div>)}
    <div className="pol-line oh-power-sum"><span>Behind you</span><b data-no-translate>{behind.sum}</b></div>
    <div className="pol-line"><span>What it takes<em><span>How steady they are:</span> <span data-no-translate>{behind.steady}</span></em></span><b data-no-translate>{behind.takes}</b></div>
  </>;
}

// His without a word: politics and five more doors open to him all over it (runtime/fromBehind.js). Whoever leads it stays in front, or somebody of his.
function FromBehind({ world, place, when, mine, busy, write }) {
  const [front, setFront] = useState(""), { doors, politics, others, ready } = doorsBehind(world, place, { house: holdOf(world, place, when).his }), leader = leaderOf(world, place).name;
  if (!doors.length) return null;
  return <div className="oh-take-said">
    <p><b>From behind</b> {ready ? <span>Your women have the doors that run it. Whoever leads it does as you say, and nobody knows.</span> : <span>Politics and five more doors open all over the country, and it&apos;s yours without a word.</span>}</p>
    <div className="pol-line"><span>Open to you<em data-no-translate>{doors.map((door) => DOORS[door]).join(", ")}</em></span><b data-no-translate>{`${Number(politics) + Math.min(OTHERS, others)} / ${OTHERS + 1}`}</b></div>
    {!ready && !politics && others >= OTHERS && <p>It takes politics as well.</p>}
    {ready && <><div className="oh-stand-ask oh-take"><label><span>Who fronts it</span><select value={front} onChange={(event) => setFront(event.target.value)}>{leader ? <option value="" data-no-translate="">{leader}</option> : <option value="">Choose one</option>}{mine.filter((name) => name !== leader).map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label></div>
      <div className="oh-person-press"><button type="button" data-strong="" disabled={busy || !(front || leader)} onClick={() => void write((now) => takeFromBehind(now, { country: place, front }, when))}>Take it from behind</button></div></>}
  </div>;
}

export function TakePart({ world, place, when, player, round, leads, front, masked, mine, names }) {
  const { date } = when, { busy, error, write } = useSaid({ player, date, round });
  const [who, setWho] = useState(""), [as, setAs] = useState(""), [threat, setThreat] = useState("");
  const change = (name) => void write((now) => withStand(now, { for: "rule", country: place, front: name }, when));
  const secret = leads && frontedFor(world).some((one) => one.behind && one.country === place);
  if (leads) return front || taken(world, place) ? <article className="ohc-card oh-stand">
    <small>Who fronts it</small>
    <p>{masked ? <><span>You do, as</span> <span data-no-translate>{front}</span><span>, and nobody there knows it&apos;s you.</span></> : front ? <><span data-no-translate>{front}</span> <span>{secret ? "leads it in name. Every decision is yours, and nobody knows." : "leads it in name. Every decision is yours."}</span></> : "You do. Put somebody else in front, and every decision is still yours."}</p>
    <div className="oh-person-press">{front && <button type="button" disabled={busy} onClick={() => change(player)}>{masked ? "Show them who you are" : "Lead it yourself"}</button>}{mine.filter((name) => name !== front).slice(0, FRONTS).map((name) => <button type="button" key={name} disabled={busy} data-no-translate onClick={() => change(name)}>{name}</button>)}</div>
    {error && <p className="oh-war-error" role="alert">{error}</p>}
  </article> : <article className="ohc-card"><small>Take it</small><p>It&apos;s yours already.</p></article>;
  const made = openVotes(world, when).find((vote) => vote.race?.kind === "rule" && vote.country === place), row = { for: "rule", country: place, front: who, as, threat };
  const { behind, answer, problem } = made ? { behind: behindRace(world, made.race, date) } : raceFor(world, row, when);
  const armed = Boolean(made) && behind.rows.some((one) => one.key === "guns" && one.got > 0) && canMarchOn(world).includes(place) && !armyOf(world, place).nuclear, how = made ? howNow(world, made.id, date, when.beats) : "", now = how && answerOf({ how }).now;
  // (What he threatened, still to be done: of the one that stands, or of one they refused not long ago.)
  const held = heldNow(world, date), lawyer = <div className="oh-stand-ask oh-take"><Lawyer world={world} busy={busy} onChange={(name) => void write((then) => withStand(then, { do: "lawyer", who: name }, when))} /></div>;
  const said = threatOpen(world, place, date), act = said && <div className="oh-person-press"><button type="button" data-strong="" disabled={busy} onClick={() => void write((then) => withStand(then, { do: "act", for: "rule", country: place }, when))}>{THREATS[said.race.threat].act}</button></div>;
  const identities = (world?.character?.identities || []).map((one) => one.name).filter(Boolean);
  return <article className="ohc-card oh-stand">
    <small>Take it</small>
    {held && <div className="oh-take-said"><p><b>The police have you.</b> <span>Your lawyer has you out on</span> <span data-no-translate>{formatGameDateReadable(held.until, "D MMM")}</span>. <span>One of your own is quicker than an ordinary one, and so is a crowd outside.</span></p>{lawyer}</div>}
    <FromBehind world={world} place={place} when={when} mine={mine} busy={busy} write={write} />
    {made ? <>
      <div className="pol-line"><span><b><span>You&apos;ve demanded</span> <span data-no-translate>{withThe(names(place))}</span></b><em data-no-translate>{sharesOf(made, world).map((side) => `${side.name} ${side.share.toFixed(1)}`).join(", ")}</em></span>
        <b><span data-no-translate>{formatGameDateReadable(made.date, "D MMM")}</span> <button type="button" className="oh-win-quiet" disabled={busy} onClick={() => void write((now) => withStand(now, { do: "withdraw", for: "rule", country: place }, when))}>Call it off</button></b></div>
      <p><b>{now}</b></p>
      <Hits hits={made.race.hits} />
      {!held && (how === "fights" || how === "wavers") && lawyer}
      <div className="oh-take"><Behind behind={behind} /></div>
      {made.race.done ? <p><span>You did what you said.</span> <span>{THREATS[made.race.threat].done}</span></p> : made.race.threat ? <><p><span>You said what follows if they refuse.</span> <span>{THREATS[made.race.threat].name}</span>. <span>Do it now and they feel it, but it won&apos;t hold them off you any more.</span></p>{act}</>
        : behind.can.length > 0 && <div className="oh-stand-ask oh-take"><OrElse can={behind.can} value="" onChange={(key) => key && void write((then) => withStand(then, { for: "rule", country: place, threat: key }, when))} /></div>}
      {how !== "gives" && <p>Ahead on the day and it&apos;s yours. Bring more before then, or make them more afraid.{armed ? " " : ""}{armed && <span>If they hold out, you can ask again, or send your army in under Wars.</span>}</p>}
    </> : <>
      {said && <div className="oh-take-said"><p><b>They refused, and you said what would follow.</b> <span>{THREATS[said.race.threat].name}</span>. <span>Do it by</span> <span data-no-translate>{formatGameDateReadable(addGameDays(said.result.date, TO_DO_IT), "D MMM")}</span><span>, or next time they&apos;ll think you&apos;re bluffing.</span></p>{act}</div>}
      <p>Vote or no vote. You demand it, with something behind you: people in the streets, robots, money they owe, things they need.</p>
      {problem && <p>{problem}</p>}
      {behind && <form className="oh-take" onSubmit={(event) => { event.preventDefault(); void write((now) => withStand(now, row, when)); }}>
        <Behind behind={behind} />
        <p><b>{answer.says}</b></p>
        <div className="oh-stand-ask">
          {behind.can.length > 0 && <OrElse can={behind.can} value={threat} onChange={setThreat} />}
          {mine.length > 0 && <label><span>Who fronts it</span><select value={who} onChange={(event) => setWho(event.target.value)}><option value="">You</option>{mine.map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>}
          {identities.length > 0 && <label><span>In whose name</span><select value={as} onChange={(event) => setAs(event.target.value)}><option value="">Your own</option>{identities.map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>}
        </div>
        <div className="oh-person-press"><button type="submit" data-strong="" disabled={busy}>Make the demand</button></div>
      </form>}
    </>}
    {error && <p className="oh-war-error" role="alert">{error}</p>}
  </article>;
}
