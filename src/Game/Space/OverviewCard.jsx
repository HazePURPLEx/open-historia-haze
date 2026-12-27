/*! Open Historia — everything he has in space, and what would take him further © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The card beside the one map while he looks at the Sun and all that goes round it. `at.pick`: one of his ships on its way, on the card and on the map.
import React, { useState } from "react";
import { baseOn, normalizeSpace, satellitesOn, storySpace } from "../../runtime/space/atWork.js";
import { JOBS, placeSaid } from "../../runtime/space/places.js";
import { askSaid, asksOf } from "../../runtime/space/age/programmes.js";
import { fleetsOf } from "../../runtime/space/age/fleets.js";
import { gateOn } from "../../runtime/space/age/starMap.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { galaxySum, REGION_COUNT } from "../../runtime/space/age/galaxy.js";
import { coloniesOf } from "../../runtime/space/age/standing.js";
import { ageTechs, costFor, daysLeft, standsStill, withResearch } from "../../runtime/space/age/tree.js";
import { craftOn, happened, knows, monthOn, saidOf, withHomeward } from "../../runtime/space/program.js";
import { Choices } from "./Choices.jsx";
import { peopleSaid } from "./colonySaid.js";
import { FleetsRow } from "./Fleets.jsx";
import { WhereYouAre } from "./Him.jsx";
import { SalesCard } from "./Sales.jsx";
import { roadOn } from "../../runtime/space/age/roads.js";
import { Gate } from "./stars/Gate.jsx";
import { daySaid, moneySaid, onTheWay, spanSaid, waySaid } from "./spaceView.js";

// (A rocket hired for one trip never has the engines of the tree that only ships have: so beside its day, how soon a fleet of his could be there.)
export const FleetsFaster = ({ world, place, date, than }) => { const road = than && fleetsOf(world).length ? roadOn(world, "earth", place, date) : null; return road && road.arrives < than ? <p className="oh-space-under">Your fleets are faster: one could be there on <span data-no-translate="">{daySaid(road.arrives)}</span>.</p> : null; };

export function OverviewCard({ world, player, when, said, at, go, onTree, onOthers }) {
  const { date } = when, { pick } = at, onPick = (id) => go({ pick: id }), space = normalizeSpace(world?.hisSpace), sats = satellitesOn(world, date), many = Object.values(sats).reduce((sum, one) => sum + one, 0) + storySpace(world, player).filter((one) => one.place === "orbit" && !one.station && !space.jobs[one.marker.id || one.marker.name]).length;
  const going = onTheWay(world, date), there = space.craft.filter((one) => one.kind !== "satellites" && craftOn(one, date).state === "there"), colonies = coloniesOf(world, date), bases = space.bases.filter((base) => baseOn(base, date) && !colonies.some((one) => one.base === base.id)), months = monthOn(world, date), made = months.reduce((sum, row) => sum + row.amount, 0), nothing = !many && !going.length && !there.length && !bases.length && !colonies.length && !fleetsOf(world).length;
  const back = happened(world, "", date).filter((row) => row.what !== "back").concat(ageOf(world).told.filter((row) => row.says && row.on <= date).map((row) => ({ ...row, date: row.on }))).reverse().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)), [all, setAll] = useState(false), asks = asksOf(world);
  return <>
    <WhereYouAre world={world} when={when} said={said} />
    <Choices {...{ world, player, when, said }} onColony={(colony) => go({ colony })} onWorld={(place) => go({ place })} />
    {asks.length > 0 && <article className="oh-lands-first"><small>{asks.length === 1 ? "A country asks you for something" : `${asks.length} countries ask you for something`}</small>{asks.map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => onOthers(one.country)}><span>{askSaid(one)}</span><em>Answer</em></button>)}</article>}
    {nothing && <article><h3>Nothing of yours is up there yet</h3><p>A satellite can go up today, on somebody else&apos;s rocket. Your own rockets, people, the Moon and the planets come after.</p><button type="button" className="oh-space-go" onClick={() => go({ place: "orbit" })}>Start with a satellite</button></article>}
    {!nothing && <article>
      <small>What you have</small>
      {many > 0 && <button type="button" className="oh-win-row" onClick={() => go({ place: "orbit" })}><span>{many === 1 ? "1 satellite" : `${many} satellites`}</span><em>{Object.entries(sats).filter(([, n]) => n).map(([job, n]) => `${n} ${JOBS[job].label.toLowerCase()}`).join(", ")}</em></button>}
      {[...colonies].sort((a, b) => b.people - a.people).map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => go({ colony: one.id })}><span data-no-translate="">{one.name}</span><em>{peopleSaid(one.people)}, on {placeSaid(one.place)}</em></button>)}
      {bases.map((base) => { const now = baseOn(base, date); return <button type="button" className="oh-win-row" key={base.id} onClick={() => go({ place: base.place })}><span data-no-translate="">{base.name}</span><em>{now.people === 1 ? "1 person" : `${now.people} people`}, {base.place === "orbit" ? "in orbit" : `on ${placeSaid(base.place)}`}</em></button>; })}
      {there.map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => go({ place: one.to, pick: one.id })}><span data-no-translate="">{one.name}</span><em>At {placeSaid(one.to)}</em></button>)}
      <FleetsRow world={world} go={go} />
      {galaxySum(world).begun > 0 && <button type="button" className="oh-win-row" onClick={() => go({ level: 4 })}><span>The galaxy</span><em>{`${galaxySum(world).begun} of ${REGION_COUNT} regions`}</em></button>}
      {months.length > 0 && <p className="oh-power-sum">{made >= 0 ? <>It brings you <b>{moneySaid(made)}</b> a month, before tax.</> : <>It costs you <b>{moneySaid(made)}</b> a month.</>}</p>}
    </article>}
    {going.length > 0 && <article>
      <small>On the way</small>
      {going.map((one) => <button type="button" className="oh-space-trip" key={one.id} aria-pressed={pick === one.id} onClick={() => onPick(pick === one.id ? "" : one.id)}><span data-no-translate="">{one.name}</span><em>{waySaid(one)}</em><i aria-hidden="true"><b style={{ width: `${Math.round(one.share * 100)}%` }} /></i></button>)}
      {pick && <Trip world={world} id={pick} date={date} said={said} when={when} />}
    </article>}
    <SalesCard world={world} player={player} when={when} said={said} />
    <Further world={world} player={player} when={when} said={said} onTree={onTree} />
    {(knows(world, "Star Gates", date) || gateOn(world, "sun")) && <Gate star="sun" {...{ world, player, when, said, onTree }} />}
    {back.length > 0 && <article><small>What has happened</small>{(all ? back : back.slice(0, 4)).map((row) => <p key={`${row.id}:${row.what}:${row.date}:${row.part || row.place || ""}`} className="oh-space-news"><em data-no-translate="">{daySaid(row.date)}</em>{row.says || saidOf(row)}.</p>)}{back.length > 4 && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show less" : `Show all ${back.length}`}</button>}</article>}
  </>;
}

// One of his ships, day by day.
export function Trip({ world, id, date, said, when }) {
  const one = normalizeSpace(world?.hisSpace).craft.find((craft) => craft.id === id);
  if (!one) return null;
  const now = craftOn(one, date), days = [[one.left, "Leaves the Earth"], [one.due, one.to === "orbit" ? "In orbit" : `Reaches ${placeSaid(one.to)}`], ...(one.back ? [[one.back.left, "Sets off home"], [one.back.due, "Home"]] : [])], found = happened(world, "", date).find((row) => row.id === id && row.find);
  return <div className="oh-space-days">
    <ol>{days.map(([day, what]) => <li key={what} data-done={day <= date ? "" : undefined}><span>{what}</span><em data-no-translate="">{daySaid(day)}</em></li>)}</ol>
    {one.people > 0 && <p>{one.people === 1 ? "1 person" : `${one.people} people`} aboard.</p>}
    {found && <p>It found: {found.find}</p>}
    {!one.back && now.state === "there" && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withHomeward(was, id, when))}>Bring it home at the next chance</button>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </div>;
}

// What takes him further: what is under way in the space tree, and what a line that stands idle could begin; or, with `only`, those of it that something here needs.
export function Further({ world, player, when, said, onTree, only = null }) {
  const rows = ageTechs(world), left = rows.filter((one) => one.status !== "found"), going = left.filter((one) => one.status === "going"), next = left.filter((one) => one.status === "open"), shown = only ? left.filter((one) => only.includes(one.name)) : [...going, ...next.filter((one) => !going.some(({ line }) => line === one.line)).slice(0, Math.max(0, 3 - going.length))], still = standsStill(world, player);
  if (only && !shown.length) return null;
  return <article>
    <small>{only ? "What it needs" : "Getting further"}</small>
    {!left.length && <p>You have found everything there is to find about space.</p>}
    {!only && going.length > 0 && next.length > 0 && !going.some((one) => !one.science) && <p>Nothing is under way in the space tree.</p>}
    {shown.map((one) => { const days = !one.science && one.status !== "locked" ? daysLeft(world, player, one.name, when.date) : null; return <div className="oh-space-tech" key={one.name} data-state={one.status}>
      <div><b>{one.name}</b><p>{one.gives}</p>{one.status === "going" && <p className="oh-space-under">{Math.floor(one.done)}% done{!days ? "" : still ? ", waits for money" : `, ${spanSaid(days)} to go`}</p>}{one.status === "open" && days && <p className="oh-space-under">{spanSaid(days)}, {moneySaid(costFor(world, one.name, days))} in all</p>}{one.status === "locked" && <p className="oh-space-under">After {one.missing.join(" and ")}</p>}</div>
      {["open", "rests", "locked"].includes(one.status) ? <button type="button" disabled={said.busy} onClick={() => void said.write((was) => withResearch(was, one.name, when))}>{one.status === "locked" ? "Go after it" : "Research it"}</button> : <span>{one.status === "going" ? "Under way" : one.status === "next" ? "Next" : ""}</span>}
    </div>; })}
    {onTree && <button type="button" className="oh-space-go" data-quiet="" onClick={() => onTree(only?.length === 1 ? only[0] : "")}>See all of space research</button>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
