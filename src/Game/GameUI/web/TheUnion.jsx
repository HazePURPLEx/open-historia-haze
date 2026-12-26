/*! Open Historia — the European Union on the House's page: the countries' table, and what is asked there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a country's House hasn't got (runtime/theUnion.js; the rest of the page is TheHouse.jsx).
import React, { useState } from "react";
import { askAdvisor } from "../../../runtime/quickCommands.js";
import { countryNow } from "../../../runtime/countryNow.js";
import { hisCountries, membersOf, nextOf, normalizeHouse, withHouseVote, withLean } from "../../../runtime/theHouse.js";
import { EUROPE, TABLE_NEEDS, europeIsHis, inEurope, membersNow } from "../../../runtime/theUnion.js";

export const UNION_SAID = { law: "A law", money: "Money for a country", sanctions: "Sanctions on a country", lift: "An end to sanctions", member: "A new member", president: "Who leads the Commission", other: "Something else" };
const LEAN_SAID = { most: "Most for", split: "Split", few: "Most against" }, WHICH = { money: "For which country of yours", sanctions: "On which country", lift: "On which country", member: "Which country joins" };
const Chips = ({ of, value, disabled, onPick, label }) => <span className="oh-web-chips" role="group" aria-label={label}>{Object.keys(of).map((key) => <button type="button" key={key} className="oh-web-chip" aria-pressed={value === key} disabled={disabled} onClick={() => onPick(key)}>{of[key]}</button>)}</span>;

// Every member as a place at the table, his first, and what it takes.
export function TheTable({ web, his, held }) {
  const { world } = web, all = membersNow(world), leads = normalizeHouse(world?.house).leads?.name, rest = all.filter((one) => !his.includes(one)).sort((a, b) => a.localeCompare(b));
  return <section className="oh-union-table">
    <h4>The countries' table</h4>
    <p><b data-no-translate>{his.length}</b> <span>yours, of</span> <span data-no-translate>{all.length}</span>{". "}<span>A law takes</span> <b data-no-translate>{Math.ceil(all.length * TABLE_NEEDS.countries - 1e-9)}</b> <span>with 65 in 100 of the people.</span></p>
    <div>{[...his, ...rest].map((one) => <span key={one} data-his={his.includes(one) ? "" : undefined} data-no-translate>{one}</span>)}</div>
    {held && <p className="oh-house-his">The table is yours: your own countries are enough.</p>}
    {europeIsHis(world) && <p className="oh-house-his">All of Europe is yours: no member arrests you, puts sanctions on you, or comes to another's help against you.</p>}
    {!his.length && <p>{"A country votes as you ask when you lead it, or somebody you put in front does, or half its House or its circle is yours."}</p>}
    {leads && <p><span>The Commission is led by</span> <b data-no-translate>{leads}</b></p>}
  </section>;
}

// Under the count of one: what is behind the table's side of it, and which way the rest go.
export function TableSays({ vote, count, web }) {
  const { world, busy, locked, write } = web, table = count.houses[1];
  return <>
    {table.everybody ? <p>{"Every country has to agree. Each of yours brings one more round, so it takes half the table, and one against it is enough to stop it."}</p> : <p><span>Of the people, for it:</span> <b data-no-translate>{`${table.people}%`}</b>{" · "}<span>it takes 65%</span></p>}
    {!table.everybody && !count.commission && <p>{"Nobody of yours is at the Commission, so it takes more of the countries."}</p>}
    {table.stopped && <p>{table.everybody ? "Stopped by a country of yours." : "Stopped by four countries of yours."}</p>}
    {!table.everybody && <div className="oh-house-ask"><b>The other countries</b><Chips label="The other countries" of={LEAN_SAID} value={vote.lean} disabled={busy || locked} onPick={(lean) => write((now) => ({ world: withLean(now, vote.id, lean) }))} />{!vote.lean && <button type="button" className="oh-win-quiet" onClick={() => askAdvisor(`How will the other countries go on "${vote.title}"?`)}>Ask your Advisor</button>}</div>}
  </>;
}

export function BringToEurope({ web }) {
  const { world, date, player, busy, write } = web, his = hisCountries(world, { date, player }), women = membersOf(world, EUROPE, { date }), nexts = nextOf(world, player), names = [...new Set(Object.keys(world?.politicalActors?.byPolity || {}).map((one) => countryNow(world, one)).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const [kind, setKind] = useState("law"), [title, setTitle] = useState(""), [text, setText] = useState(""), [by, setBy] = useState(""), [next, setNext] = useState(""), [of, setOf] = useState(""), [everybody, setEverybody] = useState(false);
  const own = kind === "law" || kind === "other", places = kind === "money" ? his : names.filter((one) => !inEurope(world, one)), kinds = Object.fromEntries(Object.entries(UNION_SAID).filter(([key]) => key !== "money" || his.length)), brings = [...women.map((one) => [one.her.id, one.her.name]), ...his.map((one) => [one, one])];
  if (!brings.length) return null;
  const bring = async (event) => { event.preventDefault(); if (await write((now, when) => withHouseVote(now, { country: EUROPE, kind, title: own ? title : "", text, by: by || brings[0][0], next: next || nexts[0], of: WHICH[kind] ? of : "", everybody: own && everybody }, { ...when, round: web.round }))) { setTitle(""); setText(""); } };
  return <form className="oh-house-bring" onSubmit={bring}>
    <h4>Bring something to Europe</h4>
    <Chips label="What" of={kinds} value={kind} disabled={busy} onPick={(key) => { setKind(key); setOf(""); }} />
    {own && <label>{kind === "law" ? "What the law is called" : "What it is"}<input value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} /></label>}
    {kind === "law" && <label>What it says<textarea rows={2} value={text} maxLength={1500} onChange={(event) => setText(event.target.value)} /></label>}
    {own && <span className="oh-web-chips"><button type="button" className="oh-web-chip" aria-pressed={everybody} disabled={busy} onClick={() => setEverybody(!everybody)}>{"It's about tax or foreign policy: everybody has to agree"}</button></span>}
    {WHICH[kind] && <label>{WHICH[kind]}<select value={of} onChange={(event) => setOf(event.target.value)}><option value="">Pick a country</option>{places.map((one) => <option key={one} value={one} data-no-translate>{one}</option>)}</select></label>}
    {kind === "president" && <label>Who it is to be<select value={next || nexts[0]} onChange={(event) => setNext(event.target.value)}>{nexts.map((name) => <option key={name} value={name} data-no-translate>{name}</option>)}</select></label>}
    <label>Who brings it<select value={by || brings[0][0]} onChange={(event) => setBy(event.target.value)}>{brings.map(([id, name]) => <option key={id} value={id} data-no-translate>{name}</option>)}</select></label>
    <button type="submit" disabled={busy || (own && !title.trim()) || (Boolean(WHICH[kind]) && !of)}>Bring it</button>
  </form>;
}
