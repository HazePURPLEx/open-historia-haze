/*! Open Historia — what goes between his stars, and who is after it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the card of a star of his, under what it makes and needs: the routes to and from it, opened and closed here, and whether
// pirates can get at any of it (runtime/space/age/economy.js, pirates.js). And at the top of a star's card: a storm on it (surprises.js), and how to end the pirates who live there.
import React, { useState } from "react";
import { daysBetween, flowsAt, givesOn, routesOf, starAt, storeAt, storeKey, withoutRoute, withRoute } from "../../runtime/space/age/economy.js";
import { fleetAt, fleetsOf, shipsSaid, withOrder } from "../../runtime/space/age/fleets.js";
import { knows } from "../../runtime/space/age/knows.js";
import { LINES } from "../../runtime/space/age/lines.js";
import { farPiratesOn } from "../../runtime/space/age/farPirates.js";
import { goodSaid, haulOf, longRoads, piratesOn, starSaid } from "../../runtime/space/age/pirates.js";
import { isArmed } from "../../runtime/space/age/raids.js";
import { coloniesOf } from "../../runtime/space/age/standing.js";
import { worldsRound } from "../../runtime/space/age/stars.js";
import { stormSaid } from "../../runtime/space/age/surprises.js";
import { AtTheirBase } from "./Battles.jsx";
import { foeOf } from "../../runtime/space/age/bands.js";
import { forceSaid } from "../../runtime/space/age/battles.js";
import { creditSaid, daySaid, fleetLine, spanSaid } from "./spaceView.js";
import { NextRaids } from "./weapons/AtWork.jsx";
import "./roads.css";

const loads = (many) => Math.round(many).toLocaleString("en-GB");

// One press for each fleet of his with a warship in it, and the day it would be there; or how to come by one.
function Warships({ world, player, when, said, go, onTree, star }) {
  const { date } = when, place = coloniesOf(world, date).find((one) => starAt(one.place) === star)?.place || worldsRound(star)[0]?.key, armed = fleetsOf(world).filter(({ ships }) => isArmed(ships));
  if (!armed.length) return <button type="button" className="oh-space-go" onClick={() => (knows(world, "Cruisers", date) ? go({ page: "fleets", pick: "yard:cruiser" }) : onTree("Cruisers"))}>{knows(world, "Cruisers", date) ? "Build a Cruiser" : "Research Cruisers"}</button>;
  return <>{armed.map((fleet) => {
    const order = { do: "go", to: place }, tried = withOrder(world, player, fleet.id, order, when), next = tried.problem ? null : fleetAt(tried.world, fleet.id, date), told = fleet.order?.do === "go" && starAt(fleet.order.to) === star;
    return <button type="button" className="oh-win-row oh-space-find" key={fleet.id} disabled={said.busy || told || !next} onClick={() => void said.write((was) => withOrder(was, player, fleet.id, order, when))}>
      <span>{told ? <><span data-no-translate="">{fleet.name}</span>: {fleetLine(world, fleet, date)}</> : <>Send <span data-no-translate="">{fleet.name}</span> to {starSaid(star)}</>}<i>{shipsSaid(fleet.ships)}</i></span><em>{told ? "" : !next ? "Can't reach it" : next.due > date ? `There on ${daySaid(next.due)}` : "There today"}</em>
    </button>;
  })}</>;
}

// On the card of a region of his that they rob: how to keep it safe, and how to end it.
export function RegionPirates(shared) {
  const { world, when, at, said, go } = shared, pirates = farPiratesOn(world, when.date); if (!pirates || pirates.region !== at.region) return null;
  return <article className="oh-roads" data-pirates="">
    <small>Pirates</small>
    <p>{pirates.taken ? `They have robbed you ${pirates.taken === 1 ? "once" : `${loads(pirates.taken)} times`} here` : "They have taken nothing of yours yet"}. {pirates.guard ? <>It is safe with <span data-no-translate="">{pirates.guard.name}</span> there.</> : "A Cruiser in port at any star here keeps it safe."}</p>
    {pirates.base ? <button type="button" className="oh-win-row oh-space-find" onClick={() => go({ star: pirates.base, level: 2 })}><span>End it: they live at {starSaid(pirates.base)}</span><em>See it</em></button> : !pirates.guard && <Warships {...shared} star={pirates.star} />}
  </article>;
}

// The star they live at, once that is known.
export function PirateBase(shared) {
  const { world, when, at, said } = shared, [band, pirates] = [["pirates", piratesOn(world, when.date)], ["farPirates", farPiratesOn(world, when.date)]].find(([, one]) => one?.base && one.base === at.star) || []; if (!pirates) return null;
  return <article className="oh-roads" data-pirates="">
    <small>The pirates live here</small>
    <p>{pirates.taken ? `They have robbed you ${pirates.taken === 1 ? "once" : `${loads(pirates.taken)} times`}` : "They have taken nothing of yours yet"}. There is {creditSaid(haulOf(pirates.took))} in their stores. They have {forceSaid(foeOf(world, band, "base", when.date).ships)} here. Beat them, and that is the end of them, and the stores are yours.</p>
    <AtTheirBase {...shared} star={at.star} band={band} />
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}

// A storm that keeps the ships of a star in port, or is on its way: at the top of its card, for the month it matters.
export function Storm({ world, date, star }) {
  const said = stormSaid(world, star, date);
  return said ? <article className="oh-roads" data-pirates=""><p>{said}</p></article> : null;
}

export function Roads(shared) {
  const { world, when, said, go, at } = shared, { date } = when, star = at.star || "sun", [open, setOpen] = useState(false);
  const his = [...new Set(["sun", ...coloniesOf(world, date).map(({ place }) => starAt(place))])], others = his.filter((one) => one !== star && storeKey(world, one, date) !== storeKey(world, star, date) && (one !== "sun" || coloniesOf(world, date).some(({ place }) => starAt(place) === "sun")));
  const routes = routesOf(world).filter(({ from, to }) => from === star || to === star), roads = longRoads(world, date).filter(({ from, to }) => from === star || to === star), pirates = piratesOn(world, date), unsafe = new Set((pirates?.unsafe || []).map(({ id }) => id)), bare = roads.filter(({ id }) => unsafe.has(id)), far = bare.length ? (bare[0].to === "sun" ? bare[0].from : bare[0].to) : "";
  const canOpen = his.includes(star) && others.length > 0 && coloniesOf(world, date).some(({ place }) => starAt(place) === star);
  if (!routes.length && !roads.length && !canOpen) return null;
  const safety = (id) => { const guard = pirates?.safe.find((one) => one.id === id)?.guard; return unsafe.has(id) ? <i data-no="">Pirates can get at it</i> : guard ? <i>Safe with {guard.name} there</i> : null; };
  return <article className="oh-roads">
    <small>To and from other stars</small>
    {routes.map((one) => { const other = one.from === star ? one.to : one.from, same = storeKey(world, one.from, date) === storeKey(world, one.to, date); return <div key={one.id}>
      <span>{`${goodSaid(world, one.line, date)} ${one.from === star ? "to" : "from"} ${starSaid(other)}`}<i>{same ? "Goes by itself now: there is no road between them any more" : one.on > date ? `The first is there on ${daySaid(one.on)}` : givesOn(world, one, date) ? "What is needed goes every month" : "Nothing goes until there is some to spare."}</i>{!same && safety(one.id)}</span>
      <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withoutRoute(was, one.id))}>Close it</button>
    </div>; })}
    {roads.filter(({ fleet }) => fleet).map((one) => <div key={one.id}><span><span data-no-translate="">{one.fleet.name}</span><i>{fleetLine(world, one.fleet, date)}</i>{safety(one.id)}</span><button type="button" className="oh-win-quiet" onClick={() => go({ page: "fleets", pick: one.id })}>See it</button></div>)}
    {!routes.length && canOpen && !open && <p>What one star has to spare can go to another that is short of it, month by month and by itself.</p>}
    {canOpen && (open ? <Open {...shared} star={star} others={others} close={() => setOpen(false)} /> : <button type="button" className="oh-space-go" data-quiet="" onClick={() => { said.clear(); setOpen(true); }}>Open a route</button>)}
    {pirates?.next && roads.some(({ id }) => id === pirates.next.road) && <NextRaids world={world} date={date} />}
    {bare.length > 0 && <div className="oh-roads-guard"><p data-no="">{`Pirates are about. A Cruiser in port at ${starSaid(far)} keeps the road safe.`}</p><Warships {...shared} star={far} />{pirates.base && <button type="button" className="oh-win-row oh-space-find" onClick={() => go({ star: pirates.base, level: 2 })}><span>End it: they live at {starSaid(pirates.base)}</span><em>See it</em></button>}</div>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}

// A new one: what goes, which way, and how long the first of it takes.
function Open({ world, when, said, star, others, close }) {
  const { date } = when, lines = LINES.filter(({ from, stays }) => from && !stays), flows = Object.fromEntries([star, ...others].map((one) => [one, flowsAt(world, one, date)])), lacks = (one, key) => Math.max(0, (flows[one]?.[key]?.need || 0) - (flows[one]?.[key]?.made || 0)), spare = (one, key) => Math.max(0, (flows[one]?.[key]?.made || 0) - (flows[one]?.[key]?.need || 0));
  // (It begins with what is shortest here or there and is to be had at the other end; where nothing is, with what this star is shortest of. Never with taking from one that is short itself.)
  const needsHere = (one) => (one.to === star ? lacks(star, one.line) : -lacks(star, one.line)), ways = others.flatMap((other) => lines.flatMap(({ key }) => [[star, other], [other, star]].map(([from, to]) => ({ from, to, line: key, goes: Math.min(spare(from, key), lacks(to, key)) })))).filter((one) => !routesOf(world).some(({ from, to, line }) => from === one.from && to === one.to && line === one.line)).sort((a, b) => b.goes - a.goes || needsHere(b) - needsHere(a));
  const [pick, setPick] = useState(() => ways[0] || { from: star, to: others[0], line: lines[0].key }), days = daysBetween(world, pick.from, pick.to, date), other = pick.from === star ? pick.to : pick.from, out = pick.from === star, set = (more) => { said.clear(); setPick({ ...pick, ...more }); };
  const good = (key) => goodSaid(world, key, date).toLowerCase(), has = spare(pick.from, pick.line), store = storeAt(world, pick.from, date)[pick.line] || 0, short = lacks(pick.to, pick.line);
  return <div className="oh-roads-open">
    <label className="oh-space-line"><span>What goes</span><select value={pick.line} onChange={(event) => set({ line: event.target.value })}>{lines.map(({ key }) => <option key={key} value={key}>{goodSaid(world, key, date)}</option>)}</select></label>
    <label className="oh-space-line"><span>Which way</span><select value={`${out ? "to" : "from"} ${other}`} onChange={(event) => { const [way, one] = event.target.value.split(" "); set(way === "to" ? { from: star, to: one } : { from: one, to: star }); }}>{others.flatMap((one) => [["to", `To ${starSaid(one)}`], ["from", `From ${starSaid(one)}`]].map(([way, text]) => <option key={`${way} ${one}`} value={`${way} ${one}`}>{text}</option>))}</select></label>
    <p>{`${starSaid(pick.from).replace(/^the /, "The ")} ${has >= 0.5 ? `makes ${loads(has)} loads of ${good(pick.line)} a month more than it needs` : `makes no more ${good(pick.line)} than it needs`}${store >= 0.5 ? `, and has ${loads(store)} in store` : ""}. ${starSaid(pick.to).replace(/^the /, "The ")} ${short >= 0.5 ? `is short of ${loads(short)} a month` : "is short of none"}.`}</p>
    {has < 0.5 && store < 0.5 && <p className="oh-space-under">Nothing goes until there is some to spare.</p>}
    <div className="oh-space-line"><span>The first is there</span><b data-no-translate="">{days === null ? "Out of reach" : days ? `in ${spanSaid(days)}` : "Today"}</b></div>
    <button type="button" className="oh-space-go" disabled={said.busy || days === null} onClick={() => void said.write((was) => withRoute(was, pick, date), close)}>Open it</button>
    <button type="button" className="oh-win-quiet" onClick={close}>Not now</button>
  </div>;
}
