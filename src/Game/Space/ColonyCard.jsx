/*! Open Historia — one colony, beside its ground on the one map: what he does there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It opens on what the colony needs most: the plot is marked on the ground and the district chosen, with its price, the days it takes and what it
// brings, so that one press is enough. A base of his is shown as the colony it would be, and is one from the first thing he builds. The ground is the
// map's (`map.ground`, SpaceMap.jsx): this says what stands on it, and is told which plot he presses. Every figure is colony.js's.
import { LegendHere } from "./people/Legend.jsx";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { armOf } from "../../runtime/carriedArms.js";
import { spaceHolds } from "../../runtime/space/age/credits.js";
import { diffGameDays } from "../../runtime/gameDates.js";
import { asColony, CALLINGS, chooses, colonyBy, colonyOn, DISTRICTS, gainOf, growthOf, mayChoose, metalOfDistrict, opensMore, plotOn, priceOfDistrict, readyOn, SENDS, withCalling, withColonyName, withDistrict, withoutNext, withSettlers, wouldDo } from "../../runtime/space/age/colony.js";
import { districtOf } from "../../runtime/space/age/districts.js";
import { homeWorldOf } from "../../runtime/space/age/homes.js";
import { canGreen } from "../../runtime/space/age/green.js";
import { landSaid, standsAt } from "../../runtime/space/age/lands.js";
import { shipWait, soonerAt } from "../../runtime/space/age/shipWait.js";
import { ARMOURY, buyFrom } from "../../runtime/shop.js";
import { coloniesOf } from "../../runtime/space/age/standing.js";
import { himOn } from "../../runtime/space/age/him.js";
import { ranked } from "../../runtime/religions/religions.js";
import { settlersShares } from "../../runtime/religions/settlers.js";
import { ruleAt } from "../../runtime/space/age/governed.js";
import { standsOn } from "../../runtime/space/age/plots.js";
import { groundName } from "../../runtime/space/places.js";
import { priceOf, waysTo } from "../../runtime/space/program.js";
import { daysOf, firstSaid, gainSaid, groundOf, lowerName, manySaid, metalSaid, peopleSaid, whySaid } from "./colonySaid.js";
import { GovernedLine, Governor, whoGoes } from "./Governor.jsx";
import { GreenCard } from "./GreenCard.jsx";
import { useIntoView } from "./intoView.js";
import { Lines } from "./Lines.jsx";
import { GoYourself } from "./Him.jsx";
import { LuxuriesHere } from "./Wares.jsx";
import { FactionRow } from "./Factions.jsx";
import { factionAt } from "../../runtime/space/age/theirs.js";
import { creditSaid, daySaid } from "./spaceView.js";
import { YouHave } from "./ChangeMoney.jsx";
import { FromResearch } from "./WorthNow.jsx";
import "./colony.css";

// (Whoever an Ark brought before there were homes. While there are fewer homes than people, nobody more comes and none are born: colony.js leftIn.)
const HOMELESS = "The rest live packed together in what they landed in. Until there are homes for them nobody more comes by themselves, and no children are born.";
const NONE = Object.freeze([]), TABS = [["build", "Build"], ["people", "People"], ["green", "Green"]];

// `at.colony`: a colony of his, or a base. `at.pick`: a district to begin with, or "people" for the people there.
export function ColonyCard({ at, world, when, go, ...more }) {
  const id = at.colony, seen = useMemo(() => asColony(world, id, when.date), [world, id, when.date]), colony = seen.id ? colonyBy(seen.world, seen.id) : null;
  if (!colony) return <article><p>{seen.problem || "It is not there any more."}</p><button type="button" className="oh-space-go" onClick={() => go({ colony: "", level: 1 })}>Back</button></article>;
  return <Colony key={`${id}:${at.pick || ""}`} {...more} {...{ id, when, go, world: seen.world, colony }} sent={Boolean(at.pick)} wanted={districtOf(at.pick) ? at.pick : ""} opens={TABS.some(([key]) => key === at.pick) ? at.pick : "build"} />;
}

function Colony({ id, world, colony, player, when, said, wanted, sent, opens, go, map, onTree, onFactions, onPeople }) {
  const { date } = when, now = useMemo(() => colonyOn(world, colony, date), [world, colony, date]), room = manySaid(now.room), [tab, setTab] = useState(opens), first = useMemo(() => chooses(world, colony, date), [world, colony, date]), { land } = standsAt(colony), holder = factionAt(world, colony.id), theirs = Boolean(holder?.left), lived = homeWorldOf(world, colony.place, date);
  const follow = useMemo(() => { const shares = colony.people > 0 ? settlersShares(world, date) : null; return shares && ranked(world, shares)[0]; }, [world, colony, date]);
  // (What he pressed himself; until then, and after each thing he builds, what the colony needs most.)
  const [mine, setMine] = useState({ at: null, what: wanted }), at = mine.at ?? first?.at ?? (lived ? now.free[0] ?? colony.plots[0]?.at : -1) ?? -1, stands = colony.plots.find((one) => one.at === at), what = mine.what || (at === first?.at ? first.what : stands ? "" : first?.what || "homes");
  const act = (change, done) => void said.write((was) => { const own = asColony(was, id, date); return own.problem ? own : change(own.world, own.id); }, done), says = useRef(said), card = useRef(null), [seen, setSeen] = useState({ part: "", n: sent ? 1 : 0 });
  useEffect(() => { says.current = said; });
  const onPick = useCallback((next) => { says.current.clear(); setTab("build"); setMine({ at: next, what: "" }); setSeen((was) => ({ part: "[data-plot]", n: was.n + 1 })); map.open?.(); }, [setTab, setMine, map]), { ground } = map, { seed, near } = groundOf(colony), towers = now.stage.rings >= 3, plots = useMemo(() => colony.plots.map((one) => ({ at: one.at, what: standsOn(one, date) || "site" })), [colony, date]);
  useEffect(() => { ground({ seed, near, plots, free: theirs ? NONE : now.free, pick: theirs ? -1 : at, towers, onPick }); }, [ground, seed, near, plots, now.free, at, towers, onPick, theirs]);
  useEffect(() => () => ground(null), [ground]);
  // (The card goes to what he pressed: a plot on the ground, or Build, People or Green. His jobs and the job board stand above all of those.)
  useEffect(() => {
    if (!seen.n) return undefined; const frame = requestAnimationFrame(() => { const its = card.current, part = seen.part ? its?.querySelector(seen.part) : its, box = its?.closest("aside"); if (part && box) box.scrollTop += part.getBoundingClientRect().top - box.getBoundingClientRect().top - 12; });
    return () => cancelAnimationFrame(frame);
  }, [seen]);
  const tabs = TABS.filter(([key]) => key !== "green" || canGreen(colony.place, world));
  return <div className="oh-colony" ref={card}>
    <nav className="oh-colony-tabs" aria-label="What to do there">{tabs.map(([key, name]) => <button type="button" key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>{name}</button>)}</nav>
    {tab === "green" ? <GreenCard {...{ place: colony.place, world, player, when, said, map, onTree }} go={(to) => { if (to.colony === id || to.colony === colony.id) { setTab("build"); setMine({ at: null, what: to.pick || "" }); } else go(to); }} /> : <>
      {lived && <article><p>This is the home of the {lived.name}, so the map shows their world and not your colony. Your colony stays as it is, but no new one can be founded here.</p></article>}
      <article className="oh-colony-sums">
        <p>{now.stage.name}{land?.named && land.name !== colony.name ? ` in ${landSaid(land)}` : ""}, on {groundName(colony.place)}</p>
        <div className="oh-space-line"><span>Living there</span><b>{peopleSaid(colony.people)}</b></div>
        <div className="oh-space-line"><span>Homes for</span><b>{room}</b></div>
        {follow && <div className="oh-space-line"><span>Religion</span><b data-no-translate="">{follow.name} {Math.round(follow.share)}%</b></div>}
        {!theirs && colony.people > now.room && <p className="oh-space-under">{HOMELESS}</p>}
        <div className="oh-space-line"><span>{theirs ? "Brings you, in trade" : "Makes"}</span><b>{creditSaid(now.made)} a month</b></div>
        {!theirs && now.costs > 0 && <div className="oh-space-line"><span>What it buys from the Earth</span><b>{creditSaid(now.costs)} a month</b></div>}
        {now.after && <div className="oh-space-line"><span>{`${/^o/i.test(now.after.name) ? "An" : "A"} ${now.after.name.toLowerCase()} at`}</span><b>{peopleSaid(now.after.people)}</b></div>}
        {!theirs && now.held && <p className="oh-space-under">{`To grow into a ${now.held.size.name.toLowerCase()} it needs ${now.held.good.toLowerCase()}.`}</p>}
        {holder && <FactionRow one={holder} world={world} onOpen={() => onFactions(holder.id)} />}
      </article>
      {theirs ? <article><p>They build here for themselves now, and pay their own way. You get some trade out of it. Win them back and it is yours to build again.</p><button type="button" className="oh-space-go" onClick={() => onFactions(holder.id)}>See what that takes</button></article> : tab === "build" ? <Build {...{ world, colony, player, date, now, first, at, what, stands, said, act, setMine, setTab, go, lived }} /> : <People {...{ world, colony, player, when, now, said, act, go }} />}
      {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
      <OnFoot {...{ id, colony, world, when, said, map, go }} />
      {!theirs && <Lines world={world} date={date} at={id} place={colony.place} />}
      {!theirs && <LuxuriesHere colony={colony} world={world} date={date} />}
      <LegendHere world={world} id={colony.id} onPeople={onPeople} />
    </>}
  </div>;
}

// Going about in it on foot (walk/Walk.jsx): once he is there himself. Until then, the way there.
function OnFoot({ id, colony, world, when, said, map, go }) {
  const him = himOn(world, when.date), at = him?.state === "there" ? him.at : him?.state === "waiting" ? him.from : "", key = colony.base || id;
  if (![id, colony.id, colony.base].filter(Boolean).includes(at)) return <GoYourself key={key} place={colony.place} first={key} {...{ world, when, said, go }} />;
  return <article><small>You are here</small><p>Go through its streets on foot, and meet who lives there.</p><button type="button" className="oh-space-go" onClick={() => map.walk(id)}>Walk here</button></article>;
}

function Build({ world, colony, player, date, now, first, at, what, stands, said, act, setMine, setTab, go, lived }) {
  const size = Math.max(now.size, now.built), holds = spaceHolds(world, player), rich = (price) => !(Number.isFinite(holds) && holds !== null && holds < price), prices = useMemo(() => Object.fromEntries(DISTRICTS.map(({ key }) => [key, priceOfDistrict(world, colony, key, date)])), [world, colony, date]), ready = useMemo(() => readyOn(world, colony, date), [world, colony, date]);
  const busy = stands && stands.on > date, waits = colony.next.find((one) => one.at === at), under = colony.plots.filter((one) => one.on > date).sort((a, b) => (a.on < b.on ? -1 : 1)), own = what && !busy && stands?.what !== what;
  // (Below the kinds and what it brings lies the button that builds it: it comes into view with each kind he presses.)
  const sure = useIntoView(own ? `${at} ${what}` : "");
  const gain = own ? gainOf(world, colony, at, what, date) : null, would = own ? wouldDo(colony, at, what) : null, all = { at: null, what: "" }, more = opensMore(world, colony, date);
  // (Why it takes so long to a planet, and where it would stand sooner: said before he pays.)
  const wait = shipWait(world, colony, date), sooner = wait ? soonerAt(world, colony, what, coloniesOf(world, date), date) : null;
  return <article data-plot="">
    <div className="oh-space-line"><span>Districts</span><b>{now.built} of {size}</b></div>
    {/* (Where the ground shows the world of another people there are no plots on it to press.) */}
    {lived && at >= 0 && <label className="oh-space-line"><span>Which one</span><select value={at} onChange={(event) => setMine({ at: Number(event.target.value), what: "" })}>{now.free.length > 0 && <option value={now.free.includes(at) ? at : now.free[0]}>A free plot</option>}{colony.plots.map((one, n) => <option key={one.at} value={one.at}>{districtOf(one.what).name} {colony.plots.slice(0, n + 1).filter(({ what: kind }) => kind === one.what).length}</option>)}</select></label>}
    {at < 0 && <p>{now.free.length ? "Press a free plot on the ground, marked in gold." : more?.people && colony.people >= now.room * 0.97 && now.room < more.people ? "It is full, and every plot is built on. Press one and put homes there, and it can grow again." : more?.people && more.domes ? `Every plot is built on. The next opens at ${peopleSaid(more.people)}, once you have found Domes. Press one to put something else there.` : more?.people ? `Every plot is built on. The next opens at ${peopleSaid(more.people)}. Press one to put something else there.` : more ? "Every plot is built on. More open once you have found Domes. Press one to put something else there." : "Every plot is built on. Press one to put something else there."}</p>}
    {at >= 0 && <>
      <h3>{busy ? `${districtOf(stands.what).name}, being ${stands.lost ? "mended" : "built"}` : stands ? districtOf(stands.what).name : "Put a district here"}</h3>
      {!stands && first?.at === at && <p className="oh-colony-first">{firstSaid(first, now.room - colony.people)}</p>}
      {first?.why === "swap" && first.at === at && <p className="oh-colony-first">{firstSaid(first)}</p>}
      {stands && !busy && <p>{districtOf(stands.what).does}{plotOn(colony, at, date)?.does > 1 ? ` It does ${Math.round((plotOn(colony, at, date).does - 1) * 100)}% more here.` : ""}</p>}
      {stands && !busy && stands.what === "garrison" && <Armoury {...{ player, date, said, rich }} />}
      {busy && stands.lost && <p>This dome lost its air on <span data-no-translate="">{daySaid(stands.lost)}</span>. It gives nothing until it is mended.</p>}
      {busy && <p>{districtOf(stands.what).does} Ready on <span data-no-translate="">{daySaid(stands.on)}</span>.{stands.was ? ` Until then the ${lowerName(stands.was)} there goes on.` : ""}</p>}
      {!busy && <>
        {stands && <small>Put something else there</small>}
        <div className="oh-colony-kinds" role="group" aria-label="Which district">{DISTRICTS.filter(({ key }) => key !== stands?.what).map(({ key, name }) => <button type="button" key={key} aria-pressed={what === key} data-first={(!stands || first?.why === "swap") && first?.at === at && first.what === key ? "" : undefined} onClick={() => { said.clear(); setMine({ at, what: key }); }}><b>{name}</b><span data-poor={rich(prices[key]) ? undefined : ""}>{creditSaid(prices[key])}</span></button>)}</div>
        {own && <>
          <ul className="oh-colony-gain">{gainSaid(gain, what).map((line) => <li key={line}>{line}</li>)}{whySaid(would, what).map((line) => <li key={line} data-why="">{line}</li>)}</ul>
          {wait && <p className="oh-space-under">It takes {daysOf(wait.days).replace(/^in /, "")}. Until {peopleSaid(wait.own)} live here everything comes from the Earth, and {wait.now ? "the ship is that long on its way" : <>the next ship leaves on <span data-no-translate="">{daySaid(wait.leaves)}</span>, when the two planets stand right for it</>}.{sooner && <> {`In ${sooner.name} it is ready ${daysOf(sooner.days)}.`} <button type="button" className="oh-win-quiet" onClick={() => go({ colony: sooner.id, pick: what })}>Build it there</button></>}</p>}
          <button type="button" ref={sure} className="oh-space-go" disabled={said.busy} onClick={() => act((was, own1) => withDistrict(was, player, { colony: own1, at, what, wait: !rich(prices[what]) }, { date }), () => setMine(all))}>{rich(prices[what]) ? `Build ${lowerName(what)}, ${creditSaid(prices[what])}` : `Build ${lowerName(what)} when there is money`}</button>
          <div className="oh-space-line"><span>Metal it takes</span><b>{metalSaid(metalOfDistrict(world, colony, what, date))}</b></div>
          <p className="oh-space-under">Ready {daysOf(diffGameDays(date, ready))}, on <span data-no-translate="">{daySaid(ready)}</span>.{rich(prices[what]) ? "" : ` It costs ${creditSaid(prices[what])}, and you have ${creditSaid(holds)}.`}</p>{rich(prices[what]) && <YouHave holds={holds} />}
        </>}
        {waits && <p className="oh-space-under">{districtOf(waits.what).name} waits here for the money. <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => act((was, own1) => withoutNext(was, own1, at, { date }))}>Forget it</button></p>}
      </>}
    </>}
    <GovernedLine world={world} place={colony.place} />
    {ruleAt(world, colony.place).mode === "hand" && <button type="button" className="oh-win-quiet oh-colony-who" onClick={() => setTab("people")}>Have somebody build it for you</button>}
    {under.length > 0 && <div className="oh-colony-list"><small>Being built</small>{under.slice(0, 6).map((one) => <button type="button" className="oh-win-row" key={one.at} onClick={() => setMine({ at: one.at, what: "" })}><span>{one.lost ? `${districtOf(one.what).name}, being mended` : districtOf(one.what).name}</span><em data-no-translate="">{daySaid(one.on)}</em></button>)}{under.length > 6 && <p className="oh-space-under">And {under.length - 6} more.</p>}</div>}
    {colony.next.length > 0 && <div className="oh-colony-list"><small>Waiting for the money</small>{colony.next.slice(0, 6).map((one) => <button type="button" className="oh-win-row" key={one.at} onClick={() => setMine({ at: one.at, what: one.what })}><span>{districtOf(one.what).name}</span><em>{creditSaid(prices[one.what])}</em></button>)}</div>}
  </article>;
}

// What the garrison there sells him for himself: an ordinary thing of his from then on (shop.js ARMOURY).
function Armoury({ player, date, said, rich }) {
  const [got, setGot] = useState("");
  return <div className="oh-colony-list"><small>Its armoury: weapons for yourself</small>
    {ARMOURY.map((goods) => <button type="button" className="oh-win-row" key={goods.id} disabled={said.busy || !rich(goods.price)} onClick={() => { setGot(""); void said.write((was) => buyFrom(was, player, { id: goods.id, date }), () => setGot(goods.name)); }}><span>{goods.name}<i>{armOf(goods).says}</i></span><em>{creditSaid(goods.price)}</em></button>)}
    {got && <p role="status" className="oh-space-under">{`Bought: ${got}. It's with your equipment on the You screen.`}</p>}
  </div>;
}

function People({ world, colony, player, when, now, said, act, go }) {
  const { date } = when, [name, setName] = useState(null), grows = growthOf(world, colony, date), left = now.room - colony.people, coming = colony.coming.reduce((sum, one) => sum + one.people, 0), way = useMemo(() => waysTo(world, colony.place, date, { people: true })[0], [world, colony.place, date]), holds = spaceHolds(world, player);
  return <>
    <article>
      <small>Growing</small>
      {/* (With more people than homes, what that means stands above.) */}
      {left < 0 ? null : left === 0 ? <p>It is full. Build more homes and it grows again.</p> : <>
        <div className="oh-space-line"><span>Born each month</span><b>{grows.born < 1000 ? "One now and then" : now.born.toLocaleString("en-GB")}</b></div>
        {/* (Below nothing: more of them move on to his other worlds than come.) */}
        {now.come < 0 ? <div className="oh-space-line"><span>Move away each month</span><b>{(-now.come).toLocaleString("en-GB")}</b></div>
          : <div className="oh-space-line"><span>Come to live there each month</span><b>{grows.come < 1000 ? "One now and then" : now.come.toLocaleString("en-GB")}</b></div>}
      </>}
      <p className="oh-space-under">Parks bring more people, and farms more children.</p>
      <FromResearch of={["come", "colonyKeep", "colonyMoney", "aloft"]} />
      {colony.coming.map((one, n) => <p key={`${one.on}:${n}`} className="oh-space-under">{peopleSaid(one.people)}, there on <span data-no-translate="">{daySaid(one.on)}</span></p>)}
      {way && <div className="oh-colony-list">{SENDS.map((many) => { const price = priceOf.people(world, colony.place, many, date), poor = Number.isFinite(holds) && holds !== null && holds < price; return <button type="button" className="oh-win-row" key={many} disabled={said.busy || poor} onClick={() => act((was, own) => withSettlers(was, player, { colony: own, many }, { date }))}><span>Send {many} people<i>There on <span data-no-translate="">{daySaid(way.arrives)}</span></i></span><em>{creditSaid(price)}</em></button>; })}</div>}
      {way && <YouHave holds={holds} />}
      {way && left - coming < 10 && left > 0 && <p className="oh-space-under">{left > coming ? <>There are homes for {(left - coming).toLocaleString("en-GB")} more. Nobody is turned away, but they live close together.</> : <>Those on their way take the last homes. Nobody is turned away, but they live close together.</>}</p>}
    </article>
    <Governor world={world} post={colony.place} when={when} said={said} go={go} write={(change, done) => act((was) => change(was), done)} onUp={(post) => go(whoGoes(post))} />
    <article>
      {mayChoose(colony) ? <>
        <small>What {colony.name} is for</small>
        <div className="oh-colony-kinds" role="group" aria-label="What it's for">{Object.entries(CALLINGS).map(([key, one]) => <button type="button" key={key} disabled={said.busy} aria-pressed={colony.calling === key} onClick={() => act((was, own) => withCalling(was, own, colony.calling === key ? "" : key, { date }))}><b>{one.name}</b><span>{districtOf(one.what).name}: double</span></button>)}</div>
      </> : <p className="oh-space-under">From a town of 1,000 on, you say what it is for, and that kind of district does double.</p>}
      <label className="oh-space-line"><span>Its name</span><input value={name ?? colony.name} maxLength={40} onChange={(event) => setName(event.target.value)} /></label>
      {name !== null && name.trim() && name.trim() !== colony.name && <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => act((was, own) => withColonyName(was, own, name, { date }), () => setName(null))}>Call it that</button>}
    </article>
  </>;
}
export default ColonyCard;
