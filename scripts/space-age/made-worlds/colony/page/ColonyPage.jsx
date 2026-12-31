/*! Open Historia — the page of one colony: how it is, what it needs most, what is being built © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A proposal, not part of the game yet. It stands in the place of the six-sided tiles and their long card: everything he does for a colony without going there. Every figure and every sentence about one is the game's (colony.js, colonySaid.js).
import React, { useState } from "react";
import { diffGameDays } from "../../../../../src/runtime/gameDates.js";
import { CALLINGS, chooses, colonyBy, colonyOn, DISTRICTS, gainOf, mayChoose, opensMore, plotFor, priceOfDistrict, readyOn, withCalling, withDistrict } from "../../../../../src/runtime/space/age/colony.js";
import { spaceHolds } from "../../../../../src/runtime/space/age/credits.js";
import { districtOf } from "../../../../../src/runtime/space/age/districts.js";
import { governorSaid, MODES, ruleAt } from "../../../../../src/runtime/space/age/governed.js";
import { withRule, withSomebody } from "../../../../../src/runtime/space/age/governors.js";
import { groundName } from "../../../../../src/runtime/space/places.js";
import { daysOf, firstSaid, gainSaid, lowerName, manySaid, peopleSaid } from "../../../../../src/Game/Space/colonySaid.js";
import { creditSaid, daySaid } from "../../../../../src/Game/Space/spaceView.js";
import "./colonyPage.css";

const Line = ({ says, children }) => <div className="oh-town-line"><dt>{says}</dt><dd>{children}</dd></div>;

/** What the page shows of it on a day. `mine`: a kind of building he chose himself, or "". */
const looksAt = (world, id, date, mine) => {
  const colony = colonyBy(world, id), first = chooses(world, colony, date), what = mine || first?.what || "", at = !what ? -1 : what === first?.what ? first.at : plotFor(world, colony, what, date);
  const under = colony.plots.filter((one) => one.on > date).sort((a, b) => (a.on < b.on ? -1 : 1)), stands = DISTRICTS.map(({ key, name }) => ({ key, name, many: colony.plots.filter((one) => one.what === key && one.on <= date).length })).filter(({ many }) => many);
  return { colony, first, what, at, under, stands, holds: spaceHolds(world) ?? Infinity, rule: ruleAt(world, colony.place), by: governorSaid(world, colony.place), now: colonyOn(world, colony, date), more: opensMore(world, colony, date), prices: Object.fromEntries(DISTRICTS.map(({ key }) => [key, priceOfDistrict(world, colony, key, date)])), gain: what && at >= 0 ? gainSaid(gainOf(world, colony, at, what, date), what) : [] };
};
const why = (first, left) => { const said = firstSaid(first, left), name = `${districtOf(first.what).name}: `, rest = said.startsWith(name) ? said.slice(name.length) : said; return rest.charAt(0).toUpperCase() + rest.slice(1); };

/** `write(change)`: makes a change, { world } or { world, problem }, and says the problem. `picture`: of the colony as it is. `there`: whether he is there himself. */
export function ColonyPage({ world, id, player, date, picture, there, write, onWalk, onGo, onMap, onClose }) {
  const [mine, setMine] = useState(""), [all, setAll] = useState(false), { colony, now, first, what, at, prices, gain, more, under, stands, holds, rule, by } = looksAt(world, id, date, mine), poor = (key) => prices[key] > holds, full = Math.min(1, colony.people / now.room);
  const run = (mode) => write((was) => { const some = mode === "hand" || ruleAt(was, colony.place).run ? was : withSomebody(was, colony.place, "local", date); return withRule(some, colony.place, { mode }, { date }); });
  const build = () => write((was) => withDistrict(was, player, { colony: id, at, what, wait: poor(what) }, { date }), () => { setMine(""); setAll(false); });
  return <main className="oh-town">
    <header>
      <img src={picture} alt={`${colony.name} as it is now`} />
      <button type="button" className="oh-town-shut" aria-label="Close" onClick={onClose}>×</button>
      <div className="oh-town-head">
        <div><h1 data-no-translate="">{colony.name}</h1><p>{now.stage.name} on {groundName(colony.place)}</p></div>
        <div className="oh-town-ways">{there ? <button type="button" className="oh-town-gold" onClick={onWalk}>Walk here</button> : <button type="button" className="oh-town-gold" onClick={onGo}>Fly there</button>}<button type="button" onClick={onMap}>Show on the map</button></div>
      </div>
    </header>
    <section aria-labelledby="oh-town-is">
      <h2 id="oh-town-is">How it is</h2>
      <p className="oh-town-big">{peopleSaid(colony.people)}</p>
      <div className="oh-town-bar" role="img" aria-label={`Homes for ${manySaid(now.room)}`}><i style={{ width: `${full * 100}%` }} /></div>
      <p>Homes for {manySaid(now.room)}{now.after ? `. A ${now.after.name.toLowerCase()} at ${manySaid(now.after.people)}` : ""}.</p>
      <dl>
        <Line says="Makes a month">{creditSaid(now.made)}</Line>
        {now.costs > 0 && <Line says="Buys from the Earth">{creditSaid(now.costs)}</Line>}
        <Line says="Born a month">{now.born || "Now and then one"}</Line>
        <Line says={now.come < 0 ? "Move away a month" : "Come to live here a month"}>{now.come ? manySaid(Math.abs(now.come)) : "Now and then one"}</Line>
        {now.soldiers > 0 && <Line says="Soldiers">{manySaid(now.soldiers)}</Line>}
      </dl>
      {now.held && <p>To grow into a {now.held.size.name.toLowerCase()} it needs {now.held.good.toLowerCase()}.</p>}
      {mayChoose(colony) && <label className="oh-town-for"><span>What it is for</span><select value={colony.calling || ""} onChange={(event) => write((was) => withCalling(was, id, event.target.value, { date }))}><option value="">Nothing special</option>{Object.entries(CALLINGS).map(([key, one]) => <option key={key} value={key}>{one.name}: {districtOf(one.what).name.toLowerCase()} does double</option>)}</select></label>}
    </section>
    <section aria-labelledby="oh-town-needs">
      <h2 id="oh-town-needs">{mine && mine !== first?.what ? "Your own choice" : "What it needs most"}</h2>
      {!what || at < 0 ? <><p className="oh-town-big">{under.length ? "Nothing just now" : "More room"}</p><p>Every place is built on.{more?.people ? ` The next opens at ${peopleSaid(more.people)}${more.domes ? ", once you have found Domes" : ""}.` : more?.domes ? " The next opens once you have found Domes." : ""}</p></> : <>
        <p className="oh-town-big">{districtOf(what).name}</p>
        {what === first?.what ? <p>{why(first, now.room - colony.people)}</p> : <p>{districtOf(what).does}</p>}
        <ul>{gain.map((line) => <li key={line}>{line}</li>)}</ul>
        <button type="button" className="oh-town-gold oh-town-wide" onClick={build}>{poor(what) ? `Build ${lowerName(what)} when there is money` : `Build ${lowerName(what)}, ${creditSaid(prices[what])}`}</button>
        <p>Ready {daysOf(diffGameDays(date, readyOn(world, colony, date)))}. {now.free.length === 1 ? "One place is" : `${now.free.length} places are`} free.</p>
      </>}
      {now.free.length > 0 && <button type="button" className="oh-town-plain" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Close the list" : "Build something else"}</button>}
      {all && <div className="oh-town-kinds" role="group" aria-label="What to build">{DISTRICTS.map(({ key, name }) => <button type="button" key={key} aria-pressed={what === key} onClick={() => setMine(key)}><b>{name}</b><span data-poor={poor(key) ? "" : undefined}>{creditSaid(prices[key])}</span></button>)}</div>}
    </section>
    <section aria-labelledby="oh-town-built">
      <h2 id="oh-town-built">Being built</h2>
      {under.length ? under.map((one) => { const days = diffGameDays(date, one.on), whole = Math.max(1, diffGameDays(one.since, one.on)); return <div key={one.at} className="oh-town-site"><span>{districtOf(one.what).name}</span><b data-no-translate="">{daySaid(one.on)}</b><div className="oh-town-bar"><i style={{ width: `${Math.max(2, (1 - days / whole) * 100)}%` }} /></div></div>; }) : <p>Nothing at the moment.</p>}
      {colony.next.map((one) => <div key={one.at} className="oh-town-site"><span>{districtOf(one.what).name}</span><b>waits for {creditSaid(prices[one.what])}</b></div>)}
      <h2>Standing</h2>
      <ul className="oh-town-stands">{stands.map(({ key, name, many }) => <li key={key}>{name}{many > 1 && <b>{many}</b>}</li>)}</ul>
      <h2 id="oh-town-who">Who builds here</h2>
      <div className="oh-town-modes" role="group" aria-labelledby="oh-town-who">{MODES.map(({ key, name }) => <button type="button" key={key} aria-pressed={rule.mode === key} onClick={() => run(key)}>{key === "hand" ? "You" : name}</button>)}</div>
      <p>{by && rule.mode !== "hand" ? <><span data-no-translate="">{by}</span>. </> : null}{MODES.find(({ key }) => key === rule.mode).says}</p>
    </section>
  </main>;
}
