/*! Open Historia — how a country is doing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The country (docs/integration/THE-PLAN.md, piece 3; politics-rework/plan.md, "The Power screen"): how it is doing in words, then
// the headlines, then what each is made of and why it moved. A tab of the Power screen to come, given only the world, the place
// and the day, and until then a page of the Character screen's Politics. It only draws what the game keeps: nothing of it is
// sent to the AI, and nothing here changes anything.
import React, { useMemo, useState } from "react";
import { withSumsBegun } from "../../../runtime/countrySums.js";
import { countryView } from "../../../runtime/countryTold.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { shortDay } from "../shortDay.js";
import { moreIn } from "../../../runtime/goodTimes.js";
import { getPoliticalProfile } from "../../../runtime/politicalActors.js";
import { nextElectionOf } from "../../../runtime/votes.js";
import { withThe } from "../../../runtime/hisOffice.js";
import { armyIn, leaderOf } from "../../../runtime/leadersChanged.js";
import { contractsOf, FOR } from "../../../runtime/stateContracts.js";
import { tradesIn } from "../../../runtime/ventureAbroad.js";
import { armyOf, armyText } from "../../../runtime/warForces.js";
import { FromResearch } from "../../Space/WorthNow.jsx";
import "../politics/politics.css";
import "./country.css";

const signed = (value) => `${value > 0 ? "+" : "−"}${Math.abs(value)}`;
const tone = (value) => (value < 45 ? "low" : value < 60 ? "middle" : "good");
const change = (value) => (value ? `${value > 0 ? "up" : "down"} ${Math.abs(value)}` : "no change");
const holder = (person) => person?.name || (typeof person === "string" ? person : "");


function Part({ part }) {
  return <div className="country-part">
    <div className="pol-line">{part.name}<b data-no-translate>{part.value}{part.change ? ` (${signed(part.change)})` : ""}</b></div>
    <div className="pol-track" aria-hidden="true"><div style={{ width: `${part.value}%` }} /></div>
    {part.figure && <p data-no-translate>{part.figure}</p>}
    {part.why.length > 0 && <p data-no-translate>{part.why.map((one) => `${one.name} ${signed(one.by)}`).join(" · ")}</p>}
    {part.log.map((row, index) => <div className="pol-event" key={index} data-no-translate><time>{shortDay(row.date) || row.date}</time>{row.what} ({signed(row.by)})</div>)}
  </div>;
}

// `date`: the day it is, for a game already going whose numbers begin with its next skip: until then they are as they start.
// `onAsk`: his Advisor asked something, on the Power screen.
export function CountryTab({ world, place, date = "", beats = [], onAsk = null }) {
  const [open, setOpen] = useState("");
  const view = useMemo(() => countryView(withSumsBegun(world, place, date), place, { before: world?.whatChanged?.was?.[place] ? { now: world.whatChanged.was[place] } : null }), [world, place, date]);
  // Good times bring his businesses here customers (runtime/goodTimes.js), where he has one.
  const more = tradesIn(world?.ventures, place, world?.person?.home) ? Math.round(moreIn(world, place) * 100) : 0;
  if (!view) return <p>Nothing is kept of how this country is doing yet.</p>;
  const government = getPoliticalProfile(world, place)?.government || {}, leader = leaderOf(world, place), army = armyIn(world, place);
  const parties = getPoliticalProfile(world, place)?.parties || [];
  const nextElection = nextElectionOf(world, place, { date, beats }).when;
  const inPower = parties.filter((party) => party.ruling || government.rulingPartyIds?.includes(party.id)).map((party) => party.name).join(", ");
  return <div className="oh-country">
    <article className="ohc-card"><h3 data-no-translate>{place}</h3>
      <p className="country-said">{view.said.map((line) => <span key={line}>{line}. </span>)}</p></article>
    {view.crises.map((crisis) => <article className="ohc-card country-crisis" key={crisis.part}>
      <small>{`Crisis · ${crisis.name}`}</small><h3>{crisis.what}</h3><p>{crisis.opening}</p>
      {onAsk && <button type="button" className="oh-win-quiet" onClick={() => onAsk(`${place}: "${crisis.what}" "${crisis.opening}" How would I go about it?`)}>How would I do that?</button>}</article>)}
    <article className="ohc-card">
      {view.heads.map((head) => <div key={head.key} className="country-head" data-tone={tone(head.value)}>
        <button type="button" aria-expanded={open === head.key} onClick={() => setOpen(open === head.key ? "" : head.key)}>
          <span className="country-row"><span><b>{head.name}</b> · <span>{head.word}</span></span><b data-no-translate>{change(head.change)}</b></span>
          <span className="pol-track" aria-hidden="true"><span style={{ width: `${head.value}%` }} /></span>
        </button>
        {head.key === "economy" && more > 0 && <p className="country-good">{`Good times: ${more}% more customers for your businesses here.`}</p>}
        {open === head.key && <div className="country-parts">{head.parts.map((part) => <Part key={part.key} part={part} />)}</div>}
      </div>)}
      <p>Tap one to see what it's made of and why it moved. Changes are since your last time skip.</p>
    </article>
    <article className="ohc-card"><small>Who runs it</small>
      {army ? <div className="pol-line">In charge<b>{`You, with ${army}`}</b></div> : <div className="pol-line">{leader.title || "Leader"}<b data-no-translate>{leader.name || "Nobody"}</b></div>}
      {!army && holder(government.headOfState) && holder(government.headOfState) !== leader.name && <div className="pol-line">Head of state<b data-no-translate>{holder(government.headOfState)}</b></div>}
      {!army && inPower && <div className="pol-line">In power<b data-no-translate>{inPower}</b></div>}
      {nextElection && <div className="pol-line">Next election<b data-no-translate>{nextElection}</b></div>}
    </article>
    {onAsk && <article className="ohc-card"><small>What they need you for</small>
      {contractsOf(world?.deals, date, place).map((deal) => <div className="pol-line" key={deal.id}><span>{FOR[deal.state.does]}</span><b data-no-translate>{deal.ends ? `until ${formatGameDateReadable(deal.ends)}` : `since ${formatGameDateReadable(deal.signed)}`}</b></div>)}
      <FromResearch of={["food", "power", "hospitals", "homes", "roads"]} />
      <p>A contract with a government pays you, makes the country better at what it's for, and gives you a hold over them. You can end it whenever you like.</p>
      <button type="button" className="oh-win-quiet" onClick={() => onAsk(`What does the government of ${withThe(place)} need done that I could do for them on a contract, and who would I sign it with?`)}>What could I do for them?</button>
    </article>}
    <article className="ohc-card"><small>Armed forces</small><p data-no-translate>{armyText(armyOf(world, place))}</p></article>
  </div>;
}
