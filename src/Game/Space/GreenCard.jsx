/*! Open Historia — making a world green: what stands where, what moves it, and what to do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the card of a world (WorldCard.jsx) and on that of a colony of his there (ColonyCard.jsx). Each of the four bars says what moves it, or
// what it is waiting for, with the way to it. Every figure is green.js's.
import React, { useMemo, useState } from "react";
import { coloniesOf } from "../../runtime/space/age/colony.js";
import { fleetAt, fleetsOf, withOrder } from "../../runtime/space/age/fleets.js";
import { asFound, BARS, canGreen, greenOn, withSeaName, WORLD_STAGES } from "../../runtime/space/age/green.js";
import { leftWith } from "../../runtime/space/age/theirs.js";
import { placeSaid } from "../../runtime/space/places.js";
import { Seeds } from "./Wares.jsx";
import { barSaid, SEA_NAMES, takesSaid, worksSaid } from "./greenSaid.js";
import { daySaid } from "./spaceView.js";
import "./green.css";

export function GreenCard({ place, world, player, when, said, go, map, onTree }) {
  const { date } = when, now = useMemo(() => greenOn(world, place, date), [world, place, date]), [name, setName] = useState(null), { ground, builders } = now.works, here = coloniesOf(world, date).filter((one) => one.place === place && !leftWith(world, one.id)), at = WORLD_STAGES.indexOf(now.stage), moving = now.pace.some(Boolean), write = (change, done) => void said.write(change, done);
  // Fleets of his with Builders in them that do something else.
  const free = fleetsOf(world).filter((one) => one.ships.builder && !(one.order?.do === "green" && one.order.to === place)), sent = fleetsOf(world).filter((one) => one.ships.builder && one.order?.do === "green" && one.order.to === place && fleetAt(world, one.id, date)?.state !== "port");
  const lifts = now.first.rain || at >= 2, names = SEA_NAMES[place] || [];
  return <>
    <article className="oh-green">
      <small>Making it green</small>
      <h3>{stageSaid(place, now.stage)}</h3>
      {now.stage.gives && <p>{now.stage.gives}</p>}
      {now.lacks.world && now.next && <p className="oh-green-shut">Nothing can be done with {placeSaid(place)} until you find {now.lacks.world}. <button type="button" className="oh-win-quiet" onClick={() => onTree(now.lacks.world)}>See it</button></p>}
      <ul className="oh-green-bars">{BARS.map(([key, label], n) => { const { text, tech } = barSaid(now, n); return <li key={key} data-bar={key}>
        <div><b>{label}</b><span>{now.bars[n] < 1 ? "None yet" : `${Math.floor(now.bars[n])}%`}</span></div>
        <div className="oh-green-bar" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(now.bars[n])}><i style={{ width: `${now.bars[n]}%` }} />{now.next && now.next.needs[n] > now.bars[n] && <u style={{ left: `${now.next.needs[n]}%` }} />}</div>
        <p>{text}{tech && !now.lacks.world && <button type="button" className="oh-win-quiet" onClick={() => onTree(tech)}>See it</button>}</p>
      </li>; })}</ul>
      {now.next ? <p className="oh-green-next"><b>Next: {now.next.name.replace(/^A /, "a ").replace(/^([TFG])/, (one) => one.toLowerCase())}</b>{now.on ? <>, on <span data-no-translate="">{daySaid(now.on)}</span></> : ", when every bar gets to its mark"}. {now.next.gives}</p> : <p className="oh-green-next"><b>There is nothing more to do here.</b> Nobody needs a dome.</p>}
      {at < WORLD_STAGES.findIndex(({ key }) => key === "green") && <p className="oh-space-under">Once it is green it stays green: more food and more people, and less metal.</p>}
      {map?.again && at + (moving ? 1 : 0) > 0 && <button type="button" className="oh-win-quiet" disabled={map.playing} onClick={map.again}>See it from the beginning</button>}
    </article>
    {!now.lacks.world && now.next && <article>
      <small>At work on it</small>
      <p>{worksSaid(ground, builders)}{sent.length > 0 && ` ${sent.length === 1 ? "One fleet is" : `${sent.length} fleets are`} on the way.`}</p>
      {free.map((one) => <button type="button" className="oh-win-row" key={one.id} disabled={said.busy} onClick={() => write((was) => withOrder(was, player, one.id, { do: "green", to: place }, when))}><span>Send <span data-no-translate="">{one.name}</span></span><em>{one.ships.builder === 1 ? "1 Builder" : `${one.ships.builder} Builders`}</em></button>)}
      {here.map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => go({ colony: one.id, pick: "air" })}><span>Build Air works in <span data-no-translate="">{one.name}</span></span></button>)}
      {!free.length && !sent.length && <button type="button" className="oh-win-row" onClick={() => go({ page: "fleets", pick: "yard:builder" })}><span>Build a fleet of Builders</span></button>}
      <p className="oh-space-under">Four times as many go twice as fast.</p>
    </article>}
    <Seeds {...{ place, world, when, said }} />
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
// How far it has come. (A world that was found with a thick sky never had thin air: that is only for those he gave some.)
const stageSaid = (place, stage) => (stage.key === "thin" && asFound(place)[0] >= 60 ? "Thick air, and nothing else yet" : stage.name);
// The few words of it, and all of it once he asks (`first`: at once). The map draws the world: `map.again` plays it from the day it was found, `map.playing` while that goes on.
export function GreenHere({ first = false, ...more }) {
  const { place, world, when } = more, [open, setOpen] = useState(first), now = useMemo(() => greenOn(world, place, when.date), [world, place, when.date]), takes = takesSaid(now);
  if (!canGreen(place, world)) return <article className="oh-green"><small>Making it green</small><p>This world can&apos;t be made green: that takes one with soil, or a thick sky. Its ground stays as rich as you found it.</p></article>;
  if (open) return <><GreenCard {...more} /><button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Show less of it</button></>;
  return <><article className="oh-green">
    <small>Making it green</small><h3>{stageSaid(place, now.stage)}</h3>
    <div className="oh-green-small" aria-hidden="true">{BARS.map(([key, label], n) => <span key={key} data-bar={key}><em>{label}</em><i className="oh-green-bar"><i style={{ width: `${now.bars[n]}%` }} /></i></span>)}</div>
    {now.next && now.on ? <p>{now.next.name}, on <span data-no-translate="">{daySaid(now.on)}</span></p> : takes && <p>{takes}</p>}
    <button type="button" className="oh-space-go" data-quiet={now.pace.some(Boolean) ? undefined : ""} onClick={() => setOpen(true)}>What it takes</button>
  </article><Seeds {...{ place, world, when, said: more.said }} />{more.said.error && <p role="alert" className="oh-space-no">{more.said.error}</p>}</>;
}
