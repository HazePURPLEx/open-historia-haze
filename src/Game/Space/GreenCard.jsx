/*! Open Historia — making a world green: what stands where, what moves it, and what to do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same card beside the world from space (WorldPage.jsx) and beside a colony's ground (ColonyPage.jsx). Each of the four bars says what moves it, or
// what it is waiting for, with the way to it. Every figure is green.js's.
import React, { useEffect, useMemo, useState } from "react";
import { coloniesOf } from "../../runtime/space/age/colony.js";
import { fleetAt, fleetsOf, withOrder } from "../../runtime/space/age/fleets.js";
import { BARS, greenOn, withSeaName, WORLD_STAGES } from "../../runtime/space/age/green.js";
import { PLACES, placeSaid } from "../../runtime/space/places.js";
import { barSaid, SEA_NAMES, takesSaid, worksSaid } from "./greenSaid.js";
import { daySaid } from "./spaceView.js";
import { useWorldBars } from "./useWorldBars.js";
import "./green.css";

export function GreenCard({ place, world, player, when, said, onTree, onColony, onFleets, onAgain, playing }) {
  const { date } = when, now = useMemo(() => greenOn(world, place, date), [world, place, date]), [name, setName] = useState(null), { ground, builders } = now.works, here = coloniesOf(world, date).filter((one) => one.place === place), at = WORLD_STAGES.indexOf(now.stage), moving = now.pace.some(Boolean), write = (change, done) => void said.write(change, done);
  // Fleets of his with Builders in them that do something else.
  const free = fleetsOf(world).filter((one) => one.ships.builder && !(one.order?.do === "green" && one.order.to === place)), sent = fleetsOf(world).filter((one) => one.ships.builder && one.order?.do === "green" && one.order.to === place && fleetAt(world, one.id, date)?.state !== "port");
  const lifts = now.first.rain || at >= 2, names = SEA_NAMES[place] || [];
  return <>
    <article className="oh-green">
      <small>Making it green</small>
      <h3>{now.stage.name}</h3>
      {now.stage.gives && <p>{now.stage.gives}</p>}
      {now.lacks.world && now.next && <p className="oh-green-shut">Nothing can be done with {placeSaid(place)} until you find {now.lacks.world}. <button type="button" className="oh-win-quiet" onClick={() => onTree(now.lacks.world)}>See it</button></p>}
      <ul className="oh-green-bars">{BARS.map(([key, label], n) => { const { text, tech } = barSaid(now, n); return <li key={key} data-bar={key}>
        <div><b>{label}</b><span>{now.bars[n] < 1 ? "None yet" : `${Math.floor(now.bars[n])}%`}</span></div>
        <div className="oh-green-bar" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(now.bars[n])}><i style={{ width: `${now.bars[n]}%` }} />{now.next && now.next.needs[n] > now.bars[n] && <u style={{ left: `${now.next.needs[n]}%` }} />}</div>
        <p>{text}{tech && !now.lacks.world && <button type="button" className="oh-win-quiet" onClick={() => onTree(tech)}>See it</button>}</p>
      </li>; })}</ul>
      {now.next ? <p className="oh-green-next"><b>Next: {now.next.name.replace(/^A /, "a ").replace(/^([TFG])/, (one) => one.toLowerCase())}</b>{now.on ? <>, on <span data-no-translate="">{daySaid(now.on)}</span></> : ", when every bar gets to its mark"}. {now.next.gives}</p> : <p className="oh-green-next"><b>There is nothing more to do here.</b> Nobody needs a dome.</p>}
      {onAgain && at + (moving ? 1 : 0) > 0 && <button type="button" className="oh-win-quiet" disabled={playing} onClick={onAgain}>See it from the beginning</button>}
    </article>
    {!now.lacks.world && now.next && <article>
      <small>At work on it</small>
      <p>{worksSaid(ground, builders)}{sent.length > 0 && ` ${sent.length === 1 ? "One fleet is" : `${sent.length} fleets are`} on the way.`}</p>
      {free.map((one) => <button type="button" className="oh-win-row" key={one.id} disabled={said.busy} onClick={() => write((was) => withOrder(was, player, one.id, { do: "green", to: place }, when))}><span>Send <span data-no-translate="">{one.name}</span></span><em>{one.ships.builder === 1 ? "1 Builder" : `${one.ships.builder} Builders`}</em></button>)}
      {here.map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => onColony(one.id, "air")}><span>Build Air works in <span data-no-translate="">{one.name}</span></span></button>)}
      {!free.length && !sent.length && onFleets && <button type="button" className="oh-win-row" onClick={onFleets}><span>Build a fleet of Builders</span></button>}
      <p className="oh-space-under">Four times as many go twice as fast.</p>
    </article>}
    {lifts && <article>
      <small>The sea</small>
      <label className="oh-space-line"><span>Its name</span><input value={name ?? now.sea} maxLength={40} placeholder="Not named yet" onChange={(event) => setName(event.target.value)} /></label>
      {names.length > 0 && !now.sea && name === null && <div className="oh-green-names" role="group" aria-label="Names it could have">{names.map((one) => <button type="button" key={one} data-no-translate="" onClick={() => setName(one)}>{one}</button>)}</div>}
      {name !== null && name.trim() && name.trim() !== now.sea && <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => write((was) => withSeaName(was, place, name, when), () => setName(null))}>Call it that</button>}
      {now.first.rain && <p className="oh-space-under">The first rain fell on <span data-no-translate="">{daySaid(now.first.rain)}</span>.</p>}
    </article>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}
// The few words of it beside a planet.
function Few({ now, children }) {
  return <article className="oh-green">
    <small>Making it green</small><h3>{now.stage.name}</h3>
    <div className="oh-green-small" aria-hidden="true">{BARS.map(([key, label], n) => <span key={key} data-bar={key}><em>{label}</em><i className="oh-green-bar"><i style={{ width: `${now.bars[n]}%` }} /></i></span>)}</div>
    {now.next && now.on ? <p>{now.next.name.replace(/^A /, "A ")}, on <span data-no-translate="">{daySaid(now.on)}</span></p> : takesSaid(now) && <p>{takesSaid(now)}</p>}
    {children}
  </article>;
}
// Of a world he is looking at among the planets: the few words, and all of it once he asks. What he sees of it goes from how he last saw it to today.
// `near`: it stands there as it really is; `onBars`: the four numbers to draw.
export function GreenHere({ game, first, near, onBars, ...more }) {
  const { place, world, when } = more, [open, setOpen] = useState(first), { shown, playing, again, now } = useWorldBars(world, place, when.date, `${game}:${place}:space`, near);
  useEffect(() => { onBars?.(place, shown); }, [onBars, place, shown]);
  return open ? <><GreenCard {...more} playing={playing} onAgain={again} /><button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Show less of it</button></>
    : <Few now={now}><button type="button" className="oh-space-go" data-quiet={now.pace.some(Boolean) ? undefined : ""} onClick={() => setOpen(true)}>What it takes</button></Few>;
}
// Of a giant's moon, with the way to it.
export function GreenRow({ place, world, date, onOpen }) {
  const now = useMemo(() => greenOn(world, place, date), [world, place, date]);
  return <Few now={now}><button type="button" className="oh-space-go" data-quiet={now.pace.some(Boolean) ? undefined : ""} onClick={onOpen}>See {PLACES[place].lands} from space</button></Few>;
}
