/*! Open Historia — the space tree's page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All 65 technologies at once, beside docs/integration/space-age/tree.webp: what he has, what is under way, and the way to the one he is after, in
// gold. Press one and the card at the right says what he gets by it and how long it takes; one press more and it is what he is after. All of it is
// the game's own sums (runtime/space/age/tree.js), and none of it is told to the AI.
import React, { useMemo } from "react";
import { ageTechs, costFor, costOf, dayOf, daysLeft, LINES, paceOfLine, purseOf, standsStill, techNamed, TREE, treeOf, wayTo, withAllLines, withFunding, withGoal, withResearch, withRest } from "../../runtime/space/age/tree.js";
import { GiveTech } from "./CountriesPage.jsx";
import { daysSince, daySaid, moneySaid, spanSaid } from "./spaceView.js";
import { HALF, LAYERS, leadsTo, LEVELS, ROADS, SPOTS } from "./treeSpots.js";
import "./research.css";

const part = (value) => `${Math.round(value * 1e5) / 1e3}%`;
const SAID = { found: "Yours", going: "Under way", rests: "Put aside", next: "On your way", open: "Can begin", locked: "Needs more first" };

export function ResearchTree({ world, pick, onPick }) {
  const rows = useMemo(() => ageTechs(world), [world]), { goal } = treeOf(world), after = pick || goal;
  // The way to the one pressed, or else to the one he is after: what he has still to find, and the roads between.
  const way = useMemo(() => new Set(after ? wayTo(world, after).map((one) => one.name) : []), [world, after]), near = useMemo(() => new Set(pick ? [pick, ...leadsTo(pick)] : []), [pick]), has = useMemo(() => new Set(rows.filter((one) => one.status === "found").map((one) => one.name)), [rows]);
  return <div className="oh-tree" data-picked={pick ? "" : undefined}>
    <div className="oh-tree-layers" aria-hidden="true">{LAYERS.map(([name, says, from, to]) => <div key={name} style={{ gridColumn: `${from} / ${to + 1}` }}><b>{name}</b><span>{says}</span></div>)}</div>
    <div className="oh-tree-lines" aria-hidden="true">{LINES.map((line) => <b key={line}>{line}</b>)}</div>
    <div className="oh-tree-map">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        {ROADS.map(({ from, to, path }) => <path key={`${from}>${to}`} d={path} data-way={way.has(to) && (way.has(from) || has.has(from)) ? "" : undefined} data-done={has.has(to) ? "" : undefined} data-leads={pick && from === pick ? "" : undefined} />)}
      </svg>
      {rows.map((one) => { const { x, y } = SPOTS[one.name]; return <button type="button" key={one.name} data-state={one.status} data-goal={one.goal ? "" : undefined} data-opens={one.opens ? "" : undefined} data-far={pick && !way.has(one.name) && !near.has(one.name) ? "" : undefined} aria-pressed={pick === one.name} aria-label={`${one.name}: ${SAID[one.status]}`} onClick={() => onPick(pick === one.name ? "" : one.name)} style={{ height: part(HALF.y * 2), left: part(x - HALF.x), top: part(y - HALF.y), width: part(HALF.x * 2) }}>
        <span>{one.name}</span>
        {["going", "rests"].includes(one.status) && <i aria-hidden="true"><b style={{ width: `${Math.max(3, one.done)}%` }} /></i>}
      </button>; })}
    </div>
    <p className="oh-tree-key" aria-hidden="true"><span data-state="found">Yours</span><span data-state="going">Under way</span><span data-state="next">On your way</span><span data-state="open">Can begin</span><span data-state="locked">Needs more first</span><span data-opens="">Opens something new, or speeds everything up</span></p>
  </div>;
}

const STEPS = [["paused", "Stopped"], ["low", "Little"], ["standard", "Normal"], ["crash", "Full"]];
export function ResearchCard({ world, player, when, said, pick, onPick, onOthers }) {
  const tree = treeOf(world), rows = ageTechs(world), one = pick ? rows.find((row) => row.name === pick) : null, { date } = when;
  if (one) return <TechCard key={one.name} one={one} world={world} player={player} when={when} said={said} goal={tree.goal} onPick={onPick} onOthers={onOthers} />;
  const found = rows.filter((row) => row.status === "found").length, under = rows.filter((row) => row.status === "going"), cost = tree.funding === "paused" ? 0 : under.filter((row) => !row.science).reduce((sum, row) => sum + costOf(world, row.name), 0) * 12, fast = Math.max(...LINES.map((line) => paceOfLine(world, player, line, date))), still = standsStill(world, player), { day, has } = purseOf(world, player), lasts = day && has !== null && !still ? Math.floor(has / day) : null, short = lasts !== null && under.some((row) => !row.science && lasts < daysLeft(world, player, row.name, date));
  return <>
    <article>
      <small>Space research</small>
      <p className="oh-space-says">You have found {found} of the {TREE.length}. Press the one you want, and what it needs first is taken up by itself.</p>
      {tree.goal && <Goal name={tree.goal} world={world} player={player} when={when} said={said} onPick={onPick} />}
    </article>
    <article>
      <small>Under way</small>
      {still && <p role="status" className="oh-tree-still"><b>It stands still for want of money.</b> A day of it costs {moneySaid(still.day)}, and you have {moneySaid(still.has)}. {still.has >= still.day ? "You can pay for it now, so it goes on from tomorrow." : "It goes on by itself on every day you can pay for. Nothing that is done is lost, and you owe nothing for it."}</p>}
      {LINES.map((line) => { const on = under.find((row) => row.line === line && !row.science) || under.find((row) => row.line === line), days = on && !on.science ? daysLeft(world, player, on.name, date) : null; return <button type="button" className="oh-space-trip" key={line} disabled={!on} onClick={() => onPick(on.name)}><span>{on ? on.name : line}</span><em>{!on ? (rows.some((row) => row.line === line && row.status !== "found") ? "Nothing under way" : "All of it is yours") : on.science ? "On your Science screen" : !days ? `${line}, stopped` : still ? `${line}, waits for money` : `${line}, ${spanSaid(days)} to go`}</em>{on && <i aria-hidden="true"><b style={{ width: `${Math.round(on.done)}%` }} /></i>}</button>; })}
      <label className="oh-space-tick"><input type="checkbox" checked={Boolean(tree.all)} disabled={said.busy} onChange={(event) => { const all = event.target.checked; void said.write((was) => withAllLines(was, all, when)); }} /><span>Keep every line busy</span></label>
    </article>
    <article>
      <small>How much you spend on it</small>
      <div className="oh-space-line oh-tree-steps"><div role="group" aria-label="How much you spend on it">{STEPS.map(([key, name]) => <button type="button" key={key} aria-pressed={tree.funding === key} disabled={said.busy} onClick={() => void said.write((was) => withFunding(was, key))}>{name}</button>)}</div></div>
      <p>{tree.funding === "paused" ? "Nothing goes on, and nothing is lost." : <>{tree.funding === "crash" ? "Twice as fast, for three times the money." : tree.funding === "low" ? "Half as fast, for less than half the money." : "The usual."} {cost > 0 ? <>It costs <b>{moneySaid(cost)}</b> a year now.</> : null}</>}</p>
      {short && <p>What you have now pays for {spanSaid(lasts)} of it.</p>}
      {fast >= 1.05 && <p>You research {Math.round(fast * 10) / 10} times as fast as most would: your mind, your powers, your AIs, your best free laboratory and what you have found already.</p>}
    </article>
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}
function Goal({ name, world, player, when, said, onPick }) {
  const still = standsStill(world, player);
  const day = useMemo(() => dayOf(world, player, name, when), [world, player, name, when]), left = wayTo(world, name).length;
  return <div className="oh-tree-goal"><em>What you are after</em><button type="button" onClick={() => onPick(name)}><b>{name}</b></button><p>{left > 1 ? `${left} to find, itself among them. ` : ""}{still ? "It waits till you can pay for it." : day ? <>Yours about {daySaid(day)}, as things stand.</> : "Nothing is being spent on it."}</p><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withGoal(was, "", when))}>Stop going after it</button></div>;
}
function TechCard({ one, world, player, when, said, goal, onPick, onOthers }) {
  const { date } = when, still = standsStill(world, player), own = useMemo(() => daysLeft(world, player, one.name, date), [world, player, one.name, date]), day = useMemo(() => (one.status === "found" ? "" : dayOf(world, player, one.name, when)), [world, player, one, when]), way = wayTo(world, one.name), leads = leadsTo(one.name), can = !one.missing.length;
  const Name = ({ name }) => <button type="button" className="oh-link" onClick={() => onPick(name)}>{name}</button>;
  return <>
    <article>
      <button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ Everything under way</button>
      <small>{one.line}, level {one.level}</small>
      <h3>{one.name}</h3>
      <p className="oh-space-says">{one.gives}</p>
      {one.status === "found" ? <p>Yours{one.on ? <> since <span data-no-translate="">{daySaid(one.on)}</span></> : ""}.</p> : <>
        {one.done > 0 && <div className="oh-tree-done"><em>{Math.floor(one.done)}% done{one.status === "rests" ? ", put aside" : ""}</em><i aria-hidden="true"><b style={{ width: `${one.done}%` }} /></i></div>}
        {!one.science && <>
          {own && !(still && one.status === "going") ? <div className="oh-space-line"><span>{one.done > 0 ? "Still to go" : "Takes"}</span><b>{spanSaid(own)}</b></div> : null}
          <div className="oh-space-line"><span>Costs</span><b>{moneySaid(costOf(world, one.name, treeOf(world).funding === "paused" ? "standard" : treeOf(world).funding) * 12)} a year{own ? `, ${moneySaid(costFor(world, one.name, own))} in all` : ""}</b></div>
          {way.length > 1 && <div className="oh-space-line"><span>With all it needs</span><b>{way.length} to find{day ? `, ${spanSaid(daysSince(date, day))}` : ""}</b></div>}
          {still && <p className="oh-tree-still">Your research stands still till you can pay for it.</p>}
          {day && !still && <div className="oh-space-line"><span>Yours about</span><b data-no-translate="">{daySaid(day)}</b></div>}
        </>}
        {one.science && <p>It is under way on your Science screen.</p>}
        {!one.science && one.status !== "going" && can && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withResearch(was, one.name, when))}>{one.status === "rests" ? "Go on with it" : "Research it now"}</button>}
        {!one.science && !can && goal !== one.name && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withGoal(was, one.name, when))}>Go after it</button>}
        {goal === one.name && <p className="oh-tree-is">This is what you are after.</p>}
        {!one.science && one.status === "going" && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withRest(was, one.name))}>Put it aside, and keep what is done</button>}
        {!one.science && one.status !== "going" && can && way.length === 1 && <Instead world={world} one={one} />}
      </>}
    </article>
    {one.needs.length > 0 && <article><small>What it needs</small>{one.needs.map((name) => <p className="oh-tree-name" key={name} data-has={one.missing.includes(name) ? undefined : ""}><Name name={name} /><em>{one.missing.includes(name) ? "Still to find" : "Yours"}</em></p>)}</article>}
    {leads.length > 0 && <article><small>What it leads to</small>{leads.map((name) => <p className="oh-tree-name" key={name}><Name name={name} /><em>{techNamed(name).line}</em></p>)}</article>}
    {one.status === "found" && <GiveTech name={one.name} {...{ world, when, said, onOthers }} />}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}
// (One thing at a time in a line: what this would take the place of.)
function Instead({ world, one }) {
  const on = ageTechs(world).find((row) => row.line === one.line && row.status === "going" && !row.science && row.name !== one.name);
  return on ? <p className="oh-space-under">{on.name} is put aside for it, and keeps the {Math.floor(on.done)}% that is done.</p> : null;
}
