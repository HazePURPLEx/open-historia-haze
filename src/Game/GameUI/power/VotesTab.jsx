/*! Open Historia — votes and laws © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The next vote and what moved it, those to come, a law he wants, in his own words, and the laws in force (docs/integration/
// politics-rework/plan.md, "The Power screen"). A law is asked for in the Advisor's box: nothing is sent until he sends it.
import React, { useState } from "react";
import { withThe } from "../../../runtime/hisOffice.js";
import { lawsOf } from "../../../runtime/laws.js";
import { askAdvisor } from "../../../runtime/quickCommands.js";
import { LawsPanel } from "../laws.jsx";
import { VoteCard } from "../voteCard.jsx";
import { YoursInTheHouse } from "../web/YoursInTheHouse.jsx";

// `cards`: voteCards' own; `later`: [{ id, name, when }]; `leaning`: { "<vote id>": { "<side>": weight } }; `carriers`: who could carry a
// law for him; `carries`: the woman of his web who puts it forward (politicsDoor.js), or ""; `at`: what stepping in to one needs (voteCard.jsx); `own`: whether this country's laws are here to change or to read in full (his home, or one he leads).
export function VotesTab({ world, place, names, cards, later, leaning, carriers, carries, grip, own, date = "", at = null }) {
  const [law, setLaw] = useState(""), said = law.trim();
  const inForce = own ? [] : lawsOf(world?.laws || [], place).filter((one) => one.status === "in force").reverse();
  return <div className="oh-win-two">
    {cards.map((vote) => { const leans = Object.entries(leaning[vote.id] || {}).sort((a, b) => b[1] - a[1]); return <div key={vote.id} className="oh-power-vote">
      <VoteCard vote={vote} country={place} at={at} />
      {leans.length > 0 && !vote.won && <p><span>Among the people in power:</span> <b data-no-translate>{leans.map(([side, weight]) => `${side} ${weight}`).join(", ")}</b></p>}
    </div>; })}
    {later.length > 0 && <article className="ohc-card"><small>{cards.length ? "After that" : "To come"}</small>
      {later.map((one) => <div className="pol-line" key={one.id}><span data-no-translate>{one.name}</span><b data-no-translate>{one.when}</b></div>)}
    </article>}
    <YoursInTheHouse world={world} place={place} date={date} />
    <article className="ohc-card"><small>Your law</small>
      <p>{grip.leads ? "Say it and it's law." : grip.value >= 60 ? "The government puts your law forward. Say what you want." : carries ? <><span data-no-translate>{carries}</span> <span>puts your law forward. Say what you want.</span></> : carriers.length ? <><span>Say what you want in your own words.</span> <span data-no-translate>{carriers.slice(0, 2).join(" and ")}</span> <span>could carry it.</span></> : "Say what you want in your own words. You'll need somebody inside to carry it."}</p>
      <form onSubmit={(event) => { event.preventDefault(); if (said) { askAdvisor([`I want a law in ${withThe(names(place))}: ${said}`, carries && !grip.leads ? `${carries} puts it forward for me.` : ""].filter(Boolean).join("\n")); setLaw(""); } }}>
        <textarea rows={2} value={law} onChange={(event) => setLaw(event.target.value)} aria-label="The law you want" placeholder="Small workshops pay no rates" />
        <button type="submit" disabled={!said}>Tell your Advisor</button>
      </form>
    </article>
    {own ? <article className="ohc-card oh-win-wide"><small>The law book</small><LawsPanel key={place} inPage place={place} /></article>
      : <article className="ohc-card"><small>Laws in force</small>{inForce.length ? inForce.map((one) => <div key={one.id}><b data-no-translate>{one.title}</b><p data-no-translate>{one.summary}</p></div>) : <p>None passed since the game began that you know of.</p>}</article>}
  </div>;
}
