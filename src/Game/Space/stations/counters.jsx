/*! Open Historia — what he does at the counters of a station: jobs, the market, the workshop, the rooms, the bar, the yard © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same whether he walks up to them (StationWalk.jsx) or reads them on the card of a station that has no street (StationsHere.jsx). Each only shows and presses what the game's
// own sums do: jobs.js, buying.js, pilot.js, him.js. Nothing here asks an AI.
import React, { useState } from "react";
import { fortuneOf } from "../../../runtime/space/purse.js";
import { holdOf, holdRoom, holdUsed } from "../../../runtime/space/age/hold.js";
import { goodName, jobSaid, jobsTaken, withJobGiven } from "../../../runtime/space/age/jobs.js";
import { marketAt, mostOf, withBought, withSold } from "../../../runtime/space/age/buying.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { folkAboard, saysAboard } from "../../../runtime/space/age/stationFolk.js";
import { WhereYouAre } from "../Him.jsx";
import { JobBoard } from "../JobBoard.jsx";
import { moneySaid } from "../spaceView.js";
import { YourShip } from "../YourShip.jsx";

const loadsSaid = (many) => (many === 1 ? "1 load" : `${many} loads`);
const No = ({ said }) => (said.error ? <p role="alert" className="oh-space-no">{said.error}</p> : null);

// What his ship carries, and how much more goes in.
function Hold({ world, date }) {
  const all = holdOf(world), room = holdRoom(world); return <article>
    <small>In your ship</small>
    {all.map((one, n) => <div className="oh-space-line" key={`${one.key}:${one.job || ""}:${n}`}><span><span className="oh-station-good">{goodName(world, one.key, date)}</span>{one.job && <i>For a job</i>}</span><b>{loadsSaid(one.many)}</b></div>)}
    {!all.length && <p>It is empty.</p>}
    {Number.isFinite(room) && <div className="oh-space-line"><span>Room</span><b>{holdUsed(world)} of {holdUsed(world) + room} loads used</b></div>}
  </article>;
}

const MANY = [1, 5, 10];
function Market({ world, player, when, said, station }) {
  const { date } = when, [many, setMany] = useState(1), money = fortuneOf(world, player), rows = marketAt(world, station.id, date);
  return <>
    <article>
      <small>For sale here</small>
      {Number.isFinite(money) && money !== null && <div className="oh-space-line"><span>Your money</span><b>{moneySaid(money)}</b></div>}
      <div className="oh-space-line"><span>Loads at a time</span><div role="group" aria-label="Loads at a time">{MANY.map((n) => <button type="button" key={n} aria-pressed={many === n} onClick={() => setMany(n)}>{n}</button>)}</div></div>
      <ul className="oh-station-goods">{rows.map((one) => { const buys = Math.min(many, mostOf(world, player, one.price)), sells = Math.min(many, one.has); return <li key={one.key}>
        <b>{one.name}</b><span>{moneySaid(one.price)} a load{one.cheap && <em>Cheap here</em>}{one.dear && <em data-dear="">They pay well</em>}</span>
        <button type="button" disabled={said.busy || !buys} aria-label={`Buy ${loadsSaid(buys || many)} of ${one.name}`} onClick={() => void said.write((was) => withBought(was, player, { at: station.id, key: one.key, many: buys }, when))}>Buy {buys || many}</button>
        <button type="button" disabled={said.busy || !sells} aria-label={`Sell ${loadsSaid(sells || many)} of ${one.name}`} onClick={() => void said.write((was) => withSold(was, player, { at: station.id, key: one.key, many: sells }, when))}>Sell {sells || many}</button>
      </li>; })}</ul>
      <No said={said} />
    </article>
    <Hold world={world} date={date} />
  </>;
}

// The board, and first the loads he has brought here for somebody.
function Jobs(shared) {
  const { world, player, when, said, station } = shared, { date } = when, here = jobsTaken(world).filter((one) => one.goal.to === station.id && one.goal.key);
  return <>
    {here.length > 0 && <article><small>You brought it</small>{here.map((job) => <React.Fragment key={job.id}><h3>{jobSaid(world, job, date).title}</h3><button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withJobGiven(was, player, job.id, { date, at: station.id }))}>Hand it over, {moneySaid(job.pays.money)}</button></React.Fragment>)}</article>}
    <JobBoard at={station.id} {...{ world, player, when, said }} />
  </>;
}

// Who sits there, and what they have to say.
function Bar({ world, when, station, does }) {
  const { date } = when, said = new Set(), others = folkAboard(station, date, does).filter((one) => one.keeps !== "bar").slice(0, 5);
  // (No two of them say the same.)
  const lines = others.map((one) => { const line = [1, 2, 3, 4, 5].map((times) => saysAboard(world, station, one, date, times)).find((each) => !said.has(each)) || ""; said.add(line); return line; });
  return <article>
    <small>Who is about</small>
    <ul className="oh-station-folk">{others.map((one, n) => <li key={one.name}><b data-no-translate="">{one.name}</b><span>{one.who}</span>{lines[n] && <p>{lines[n]}</p>}</li>)}</ul>
  </article>;
}

// (The Shipyard page is his own: what is built there counts for all of his yards together.)
const Yard = ({ go, onFleets }) => <article>
  <small>Ships of your fleets</small>
  <p>What you order here is built at this yard.</p>
  <button type="button" className="oh-space-go" onClick={() => { onFleets?.(); go({ page: "fleets", pick: "yard" }); }}>Order ships</button>
</article>;

/** `what`: a counter of a station, some of stations.js DOES; `station`: its row; `does`: all that is done there; the rest is what the cards of the map of space are given (SpaceMap.jsx). */
export function Counter({ what, ...shared }) {
  const { world, when, said } = shared;
  if (what === "jobs") return <Jobs {...shared} />;
  if (what === "market") return <Market {...shared} />;
  if (what === "mend") return <><YourShip {...shared} form="workshop" /><Hold world={world} date={when.date} /></>;
  if (what === "bed") return himOn(world, when.date) ? <WhereYouAre world={world} when={when} said={said} /> : <article><p>There is a room for you whenever you come.</p></article>;
  if (what === "bar") return <Bar {...shared} />;
  if (what === "yard") return <Yard {...shared} />;
  return null;
}
