/*! Open Historia — the countries' own programmes, on the Space screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// How far each has come, a step at a time from the left, with what he could do himself in gold over it. Press one and the card at the right says what
// it has done, what it has of his and what it buys of him. What they ask for waits there too. All of it is runtime/space/age/programmes.js, and none
// of it is told to the AI. `looks`: in a game run as a country there is nothing of his own to set beside them, to sell or to give.
import React, { useMemo, useState } from "react";
import { countriesOf, dealsOf, KINDS, asksOf, programmeOf, programmesOn, PROGRAMME_STEPS, theCountry, withDealEnded, withGiven, withoutGiven } from "../../runtime/space/age/programmes.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { askTerms, withAskAnswered } from "../../runtime/space/age/asks.js";
import { ageTechs } from "../../runtime/space/age/tree.js";
import { baseOn, normalizeSpace } from "../../runtime/space/atWork.js";
import { knows } from "../../runtime/space/program.js";
import { withThe } from "../../runtime/withThe.js";
import { saleSaid } from "./saleSaid.jsx";
import { Backers, Backing } from "./Backing.jsx";
import { openPower } from "../GameUI/power/openPower.js";
import { OnePerson } from "./OnePerson.jsx";
import { daySaid, moneySaid } from "./spaceView.js";
import "./countries.css";

const COLUMNS = [1, 2, 3, 4, 5, 6];
// (Apollo is over: the six landings of 1969 to 1972 are no country's step today, and nobody has been back.)
const MOON = 4, LAST_WALK = "1972-12-14";
// How far he could go himself: what takes people into orbit takes them to the Moon.
const hisReach = (world, date) => { const can = (name) => knows(world, name, date); return can("Life Support") ? (can("Living off the Land") ? 6 : 4) : can("Rocketry") ? 2 : 1; };

// Where he has people himself, on the ground: these steps are his alone, and "nobody since 1972" is wrong from then on.
const hisPeople = (world, date) => { const on = (place) => normalizeSpace(world?.hisSpace).bases.some((base) => base.place === place && baseOn(base, date)) || ageOf(world).colonies.some((one) => one.place === place && one.since <= date && one.people > 0); return { 4: on("moon"), 5: on("moon"), 6: on("mars") }; };

export function CountriesPage({ world, date, pick, onPick, looks = false }) {
  const rows = useMemo(() => programmesOn(world, date), [world, date]), reach = looks ? 0 : hisReach(world, date), his = useMemo(() => (looks ? {} : hisPeople(world, date)), [world, date, looks]), asking = new Set(asksOf(world).map((one) => one.country)), buying = new Set([...dealsOf(world, "", date), ...ageOf(world).sells].map((one) => one.country)), [all, setAll] = useState(false);
  return <div className="oh-lands">
    {COLUMNS.map((step) => {
      const here = rows.filter((one) => one.step === step), named = here.filter((one) => one.programme || buying.has(one.country) || one.country === pick), more = here.filter((one) => !named.includes(one));
      return <section key={step} data-his={step <= reach ? "" : undefined} aria-label={PROGRAMME_STEPS[step]}>
        <h3>{PROGRAMME_STEPS[step]}</h3>
        <div>
          {[...named, ...(all ? more : [])].map((one) => <button type="button" key={one.country} data-small={one.programme ? undefined : ""} data-buys={buying.has(one.country) ? "" : undefined} aria-pressed={pick === one.country} onClick={() => onPick(pick === one.country ? "" : one.country)}><span data-no-translate="">{one.country}</span>{asking.has(one.country) && <i>Asks</i>}</button>)}
          {more.length > 0 && <button type="button" className="oh-lands-more" onClick={() => setAll(!all)}>{all ? "Show fewer" : `And ${more.length} more`}</button>}
          {!here.length && <p>{his[step] ? "Only you" : step === MOON && date > LAST_WALK && !rows.some((one) => one.step > MOON) ? "Nobody since 1972" : step <= reach ? "Only you could" : "Nobody yet"}</p>}
        </div>
      </section>;
    })}
  </div>;
}

const same = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
function Ask({ one, world, player, said, when, onPick }) {
  const { sale } = KINDS[one.kind], { cost, month } = askTerms(world, one, when.date), answer = (how) => void said.write((was) => withAskAnswered(was, player, one.id, how, when));
  return <div className="oh-lands-ask">
    <p><button type="button" className="oh-link" data-no-translate="" onClick={() => onPick(one.country)}>{theCountry(one.country)}</button> {KINDS[one.kind].asks}.</p>
    {cost > 0 && <p>It pays you {moneySaid(month)} a month once it is up.</p>}
    <div>
      <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => answer("sell")}>{cost > 0 ? <>Build it, {moneySaid(cost)}</> : month > 0 ? <>Sell it, {moneySaid(month)} a month</> : "Let them have it"}</button>
      {!sale && <button type="button" className="oh-win-quiet" title="They come to need you half as much again for it" disabled={said.busy} onClick={() => answer("give")}>Give it for nothing</button>}
      <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => answer("no")}>Say no</button>
    </div>
  </div>;
}

export function CountriesCard({ world, player, when, said, pick, onPick, onTree, looks = false }) {
  const { date } = when, asks = asksOf(world), deals = dealsOf(world, "", date), month = deals.filter((one) => !one.free).reduce((sum, one) => sum + KINDS[one.kind].month, 0);
  if (pick) return <CountryCard key={pick} country={pick} {...{ world, player, when, said, onPick, onTree, looks }} />;
  if (looks) return <article><small>The countries in space</small><p className="oh-space-says">How far each has come. Press one to see what it has done.</p></article>;
  return <>
    <article>
      <small>The countries in space</small>
      <p className="oh-space-says">How far each has come by itself. None of them goes a step you couldn&apos;t take yourself.</p>
      <p>Give one a technology of yours and it goes a step further within the year.</p>
    </article>
    <OnePerson {...{ world, player }}><Backers {...{ world, player, date, onPick }} /></OnePerson>
    <article>
      <small>What they ask you for</small>
      {asks.map((one) => <Ask key={one.id} {...{ one, world, player, said, when, onPick }} />)}
      {!asks.length && <p>Nothing now. They come to you for rides on your rockets, room at your base, and power and metal from space, once you have them.</p>}
    </article>
    {deals.length > 0 && <article>
      <small>What they have from you</small>
      {deals.map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => onPick(one.country)}><span data-no-translate="">{one.country}</span><em>{KINDS[one.kind].label}, {one.free ? "for nothing" : `${moneySaid(KINDS[one.kind].month)} a month`}</em></button>)}
      {month > 0 && <p className="oh-power-sum">They pay you <b>{moneySaid(month)}</b> a month.</p>}
    </article>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}

function CountryCard({ country, world, player, when, said, onPick, onTree, looks }) {
  const { date } = when, now = programmeOf(world, country, date), given = countriesOf(world).given.filter((one) => one.country === country && !one.till), deals = dealsOf(world, country, date), asks = asksOf(world).filter((one) => one.country === country), had = new Set(given.map((one) => one.name)), can = ageTechs(world).filter((one) => one.side === "space" && one.status === "found" && !had.has(one.name)), [name, setName] = useState(""), next = now.next, sells = looks ? [] : ageOf(world).sells.filter((one) => same(one.country, country));
  return <>
    <article>
      <button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ All the countries</button>
      <h3 data-no-translate="">{country}</h3>
      <p className="oh-space-says">{now.says}</p>
      <div className="oh-space-line"><span>{PROGRAMME_STEPS[now.step]}</span>{now.since && <b>since {daySaid(now.since)}</b>}</div>
      {now.step < 6 && (next || !looks) && <div className="oh-space-line"><span>{PROGRAMME_STEPS[now.step + 1]}</span><b>{next ? `about ${next.on.slice(0, 4)}` : "Not without you"}</b></div>}
      <OnePerson {...{ world, player }}><button type="button" className="oh-win-quiet" onClick={() => openPower({ place: country, tab: "country" })}>How it does on Earth</button></OnePerson>
    </article>
    {asks.length > 0 && <article><small>What it asks you for</small>{asks.map((one) => <Ask key={one.id} {...{ one, world, player, said, when, onPick }} />)}</article>}
    {deals.length > 0 && <article>
      <small>What it has from you</small>
      {deals.map((one) => <div className="oh-space-line" key={one.id}><span>{KINDS[one.kind].label}<br /><b>{one.free ? "For nothing" : `${moneySaid(KINDS[one.kind].month)} a month`}</b></span><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withDealEnded(was, one.id, when))}>Stop</button></div>)}
    </article>}
    {sells.length > 0 && <article>
      <small>What it buys from you</small>
      {sells.map((one) => <div className="oh-space-line" key={one.id}><span>{one.what === "power" ? (one.many === 1 ? "1 power station" : `${one.many} power stations`) : one.what === "metal" ? "Metal" : "Medicine"}</span><b>{saleSaid(world, one, date)}</b></div>)}
    </article>}
    {!looks && <OnePerson {...{ world, player }}><article><small>Backing you</small><Backing {...{ world, country, player, when, said }} /></article></OnePerson>}
    {!looks && !same(country, player) && <article>
      <small>Your technology</small>
      {given.map((one) => <div className="oh-space-line" key={one.name}><button type="button" className="oh-link" onClick={() => onTree(one.name)}>{one.name}</button><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withoutGiven(was, country, one.name, when))}>Stop helping them</button></div>)}
      {can.length > 0 ? <>
        <p>They go a step further within the year, live better by it, and come to need you.</p>
        <label className="oh-space-line"><span>Give them</span><select value={name} onChange={(event) => setName(event.target.value)}><option value="">Choose one</option>{can.map((one) => <option key={one.name} value={one.name}>{one.name}</option>)}</select></label>
        {name && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withGiven(was, country, name, when), () => setName(""))}>Give them {name}</button>}
      </> : !given.length && <p>You have found nothing of the space tree to give yet.</p>}
    </article>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}

// On a technology's own card: who has it from him, and one more to give it to.
// (`countries`: whom to choose from, for what is of the Earth, which takes nobody further in space.)
export function GiveTech({ name, world, player, when, said, onOthers = null, countries = null }) {
  const { given } = countriesOf(world), who = given.filter((one) => one.name === name && !one.till).map((one) => one.country), rows = useMemo(() => countries || programmesOn(world, when.date).map((one) => one.country).filter((one) => !same(one, player)).sort((a, b) => a.localeCompare(b)), [countries, world, when.date, player]), [country, setCountry] = useState("");
  return <article>
    <small>Give it to a country</small>
    {who.map((one) => <button type="button" className="oh-win-row" key={one} disabled={!onOthers} onClick={() => onOthers(one)}><span data-no-translate="">{one}</span><em>Has it from you</em></button>)}
    {countries ? <p>It lives better by it, and comes to need you.</p> : <p>It goes a step further in space within the year, lives better by it, and comes to need you.</p>}
    <label className="oh-space-line"><span>Country</span><select value={country} onChange={(event) => setCountry(event.target.value)}><option value="">Choose one</option>{rows.filter((one) => !who.includes(one)).map((one) => <option key={one} value={one}>{one}</option>)}</select></label>
    {country && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withGiven(was, country, name, when), () => setCountry(""))}>Give it to <span data-no-translate="">{withThe(country)}</span></button>}
  </article>;
}
