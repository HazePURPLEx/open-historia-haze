/*! Open Historia — one colony, beside its ground on the one map: what he does there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It opens on what the colony needs most: the plot is marked on the ground and the district chosen, with its price, the days it takes and what it
// brings, so that one press is enough. A base of his is shown as the colony it would be, and is one from the first thing he builds. The ground is the
// map's (`map.ground`, SpaceMap.jsx): this says what stands on it, and is told which plot he presses. Every figure is colony.js's.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fortuneOf } from "../../runtime/character.js";
import { diffGameDays } from "../../runtime/gameDates.js";
import { asColony, CALLINGS, chooses, colonyBy, colonyOn, DISTRICTS, gainOf, growthOf, mayChoose, metalOfDistrict, opensMore, plotOn, priceOfDistrict, readyOn, SHIPLOAD, whoCanRun, withCalling, withColonyName, withDistrict, withoutNext, withOwnHand, withRunner, withSettlers, wouldDo } from "../../runtime/space/age/colony.js";
import { districtOf } from "../../runtime/space/age/districts.js";
import { canGreen } from "../../runtime/space/age/green.js";
import { landSaid, standsAt } from "../../runtime/space/age/lands.js";
import { runnerSaid } from "../../runtime/space/age/people.js";
import { standsOn } from "../../runtime/space/age/plots.js";
import { placeSaid } from "../../runtime/space/places.js";
import { priceOf, waysTo } from "../../runtime/space/program.js";
import { daysOf, firstSaid, gainSaid, groundOf, lowerName, metalSaid, peopleSaid, whySaid } from "./colonySaid.js";
import { GreenCard } from "./GreenCard.jsx";
import { Lines } from "./Lines.jsx";
import { FactionRow } from "./Factions.jsx";
import { factionAt } from "../../runtime/space/age/theirs.js";
import { daySaid, moneySaid } from "./spaceView.js";
import "./colony.css";

const NONE = Object.freeze([]), TABS = [["build", "Build"], ["people", "People"], ["green", "Green"]];

// `at.colony`: a colony of his, or a base. `at.pick`: a district to begin with.
export function ColonyCard({ at, world, when, go, ...more }) {
  const id = at.colony, seen = useMemo(() => asColony(world, id, when.date), [world, id, when.date]), colony = seen.id ? colonyBy(seen.world, seen.id) : null;
  if (!colony) return <article><p>{seen.problem || "It is not there any more."}</p><button type="button" className="oh-space-go" onClick={() => go({ colony: "", level: 1 })}>Back</button></article>;
  return <Colony key={`${id}:${at.pick || ""}`} {...more} {...{ id, when, go, world: seen.world, colony }} wanted={districtOf(at.pick) ? at.pick : ""} />;
}

function Colony({ id, world, colony, player, when, said, wanted, go, map, onTree, onFactions }) {
  const { date } = when, now = useMemo(() => colonyOn(world, colony, date), [world, colony, date]), [tab, setTab] = useState("build"), first = useMemo(() => chooses(world, colony, date), [world, colony, date]), { land } = standsAt(colony), holder = factionAt(world, colony.id), theirs = Boolean(holder?.left);
  // (What he pressed himself; until then, and after each thing he builds, what the colony needs most.)
  const [mine, setMine] = useState({ at: null, what: wanted }), at = mine.at ?? first?.at ?? -1, stands = colony.plots.find((one) => one.at === at), what = mine.what || (at === first?.at ? first.what : stands ? "" : first?.what || "homes");
  const act = (change, done) => void said.write((was) => { const own = asColony(was, id, date); return own.problem ? own : change(own.world, own.id); }, done), says = useRef(said);
  useEffect(() => { says.current = said; });
  const onPick = useCallback((next) => { says.current.clear(); setTab("build"); setMine({ at: next, what: "" }); }, [setTab, setMine]), { ground } = map, { seed, near } = groundOf(colony), towers = now.stage.rings >= 3, plots = useMemo(() => colony.plots.map((one) => ({ at: one.at, what: standsOn(one, date) || "site" })), [colony, date]);
  useEffect(() => { ground({ seed, near, plots, free: theirs ? NONE : now.free, pick: theirs ? -1 : at, towers, onPick }); }, [ground, seed, near, plots, now.free, at, towers, onPick, theirs]);
  useEffect(() => () => ground(null), [ground]);
  const tabs = TABS.filter(([key]) => key !== "green" || canGreen(colony.place, world));
  return <div className="oh-colony">
    <nav className="oh-colony-tabs" aria-label="What to do there">{tabs.map(([key, name]) => <button type="button" key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>{name}</button>)}</nav>
    {tab === "green" ? <GreenCard {...{ place: colony.place, world, player, when, said, map, onTree }} go={(to) => { if (to.colony === id || to.colony === colony.id) { setTab("build"); setMine({ at: null, what: to.pick || "" }); } else go(to); }} /> : <>
      <article className="oh-colony-sums">
        <p>{now.stage.name}{land?.named && land.name !== colony.name ? ` in ${landSaid(land)}` : ""}, on {placeSaid(colony.place)}</p>
        <div className="oh-space-line"><span>Living there</span><b>{peopleSaid(colony.people)}, room for {now.room.toLocaleString("en-GB")}</b></div>
        <div className="oh-space-line"><span>{theirs ? "Brings you, in trade" : "Makes"}</span><b>{moneySaid(now.made)} a month</b></div>
        {!theirs && <div className="oh-space-line"><span>From the Earth</span><b>{now.costs > 0 ? `${moneySaid(now.costs)} a month` : "Nothing"}</b></div>}
        {now.after && <div className="oh-space-line"><span>{`${/^o/i.test(now.after.name) ? "An" : "A"} ${now.after.name.toLowerCase()} at`}</span><b>{peopleSaid(now.after.people)}</b></div>}
        {!theirs && now.held && <p className="oh-space-under">{`To grow into a ${now.held.size.name.toLowerCase()} it needs ${now.held.good.toLowerCase()}.`}</p>}
        {holder && <FactionRow one={holder} world={world} onOpen={() => onFactions(holder.id)} />}
      </article>
      {!theirs && <Lines world={world} date={date} at={id} place={colony.place} />}
      {theirs ? <article><p>They build here for themselves now, and pay their own way. You get some trade out of it. Win them back and it is yours to build again.</p><button type="button" className="oh-space-go" onClick={() => onFactions(holder.id)}>See what that takes</button></article> : tab === "build" ? <Build {...{ world, colony, player, date, now, first, at, what, stands, said, act, setMine, setTab }} /> : <People {...{ world, colony, player, date, now, said, act }} />}
      {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
    </>}
  </div>;
}

function Build({ world, colony, player, date, now, first, at, what, stands, said, act, setMine, setTab }) {
  const holds = fortuneOf(world, player), rich = (price) => !(Number.isFinite(holds) && holds !== null && holds < price), prices = useMemo(() => Object.fromEntries(DISTRICTS.map(({ key }) => [key, priceOfDistrict(world, colony, key, date)])), [world, colony, date]), ready = useMemo(() => readyOn(world, colony, date), [world, colony, date]);
  const busy = stands && stands.on > date, waits = colony.next.find((one) => one.at === at), under = colony.plots.filter((one) => one.on > date).sort((a, b) => (a.on < b.on ? -1 : 1)), who = runnerSaid(world, colony.run), own = what && !busy && stands?.what !== what;
  const gain = own ? gainOf(world, colony, at, what, date) : null, would = own ? wouldDo(colony, at, what, date) : null, all = { at: null, what: "" }, more = opensMore(world, colony, date);
  return <article>
    <div className="oh-space-line"><span>Districts</span><b>{now.built} of {now.size}</b></div>
    {at < 0 && <p>{now.free.length ? "Press a free plot on the ground, marked in gold." : more?.stage && more.domes ? `Every plot is built on. More open when it is a ${more.stage.name.toLowerCase()}, once you have found Domes. Press one to put something else there.` : more?.stage ? `Every plot is built on. More open when it is a ${more.stage.name.toLowerCase()}. Press one to put something else there.` : more ? "Every plot is built on. More open once you have found Domes. Press one to put something else there." : "Every plot is built on. Press one to put something else there."}</p>}
    {at >= 0 && <>
      <h3>{busy ? `${districtOf(stands.what).name}, being built` : stands ? districtOf(stands.what).name : "Put a district here"}</h3>
      {!stands && first?.at === at && <p className="oh-colony-first">{firstSaid(first, now.room - colony.people)}</p>}
      {stands && !busy && <p>{districtOf(stands.what).does}{plotOn(colony, at, date)?.does > 1 ? ` It does ${Math.round((plotOn(colony, at, date).does - 1) * 100)}% more here.` : ""}</p>}
      {busy && <p>{districtOf(stands.what).does} Ready on <span data-no-translate="">{daySaid(stands.on)}</span>.{stands.was ? ` Until then the ${lowerName(stands.was)} there goes on.` : ""}</p>}
      {!busy && <>
        {stands && <small>Put something else there</small>}
        <div className="oh-colony-kinds" role="group" aria-label="Which district">{DISTRICTS.filter(({ key }) => key !== stands?.what).map(({ key, name }) => <button type="button" key={key} aria-pressed={what === key} data-first={!stands && first?.at === at && first.what === key ? "" : undefined} onClick={() => { said.clear(); setMine({ at, what: key }); }}><b>{name}</b><span data-poor={rich(prices[key]) ? undefined : ""}>{moneySaid(prices[key])}</span></button>)}</div>
        {own && <>
          <ul className="oh-colony-gain">{gainSaid(gain, what).map((line) => <li key={line}>{line}</li>)}{whySaid(would, what).map((line) => <li key={line} data-why="">{line}</li>)}</ul>
          <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => act((was, own1) => withDistrict(was, player, { colony: own1, at, what, wait: !rich(prices[what]) }, { date }), () => setMine(all))}>{rich(prices[what]) ? `Build ${lowerName(what)}, ${moneySaid(prices[what])}` : `Build ${lowerName(what)} when there is money`}</button>
          <div className="oh-space-line"><span>Metal it takes</span><b>{metalSaid(metalOfDistrict(world, colony, date))}</b></div>
          <p className="oh-space-under">Ready {daysOf(diffGameDays(date, ready))}, on <span data-no-translate="">{daySaid(ready)}</span>.{rich(prices[what]) ? "" : ` It costs ${moneySaid(prices[what])}, and you have ${moneySaid(holds)}.`}</p>
        </>}
        {waits && <p className="oh-space-under">{districtOf(waits.what).name} waits here for the money. <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => act((was, own1) => withoutNext(was, own1, at, { date }))}>Forget it</button></p>}
      </>}
    </>}
    {who ? <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => act((was, own1) => withOwnHand(was, own1, !colony.own, { date }))}>{colony.own ? <>Let {colony.run === "robots" ? "your robots" : <span data-no-translate="">{who.split(" ")[0]}</span>} build it</> : "Build it yourself again"}</button> : <button type="button" className="oh-win-quiet oh-colony-who" onClick={() => setTab("people")}>Have somebody build it for you</button>}
    {who && !colony.own && <p className="oh-space-under">{colony.run === "robots" ? <>Your robots choose and build on the first of each month, out of your money. You can still build here too.</> : <><span data-no-translate="">{who.split(" ")[0]}</span> chooses and builds on the first of each month, out of your money. You can still build here too.</>}</p>}
    {under.length > 0 && <div className="oh-colony-list"><small>Being built</small>{under.slice(0, 6).map((one) => <button type="button" className="oh-win-row" key={one.at} onClick={() => setMine({ at: one.at, what: "" })}><span>{districtOf(one.what).name}</span><em data-no-translate="">{daySaid(one.on)}</em></button>)}{under.length > 6 && <p className="oh-space-under">And {under.length - 6} more.</p>}</div>}
    {colony.next.length > 0 && <div className="oh-colony-list"><small>Waiting for the money</small>{colony.next.slice(0, 6).map((one) => <button type="button" className="oh-win-row" key={one.at} onClick={() => setMine({ at: one.at, what: one.what })}><span>{districtOf(one.what).name}</span><em>{moneySaid(prices[one.what])}</em></button>)}</div>}
  </article>;
}

function People({ world, colony, player, date, now, said, act }) {
  const [name, setName] = useState(null), who = useMemo(() => whoCanRun(world, date), [world, date]), grows = growthOf(world, colony, date), left = now.room - colony.people, coming = colony.coming.reduce((sum, one) => sum + one.people, 0), go = useMemo(() => waysTo(world, colony.place, date, { people: true })[0], [world, colony.place, date]), holds = fortuneOf(world, player);
  return <>
    <article>
      <small>Growing</small>
      {left <= 0 ? <p>It is full. Build more homes and it grows again.</p> : <>
        <div className="oh-space-line"><span>Born each month</span><b>{grows.born < 1000 ? "One now and then" : now.born.toLocaleString("en-GB")}</b></div>
        <div className="oh-space-line"><span>Come to live there each month</span><b>{grows.come < 1000 ? "One now and then" : now.come.toLocaleString("en-GB")}</b></div>
      </>}
      <p className="oh-space-under">Parks bring more people, and farms more children.</p>
      {colony.coming.map((one, n) => <p key={`${one.on}:${n}`} className="oh-space-under">{peopleSaid(one.people)}, there on <span data-no-translate="">{daySaid(one.on)}</span></p>)}
      {go && <div className="oh-colony-list">{[10, SHIPLOAD].map((many) => { const price = priceOf.people(world, colony.place, many, date), poor = Number.isFinite(holds) && holds !== null && holds < price; return <button type="button" className="oh-win-row" key={many} disabled={said.busy || poor} onClick={() => act((was, own) => withSettlers(was, player, { colony: own, many }, { date }))}><span>Send {many} people<i>There on <span data-no-translate="">{daySaid(go.arrives)}</span></i></span><em>{moneySaid(price)}</em></button>; })}</div>}
      {go && left - coming < 10 && left > 0 && <p className="oh-space-under">{left > coming ? <>There are homes for {(left - coming).toLocaleString("en-GB")} more. Nobody is turned away, but they live close together.</> : <>Those on their way take the last homes. Nobody is turned away, but they live close together.</>}</p>}
    </article>
    <article>
      <small>Who runs it</small>
      <label className="oh-space-line"><span>Run by</span><select value={colony.run} disabled={said.busy} onChange={(event) => { const run = event.target.value; act((was, own) => withRunner(was, own, run, { date })); }}><option value="">Nobody</option><option value="robots">Your robots</option>{who.map((one) => <option key={one.id} value={one.id} data-no-translate="">{one.name}</option>)}</select></label>
      <p className="oh-space-under">Somebody you know, or your robots. They can build it for you.</p>
      {mayChoose(colony) ? <>
        <small className="oh-colony-for">What it&apos;s for</small>
        <div className="oh-colony-kinds" role="group" aria-label="What it's for">{Object.entries(CALLINGS).map(([key, one]) => <button type="button" key={key} disabled={said.busy} aria-pressed={colony.calling === key} onClick={() => act((was, own) => withCalling(was, own, colony.calling === key ? "" : key, { date }))}><b>{one.name}</b><span>{districtOf(one.what).name}: double</span></button>)}</div>
      </> : <p className="oh-space-under">From a town of 1,000 on, you say what it is for, and that kind of district does double.</p>}
      <label className="oh-space-line"><span>Its name</span><input value={name ?? colony.name} maxLength={40} onChange={(event) => setName(event.target.value)} /></label>
      {name !== null && name.trim() && name.trim() !== colony.name && <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => act((was, own) => withColonyName(was, own, name, { date }), () => setName(null))}>Call it that</button>}
    </article>
  </>;
}
export default ColonyCard;
