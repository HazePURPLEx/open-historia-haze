/*! Open Historia — the stations round a world, on its card: whose they are, going aboard, and building one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What there is and what it costs is runtime/space/age/stations.js's. Round the Earth the smallest is the station the game had before (Bases.jsx), and its form is that one's.
import React, { useState } from "react";
import { spaceHolds } from "../../../runtime/space/age/credits.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { isYou, partyOf } from "../../../runtime/space/age/parties.js";
import { policeAt } from "../../../runtime/space/age/police.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { doesAt, letsIn, monthOfStation, reachedWorld, SIZES, sizeOf, stationName, stationPlan, stationsOn, withStation, withStationNamed } from "../../../runtime/space/age/stations.js";
import { siteOf } from "../../../runtime/space/program.js";
import { devModeOn } from "../../../runtime/devMode.js";
import { NewBase } from "../Bases.jsx";
import { TooFew } from "../ChangeMoney.jsx";
import { creditSaid, daySaid } from "../spaceView.js";
import { useIntoView } from "../intoView.js";
import { Counter } from "./counters.jsx";
import { dockAt, doorOf } from "./door.js";
import "./station.css";

const number = new Intl.NumberFormat("en-GB"), COUNTED = { jobs: "Job board", market: "Market", mend: "Workshop" }, SAYS = { outpost: "A small station. You do everything on this card, without walking about.", wheel: "A street with trees, a bar, a workshop and a market. It turns, so you walk as on the Earth.", twin: "Two streets, and a yard that builds your ships." };
const keyOf = (place) => (place === "orbit" ? "earth" : place);

function Station({ one, place: _place, ...shared }) {
  const { world, player, when, said, map } = shared, { date } = when, yours = isYou(one.owner), size = sizeOf(one), open = one.since <= date, him = himOn(world, date), there = him?.at === one.id && him.state === "there", [what, setWhat] = useState(""), [name, setName] = useState(null), brings = yours && open ? monthOfStation(world, one) : 0, can = letsIn(world, one.id, date, player), does = doesAt(world, one.id, date), door = doorOf(world, one, date, { player, seat: map.seat }), police = open ? policeAt(world, one.id, date) : null, took = there ? ageOf(world).told.findLast((row) => row.what === "police" && row.id === one.id && row.on >= him.due) : null;
  // (The one the game had before has a card of its own there already: here is only what he can do in it.)
  if (one.base && !there) return null;
  return <article data-form={one.id}>
    <small data-no-translate="">{one.name}</small>
    <div className="oh-space-line"><span>Whose it is</span><b>{yours ? "Yours" : <span data-no-translate="">{partyOf(world, one.owner)?.name || "Nobody knows"}</span>}</b></div>
    {!one.base && <><div className="oh-space-line"><span>Size</span><b>{size.name}, {size.across} metres</b></div>
      {open ? <div className="oh-space-line"><span>Living there</span><b>{number.format(one.people || 0)} of {number.format(size.people)}</b></div> : <div className="oh-space-line"><span>Opens on</span><b data-no-translate="">{daySaid(one.since)}</b></div>}
      {yours && open && one.size !== "outpost" && <div className="oh-space-line"><span>Brings you</span><b>{creditSaid(brings)} a month</b></div>}</>}
    {open && !can.in && !there && <p>{can.why}</p>}
    {police && <div className="oh-space-line"><span>Banned there</span><b className="oh-station-good">{police.bans.join(", ")}</b></div>}
    {police && can.in && !there && police.has && <p>Police there look through 1 ship in {number.format(police.oneIn)}. They would take your {police.has}.</p>}
    {took && <p>{took.says}.</p>}
    {door === "aboard" && <button type="button" className="oh-space-go" onClick={() => map.aboard(one.id)}>Go aboard</button>}
    {door === "dock" && <button type="button" className="oh-space-go" onClick={() => map.fly(dockAt(one))}>Dock</button>}
    {door === "counters" && <><div className="oh-space-ways" role="group" aria-label="What to do there">{Object.keys(COUNTED).filter((key) => does.includes(key)).map((key) => <button type="button" key={key} aria-pressed={what === key} onClick={() => { said.clear(); setWhat(what === key ? "" : key); }}><b>{COUNTED[key]}</b></button>)}</div></>}
    {yours && !one.base && (name === null ? <button type="button" className="oh-win-quiet" onClick={() => setName(one.name)}>Give it another name</button> : <><label className="oh-space-line"><span>Call it</span><input value={name} maxLength={40} onChange={(event) => setName(event.target.value)} /></label><button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || !name.trim()} onClick={() => void said.write((was) => withStationNamed(was, one.id, name, when), () => setName(null))}>Keep this name</button></>)}
    {door === "counters" && what && <Counter what={what} {...shared} station={one} does={does} />}
  </article>;
}

/** Every station round a world, his own first. `pick`: the one he has just docked at, or pressed on the map. `first`: at the top of the card, only that one and the one he is in; further down are the others. */
export function StationsHere({ place, first = false, ...shared }) {
  const { world, when, pick } = shared, him = himOn(world, when.date)?.at, tops = (one) => one.id === him || one.id === pick; return stationsOn(world, when.date, { place: keyOf(place), building: true }).filter((one) => (one.since <= when.date || isYou(one.owner)) && tops(one) === first).map((one) => <Station key={one.id} one={one} {...shared} />);
}

/** Building one round a world he has reached. */
export function NewStation({ place, form = "", ...shared }) {
  const { world, player, when, said, onTree, go } = shared, { date } = when, key = keyOf(place), [open, setOpen] = useState(form === "station"), [size, setSize] = useState("wheel"), [name, setName] = useState(""), box = useIntoView(open);
  if (!reachedWorld(world, key, date)) return null;
  const plan = stationPlan(world, size, key, date), holds = spaceHolds(world, player), poor = Number.isFinite(holds) && holds !== null && holds < plan.price, old = key === "earth" && size === "outpost", site = size !== "outpost" || devModeOn(world) || siteOf(world);
  return <><article data-form="station" ref={box}>
    <small>Space stations</small>
    {!open ? <><p>People live there, ships dock at it, and you can walk about inside.</p><button type="button" className="oh-space-go" data-quiet="" onClick={() => setOpen(true)}>Build a station</button></> : <>
      <div className="oh-space-jobs oh-station-sizes" role="group" aria-label="How large">{Object.values(SIZES).map((one) => <button type="button" key={one.key} aria-pressed={size === one.key} onClick={() => { said.clear(); setSize(one.key); }}><img src={`${import.meta.env.BASE_URL}space-age/stations/${one.key}.webp`} alt="" /><b>{one.name}</b><span>{one.across} metres, {number.format(one.people)} people</span><span>{SAYS[one.key]}</span></button>)}</div>
      {!old && <>
        <label className="oh-space-line"><span>Call it</span><input value={name} maxLength={40} placeholder={stationName(world, size, key)} onChange={(event) => setName(event.target.value)} /></label>
        <div className="oh-space-line"><span>What it costs</span><b>{creditSaid(plan.price)}</b></div>
        {plan.opens && <div className="oh-space-line"><span>Opens on</span><b data-no-translate="">{daySaid(plan.opens)}</b></div>}
        {plan.month > 0 && <div className="oh-space-line"><span>Brings you, once it is full</span><b>{creditSaid(plan.month)} a month</b></div>}
        {plan.problem ? <p className="oh-space-under">{plan.problem}</p> : plan.lacks ? <><p className="oh-space-under">You need {plan.lacks} first.</p><button type="button" className="oh-space-go" data-quiet="" onClick={() => onTree(plan.lacks)}>Research {plan.lacks}</button></>
          : !site ? <><p className="oh-space-under">Your rockets need a launch site of their own first.</p><button type="button" className="oh-space-go" data-quiet="" onClick={() => go({ place: "orbit", form: "site" })}>Build a launch site</button></>
            : <button type="button" className="oh-space-go" disabled={said.busy || poor} onClick={() => void said.write((was) => withStation(was, player, { size, place: key, name }, when), () => { setOpen(false); setName(""); }, { stay: true })}>Build it, {creditSaid(plan.price)}</button>}
        {poor && !plan.lacks && <TooFew {...{ world, player, when, said, holds }} price={plan.price} />}
        {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
      </>}
      <button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Not now</button>
    </>}
  </article>
  {open && old && <NewBase place="orbit" {...shared} sent />}</>;
}
