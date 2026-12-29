/*! Open Historia — round the Earth: his satellites, his stations, and the way up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { GreatDay } from "./people/Legend.jsx";
import React, { useMemo, useState } from "react";
import { fortuneOf, isCountrys } from "../../runtime/space/purse.js";
import { techAtWork } from "../../runtime/techAtWork.js";
import { clean, normalizeSpace, satellitesOn, storySpace } from "../../runtime/space/atWork.js";
import { JOBS } from "../../runtime/space/places.js";
import { launchSaves } from "../../runtime/space/launchSite.js";
import { priceOfPort, portSaid } from "../../runtime/space/age/portBuilt.js";
import { flownShip, ownShipNeeds } from "../../runtime/space/age/pilot.js";
import { portOf } from "../../runtime/space/age/port.js";
import { freightersLanding } from "../../runtime/space/age/aloft.js";
import { fleetsOf } from "../../runtime/space/age/fleets.js";
import { knows, launchesOn, monthOn, newName, priceOf, satellitesUp, siteOf, sitesFor, WAYS_UP, wayOf, withJob, withSatellites, withSite, withSpaceBusiness, withStoryJob } from "../../runtime/space/program.js";
import { placePort } from "../Map/placingPort.js";
import { goOnEarth } from "./earthMaps.js";
import { BasesHere } from "./Bases.jsx";
import { NewStation, StationsHere } from "./stations/StationsHere.jsx";
import { GoYourself } from "./Him.jsx";
import { OnePerson } from "./OnePerson.jsx";
import { YourShip } from "./YourShip.jsx";
import { Choices } from "./Choices.jsx";
import { NextUp } from "./NextUp.jsx";
import { moneySaid } from "./spaceView.js";

// (What the other two do is for companies and for his own soldiers, and a country that is played has neither of its own here.)
const jobsFor = (world, player) => Object.entries(JOBS).filter(([key]) => !isCountrys(world, player) || ["internet", "weather"].includes(key)).map(([key, one]) => [key, isCountrys(world, player) && key === "weather" ? { ...one, does: "Others buy the forecast." } : one]);
const percent = (value) => `${Math.round(value * 1000) / 10}%`;
// What the ones he has do now, from the very sums that use it.
const doing = (world, date) => {
  const { hisSpace: _his, ...without } = world, now = techAtWork(world, { date }), plain = techAtWork(without, { date }), money = Object.fromEntries(monthOn(world, date).map((row) => [row.key, row.amount]));
  return { internet: money.internet ? `${moneySaid(money.internet)} a month` : "", weather: [money.weather ? `${moneySaid(money.weather)} a month` : "", now.companies.costs < plain.companies.costs ? `companies cost ${percent(plain.companies.costs - now.companies.costs)} less` : ""].filter(Boolean).join(", "), phones: now.companies.growth > plain.companies.growth ? `companies grow ${percent(now.companies.growth - plain.companies.growth)} faster` : "", watch: now.soldiers > plain.soldiers ? `your soldiers fight ${percent(now.soldiers - plain.soldiers)} better` : "" };
};

export function EarthCard({ world, player, when, said, at, go, map, onTree, onFactions, onPeople }) {
  const { date } = when, sats = satellitesOn(world, date), { most } = satellitesUp(world), site = siteOf(world), does = doing(world, date), has = Object.values(sats).some(Boolean);
  const [job, setJob] = useState("internet"), [many, setMany] = useState(1), [name, setName] = useState(""), [sites, setSites] = useState(false), [pressed, setBuilding] = useState(null), building = pressed ?? at.form === "site";
  const number = Math.min(many, most), { way, from, price } = satellitesUp(world, number, date), holds = fortuneOf(world, player), poor = Number.isFinite(holds) && holds !== null && holds < price;
  // (What those of this job would do with the new ones among them, from the same sums.)
  const then = useMemo(() => { const now = normalizeSpace(world?.hisSpace); return doing({ ...world, hisSpace: { ...now, craft: [...now.craft, { id: "next", name: "-", kind: "satellites", job, count: number, to: "orbit", engine: "rocket", left: date, due: date }] } }, date)[job]; }, [world, date, job, number]);
  const space = normalizeSpace(world?.hisSpace), idOf = (marker) => clean(marker.id) || clean(marker.name), story = storySpace(world, player).filter((one) => one.place === "orbit" && !one.station);
  const choices = most <= 4 ? [1, 2, 4] : most <= 10 ? [1, 5, 10] : [1, 10, 40];
  // Rockets of his own with nowhere to leave from: that is what he came here to mend, so it stands first.
  const first = !site && wayOf(world, date) !== "ride", wayUp = <article data-form={site ? "business" : "site"}>
    <small>The way up</small>
    <p>{wayOf(world, date) === "ride" ? "You hire a place on other people's rockets. Research Rocketry to fly your own, from your own launch site." : wayOf(world, date) === "own" ? "Your own rockets carry ten satellites at a time. Research Reusable Rockets and a launch costs a quarter." : "Your rockets land and fly again, forty satellites at a time."}</p>
    {site?.own && <div className="oh-space-line"><span>Your launch site</span><b data-no-translate="">{site.name}</b></div>}
    {!site && <><p>You need a launch site of your own for them, and for people and bases.</p><button type="button" className="oh-space-go" data-quiet="" aria-expanded={building} onClick={() => setBuilding(!building)}>Build a launch site, {moneySaid(priceOf.pad())}</button>{building && <Sites world={world} player={player} said={said} when={when} onDone={() => setBuilding(false)} />}</>}
    {knows(world, "Reusable Rockets") && (space.business ? <><p>Others pay to ride on them: <b>{launchesOn(space, date) === 1 ? "1 launch" : `${launchesOn(space, date)} launches`}</b> a month now, and more as the years go by.</p><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withSpaceBusiness(was, player, false, when))}>Stop carrying other people&apos;s things</button></> : <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withSpaceBusiness(was, player, true, when))}>Open a launch business, {moneySaid(priceOf.business())}</button>)}
    <button type="button" className="oh-win-quiet" onClick={() => go({ level: 2, star: "sun", place: "" })}>See what would take you further</button>
  </article>;
  // (Once he has one, it stands at the top of the card of wherever he is: SpaceMap.jsx.)
  const early = !ownShipNeeds(world, date), yours = !flownShip(world) && <OnePerson {...{ world, player }}><YourShip {...{ world, player, when, said, go, map, onTree }} onBought={() => go({ place: "orbit", form: "fly" })} /></OnePerson>;
  return <>
    <StationsHere first place="orbit" {...{ world, player, when, said, go, map, onTree }} pick={at.pick} />
    <Choices {...{ world, player, when, said, onFactions, onPeople }} onWorld={(place) => go({ place })} onColony={(colony) => go({ colony })} />
    <GreatDay {...{ world, when, said, onPeople }} />
    <NextUp {...{ world, player, when, go, onTree }} here="orbit" most={2} />
    {first && wayUp}
    {early && yours}
    <article data-form="satellites">
      <small>Put satellites up</small>
      <div className="oh-space-jobs" role="group" aria-label="What they are for">{jobsFor(world, player).map(([key, one]) => <button type="button" key={key} aria-pressed={job === key} onClick={() => setJob(key)}><b>{one.label}</b>{sats[key] > 0 && <i>{sats[key]}</i>}<span>{one.does}</span>{does[key] && <em>Now: {does[key]}</em>}</button>)}</div>
      <div className="oh-space-line"><span>How many</span><div role="group" aria-label="How many">{choices.map((n) => <button type="button" key={n} aria-pressed={number === n} onClick={() => setMany(n)}>{n}</button>)}</div></div>
      {then && <div className="oh-space-line"><span>{sats[job] > 0 ? "All of them then" : "What that brings"}</span><b>{then}</b></div>}
      <label className="oh-space-line"><span>Call it</span><input value={name} maxLength={40} placeholder={newName(world)} onChange={(event) => setName(event.target.value)} /></label>
      <div className="oh-space-line"><span>Goes up on</span><b>{WAYS_UP[way].label}{way === "ride" && wayOf(world, date) !== "ride" ? ", the cheapest for so few" : ""}</b></div>
      <div className="oh-space-line"><span>From</span><button type="button" className="oh-win-quiet" aria-expanded={sites} onClick={() => setSites(!sites)}>{from.name}</button></div>
      {sites && <Sites world={world} player={player} said={said} when={when} onDone={() => setSites(false)} />}
      <button type="button" className="oh-space-go" disabled={said.busy || poor} onClick={() => void said.write((was) => withSatellites(was, player, { job, many: number, name }, when), () => setName(""))}>Launch today, {moneySaid(price)}</button>
      {poor && <p className="oh-space-under">You have {moneySaid(holds)}.</p>}
      {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
    </article>
    {(story.length > 0 || (has && space.craft.length > 0)) && <article>
      <small>Up there now</small>
      {space.craft.filter((one) => one.kind === "satellites").reverse().slice(0, 8).map((one) => <label className="oh-space-line" key={one.id}><span data-no-translate="">{one.name}{one.count > 1 ? ` (${one.count})` : ""}</span><select value={one.job} disabled={said.busy} onChange={(event) => { const next = event.target.value; void said.write((was) => withJob(was, one.id, next, when)); }}>{jobsFor(world, player).map(([key, each]) => <option key={key} value={key}>{each.label}</option>)}</select></label>)}
      {story.map(({ marker }) => <label className="oh-space-line" key={idOf(marker)}><span data-no-translate="">{marker.name}</span><select value={space.jobs[idOf(marker)]?.job || ""} disabled={said.busy} onChange={(event) => { const next = event.target.value; void said.write((was) => withStoryJob(was, player, idOf(marker), next, when)); }}><option value="" disabled>Give it work</option>{jobsFor(world, player).map(([key, each]) => <option key={key} value={key}>{each.label}</option>)}</select></label>)}
    </article>}
    <StationsHere place="orbit" {...{ world, player, when, said, go, map, onTree }} pick={at.pick} />
    <BasesHere place="orbit" world={world} player={player} when={when} said={said} go={go} />
    {!early && yours}
    <OnePerson {...{ world, player }}><GoYourself place="orbit" world={world} when={when} said={said} go={go} /></OnePerson>
    <NewStation key={at.form} place="orbit" form={at.form} {...{ world, player, when, said, go, map, onTree }} />
    {!first && wayUp}
    <Port world={world} land={isCountrys(world, player)} poor={Number.isFinite(holds) && holds !== null && holds < priceOfPort()} holds={holds} />
  </>;
}

// Where what his Freighters bring lands (age/port.js): what it does, and what it brings the country it is in.
function Port({ world, land, poor, holds }) {
  const port = portOf(world), lands = port ? freightersLanding(world) : 0;
  return <article>
    <small>Your port</small>
    {port ? <><p>{portSaid(world)}. {lands ? `${lands === 1 ? "1 Freighter lands" : `${lands.toLocaleString("en-GB")} Freighters land`} there, so its trade grows and it needs you.` : "Freighters that trade with the Earth land there: its trade grows then, and it comes to need you."}</p>
      <button type="button" className="oh-win-quiet" onClick={() => goOnEarth({ map: "atlas", at: { lng: port.lng, lat: port.lat } })}>Show it on the Atlas</button></>
      : land ? <p>Goods from space land where you put it. Your fleets are away again after two days at the Earth, and not four.{!fleetsOf(world).some((one) => one.ships.freighter) && " It works once you have Freighters."}</p>
      : <p>Goods from space land where you put it. That country&apos;s trade grows and it comes to need you, which counts towards it backing you. Your fleets are away again after two days at the Earth, and not four.{!fleetsOf(world).some((one) => one.ships.freighter) && " It works once you have Freighters."}</p>}
    <button type="button" className={port ? "oh-win-quiet" : "oh-space-go"} data-quiet={port ? undefined : ""} disabled={poor} onClick={placePort}>{port ? "Move it" : "Put it on the map"}, {moneySaid(priceOfPort())}</button>
    {poor && <p className="oh-space-under">You have {moneySaid(holds)}.</p>}
  </article>;
}

// Where his rockets leave from: what is his already first, then real places to build at.
function Sites({ world, player, said, when, onDone }) {
  const rides = wayOf(world) === "ride", home = isCountrys(world, player) ? player : String(world?.person?.home || ""), all = sitesFor(world, player, home).filter((one) => rides || one.own || one.price).sort((a, b) => Number(Boolean(b.own)) - Number(Boolean(a.own)) || launchSaves(b) - launchSaves(a));
  return <div className="oh-space-sites"><p>The nearer the equator, the less each launch costs: the Earth's turning helps. Land of yours works as well.</p>{all.map((one) => <button type="button" className="oh-win-row" key={`${one.name}:${one.lng}`} disabled={said.busy} onClick={() => void said.write((was) => withSite(was, player, one, when), onDone)}><span data-no-translate="">{one.name}{one.country ? `, ${one.country}` : ""}</span><em>{one.own ? "Yours" : rides ? "For hire" : `Build it, ${moneySaid(one.price)}`}{launchSaves(one) > 0 ? <i>Each launch costs {Math.round(launchSaves(one) * 100)}% less there</i> : null}</em></button>)}</div>;
}
