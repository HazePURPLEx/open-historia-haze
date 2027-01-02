/*! Open Historia — everything he has in space, and what would take him further © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The card beside the one map while he looks at the Sun and all that goes round it. `at.pick`: one of his ships on its way, on the card and on the map.
import React, { useState } from "react";
import { baseOn, normalizeSpace, satellitesOn, storySpace } from "../../runtime/space/atWork.js";
import { groundName, JOBS, placeSaid } from "../../runtime/space/places.js";
import { fleetsOf } from "../../runtime/space/age/fleets.js";
import { starPost } from "../../runtime/space/age/governed.js";
import { gateOn } from "../../runtime/space/age/starMap.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { galaxySum, goneRegions, REGION_COUNT } from "../../runtime/space/age/galaxy.js";
import { coloniesOf } from "../../runtime/space/age/standing.js";
import { ageTechs, costFor, daysLeft, standsStill, withResearch } from "../../runtime/space/age/tree.js";
import { techNamed } from "../../runtime/space/age/techs.js";
import { craftOn, happened, knows, monthOn, saidOf, withHomeward } from "../../runtime/space/program.js";
import { leftWith } from "../../runtime/space/age/theirs.js";
import { broughtBy } from "../../runtime/links/trips.js";
import "../GameUI/window/openSpot.js";
import { goTo } from "../GameUI/window/trail.js";
import { Choices, StandingAnswers } from "./Choices.jsx";
import { peopleSaid } from "./colonySaid.js";
import { GreatDay } from "./people/Legend.jsx";
import { FleetsRow } from "./Fleets.jsx";
import { WhereYouAre } from "./Him.jsx";
import { NotOfTheEarth } from "./others/NotOfTheEarth.jsx";
import { Governor, whoGoes } from "./Governor.jsx";
import { Lines } from "./Lines.jsx";
import { NextUp } from "./NextUp.jsx";
import { EarthStopped } from "./SpaceTime.jsx";
import { Roads, Storm } from "./Roads.jsx";
import { WeaponsHere } from "./weapons/Weapons.jsx";
import { WorksHere } from "./works/Works.jsx";
import { SalesCard } from "./Sales.jsx";
import { ChartsCard, FuelCard, RelicsCard, WaresCard } from "./Wares.jsx";
import { roadOn } from "../../runtime/space/age/roads.js";
import { Gate } from "./stars/Gate.jsx";
import { YourCredits } from "./ChangeMoney.jsx";
import { creditSaid, daySaid, moneySaid, onTheWay, spanSaid, waySaid } from "./spaceView.js";

// (A rocket hired for one trip never has the engines of the tree that only ships have: so beside its day, how soon a fleet of his could be there.)
export const FleetsFaster = ({ world, place, date, than }) => { const road = than && fleetsOf(world).length ? roadOn(world, "earth", place, date) : null; return road && road.arrives < than ? <p className="oh-space-under">Your fleets are faster: one could be there on <span data-no-translate="">{daySaid(road.arrives)}</span>.</p> : null; };

// (With sixty colonies, who governs them and what he always answers would be far down.)
const HOMES_FIRST = 8;
export function OverviewCard({ world, player, when, said, at, go, map, onTree, onOthers, onFactions, onPeople }) {
  const { date } = when, { pick } = at, onPick = (id) => go({ pick: id }), space = normalizeSpace(world?.hisSpace), sats = satellitesOn(world, date), many = Object.values(sats).reduce((sum, one) => sum + one, 0) + storySpace(world, player).filter((one) => one.place === "orbit" && !one.station && !space.jobs[one.marker.id || one.marker.name]).length;
  const going = onTheWay(world, date), there = space.craft.filter((one) => one.kind !== "satellites" && craftOn(one, date).state === "there"), colonies = coloniesOf(world, date), bases = space.bases.filter((base) => baseOn(base, date) && !colonies.some((one) => one.base === base.id)), months = monthOn(world, date), inAll = (home) => months.reduce((sum, row) => sum + (Boolean(row.home) === home ? row.amount : 0), 0), made = inAll(false), atHome = inAll(true), nothing = !many && !going.length && !there.length && !bases.length && !colonies.length && !fleetsOf(world).length;
  const back = happened(world, "", date).filter((row) => row.what !== "back").concat(ageOf(world).told.filter((row) => row.says && row.on <= date).map((row) => ({ ...row, date: row.on }))).reverse().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)), [all, setAll] = useState(false), [every, setEvery] = useState(false);
  // (Where people of his go hungry, what to do about it comes before all that can wait.)
  const hungry = colonies.some((one) => one.hungry > 0), next = <NextUp {...{ world, player, when, go, onTree }} />;
  return <>
    <WhereYouAre world={world} when={when} said={said} />
    <EarthStopped world={world} date={date} />
    <Storm world={world} date={date} star="sun" />
    {hungry && next}
    <YourCredits {...{ world, player, when, said }} />
    <Choices {...{ world, player, when, said, onFactions, onPeople, onOthers }} onWorld={(place) => go({ place })} onColony={(colony) => go({ colony })} />
    {!hungry && next}
    <GreatDay {...{ world, when, said, onPeople }} />
    {!nothing && <article>
      <small>What you have</small>
      {many > 0 && <button type="button" className="oh-win-row" onClick={() => go({ place: "orbit" })}><span>{many === 1 ? "1 satellite" : `${many} satellites`}</span><em>{Object.entries(sats).filter(([, n]) => n).map(([job, n]) => `${n} ${JOBS[job].label.toLowerCase()}`).join(", ")}</em></button>}
      {[...colonies].sort((a, b) => b.people - a.people).slice(0, every ? colonies.length : HOMES_FIRST).map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => go({ colony: one.id })}><span data-no-translate="">{one.name}</span><em>{leftWith(world, one.id) ? "Rules itself, " : ""}{peopleSaid(one.people)}, on {groundName(one.place)}</em></button>)}
      {colonies.length > HOMES_FIRST && <button type="button" className="oh-win-quiet" aria-expanded={every} onClick={() => setEvery(!every)}>{every ? "Show only the largest" : `Show all ${colonies.length} colonies`}</button>}
      {bases.map((base) => { const now = baseOn(base, date); return <button type="button" className="oh-win-row" key={base.id} onClick={() => go({ place: base.place })}><span data-no-translate="">{base.name}</span><em>{now.people === 1 ? "1 person" : `${now.people} people`}, {base.place === "orbit" ? "in orbit" : `on ${groundName(base.place)}`}</em></button>; })}
      {there.map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => go({ place: one.to, pick: one.id })}><span data-no-translate="">{one.name}</span><em>At {placeSaid(one.to)}</em></button>)}
      <FleetsRow world={world} go={go} />
      {galaxySum(world).begun > 0 && <button type="button" className="oh-win-row" onClick={() => go({ level: 4 })}><span>The galaxy</span><em>{`${galaxySum(world).begun - goneRegions(world)} of ${REGION_COUNT} regions`}</em></button>}
      {Math.round(made) !== 0 && <p className="oh-power-sum">{made > 0 ? <>It brings you <b>{creditSaid(made)}</b> a month.</> : <>It costs you <b>{creditSaid(-made)}</b> a month.</>}</p>}
      {Math.round(atHome) !== 0 && <p className="oh-power-sum">{atHome > 0 ? <>On the Earth it brings you <b>{moneySaid(atHome)}</b> a month, before tax.</> : <>On the Earth it costs you <b>{moneySaid(-atHome)}</b> a month.</>}</p>}
    </article>}
    <NotOfTheEarth world={world} date={date} onPeople={(who) => go({ page: "peoples", pick: who })} />
    {going.length > 0 && <article>
      <small>On the way</small>
      {going.map((one) => <button type="button" className="oh-space-trip" key={one.id} aria-pressed={pick === one.id} onClick={() => onPick(pick === one.id ? "" : one.id)}><span data-no-translate="">{one.name}</span><em>{waySaid(one)}</em><i aria-hidden="true"><b style={{ width: `${Math.round(one.share * 100)}%` }} /></i></button>)}
      {pick && <Trip world={world} id={pick} date={date} said={said} when={when} />}
    </article>}
    <Governor world={world} post={starPost("sun")} when={when} said={said} go={go} onUp={(post) => go(whoGoes(post))} />
    <StandingAnswers world={world} when={when} said={said} />
    <Lines world={world} date={date} at="sun" />
    <WorksHere {...{ world, when, said }} at={{ star: "sun" }} />
    <WeaponsHere {...{ world, player, when, said, go, map }} star="sun" />
    <Roads {...{ world, player, when, said, go, onTree }} at={{ star: "sun" }} />
    <WaresCard {...{ world, date, when, said, go }} />
    <FuelCard {...{ world, when, said }} />
    <ChartsCard {...{ world, player, when, said, go }} />
    <RelicsCard {...{ world, player, when, said }} />
    <SalesCard key={at.form} world={world} player={player} when={when} said={said} sent={at.form} />
    {(knows(world, "Star Gates", date) || gateOn(world, "sun")) && <Gate star="sun" {...{ world, player, when, said, onTree }} />}
    {back.length > 0 && <article><small>What has happened</small>{(all ? back : back.slice(0, 4)).map((row, n) => <p key={`${back.length - n}:${row.id}`} className="oh-space-news"><em data-no-translate="">{daySaid(row.date)}</em>{row.says || saidOf(row)}.</p>)}{back.length > 4 && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show less" : `Show all ${back.length}`}</button>}</article>}
  </>;
}

// One of his ships, day by day.
export function Trip({ world, id, date, said, when }) {
  const one = normalizeSpace(world?.hisSpace).craft.find((craft) => craft.id === id);
  if (!one) return null;
  const now = craftOn(one, date), days = [[one.left, "Leaves the Earth"], [one.due, one.to === "orbit" ? "In orbit" : `Reaches ${placeSaid(one.to)}`], ...(one.back ? [[one.back.left, "Sets off home"], [one.back.due, "Home"]] : [])], found = happened(world, "", date).find((row) => row.id === id && row.find), brought = broughtBy(world, id, date);
  return <div className="oh-space-days">
    <ol>{days.map(([day, what]) => <li key={what} data-done={day <= date ? "" : undefined}><span>{what}</span><em data-no-translate="">{daySaid(day)}</em></li>)}</ol>
    {one.people > 0 && <p>{one.people === 1 ? "1 person" : `${one.people} people`} aboard.</p>}
    {found && <p>It found: {[found.find, ...(found.rest || [])].join(". ")}</p>}
    {brought > 0 && <p>It has brought you <b data-no-translate="">{moneySaid(brought)}</b>. <button type="button" className="oh-link" onClick={() => goTo({ screen: "business", tab: "wealth" })}>See it in your money</button></p>}
    {!one.back && now.state === "there" && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withHomeward(was, id, when))}>Bring it home at the next chance</button>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </div>;
}

// The finds that something here needs (`only`), and the way to each.
export function Further({ world, player, when, said, onTree, only, form }) {
  const shown = ageTechs(world).filter((one) => one.status !== "found" && only.includes(one.name)), still = (name) => standsStill(world, player, name); if (!shown.length) return null;
  return <article data-form={form}>
    <small>What it needs</small>
    {shown.map((one) => { const days = !one.science && one.status !== "locked" ? daysLeft(world, player, one.name, when.date) : null; return <div className="oh-space-tech" key={one.name} data-state={one.status}>
      <div><b>{one.name}</b><p>{one.gives}</p>{one.status === "going" && <p className="oh-space-under">{Math.floor(one.done)}% done{!days ? "" : still(one.name) ? ", waits for money" : `, ${spanSaid(days)} to go`}</p>}{one.status === "open" && days && <p className="oh-space-under">{spanSaid(days)}, {(techNamed(one.name)?.side === "earth" ? moneySaid : creditSaid)(costFor(world, one.name, days))} in all</p>}{one.status === "locked" && <p className="oh-space-under">After {one.missing.join(" and ")}</p>}</div>
      {["open", "rests", "locked"].includes(one.status) ? <button type="button" disabled={said.busy} onClick={() => void said.write((was) => withResearch(was, one.name, when))}>{one.status === "locked" ? "Go after it" : "Research it"}</button> : <span>{one.status === "going" ? "Under way" : one.status === "next" ? "Next" : ""}</span>}
    </div>; })}
    {onTree && <button type="button" className="oh-space-go" data-quiet="" onClick={() => onTree(only.length === 1 ? only[0] : "")}>See all of space research</button>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
