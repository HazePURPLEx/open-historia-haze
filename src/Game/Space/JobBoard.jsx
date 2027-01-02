/*! Open Historia — the board of a place, with the work there, and the jobs he has taken © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What hangs there is made of what is going on in the game (runtime/space/age/jobs.js). On the card of a colony, of the Earth, and of a world where others live; and in a station,
// where he walks up to it. Loads are taken aboard where they lie, so his ship has to be there; whom to hunt or save he can say yes to from anywhere.
import React, { useState } from "react";
import { diffGameDays } from "../../runtime/gameDates.js";
import { placeName } from "../../runtime/space/places.js";
import { hasBoard, goodName, JOB_KINDS, jobGoal, jobSaid, jobsAt, jobsTaken, withJobLeft, withJobTaken } from "../../runtime/space/age/jobs.js";
import { holdOf, withThrownOut } from "../../runtime/space/age/hold.js";
import { placesNow } from "../../runtime/space/age/law.js";
import { partyOf, YOU } from "../../runtime/space/age/parties.js";
import { fliesRound, flownShip } from "../../runtime/space/age/pilot.js";
import { pricesOn, withPricePaid } from "../../runtime/space/age/wanted.js";
import { creditSaid, daySaid } from "./spaceView.js";
import "./jobBoard.css";

const EARTH = "earth", kindSaid = (job) => (job.law ? `${JOB_KINDS[job.kind].name}, against the law` : JOB_KINDS[job.kind].name);
const daysSaid = (job, date) => { const days = Math.max(0, diffGameDays(date, job.until)); return days === 1 ? "1 day left." : `${days} days left.`; };
const worldOfPlace = (world, at, date) => (at === EARTH ? EARTH : placesNow(world, date).find(({ id }) => id === at)?.world || "");
// The boards to show on a card: of the colony or base he has opened, of the Earth, or of the places on that world, not of each of its lands (of his own only those with work that is found nowhere else).
export const boardsOn = (world, { colony, place, spot, level }, date) => { if (colony) return [colony]; if (level > 1 || !place || spot) return []; return place === "orbit" ? [EARTH] : placesNow(world, date).filter((one) => one.world === place && hasBoard(world, one.id) && (one.party !== YOU || jobsAt(world, one.id, date).some(({ at }) => at === one.id))).map(({ id }) => id); };

function Row({ job, world, date, children }) {
  const { title, says } = jobSaid(world, job, date);
  return <li><small data-law={job.law ? "" : undefined}>{kindSaid(job)}</small><b>{title}</b><strong>{creditSaid(job.pays.money)}</strong><p>{says} {daysSaid(job, date)}</p>{children}</li>;
}

// `at`: the id of a place, or "earth". `folded`: on a card with much else on it, only how many there are until he opens it. `named`: its row says whose it is.
export function JobBoard({ at, world, player, when, said, folded = false, named = false }) {
  const { date } = when, all = jobsAt(world, at, date), place = placesNow(world, date).find(({ id }) => id === at), owner = place && place.party !== YOU ? partyOf(world, place.party)?.name : "", there = fliesRound(world, date) === worldOfPlace(world, at, date), ship = flownShip(world);
  const [open, setOpen] = useState(!folded), shown = open || !all.length;
  // (On a world with more than one of them, each row of the card says whose it is.)
  return <article className="oh-jobs" data-form={named && place ? `jobs:${at}` : "jobs"}>
    <small>{named && place ? <span>Job board, <span data-no-translate="">{place.name}</span></span> : "Job board"}</small>
    {place && <h3><span data-no-translate="">{place.name}</span>{owner && <em data-no-translate="">{owner}</em>}</h3>}
    {!all.length && <p>No work here today. New jobs come on the first of the month.</p>}
    {!shown && <button type="button" className="oh-space-go" aria-expanded="false" onClick={() => setOpen(true)}>{all.length === 1 ? "See the job" : `See the ${all.length} jobs`}</button>}
    {shown && all.length > 0 && !ship && <p>You need a ship of your own to take one.</p>}
    {shown && all.length > 0 && <ul>{all.map((job) => <Row key={job.id} {...{ job, world, date }}>
      {ship && (job.goal.key && !(there && job.at === at) ? <p className="oh-space-under">The loads are here. Fly here to take them aboard.</p>
        : <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withJobTaken(was, job.id, { date, at }))}>Take it</button>)}
    </Row>)}</ul>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}

// Those he has taken: where to, how long, and the way there.
export function YourJobs({ world, when, said, map }) {
  const { date } = when, all = jobsTaken(world).filter((one) => one.by === YOU); if (!all.length) return null; const now = fliesRound(world, date);
  return <article className="oh-jobs" data-form="your-jobs">
    <small>Jobs you took</small>
    <ul>{all.map((job) => { const goal = jobGoal(world, job, date), has = holdOf(world).filter((one) => one.job === job.id).reduce((sum, { many }) => sum + many, 0), name = goal.world === EARTH ? "the Earth" : placeName(goal.world); return <Row key={job.id} {...{ job, world, date }}>
      {job.goal.key && <p className="oh-space-under">{has === 1 ? "1 load is in your ship." : `${has} loads are in your ship.`}</p>}
      {map && goal.world && now && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => map.fly(goal.world === now ? null : { place: goal.world, name, to: "", spot: null })}>{goal.world === now ? "Fly it now" : <>Fly to <span data-no-translate="">{name}</span></>}</button>}
      <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withJobLeft(was, job.id, date))}>Give it back</button>
    </Row>; })}</ul>
  </article>;
}

// Prices on his own head: who put it there and why, what it means, and paying it from wherever he is.
const WHY = { found: "Their police found loads they were looking for in your ship.", caught: "Their patrol caught you smuggling.", raid: "You brought down a ship of theirs.", crime: "It is for what you did in their city.", escaped: "You escaped from their prison." };
export function PricesOnYou({ world, player, when, said }) {
  const { date } = when, all = pricesOn(world, date); if (!all.length) return null;
  return <article className="oh-jobs" data-form="prices">
    <small>A price on your head</small>
    <ul>{all.map((one) => <li key={one.id}>
      <b data-no-translate="">{partyOf(world, one.from)?.name}</b><strong>{creditSaid(one.pays.money)}</strong>
      <p>{WHY[one.why.what]} {one.stays ? "It stays for good: they take no money for it, and nobody who keeps a law lets you into their stations." : one.wide ? "Nobody who keeps a law lets you into their stations till it is paid." : "Their stations won't let you in till it is paid."}</p>
      {one.until < "9999" && <p>They forget it on <span data-no-translate="">{daySaid(one.until)}</span>.</p>}
      {!one.stays && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withPricePaid(was, player, one.from, when), undefined, { stay: true })}>Pay it, {creditSaid(one.pays.money)}</button>}
    </li>)}</ul>
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}

// What lies in his ship and is for no job: he can throw it out, which nobody pays him for.
export function LoadsAboard({ world, when, said }) {
  const all = holdOf(world).filter(({ job }) => !job); if (!all.length) return null;
  return <article className="oh-jobs" data-form="loads">
    <small>Loads in your ship</small>
    <ul>{all.map((one) => <li key={`${one.key}:${one.from || ""}:${one.hot || ""}`}>
      <b className="oh-jobs-good">{goodName(world, one.key, when.date)}</b><strong>{one.many === 1 ? "1 load" : `${one.many} loads`}</strong>
      {one.hot && <p>Stolen from <span data-no-translate="">{one.hot === YOU ? "your own people" : partyOf(world, one.hot)?.name}</span>.</p>}
      <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withThrownOut(was, one), undefined, { stay: true })}>Throw it out</button>
    </li>)}</ul>
  </article>;
}
