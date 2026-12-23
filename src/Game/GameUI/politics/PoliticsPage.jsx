/*! Open Historia — Politics in the character sheet. AGPL-3.0-or-later. */
import React, { useLayoutEffect, useRef, useState } from "react";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { officeText } from "../../../runtime/hisOffice.js";
import { POLITICS_TABS, campaigning, colour, lawHistory } from "./model.js";
import { Chamber } from "./Chamber.jsx";
import { CountryTab } from "../power/CountryTab.jsx";
import { WarsTab } from "../power/WarsTab.jsx";
import "./politics.css";

const date = day => day && (formatGameDateReadable(day) || day);
const holder = person => person?.name || (typeof person === "string" ? person : "");
const named = (rows, id) => id && rows.find(row => row.id === id)?.name;
const office = (v, c) => named(v.offices, ["declined", "deferred"].includes(c.stage) ? c.requestedOffice : c.officeId);
const stages = ["Selection", "Nomination", "Election"];
const milestone = c => ({ selection: "Selection", nomination: "Nomination", candidate: "Election", serving: "Term ends" })[c.stage];
const status = c => {
  if (!c?.stage) return "Private citizen";
  return ({ selection: "Awaiting selection", nomination: "Awaiting nomination", candidate: "Candidate", serving: "In office" })[c.stage]
    || c.stage[0].toUpperCase() + c.stage.slice(1);
};
const join = (...words) => words.filter(Boolean).join(" · ");
const ruling = v => v.government.rulingParties?.join(", ") ||
  v.parties.filter(p => p.ruling || v.government.rulingPartyIds?.includes(p.id)).map(p => p.name).join(", ");

function Meter({ label, value, suffix = "" }) {
  if (!Number.isFinite(value)) return null;
  return <div><div className="pol-line">{label}<b>{value}{suffix}</b></div>
    {value >= 0 && value <= 100 && <div className="pol-track" aria-hidden="true"><div style={{ width: value + "%" }} /></div>}
  </div>;
}

function Choice({ items, value, change, label }) {
  return <div className="pol-controls" role="group" aria-label={label}>
    {items.map(item => <button type="button" key={item} aria-pressed={item === value} onClick={() => change(item)}>{item}</button>)}
  </div>;
}

// An office of his by the country's own record: what it is, and what it lets him do.
function Held({ offices }) {
  return offices.map(one => <article className="ohc-card" key={one.country} style={{ "--tone": "#66d8bd" }}>
    <small>In office</small><h3 data-no-translate>{officeText(one)}</h3>
    <p>{one.leads ? "You lead this country. Its laws are yours to make on the Laws screen or through your Advisor, and what you order its government to do in an Action is done."
      : "This office does not lead the government, so its laws are not yours to make."}</p>
    <p>To give it up, tell your Advisor that you resign.</p>
  </article>);
}

function Overview({ view: v, mine, network, go }) {
  const held = v.held?.[0];
  const next = v.careers.filter(c => c.due && milestone(c)).sort((a, b) => a.due.localeCompare(b.due))[0];
  const leader = holder(v.government.headOfGovernment);
  return <>
    <article className="ohc-card pol-summary">
      <div><h3>{v.polity}</h3><p>{v.government.form || "Government type unknown"}</p>
        <strong>{held ? join("In office", officeText(held)) : join(status(mine), mine && office(v, mine))}</strong>
        <p>{next ? join(date(next.due), milestone(next), next.name) : v.government.nextElection || "No upcoming deadlines recorded"}</p>
      </div>
      <div>
        <Meter label="Political influence" value={v.influence} />
        {Number.isFinite(v.approval) ? <Meter label="Public approval" value={v.approval} suffix="%" /> :
          <div className="pol-line">Public approval<b>No polling yet</b></div>}
      </div>
    </article>
    <div className="pol-grid">
      <article className="ohc-card"><small>My Career</small><h3>{held ? held.title : mine && office(v, mine) || status(mine)}</h3>
        <p>{held ? join("In office", held.country) : mine ? join(status(mine), mine.jurisdiction, named(v.parties, mine.partyId)) : "Explore the offices open to you and their requirements."}</p>
        {mine?.due && <strong>{join(milestone(mine), date(mine.due))}</strong>}
        {go("career", mine || held ? "View career" : "Explore offices")}</article>
      <article className="ohc-card" style={{ "--tone": "#90c5ff" }}><small>Government</small>
        <h3>{leader || ruling(v) || "Officeholders unknown"}</h3>
        <p>{join(leader && ruling(v), v.government.legislature)}</p>
        {v.priorities[0] && <p>{v.priorities[0]}</p>}{go("government", "View government")}</article>
      <article className="ohc-card" style={{ "--tone": "#66d8bd" }}><small>My Network</small>
        <h3>{network[0]?.name || "No political contacts yet"}</h3>
        {network.slice(0, 3).map((c, i) => <p key={c.personId}>{join(i > 0 && c.name, status(c), office(v, c), c.jurisdiction)}</p>)}
        {!network.length && <p>Ask a contact if they would consider public office.</p>}
        {go("network", "View network")}</article>
    </div>
    {v.news.length > 0 && <article className="ohc-card"><h3>Recent developments</h3>
      {v.news.slice(0, 4).map((n, i) => <div className="pol-event" key={i}><time>{date(n.date)}</time>{n.text}</div>)}</article>}
  </>;
}

function Career({ view: v, person: c, fmt }) {
  const party = v.parties.find(p => p.id && p.id === c.partyId);
  const terms = v.terms.filter(t => t.personId === c.personId);
  return <article className="ohc-card" style={{ "--tone": colour(party?.color, "#66d8bd") }}>
    <small>{join(status(c), party?.name)}</small><h3>{c.name}</h3>
    <strong>{join(office(v, c), c.jurisdiction)}</strong>
    {c.due && !campaigning(c) && <p>{join(milestone(c), date(c.due))}</p>}
    {c.started && campaigning(c) && <p>Applied · {date(c.started)}</p>}
    <Meter label="Public approval" value={c.approval} suffix="%" />
    <Meter label="Reputation" value={c.reputation} />
    {campaigning(c) && <>
      <ol className="pol-steps">{stages.map((stage, i) => <li key={stage}
        aria-current={stage === milestone(c) ? "step" : undefined}>
        {stage}<time>{date(c.deadlines?.[i])}</time>
      </li>)}</ol>
      {Number.isFinite(c.work) && <div className="pol-line">Days canvassed<b>{c.work}</b></div>}
      {c.lastWork && <div className="pol-line">Last canvassed<b>{date(c.lastWork)}</b></div>}
      {c.limit === 0 && c.spent === 0 && <p>No spending authorised</p>}
      {Number.isFinite(c.limit) && c.limit > 0 && Number.isFinite(c.spent) &&
        <div className="pol-line">Campaign spending<b>{fmt(c.spent)} / {fmt(c.limit)}</b></div>}
    </>}
    {terms.slice().reverse().map(t => <details key={t.id}><summary>{join(office(v, t), t.active ? "In office" : t.departure || "Inactive")}</summary>
      <p>{join(t.jurisdiction, date(t.start), date(t.left || t.end))}</p>
      {t.active && <p>Available powers · {t.availablePowers?.join(", ") || "None confirmed"}</p>}
    </details>)}
  </article>;
}

function Parties({ view: v, mine }) {
  if (!v.parties.length) return <p>No parties recorded for this country.</p>;
  return <><p>Estimated public support</p>
    {v.parties.map(p => <details className="ohc-card" key={p.id || p.name} style={{ "--tone": colour(p.color) }}>
      <summary>{p.name}{p.id && mine?.partyId === p.id && " · Member"}{p.ruling && " · Governing"}
        {Number.isFinite(p.support?.percent) ? <Meter label={p.support.basis || "Estimate"} value={p.support.percent} suffix="%" /> : <p>No polling yet</p>}
      </summary>
      <p>{join(p.ideology, holder(p.leader), Number.isInteger(p.seats) && p.seats + " seats") || "No further details recorded."}</p>
      {p.publicDescription && <p>{p.publicDescription}</p>}
      {(p.publicPriorities || p.goals)?.map(goal => <p key={goal}>{goal}</p>)}
    </details>)}</>;
}

function Government({ view: v }) {
  const [tab, set] = useState("Institutions");
  const g = v.government;
  const deeds = v.institutions.flatMap(i => (i.deeds || []).map(d => ({ ...d, name: i.name, polity: i.polity })))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  return <>
    <article className="ohc-card"><h3>{g.form || v.polity}</h3>
      <div className="pol-line">Head of state<b>{holder(g.headOfState) || "Unknown"}</b></div>
      <div className="pol-line">Head of government<b>{holder(g.headOfGovernment) || "Unknown"}</b></div>
      <div className="pol-line">Governing parties<b>{ruling(v) || "Unknown"}</b></div>
      {v.priorities.length > 0 && <details><summary>National priorities</summary>{v.priorities.map(p => <p key={p}>{p}</p>)}</details>}
    </article>
    <Choice items={["Institutions", "Changes"]} value={tab} change={set} label="Government records" />
    {tab === "Institutions" ? v.institutions.length ? v.institutions.map(i =>
      <article className="ohc-card" key={i.id}><small>{join(i.status, i.polity || "Country unconfirmed")}</small>
        <h3>{i.name}</h3><p>{join(i.head, i.officials)}</p><p>{i.powers || "No remit recorded"}</p>
        {i.rules && <details><summary>Rules</summary>{i.rules}</details>}
      </article>) : <p>No institutions recorded in play.</p> :
      deeds.length ? deeds.map((d, i) => <div key={i} className="pol-event"><time>{date(d.date)}</time>{join(d.name, d.polity || "Country unconfirmed", d.text)}</div>) : <p>No institutional changes recorded.</p>}
  </>;
}

function Legislation({ view: v }) {
  const [tab, set] = useState("In force");
  const records = tab === "In force" ? v.laws.filter(l => l.status === "in force") :
    tab === "Proposals" ? v.bills : lawHistory(v.laws);
  return <>
    <Choice items={["Proposals", "In force", "History"]} value={tab} change={set} label="Legislation records" />
    {!records.length && <p>{tab === "In force" ? "No laws in force recorded in play." : tab === "Proposals" ? "No proposals recorded." : "No dated law changes recorded."}</p>}
    {records.map((r, i) => <article className="ohc-card" key={r.id || i}>
      <small>{join(r.action || r.stage || r.status, r.jurisdiction || r.country || v.polity, date(r.division?.date || r.date || r.amended || r.enacted))}</small>
      <h3>{r.title}</h3>
      {(r.sponsor || r.personId) && <p>Sponsor · {v.careers.find(c => c.personId === (r.sponsor || r.personId))?.name || holder(r.sponsor)}</p>}
      {r.division && <p>{date(r.division.date)} · {r.division.yes} for · {r.division.no} against</p>}
      {r.summary && <p>{r.summary}</p>}{r.text && <details><summary>Read text</summary>{r.text}</details>}
    </article>)}
    <p>{v.held?.some(one => one.leads && one.country === v.polity) ? "You lead this country, so its laws are yours to make. You can also tell your Advisor what law you want." : "Changing a law requires the right office and any required votes."}</p>
  </>;
}

const questions = {
  country: "How is my country doing, and what could I do about it?",
  politics: "What political opportunities do I have where I live?",
  career: "Which offices am I eligible for, and what would I need to do next?",
  network: "Which of my contacts might consider standing for public office?",
  parties: "Which parties could I join and what are their priorities?",
  elections: "What is the next election deadline for me or my contacts?",
  parliament: "How is my legislature chosen and what can it decide?",
  government: "What can I ask my government to do in my current position?",
  legislation: "How could I propose a change to the law in my current position?",
};

export function PoliticsPage({ page, openTab, view, world, playerId, today = "", fmt = String, restoreAsk = false, onAsk }) {
  const title = POLITICS_TABS.find(([id]) => id === page)?.[1];
  const heading = useRef(null);
  const ask = useRef(null);
  const returning = useRef(restoreAsk);
  useLayoutEffect(() => {
    const target = returning.current && ask.current ? ask.current : heading.current;
    target?.focus({ preventScroll: true });
    returning.current = false;
    const panel = heading.current?.closest(".ohc-main");
    if (panel) {
      panel.scrollTop = 0;
      panel.closest(".ohc-body")?.querySelector('.ohc-pages [aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [page]);
  if (!title) return null;
  const mine = view?.careers.find(c => c.personId === playerId);
  const network = view?.careers.filter(c => c.personId !== playerId);
  const active = view?.careers.filter(campaigning);
  const go = (id, label) => <button type="button" onClick={() => openTab(id)}>{label}</button>;
  return <section className="oh-politics" aria-label={title}>
    <header><h2 ref={heading} tabIndex={-1}>{title}</h2>
      {onAsk && <button ref={ask} type="button" onClick={() => onAsk(questions[page])}>Ask Advisor</button>}</header>
    {!view ? <p>Confirm your home country with the Advisor to see domestic politics.</p> : <>
      {page === "politics" && <Overview view={view} mine={mine} network={network} go={go} />}
      {page === "country" && <CountryTab world={world} place={view.polity} date={today} />}
      {page === "wars" && <WarsTab world={world} />}
      {page === "career" && <>
        <Held offices={view.held || []} />
        {mine ? <Career view={view} person={mine} fmt={fmt} /> : !view.held?.length && <p>Private citizen · No political career recorded.</p>}
        <h3>Offices</h3>
        {!view.offices.length && <p>Office requirements are unknown for this country.</p>}
        <div className="pol-grid">{view.offices.map(o => <article className="ohc-card" key={o.id}>
          <small>{o.available === false ? "Unavailable" : o.route}</small><h3>{o.name}</h3>
          <p>{join(o.local ? "Local" : view.polity, o.months && o.months + " months")}</p>
          {o.minAge > 0 && <p>Minimum age · {o.minAge}</p>}
          {o.qualification && <p>{o.qualification}</p>}
          {o.requires && <p>Requires · {named(view.offices, o.requires) || o.requires}</p>}
          {o.powers?.length > 0 && <p>Remit · {o.powers.join(", ")}</p>}
        </article>)}</div>
        <p>The Advisor can check your eligibility before you apply.</p>
      </>}
      {page === "network" && (network.length ? <div className="pol-grid">{network.map(c =>
        <Career view={view} key={c.personId} person={c} fmt={fmt} />)}</div> : <p>No political careers recorded for your contacts. Ask the Advisor who might be interested.</p>)}
      {page === "parties" && <Parties view={view} mine={mine} />}
      {page === "elections" && <>
        {view.government.nextElection && <strong>{view.government.nextElection}</strong>}
        {active.length ? <div className="pol-grid">{active.map(c => <Career key={c.personId} view={view} person={c} fmt={fmt} />)}</div> : <p>No active campaigns.</p>}
        <h3>Results</h3>
        {!view.results.length && <p>No election results recorded in play.</p>}
        {view.results.slice().reverse().map(r => <div className="pol-event" key={r.id}>
          <time>{date(r.date)}</time>{join(view.careers.find(c => c.personId === r.personId)?.name || r.personId,
            named(view.offices, r.officeId), r.constituency || r.jurisdiction, r.won === true ? "Won" : r.won === false ? "Lost" : "Pending")}
          {r.inputs?.basis && <small>{join(r.inputs.basis, ...Object.entries(r.inputs.baseline || {}).map(([key, value]) => key + " " + value))}</small>}
        </div>)}
      </>}
      {page === "parliament" && <Chamber view={view} />}
      {page === "government" && <Government view={view} />}
      {page === "legislation" && <Legislation view={view} />}
    </>}
  </section>;
}
