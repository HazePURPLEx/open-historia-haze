/*! Open Historia — the page of one colony: how it is, what it needs most, what is being built © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A proposal, not part of the game yet. It stands in the place of the six-sided tiles and their long card: everything he does for a colony without going there. Every figure and every sentence about one is the game's (colony.js, colonySaid.js).
import React, { useMemo, useRef, useState } from "react";
import { diffGameDays } from "../../../../../src/runtime/gameDates.js";
import { asColony, CALLINGS, chooses, colonyBy, colonyOn, DISTRICTS, gainOf, growthOf, mayChoose, opensMore, plotFor, priceOfDistrict, readyOn, SENDS, withCalling, withColonyName, withDistrict, withoutNext, withSettlers } from "../../../../../src/runtime/space/age/colony.js";
import { spaceHolds } from "../../../../../src/runtime/space/age/credits.js";
import { districtOf } from "../../../../../src/runtime/space/age/districts.js";
import { governorSaid, MODES, ruleAt } from "../../../../../src/runtime/space/age/governed.js";
import { withRule, withSomebody } from "../../../../../src/runtime/space/age/governors.js";
import { shipWait } from "../../../../../src/runtime/space/age/shipWait.js";
import { factionAt } from "../../../../../src/runtime/space/age/theirs.js";
import { groundName } from "../../../../../src/runtime/space/places.js";
import { priceOf, waysTo } from "../../../../../src/runtime/space/program.js";
import { daysOf, firstSaid, gainSaid, lowerName, manySaid, peopleSaid } from "../../../../../src/Game/Space/colonySaid.js";
import { creditSaid, daySaid } from "../../../../../src/Game/Space/spaceView.js";
import "./colonyPage.css";

const Line = ({ says, children }) => <div className="oh-town-line"><dt>{says}</dt><dd>{children}</dd></div>;

const HOMELESS = "The rest live packed together in what they landed in. Until there are homes for them nobody more comes by themselves, and no children are born.", FEW = 1000;
/** What the page shows of it on a day. `mine`: a kind of building he chose himself, or "". `over`: the plot whose building makes way for it, or null. */
const looksAt = (world, id, date, mine, over) => {
  const colony = colonyBy(world, id), first = chooses(world, colony, date), what = mine || (over === null ? first?.what : "") || "", at = !what ? -1 : over ?? (what === first?.what ? first.at : plotFor(world, colony, what, date));
  const under = colony.plots.filter((one) => one.on > date).sort((a, b) => (a.on < b.on ? -1 : 1)), stands = DISTRICTS.map(({ key, name }) => ({ key, name, many: colony.plots.filter((one) => one.what === key && one.on <= date).length })).filter(({ many }) => many);
  const holder = factionAt(world, colony.id);
  return { colony, first, what, at, under, holder, theirs: Boolean(holder?.left), grows: growthOf(world, colony, date), way: waysTo(world, colony.place, date, { people: true })[0], wait: shipWait(world, colony, date), stood: colony.plots.find((one) => one.at === at && one.on <= date), stands, holds: spaceHolds(world) ?? Infinity, rule: ruleAt(world, colony.place), by: governorSaid(world, colony.place), now: colonyOn(world, colony, date), more: opensMore(world, colony, date), prices: Object.fromEntries(DISTRICTS.map(({ key }) => [key, priceOfDistrict(world, colony, key, date)])), gain: what && at >= 0 ? gainSaid(gainOf(world, colony, at, what, date), what) : [] };
};
const why = (first, left) => { const said = firstSaid(first, left), name = `${districtOf(first.what).name}: `, rest = said.startsWith(name) ? said.slice(name.length) : said; return rest.charAt(0).toUpperCase() + rest.slice(1); };

/** `id`: a colony, or a base that would become one. `write(change)`: makes a change, { world } or { world, problem }, and says the problem. `picture`: of the colony as it is. `there`: whether he is there himself. `onFactions(id)`: the page of the people who live there. */
export function ColonyPage({ id, world, date, onClose, ...more }) {
  const seen = useMemo(() => asColony(world, id, date), [world, id, date]);
  if (!seen.id || !colonyBy(seen.world, seen.id)) return <main className="oh-town"><section><p>{seen.problem || "It is not there any more."}</p><button type="button" onClick={onClose}>Close</button></section></main>;
  return <Page key={id} {...more} {...{ date, onClose }} world={seen.world} id={seen.id} write={(change, done) => more.write((was) => { const own = asColony(was, id, date); return own.problem ? own : change(own.world, own.id); }, done)} />;
}

function Page({ world, id, player, date, picture, there, write, onWalk, onGo, onMap, onFactions, onClose }) {
  const [mine, setMine] = useState(""), [over, setOver] = useState(null), [all, setAll] = useState(false), [name, setName] = useState(null), look = looksAt(world, id, date, mine, over), { colony, now, first, what, at, prices, gain, more, under, stands, holds, rule, by, holder, theirs, grows, way, wait, stood } = look, poor = (key) => prices[key] > holds, full = Math.min(1, colony.people / Math.max(1, now.room)), left = now.room - colony.people;
  const needs = useRef(null), run = (mode) => write((was) => { const some = mode === "hand" || ruleAt(was, colony.place).run ? was : withSomebody(was, colony.place, "local", date); return withRule(some, colony.place, { mode }, { date }); }), forget = () => { setMine(""); setOver(null); setAll(false); };
  const build = () => write((was, own) => withDistrict(was, player, { colony: own, at, what, wait: poor(what) }, { date }), forget), called = () => write((was, own) => withColonyName(was, own, name, { date }), () => setName(null)), makesWay = over === null ? null : colony.plots.find((one) => one.at === over);
  const asks = what && at >= 0, title = theirs ? "They rule themselves" : makesWay ? `In place of the ${lowerName(makesWay.what)}` : mine && mine !== first?.what ? "Your own choice" : "What it needs most";
  return <main className="oh-town">
    <header>
      <img src={picture} alt={`${colony.name} as it is now`} />
      <button type="button" className="oh-town-shut" aria-label="Close" onClick={onClose}>×</button>
      <div className="oh-town-head">
        <div>{name === null ? <h1><span data-no-translate="">{colony.name}</span>{!theirs && <button type="button" className="oh-town-quiet" onClick={() => setName(colony.name)}>Rename</button>}</h1> : <form onSubmit={(event) => { event.preventDefault(); if (name.trim() && name.trim() !== colony.name) called(); else setName(null); }}><input aria-label="Its name" autoFocus maxLength={40} value={name} onChange={(event) => setName(event.target.value)} /><button type="submit">Call it that</button></form>}<p>{now.stage.name} on {groundName(colony.place)}</p></div>
        <div className="oh-town-ways">{there ? <button type="button" className="oh-town-gold" onClick={onWalk}>Walk here</button> : <button type="button" className="oh-town-gold" onClick={onGo}>Fly there</button>}<button type="button" onClick={onMap}>Show on the map</button></div>
      </div>
    </header>
    <section aria-labelledby="oh-town-is">
      <h2 id="oh-town-is">How it is</h2>
      <p className="oh-town-big">{peopleSaid(colony.people)}</p>
      <div className="oh-town-bar" role="img" aria-label={`Homes for ${manySaid(now.room)}`}><i style={{ width: `${full * 100}%` }} /></div>
      <p>Homes for {manySaid(now.room)}{now.after ? `. ${/^o/i.test(now.after.name) ? "An" : "A"} ${now.after.name.toLowerCase()} at ${manySaid(now.after.people)}` : ""}.</p>
      {!theirs && left < 0 && <p>{HOMELESS}</p>}
      {!theirs && left === 0 && <p>It is full. Build more homes and it grows again.</p>}
      <dl>
        <Line says={theirs ? "Brings you, in trade" : "Makes a month"}>{creditSaid(now.made)}</Line>
        {!theirs && now.costs > 0 && <Line says="Buys from the Earth">{creditSaid(now.costs)}</Line>}
        {!theirs && left > 0 && <Line says="Born a month">{grows.born < FEW ? "One now and then" : manySaid(now.born)}</Line>}
        {!theirs && left > 0 && <Line says={now.come < 0 ? "Move away a month" : "Come to live here a month"}>{now.come < 0 ? manySaid(-now.come) : grows.come < FEW ? "One now and then" : manySaid(now.come)}</Line>}
        {now.soldiers > 0 && <Line says="Soldiers">{manySaid(now.soldiers)}</Line>}
      </dl>
      {!theirs && now.held && <p>To grow into {/^o/i.test(now.held.size.name) ? "an" : "a"} {now.held.size.name.toLowerCase()} it needs {now.held.good.toLowerCase()}.</p>}
      {!theirs && mayChoose(colony) && <label className="oh-town-for"><span>What it is for</span><select value={colony.calling || ""} onChange={(event) => { const calling = event.target.value; write((was, own) => withCalling(was, own, calling, { date })); }}><option value="">Nothing special</option>{Object.entries(CALLINGS).map(([key, one]) => <option key={key} value={key}>{one.name}: {districtOf(one.what).name.toLowerCase()} does double</option>)}</select></label>}
      {!theirs && way && <><h2>Send people</h2><div className="oh-town-send">{SENDS.map((many) => { const price = priceOf.people(world, colony.place, many, date); return <button type="button" key={many} disabled={price > holds} onClick={() => write((was, own) => withSettlers(was, player, { colony: own, many }, { date }))}><b>{many} people</b><span data-poor={price > holds ? "" : undefined}>{creditSaid(price)}</span></button>; })}</div><p>There on <span data-no-translate="">{daySaid(way.arrives)}</span>.</p></>}
      {colony.coming.map((one, n) => <p key={`${one.on}:${n}`}>{peopleSaid(one.people)} on the way, there on <span data-no-translate="">{daySaid(one.on)}</span>.</p>)}
    </section>
    <section aria-labelledby="oh-town-needs" ref={needs}>
      <h2 id="oh-town-needs">{title}</h2>
      {theirs ? <><p>They build here for themselves now, and pay their own way. You get some trade out of it. Win them back and it is yours to build again.</p><button type="button" className="oh-town-gold oh-town-wide" onClick={() => onFactions(holder.id)}>See what that takes</button></>
        : !asks ? makesWay ? <p>Choose what is built there instead. Until it is ready, what stands there goes on.</p> : <><p className="oh-town-big">{now.free.length || under.length ? "Nothing just now" : "More room"}</p>{!now.free.length && <p>Every place is built on.{more?.people ? ` The next opens at ${peopleSaid(more.people)}${more.domes ? ", once you have found Domes" : ""}.` : more?.domes ? " The next opens once you have found Domes." : ""} Press what stands there to put something else in its place.</p>}</> : <>
        <p className="oh-town-big">{districtOf(what).name}</p>
        {what === first?.what && over === null ? <p>{why(first, left)}</p> : <p>{districtOf(what).does}</p>}
        {stood && <p>It takes the place of the {lowerName(stood.what)}, which goes on until then.</p>}
        <ul>{gain.map((line) => <li key={line}>{line}</li>)}</ul>
        <button type="button" className="oh-town-gold oh-town-wide" onClick={build}>{poor(what) ? `Build ${lowerName(what)} when there is money` : `Build ${lowerName(what)}, ${creditSaid(prices[what])}`}</button>
        <p>Ready {daysOf(diffGameDays(date, readyOn(world, colony, date)))}.{stood ? "" : ` ${now.free.length === 1 ? "One place is" : `${now.free.length} places are`} free.`}{poor(what) ? ` It costs ${creditSaid(prices[what])}, and you have ${creditSaid(holds)}.` : ""}</p>
        {wait && <p>It takes so long because until {peopleSaid(wait.own)} live here everything comes from the Earth{wait.now ? "" : <>, and the next ship leaves on <span data-no-translate="">{daySaid(wait.leaves)}</span></>}.</p>}
      </>}
      {!theirs && (now.free.length > 0 || makesWay) && <button type="button" className="oh-town-plain" aria-expanded={all} onClick={() => (all ? forget() : setAll(true))}>{all ? "Close the list" : "Build something else"}</button>}
      {!theirs && all && <div className="oh-town-kinds" role="group" aria-label="What to build">{DISTRICTS.filter(({ key }) => key !== makesWay?.what).map(({ key, name: kind }) => <button type="button" key={key} aria-pressed={what === key} onClick={() => setMine(key)}><b>{kind}</b><span data-poor={poor(key) ? "" : undefined}>{creditSaid(prices[key])}</span></button>)}</div>}
    </section>
    <section aria-labelledby="oh-town-built">
      <h2 id="oh-town-built">Being built</h2>
      {under.length ? under.map((one) => { const days = diffGameDays(date, one.on), whole = Math.max(1, diffGameDays(one.lost || one.since, one.on)); return <div key={one.at} className="oh-town-site"><span>{districtOf(one.what).name}{one.lost ? ", being mended" : ""}</span><b data-no-translate="">{daySaid(one.on)}</b><div className="oh-town-bar"><i style={{ width: `${Math.min(100, Math.max(2, (1 - days / whole) * 100))}%` }} /></div></div>; }) : <p>Nothing at the moment.</p>}
      {colony.next.map((one) => <div key={one.at} className="oh-town-site"><span>{districtOf(one.what).name}</span><b>waits for {creditSaid(prices[one.what])}</b>{!theirs && <button type="button" className="oh-town-quiet" onClick={() => write((was, own) => withoutNext(was, own, one.at, { date }))}>Forget it</button>}</div>)}
      <h2>Standing</h2>
      {stands.length ? <ul className="oh-town-stands">{stands.map(({ key, name: kind, many }) => <li key={key}>{theirs ? <>{kind}{many > 1 && <b>{many}</b>}</> : <button type="button" aria-pressed={makesWay?.what === key} title="Put something else in its place" onClick={() => { const one = colony.plots.findLast((plot) => plot.what === key && plot.on <= date); if (over === one.at) forget(); else { setOver(one.at); setMine(""); setAll(true); requestAnimationFrame(() => needs.current?.scrollIntoView({ block: "nearest" })); } }}>{kind}{many > 1 && <b>{many}</b>}</button>}</li>)}</ul> : <p>Nothing yet.</p>}
      {!theirs && <><h2 id="oh-town-who">Who builds here</h2>
      <div className="oh-town-modes" role="group" aria-labelledby="oh-town-who">{MODES.map(({ key, name: kind }) => <button type="button" key={key} aria-pressed={rule.mode === key} onClick={() => run(key)}>{key === "hand" ? "You" : kind}</button>)}</div>
      <p>{by && rule.mode !== "hand" ? <><span data-no-translate="">{by}</span>. </> : null}{MODES.find(({ key }) => key === rule.mode).says}</p></>}
    </section>
  </main>;
}
