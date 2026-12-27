/*! Open Historia — the near stars: the map of them, and the card of one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A page of the Space screen, where the planets would be; the galaxy opens the same one as he goes closer to the Sun. The map is chartView.js's, what is
// his there starMap.js's, and every road, price and order the fleets' own (fleets.js, roads.js): an order is tried on a copy first, so the day it says is
// the day it will be. What a world is like is told once a ship of his has been to its star. None of it is told to the AI.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { AGE_ENGINES } from "../../../runtime/space/orbits.js";
import { knows } from "../../../runtime/space/program.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { fleetAt, fleetsOf, ORDERS, settlersEach, shipsSaid, SHIPS, withOrder } from "../../../runtime/space/age/fleets.js";
import { barsOf, BARS, canGreen, stageOfWorld } from "../../../runtime/space/age/green.js";
import { galaxyOfRegion, reachedGalaxy } from "../../../runtime/space/age/galaxies.js";
import { wonderFound } from "../../../runtime/space/age/gifts.js";
import { wonderAt } from "../../../runtime/space/age/wonders.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { placeOf, roadOn } from "../../../runtime/space/age/roads.js";
import { GOODS } from "../../../runtime/space/age/spots.js";
import { gateFleets, gateOpen, gatePrice, hisStar, hisStars, seenOn, withGate } from "../../../runtime/space/age/starMap.js";
import { NOVA, NOVA_STAR } from "../../../runtime/space/age/nova.js";
import { NOVA_WORLD } from "../../../runtime/space/age/novaWorld.js";
import { isFar, KINDS, STARS, starNamed, starOf, worldsRound } from "../../../runtime/space/age/stars.js";
import { YouThere } from "../Him.jsx";
import { daySaid, fleetLine, moneySaid, spanSaid } from "../spaceView.js";
import { farSaid as far } from "./chart.js";
import { createChart } from "./chartView.js";
import { Wonder } from "../galaxy/Wonder.jsx";
import { worldBall } from "./worldBall.js";
import "./stars.css";

const number = (value) => Math.round(value).toLocaleString("en-GB"), peopleSaid = (many) => (many === 1 ? "1 person" : `${number(many)} people`), capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1);
// His fleets on the map: at the Sun, at a star, or between two of them. (One among the Sun's own planets stands at the Sun.)
const fleetsAmong = (world, date) => fleetsOf(world).map((one) => { const now = fleetAt(world, one.id, date), from = starOf(now.from) || "sun", to = starOf(now.to) || "sun"; return { id: one.id, name: one.name, colour: one.colour, ships: one.ships, from, to, place: now.from, flying: now.state === "flying" && from !== to, part: now.part, says: fleetLine(world, one, date) }; });

// `at`: { pick: a star, world: one of its worlds, fleet }. A star in one of the galaxy's regions is there by itself, and out of it is the galaxy (`onGalaxy`). `room()`: what covers each side of it (SpaceScreen.jsx).
export function NearStars({ world, date, at, go, room, onWorld, onGalaxy }) {
  const canvas = useRef(null), chart = useRef(null), latest = useRef(null), fleets = useMemo(() => fleetsAmong(world, date), [world, date]), his = useMemo(() => ({ ...hisStars(world, date), ...(isFar(at.pick) ? { [at.pick]: hisStar(world, at.pick, date) } : {}) }), [world, date, at.pick]);
  useEffect(() => { latest.current = (place, star, more) => { if (star === NOVA_STAR.key) onWorld(NOVA); else if (isFar(at.pick) && !star) { if (!more) onGalaxy(); } else go(place, star, more); }; });
  useEffect(() => {
    const own = createChart(canvas.current, { room, still: reduceMotionEnabled, onPick: ({ star, world: place, fleet }) => latest.current("stars", star, { world: place, fleet }), onNear: (star) => latest.current(star === "sun" ? "" : "stars", star === "sun" ? "" : star) }), box = canvas.current.parentElement;
    chart.current = own;
    const fit = () => { const size = box.getBoundingClientRect(); if (size.width) own.resize(size.width, size.height, Math.min(2, window.devicePixelRatio || 1)); };
    fit(); const watch = new ResizeObserver(fit); watch.observe(box); const card = box.querySelector("aside"); if (card) watch.observe(card);
    document.fonts?.load("600 12px Figtree").then(() => own.again()).catch(() => {});
    return () => { watch.disconnect(); own.destroy(); chart.current = null; };
  }, [room]);
  const has = fleets.length > 0;
  useEffect(() => { if (!has) return undefined; let gone = false; void import("../ships/pictures.js").then((ships) => ships.shipPictures()).then((maker) => { if (!gone) chart.current?.fly(maker); }); return () => { gone = true; }; }, [has]);
  useEffect(() => { chart.current?.show({ date, his, fleets, star: at.pick || "", world: at.world || "", fleet: at.fleet || "", people: peopleSaid, kindOf: (one) => KINDS[one.kind].name, barsOf: (place) => barsOf(world, place, date) }); }, [world, date, his, fleets, at]);
  const keys = (event) => { const own = chart.current, way = { ArrowLeft: 0.15, ArrowRight: -0.15 }[event.key]; if (way) own?.turn(way); else if (event.key === "+" || event.key === "=") own?.zoom(1.5); else if (event.key === "-") own?.zoom(1 / 1.5); else return; event.preventDefault(); };
  return <div className="oh-stars">
    <canvas ref={canvas} tabIndex={0} onKeyDown={keys} role="img" aria-label="The near stars. Left and right turn them, plus and minus zoom; the list beside them has every one." />
    <p className="oh-stars-key" aria-hidden="true"><span data-is="road">A fleet on its way</span>{Object.values(his).some((one) => one.gate) && <span data-is="gate">Star gate: step through</span>}<span data-is="his">Yours</span></p>
    {!at.pick && <div className="oh-stars-zoom"><button type="button" aria-label="Zoom in" onClick={() => chart.current?.zoom(1.5)}>+</button><button type="button" aria-label="Zoom out" onClick={() => chart.current?.zoom(1 / 1.5)}>−</button><button type="button" onClick={() => chart.current?.whole()}>All of them</button></div>}
  </div>;
}

// --- The card ---------------------------------------------------------------------------------------------------------------------------------------------------
export function NearStarsCard({ at, ...shared }) {
  const { pick } = at;
  return pick === "sun" ? <SunCard {...shared} /> : starNamed(pick) ? <StarCard key={pick} star={pick} at={at} {...shared} /> : <AllStars at={at} {...shared} />;
}
const roadSaid = (road, date) => (!road ? "" : road.arrives === date ? "One step" : spanSaid((new Date(road.arrives) - new Date(road.leaves)) / 864e5));

function AllStars({ world, when, go, onTree, onWorld, at }) {
  const { date } = when, his = hisStars(world, date), further = Object.keys(his).filter((key) => isFar(key) && (his[key].seen || his[key].colonies.length || his[key].fleets.length)).sort((a, b) => his[b].people - his[a].people || starNamed(a).ly - starNamed(b).ly), [all, setAll] = useState(false), seen = STARS.filter(({ key }) => his[key].seen).length, mine = STARS.filter(({ key }) => his[key].colonies.length || his[key].fleets.length || his[key].seen).sort((a, b) => his[b.key].people - his[a.key].people || a.ly - b.ly), rest = STARS.filter((one) => !mine.includes(one)), flying = fleetsAmong(world, date).filter((one) => one.flying), road = roadOn(world, "earth", "p:proxima-centauri:1", date);
  const row = ({ key, name }) => { const one = his[key]; return <button type="button" className="oh-win-row" key={key} data-his={one.colonies.length ? "" : undefined} onClick={() => go("stars", key)}><span>{name}</span><em>{one.colonies.length ? <><span data-no-translate="">{one.colonies[0].name}</span>, {peopleSaid(one.people)}</> : one.seen ? "Your ships have been here" : far(key)}</em></button>; };
  return <>
    <article>
      <p className="oh-space-says">{seen ? <>Your ships have been to {seen} of the forty.</> : "Nobody has been to any of them. The first ship to get to one finds what its worlds are like."}</p>
      <div className="oh-space-line"><span>The nearest star</span><b>{road ? roadSaid(road, date) === "One step" ? "One step" : `${roadSaid(road, date)} by ${AGE_ENGINES[road.engine]?.label || "ship"}` : "Out of reach"}</b></div>
      {!road && <button type="button" className="oh-win-quiet" onClick={() => onTree("Antimatter Engine")}>You need an engine that can leave for a star</button>}
    </article>
    {flying.length > 0 && <article><small>On the way</small>{flying.map((one) => <button type="button" className="oh-space-trip" key={one.id} aria-pressed={at.fleet === one.id} onClick={() => go("stars", "", { fleet: at.fleet === one.id ? "" : one.id })}><span data-no-translate="">{one.name}</span><em>{one.says}</em><i aria-hidden="true"><b style={{ width: `${Math.round(one.part * 100)}%` }} /></i></button>)}{at.fleet && flying.some((one) => one.id === at.fleet) && <button type="button" className="oh-win-quiet" onClick={() => go("fleets", at.fleet)}>Its orders and ships</button>}</article>}
    {his[NOVA_STAR.key] && <article><small>The way only you know</small><button type="button" className="oh-win-row" onClick={() => onWorld(NOVA)}><span>{NOVA_WORLD.name}</span><em>{far(NOVA_STAR.key)}</em></button></article>}
    {mine.length > 0 && <article><small>Where you have been</small>{mine.map(row)}</article>}
    {further.length > 0 && <article><small>Further out</small>{further.slice(0, 12).map((key) => row(starNamed(key)))}</article>}
    <article><small>{mine.length ? "The others" : "The nearest first"}</small>{(all ? rest : rest.slice(0, 8)).map(row)}{rest.length > 8 && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${rest.length}`}</button>}</article>
    <article><button type="button" className="oh-win-row" onClick={() => go("stars", "sun")}><span>The Sun</span><em>{gateOpen(world, "sun", date) ? "Its gate is open" : "Home"}</em></button></article>
  </>;
}
function SunCard({ world, player, when, said, go, onTree }) {
  const { date } = when, here = gateFleets(world, "", date).length;
  return <><article><p className="oh-space-says">Home: the Earth, and every planet you can see from it.</p>{here > 0 && <button type="button" className="oh-win-row" onClick={() => go("fleets")}><span>{here === 1 ? "1 fleet" : `${here} fleets`} here</span><em>Your fleets</em></button>}<button type="button" className="oh-space-go" data-quiet="" onClick={() => go("")}>See the planets</button></article><Gate star="sun" world={world} player={player} when={when} said={said} onTree={onTree} /></>;
}

function StarCard({ star, at, world, player, when, said, go, onTree, onColony, onWorld }) {
  const { date } = when, one = starNamed(star), worlds = worldsRound(star), seen = seenOn(world, star, date), his = hisStar(world, star, date), road = roadOn(world, "earth", worlds[0].key, date), open = at.world || "", there = isFar(star) ? galaxyOfRegion(one.region) : null, shut = Boolean(there) && !reachedGalaxy(ageOf(world), there), wonder = there && wonderAt(star), found = Boolean(wonder) && wonderFound(world, star);
  return <>
    <article>
      <p className="oh-space-says">{capital(one.kind)}, {far(star)} away.</p>
      {one.wonder && <p>{one.wonder}</p>}
      {one.wonder && <p className="oh-space-under">There is only one like it{seen ? ": all your space research goes a tenth faster since you came." : ". Get a ship there, and all your space research goes a tenth faster."}</p>}
      <div className="oh-space-line"><span>From the Earth</span><b>{road ? roadSaid(road, date) === "One step" ? gateOpen(world, star, date) && gateOpen(world, "sun", date) ? "One step, by the gate" : there?.index ? "One step, by the long door" : "One step, by The Far Door" : `${roadSaid(road, date)} by ${AGE_ENGINES[road.engine]?.label || "ship"}` : "Out of reach"}</b></div>
      {shut ? <p className="oh-space-under">It is in {there.said}. The long door there has to open first.</p> : !road && <button type="button" className="oh-win-quiet" onClick={() => onTree("Antimatter Engine")}>You need an engine that can leave for a star</button>}
      {seen && <div className="oh-space-line"><span>Your first ship came</span><b data-no-translate="">{daySaid(seen)}</b></div>}
    </article>
    {wonder && (found ? <article><small>A wonder</small><Wonder one={wonder} named /></article> : <article><small>Something is here</small><p>It shows on every telescope, and nobody can say what it is. {shut ? "Whoever gets here first will see." : "The first ship of yours to come finds out at once, and so do your people when they fill the region."}</p></article>)}
    {his.fleets.length > 0 && <article><small>Your fleets here</small>{his.fleets.map((fleet) => <button type="button" className="oh-win-row" key={fleet.id} onClick={() => go("fleets", fleet.id)}><span data-no-translate="">{fleet.name}</span><em>{shipsSaid(fleet.ships)}</em></button>)}</article>}
    <article>
      <small>{worlds.length === 1 ? "Its world" : `Its ${worlds.length} worlds`}</small>
      {!seen && <p className="oh-space-under">A telescope shows how big they are. What they are like is known once a ship of yours has been here.</p>}
      {worlds.map((it) => <World key={it.key} it={it} seen={Boolean(seen)} open={open === it.key} onOpen={() => { said.clear(); go("stars", star, { world: open === it.key ? "" : it.key }); }} {...{ world, player, when, said, go, onColony, onWorld, onTree }} />)}
    </article>
    <Gate star={star} world={world} player={player} when={when} said={said} onTree={onTree} />
  </>;
}

// A world as a small ball, or a dark one while nobody has been there.
function Ball({ place, bars, seen }) {
  const canvas = useRef(null), id = bars.map(Math.round).join();
  useEffect(() => {
    if (!seen) return undefined; let gone = false;
    const paint = () => { const own = canvas.current, made = own && !gone ? worldBall(place, id.split(",").map(Number), 21 * Math.min(2, window.devicePixelRatio || 1), paint) : null; if (!made) return; own.width = made.size; own.height = made.size; own.getContext("2d").putImageData(new ImageData(made.data, made.size, made.size), 0, 0); };
    paint(); return () => { gone = true; };
  }, [place, id, seen]);
  return seen ? <canvas className="oh-stars-ball" ref={canvas} aria-hidden="true" /> : <i className="oh-stars-ball" data-dark="" aria-hidden="true" />;
}
const colonyIn = (world, place, date) => coloniesOf(world, date).find((one) => one.place === place) || null;
function World({ it, seen, open, onOpen, world, player, when, said, go, onColony, onWorld, onTree }) {
  const { date } = when, bars = barsOf(world, it.key, date), colony = colonyIn(world, it.key, date), row = useRef(null);
  useEffect(() => { if (open) row.current?.scrollIntoView({ block: "nearest" }); }, [open]);
  return <div className="oh-stars-world" data-open={open ? "" : undefined} data-his={colony ? "" : undefined} ref={row}>
    <button type="button" aria-expanded={open} onClick={onOpen}><Ball place={it.key} bars={bars} seen={seen} /><span><b>{it.name}</b><em>{colony ? (colony.name === it.name ? peopleSaid(colony.people) : <><span data-no-translate="">{colony.name}</span>, {peopleSaid(colony.people)}</>) : seen ? KINDS[it.kind].name : it.real ? "Known from the Earth" : "Not visited yet"}</em></span></button>
    {open && <div>
      {seen && <p>{it.says}</p>}<p>{it.about}</p>
      {seen && <><p className="oh-space-under">{it.finds.join(" ")}</p>
        <div className="oh-space-line"><span>Its ground is good for</span><b>{GOODS[it.good].name}</b></div>
        <div className="oh-space-line"><span>The world today</span><b>{bars.some((bar) => bar >= 20) && stageOfWorld(bars).key === "dead" ? "Dead" : stageOfWorld(bars).name}</b></div>
        <dl className="oh-stars-bars">{BARS.map(([key, name], n) => <div key={key}><dt>{name}</dt><dd><i style={{ width: `${bars[n]}%` }} /></dd></div>)}</dl></>}
      {colony ? <button type="button" className="oh-space-go" data-quiet="" onClick={() => onColony(colony.id)}>Open <span data-no-translate="">{colony.name}</span></button> : null}
      {seen && it.kind !== "giant" && <button type="button" className="oh-win-quiet" onClick={() => onWorld(it.key)}>See it from space</button>}
      <Send place={it.key} settled={Boolean(colony)} {...{ world, player, when, said, go, onTree }} />
      {seen && <YouThere place={it.key} world={world} when={when} said={said} />}
    </div>}
  </div>;
}

// Which of his fleets to send, and what for.
function Send({ place, settled, world, player, when, said, go }) {
  const { date } = when, fleets = fleetsOf(world), [id, setId] = useState(""), [what, setWhat] = useState("go"), fleet = fleets.find((one) => one.id === id) || (fleets.length === 1 ? fleets[0] : null), dos = [["go", "Go there"], ["carry", settled ? "Bring people" : "Settle it"], ...(canGreen(place) ? [["green", "Make it green"]] : [])], lacks = (key) => Boolean(fleet && ORDERS[key].needs && !fleet.ships[ORDERS[key].needs]), doing = lacks(what) ? "go" : what;
  if (!fleets.length) return <><p className="oh-space-under">You have no ships of your own to send.</p><button type="button" className="oh-win-quiet" onClick={() => go("fleets")}>Build some</button></>;
  const order = { do: doing, from: "earth", to: doing === "carry" ? colonyIn(world, place, date)?.id || place : place }, tried = fleet ? withOrder(world, player, fleet.id, order, when) : null, now = fleet && fleetAt(world, fleet.id, date), next = tried && !tried.problem ? fleetAt(tried.world, fleet.id, date) : null, there = now && now.state !== "flying" && now.from === place && doing === "go", told = fleet?.order?.do === doing && placeOf(world, fleet.order.to) === place, ports = next ? placeOf(world, next.next || next.to) : "";
  return <div className="oh-stars-send">
    <small>Send a fleet here</small>
    {fleets.length > 1 && <label className="oh-space-line"><span>Which</span><select value={fleet?.id || ""} onChange={(event) => { said.clear(); setId(event.target.value); }}><option value="">Choose a fleet</option>{fleets.map((one) => <option key={one.id} value={one.id} data-no-translate="">{one.name}</option>)}</select></label>}
    {fleet && <><p className="oh-space-under">{shipsSaid(fleet.ships)}. {fleetLine(world, fleet, date)}.</p>
      <div className="oh-fleet-dos">{dos.map(([key, label]) => <button type="button" key={key} disabled={lacks(key)} aria-pressed={doing === key} onClick={() => { said.clear(); setWhat(key); }}><b>{label}</b>{lacks(key) && <span>No {SHIPS[ORDERS[key].needs].label} in it</span>}</button>)}</div>
      {doing === "carry" && <p className="oh-space-under">{peopleSaid(fleet.ships.ark * settlersEach(world, date))} from the Earth each time{settled ? "" : ", and the first of them found a colony here"}.</p>}
      {there ? <p className="oh-space-under">It is here.</p> : told ? <p className="oh-space-under">That is its order already.</p> : next && <div className="oh-space-line"><span>{ports === place ? "Gets here" : ports === "earth" ? "Loads at the Earth" : "First in port"}</span><b data-no-translate="">{next.due && next.due > date ? daySaid(next.due) : "Today"}</b></div>}
      {!told && tried?.problem && <p className="oh-space-under">{tried.problem}</p>}
      <button type="button" className="oh-space-go" disabled={said.busy || !next || there || told} onClick={() => void said.write((was) => withOrder(was, player, fleet.id, order, when))}>{doing === "go" ? "Send it" : doing === "carry" ? (settled ? "Bring people here" : "Settle this world") : "Make this world green"}</button></>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </div>;
}

// The gate at a star, or at the Sun: whole fleets step through on the day they set off, between any two that are open.
function Gate({ star, world, player, when, said, onTree }) {
  const { date } = when, sun = star === "sun", can = knows(world, "Star Gates", date), on = hisStar(world, star, date).gate, open = gateOpen(world, star, date), tried = can && !on ? withGate(world, player, star, when) : null;
  return <article>
    <small>Star gate</small>
    {on ? <p>{open ? "It is open. Whole fleets step through it to any other gate of yours, the day they set off." : <>It is being built, and opens on <span data-no-translate="">{daySaid(on)}</span>.</>}</p>
      : <p>{sun ? "One here and one at a star, and it is a single step between them." : "With one here and one at the Sun, it is a single step between them."}</p>}
    {!can && <button type="button" className="oh-win-quiet" onClick={() => onTree("Star Gates")}>You need Star Gates first</button>}
    {can && !on && <>{tried.problem && <p className="oh-space-under">{tried.problem}</p>}<button type="button" className="oh-space-go" disabled={said.busy || Boolean(tried.problem)} onClick={() => void said.write((was) => withGate(was, player, star, when))}>Build a gate here, {moneySaid(gatePrice())}</button></>}
    {on && open && !Object.entries(hisStars(world, date)).some(([key, one]) => key !== star && one.gate) && <p className="oh-space-under">It leads nowhere until there is another.</p>}
  </article>;
}
