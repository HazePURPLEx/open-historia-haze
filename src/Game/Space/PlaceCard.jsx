/*! Open Historia — one place in space: what is known of it, how to go, what he found, and who lives there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useMemo, useState } from "react";
import { fortuneOf } from "../../runtime/character.js";
import { setMapBody } from "../../runtime/mapBody.js";
import { ENGINES, kmBetween } from "../../runtime/space/orbits.js";
import { normalizeSpace } from "../../runtime/space/atWork.js";
import { PLACES } from "../../runtime/space/places.js";
import { barsOf, canGreen, stageOfWorld } from "../../runtime/space/age/green.js";
import { craftOn, happened, homeOn, needsFor, newName, priceOf, siteOf, waysTo, withCraft } from "../../runtime/space/program.js";
import { BasesHere, NewBase } from "./Bases.jsx";
import { VaultCard } from "./VaultCard.jsx";
import { vaultOf } from "../../runtime/space/age/vault.js";
import { GoYourself, WhereYouAre } from "./Him.jsx";
import { worldOf } from "../../runtime/space/age/whereHe.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { GreenHere, GreenRow } from "./GreenCard.jsx";
import { FleetsFaster, Further, Trip } from "./OverviewCard.jsx";
import { WALKED } from "./skyScene.js";
import { daySaid, kmSaid, moneySaid, spanSaid } from "./spaceView.js";

export function PlaceCard({ game, place, pick, green: greenOpen = false, near = false, onBars, world, player, when, said, onPlan, plan, close, go, onTree, onColony, onWorld }) {
  const { date } = when, here = PLACES[place], km = place === "moon" ? 0 : kmBetween("earth", place, date), found = happened(world, "", date).filter((row) => row.place === place && row.find), craft = normalizeSpace(world?.hisSpace).craft.filter((one) => one.to === place && one.kind !== "satellites" && craftOn(one, date).state !== "home"), [open, setOpen] = useState(pick);
  // (What it was like before he made a second Earth of it is no longer so.)
  const second = canGreen(place) && stageOfWorld(barsOf(world, place, date)).key === "earth";
  // (The world itself comes first, from the first day: he may look at any of them, and is told what it takes. Of a giant it is a moon, on a page of its own.)
  const green = !canGreen(place) ? null : WALKED.has(place) ? <GreenHere {...{ game, place, world, player, when, said, near, onBars, onTree, onColony }} first={greenOpen} onFleets={() => go("fleets")} /> : onWorld ? <GreenRow place={place} world={world} date={date} onOpen={() => onWorld(place)} /> : null;
  return <>
    <article><p className="oh-space-says">{second ? "A second Earth: air to breathe, seas and forests." : here.says}</p>{place !== "moon" && <div className="oh-space-line"><span>From the Earth today</span><b>{kmSaid(km)}</b></div>}{here.lands !== here.name && <div className="oh-space-line"><span>{place === "venus" ? "Ships stop" : "Ships land"}</span><b data-no-translate="">{here.lands}</b></div>}
      {["moon", "mars"].includes(place) && <button type="button" className="oh-win-quiet" onClick={() => { setMapBody(place); close(); }}>See the ground there</button>}</article>
    {craft.length > 0 && <article><small>Your ships</small>{craft.map((one) => <React.Fragment key={one.id}><button type="button" className="oh-win-row" aria-expanded={open === one.id} onClick={() => setOpen(open === one.id ? "" : one.id)}><span data-no-translate="">{one.name}</span><em>{{ waiting: "Waiting to leave", going: "On its way", there: "There", coming: "Coming home" }[craftOn(one, date).state]}</em></button>{open === one.id && <Trip world={world} id={one.id} date={date} said={said} when={when} />}</React.Fragment>)}</article>}
    {worldOf(world, ageOf(world).him?.at, date) === place && <WhereYouAre world={world} when={when} said={said} />}
    <BasesHere place={place} world={world} player={player} when={when} said={said} onColony={onColony} />
    {green}
    {vaultOf(world)?.place === place && <VaultCard world={world} when={when} said={said} />}
    <GoYourself key={`you:${place}`} place={place} world={world} when={when} said={said} />
    <Go key={`go:${place}`} place={place} world={world} player={player} when={when} said={said} onPlan={onPlan} plan={plan} onTree={onTree} />
    <NewBase place={place} world={world} player={player} when={when} said={said} onTree={onTree} />
    {found.length > 0 && <article><small>What you have found there</small>{found.map((row) => <p key={row.id} className="oh-space-news"><em data-no-translate="">{row.name}, {daySaid(row.date)}</em>{row.find}</p>)}</article>}
  </>;
}

// Sending something there: a craft or people, with which engine, and the road it would take drawn among the planets.
function Go({ place, world, player, when, said, onPlan, plan, onTree }) {
  const { date } = when, [kind, setKind] = useState("probe"), [home, setHome] = useState(false), [engine, setEngine] = useState(""), [name, setName] = useState(""), crew = kind === "crew", near = Boolean(PLACES[place].near);
  const ways = useMemo(() => waysTo(world, place, date, { people: crew }), [world, place, date, crew]), way = ways.find((one) => one.engine === engine) || ways[0], back = way ? homeOn(world, place, way.arrives, { people: crew }) : "", needs = needsFor(world, place, { people: crew }), price = crew ? priceOf.crew(world, place, 4, date) : priceOf.probe(world, place, { home }, date), holds = fortuneOf(world, player), poor = Number.isFinite(holds) && holds !== null && holds < price, site = siteOf(world);
  const looking = Boolean(plan) && !near;
  // (The road is worked out again for another engine while he is looking at it.)
  useEffect(() => { if (looking && way && (plan.engine !== way.engine || plan.leaves !== way.leaves)) onPlan(roadFor(place, way)); }, [looking, way, plan, place, onPlan]);
  return <article>
    <small>Go there</small>
    <div className="oh-space-jobs" data-two="" role="group" aria-label="Who goes"><button type="button" aria-pressed={!crew} onClick={() => setKind("probe")}><b>A craft with nobody aboard</b><span>It looks, and tells you what it finds.</span></button><button type="button" aria-pressed={crew} onClick={() => setKind("crew")}><b>Four people</b><span>There, and home again.</span></button></div>
    {needs.length > 0 ? <Further world={world} player={player} when={when} said={said} onTree={onTree} only={needs} /> : <>
      {ways.length > 1 && <div className="oh-space-ways" role="group" aria-label="Which engine">{ways.map((one) => <button type="button" key={one.engine} aria-pressed={way.engine === one.engine} onClick={() => setEngine(one.engine)}><b>{ENGINES[one.engine].label}</b><span>{spanSaid(one.days)} on the way</span><em data-no-translate="">There on {daySaid(one.arrives)}</em></button>)}</div>}
      {way && <>
        <div className="oh-space-line"><span>{way.now ? "Leaves" : "Next chance to leave"}</span><b data-no-translate="">{way.now ? "Today" : daySaid(way.leaves)}</b></div>
        <div className="oh-space-line"><span>There on</span><b data-no-translate="">{daySaid(way.arrives)}</b></div>
        <div className="oh-space-line"><span>On the way</span><b>{spanSaid(way.days)}</b></div>
        {(crew || home) && back && <div className="oh-space-line"><span>Home again on</span><b data-no-translate="">{daySaid(back)}</b></div>}
        {!near && <p className="oh-space-under">{ENGINES[way.engine].says}</p>}
        {!near && <FleetsFaster world={world} place={place} date={date} than={way.arrives} />}
        {!near && <button type="button" className="oh-win-quiet" onClick={() => onPlan(looking ? null : roadFor(place, way))}>{looking ? "Back to it" : "See the way there"}</button>}
        {!crew && <label className="oh-space-tick"><input type="checkbox" checked={home} onChange={(event) => setHome(event.target.checked)} /><span>Have it bring back what it finds</span></label>}
        <label className="oh-space-line"><span>Call it</span><input value={name} maxLength={40} placeholder={newName(world)} onChange={(event) => setName(event.target.value)} /></label>
        <button type="button" className="oh-space-go" disabled={said.busy || poor || !site} onClick={() => void said.write((was) => withCraft(was, player, { kind, to: place, engine: way.engine, home, people: 4, name }, when), () => { setName(""); onPlan(null); })}>{way.now ? "Launch today" : "Book it"}, {moneySaid(price)}</button>
        {poor && <p className="oh-space-under">You have {moneySaid(holds)}.</p>}
        {!site && <p className="oh-space-under">Choose where your rockets leave from first, on the Earth&apos;s page.</p>}
        {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
      </>}
    </>}
  </article>;
}
const roadFor = (place, way) => ({ from: "earth", to: place, engine: way.engine, leaves: way.leaves, arrives: way.arrives, days: way.days, leavesSaid: way.now ? "Today" : daySaid(way.leaves), arrivesSaid: daySaid(way.arrives) });
