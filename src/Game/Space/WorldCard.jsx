/*! Open Historia — one world, beside it on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is known of it, what he has there, whose its lands are, how to go, and what it takes to make it green: of one of the Sun's worlds, of a world
// round another star, or of Nova Prime (NovaCard.jsx). With one of its lands picked (`at.spot`) it is that land's card. The Earth has its own (EarthCard.jsx).
import React, { useMemo, useState } from "react";
import { fortuneOf } from "../../runtime/space/purse.js";
import { ENGINES, kmBetween } from "../../runtime/space/orbits.js";
import { normalizeSpace } from "../../runtime/space/atWork.js";
import { placeAt, PLACES } from "../../runtime/space/places.js";
import { asFound, barsOf, isHollow, isShaded, stageOfWorld } from "../../runtime/space/age/green.js";
import { isEaten, isGone } from "../../runtime/space/age/gone.js";
import { fleetsOf } from "../../runtime/space/age/fleets.js";
import { homeWorldOf } from "../../runtime/space/age/homes.js";
import { landAt } from "../../runtime/space/age/lands.js";
import { NOVA } from "../../runtime/space/age/nova.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { homesOn } from "../../runtime/space/age/settled.js";
import { goodKnown, seenOn } from "../../runtime/space/age/starMap.js";
import { starOf } from "../../runtime/space/age/stars.js";
import { vaultKeyOf, vaultOf } from "../../runtime/space/age/vault.js";
import { worldOf } from "../../runtime/space/age/whereHe.js";
import { craftOn, happened, homeOn, needsFor, newName, priceOf, siteOf, waysTo, withCraft } from "../../runtime/space/program.js";
import { BasesHere, NeedsSite, NewBase, YoursHere } from "./Bases.jsx";
import { GreenHere } from "./GreenCard.jsx";
import { WhereYouAre, YouThere } from "./Him.jsx";
import { OnePerson } from "./OnePerson.jsx";
import { Governor, whoGoes } from "./Governor.jsx";
import { EarthStopped } from "./SpaceTime.jsx";
import { LifeHere } from "./life/LifePage.jsx";
import { LandCard, LandsList, TheirsHere } from "./LandCard.jsx";
import { Lines } from "./Lines.jsx";
import { NovaCard } from "./NovaCard.jsx";
import { FleetsFaster, Further, Trip } from "./OverviewCard.jsx";
import { daySaid, kmSaid, moneySaid, spanSaid } from "./spaceView.js";
import { townOn } from "./made/join/cities.js";
import { Gives, GoodFor, kindSaid, NotKnown } from "./stars/GoodFor.jsx";
import { NewStation, StationsHere } from "./stations/StationsHere.jsx";
import { SeeWay } from "./SeeWay.jsx";
import { SendHere } from "./stars/SendHere.jsx";
import { VaultCard } from "./VaultCard.jsx";
import { RelicsHere } from "./Wares.jsx";
import { WorkIt } from "./weapons/AtWork.jsx";
import { DestroyIt, FreezeIt, GoneCard, MoonCard } from "./weapons/Weapons.jsx";
import { typeOf } from "./world/worldTypes.js";
import { YouHave } from "./ChangeMoney.jsx";

export function WorldCard({ at, ...more }) {
  const { place, spot } = at, shared = { place, ...more };
  if (isGone(more.world, place)) return <GoneCard key={place} {...shared} />;
  if (placeAt(place)?.moonship) return <MoonCard key={place} {...shared} />;
  if (place === NOVA) return <NovaCard at={at} {...more} />;
  if (spot && landAt(place, spot)) return <LandCard key={`${place}:${spot}`} land={spot} form={at.form} {...shared} />;
  return starOf(place) ? <StarWorld key={place} pick={at.pick || ""} form={at.form} {...shared} /> : <SunWorld key={place} pick={at.pick || ""} form={at.form} {...shared} />;
}

// What a world he is turning green is like by then.
const NOW_SAYS = Object.freeze({ thin: "The air is getting thicker, and warmer.", rain: "It rains there now, and the first sea has filled.", green: "Rivers, a sea, and green on the land.", earth: "A second Earth: air to breathe, seas and forests." });

// Jupiter once the Maw has eaten its moons.
const LEFT_ALONE = "The giant. Of its four great moons only Callisto is left.";
const HOLLOW = "Its heart is gone. The ground is cold and still, and nothing will ever grow here.";

function SunWorld({ pick, form, ...shared }) {
  const { place, world, when, said } = shared, { date } = when, here = PLACES[place], km = place === "moon" ? 0 : kmBetween("earth", place, date), found = happened(world, "", date).filter((row) => row.place === place && row.find), craft = normalizeSpace(world?.hisSpace).craft.filter((one) => one.to === place && one.kind !== "satellites" && craftOn(one, date).state !== "home"), [open, setOpen] = useState(pick);
  // (What it was like as it was found is no longer so once he has made something of it.)
  const stage = stageOfWorld(barsOf(world, place, date)).key, says = isHollow(world, place) ? HOLLOW : isShaded(world, place) ? "Dark, and under frost from pole to pole." : (stage !== stageOfWorld(asFound(place)).key && NOW_SAYS[stage]) || (place === "jupiter" && isEaten(world, place) ? LEFT_ALONE : here.says);
  const lives = homesOn(world, place, date).length > 0, more = <GreenHere {...shared} />, vault = vaultOf(world)?.place === place ? <VaultCard world={world} when={when} said={said} /> : null;
  // (The Vault stands first once he has what opens it, and before what a journey takes until then; opened, it has no hurry.)
  const now = Boolean(vault) && !vaultOf(world).opened && Boolean(vaultKeyOf(world));
  return <>
    <article><p className="oh-space-says">{says}</p>{place !== "moon" && <div className="oh-space-line"><span>From the Earth today</span><b>{kmSaid(km)}</b></div>}{/* (Only till somebody of his lives there: his ships go to them. On Venus they stay up in the clouds, and his bases stand on the ground.) */}{!lives && place !== "venus" && here.lands !== here.name && <div className="oh-space-line"><span>Ships land</span><b data-no-translate="">{here.lands}</b></div>}</article>
    <StationsHere first {...shared} pick={pick} />
    <DestroyIt aimed {...shared} />
    <FreezeIt hung {...shared} />
    <WorkIt busy {...shared} />
    {now && vault}
    {craft.length > 0 && <article><small>Your ships</small>{craft.map((one) => <React.Fragment key={one.id}><button type="button" className="oh-win-row" aria-expanded={open === one.id} onClick={() => setOpen(open === one.id ? "" : one.id)}><span data-no-translate="">{one.name}</span><em>{{ waiting: "Waiting to leave", going: "On its way", there: "There", coming: "Coming home" }[craftOn(one, date).state]}</em></button>{open === one.id && <Trip world={world} id={one.id} date={date} said={said} when={when} />}</React.Fragment>)}</article>}
    {worldOf(world, ageOf(world).him?.at, date) === place && <><WhereYouAre world={world} when={when} said={said} /><EarthStopped brief world={world} date={date} /></>}
    <YoursHere {...shared} />
    <Governor world={world} post={place} when={when} said={said} go={shared.go} onUp={(post) => shared.go(whoGoes(post))} />
    <Lines world={world} date={date} at={place} />
    <StationsHere {...shared} pick={pick} />
    <BasesHere {...shared} land="" />
    <TheirsHere {...shared} />
    <LandsList {...shared} />
    {!now && !vaultOf(world)?.opened && vault}
    {lives && more}
    <Go {...shared} />
    <NewBase key={form} {...shared} sent={form === "base"} />
    <NewStation key={`${form}:station`} {...shared} form={form} />
    {fleetsOf(world).length > 0 && <SendHere {...shared} />}
    {!lives && more}
    {vaultOf(world)?.opened && vault}
    <DestroyIt {...shared} />
    <FreezeIt {...shared} />
    <WorkIt {...shared} />
    {found.length > 0 && <article><small>What you have found there</small>{found.map((row) => <p key={row.id} className="oh-space-news"><em data-no-translate="">{row.name}, {daySaid(row.date)}</em>{[row.find, ...(row.rest || [])].map((one) => String(one).replace(/\.$/, "")).join(". ")}.</p>)}</article>}
  </>;
}

// A world round another star. What it looks like anybody can see. What it is good for the Star Map tells, or a ship of his that has been to its star;
// what there is to find on it, and its lands, only the ship.
function StarWorld({ pick, form, ...shared }) {
  const { place, world, when, said, onTree } = shared, { date } = when, it = placeAt(place), star = starOf(place), seen = Boolean(seenOn(world, star, date)), lived = homeWorldOf(world, place, date), town = isHollow(world, place) ? null : townOn(world, place, date)?.card;
  return <>
    <article>
      {isHollow(world, place) ? <p className="oh-space-says">{HOLLOW}</p> : <><p className="oh-space-says">{lived ? lived.says : town?.says || it.says}</p><p>{it.about}</p></>}
      {lived && <div className="oh-space-line"><span>Whose home</span><b data-no-translate="">The {lived.name}</b></div>}
      {/* (What is found on a world of its kind doesn't hold where a people has made it their own.) */}
      {seen && !lived && !town && <p className="oh-space-under">{(typeOf(it).finds || it.finds).join(" ")}</p>}
      <div className="oh-space-line"><span>What it is</span><b>{town?.is || kindSaid(it)}</b></div>
      {seen && <div className="oh-space-line"><span>Ships land</span><b>{town?.lands || it.lands}</b></div>}
      {goodKnown(world, star, date) ? <><GoodFor place={place} /><Gives world={world} place={place} /></> : <NotKnown one onTree={onTree} />}
    </article>
    <StationsHere first {...shared} pick={pick} />
    <DestroyIt aimed {...shared} />
    <FreezeIt hung {...shared} />
    <WorkIt busy {...shared} />
    <RelicsHere place={place} world={world} date={date} />
    <LifeHere {...shared} />
    <YoursHere {...shared} />
    <Governor world={world} post={place} when={when} said={said} go={shared.go} onUp={(post) => shared.go(whoGoes(post))} />
    <Lines world={world} date={date} at={place} />
    <StationsHere {...shared} pick={pick} />
    <BasesHere {...shared} land="" />
    {seen && <LandsList {...shared} />}
    {seen && <GreenHere {...shared} />}
    <SendHere {...shared} />
    <NewStation key={form} {...shared} form={form} />
    {seen && <OnePerson {...{ world }} player={shared.player}><YouThere place={place} world={world} when={when} said={said} /></OnePerson>}
    <DestroyIt {...shared} />
    <FreezeIt {...shared} />
    <WorkIt {...shared} />
  </>;
}

// Sending something there: a craft or people, with which engine, and the road it would take drawn among the planets.
function Go({ place, world, player, when, said, go, map, onTree }) {
  const { date } = when, [kind, setKind] = useState("probe"), [home, setHome] = useState(false), [engine, setEngine] = useState(""), [engines, setEngines] = useState(false), [name, setName] = useState(""), crew = kind === "crew", near = Boolean(PLACES[place].near);
  const ways = useMemo(() => waysTo(world, place, date, { people: crew }), [world, place, date, crew]), way = ways.find((one) => one.engine === engine) || ways[0], back = way ? homeOn(world, place, way.arrives, { people: crew }) : "", needs = needsFor(world, place, { people: crew }), price = crew ? priceOf.crew(world, place, 4, date) : priceOf.probe(world, place, { home }, date), holds = fortuneOf(world, player), poor = Number.isFinite(holds) && holds !== null && holds < price, site = siteOf(world);
  return <article>
    <small>Send something there</small>
    <div className="oh-space-jobs" data-two="" role="group" aria-label="Who goes"><button type="button" aria-pressed={!crew} onClick={() => setKind("probe")}><b>A craft with nobody aboard</b><span>It looks, and tells you what it finds.</span></button><button type="button" aria-pressed={crew} onClick={() => setKind("crew")}><b>Four people</b><span>There, and home again.</span></button></div>
    {needs.length > 0 ? <Further world={world} player={player} when={when} said={said} onTree={onTree} only={needs} /> : <>
      {/* (The quickest by itself: every one of them costs the same.) */}
      {ways.length > 1 && engines && <div className="oh-space-ways" role="group" aria-label="Which engine">{ways.map((one) => <button type="button" key={one.engine} aria-pressed={way.engine === one.engine} onClick={() => setEngine(one.engine)}><b>{ENGINES[one.engine].label}</b><span>{spanSaid(one.days)} on the way</span><em data-no-translate="">There on {daySaid(one.arrives)}</em></button>)}</div>}
      {way && <>
        <div className="oh-space-line"><span>{way.now ? "Leaves" : "Next chance to leave"}</span><b data-no-translate="">{way.now ? "Today" : daySaid(way.leaves)}</b></div>
        {/* (With the engines to choose from open, each says both of itself above.) */}
        {!engines && <div className="oh-space-line"><span>There on</span><b data-no-translate="">{daySaid(way.arrives)}</b></div>}
        {!engines && <div className="oh-space-line"><span>On the way</span><b>{spanSaid(way.days)}</b></div>}
        {ways.length > 1 && !engines && <div className="oh-space-line"><span>With a</span><button type="button" className="oh-win-quiet" aria-expanded={false} onClick={() => setEngines(true)}>{ENGINES[way.engine].label}</button></div>}
        {(crew || home) && back && <div className="oh-space-line"><span>Home again on</span><b data-no-translate="">{daySaid(back)}</b></div>}
        <p className="oh-space-under">{crew ? "They go without you" : "It goes without you"}, and your plans stay as they are.</p>
        {!near && <p className="oh-space-under">{ENGINES[way.engine].says}</p>}
        {!near && <FleetsFaster world={world} place={place} date={date} than={way.arrives} />}
        {!near && <SeeWay map={map} plan={roadFor(place, way)} />}
        {!crew && <label className="oh-space-tick"><input type="checkbox" checked={home} onChange={(event) => setHome(event.target.checked)} /><span>Have it bring back what it finds</span></label>}
        <label className="oh-space-line"><span>Call it</span><input value={name} maxLength={40} placeholder={newName(world)} onChange={(event) => setName(event.target.value)} /></label>
        <button type="button" className="oh-space-go" disabled={said.busy || poor || !site} onClick={() => void said.write((was) => withCraft(was, player, { kind, to: place, engine: way.engine, home, people: 4, name }, when), () => setName(""))}>{way.now ? "Launch today" : "Book it"}, {moneySaid(price)}</button>
        <YouHave holds={holds} home />
        <NeedsSite world={world} go={go} />
        {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
      </>}
    </>}
  </article>;
}
const roadFor = (place, way) => ({ from: "earth", to: place, engine: way.engine, leaves: way.leaves, arrives: way.arrives, days: way.days, leavesSaid: way.now ? "Today" : daySaid(way.leaves), arrivesSaid: daySaid(way.arrives) });
export default WorldCard;
