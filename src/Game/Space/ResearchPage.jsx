/*! Open Historia — the space tree's page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The space tree's 65 at once (docs/integration/space-age/tree.webp), the two lines of space that came after them on a page of their own, and Earth's five
// on the Science screen (EarthResearch.jsx): what he has, what is under way, and the way to the one he is after, in
// gold. Press one and the card at the right says what he gets by it and how long it takes; one press more and it is what he is after. All of it is
// the game's own sums (runtime/space/age/tree.js), and none of it is told to the AI.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ageTechs, costFor, costOf, dayOf, daysLeft, EARTH_LINES, knows, nextOf, paceOfLine, purseOf, soonest, SPACE_LINES, standsStill, stepOf, techNamed, TREE, treeOf, wayTo, withAllLines, withFunding, withGoal, withResearch, withRest, withWay } from "../../runtime/space/age/tree.js";
import { goodsOpenedBy, goodsToCome } from "../../runtime/space/age/lines.js";
import { AGELESS } from "../../runtime/space/age/ageless.js";
import { gainSaid, NAMED_PLACES, pct } from "../../runtime/space/age/techsMore.js";
import { Ageless } from "./Ageless.jsx";
import { OnePerson } from "./OnePerson.jsx";
import { GiveTech } from "./CountriesPage.jsx";
import { creditSaid, daysSince, daySaid, moneySaid, spanSaid } from "./spaceView.js";
import { Crystals } from "./Wares.jsx";
import { WorthNow } from "./WorthNow.jsx";
import { openScience } from "../GameUI/science/openScience.js";
import { BackToWorld } from "./FromHere.jsx";
import { LAYERS, leadsTo, PAGES, pageWith } from "./treeSpots.js";
import "./research.css";
import { OpensWeapon } from "./weapons/Weapons.jsx";

const part = (value) => `${Math.round(value * 1e5) / 1e3}%`;
const SAID = { found: "Yours", going: "Under way", rests: "Put aside", next: "On your way", open: "Can begin", locked: "Needs more first" };
// (What is found on the Earth is paid at home, and the rest in credits: tree.js.)
const sayOf = (name) => (techNamed(name)?.side === "earth" ? moneySaid : creditSaid);
const NOBODY = "Nobody of yours is there yet";
// The finds that open a stage of the four lines (lines.js), each marked on the tree.
const GOODS = new Set(TREE.filter((one) => goodsOpenedBy(one.name).length).map((one) => one.name));
// What one does, as short as it can be said: the sum it moves where it moves one, else what he reads of it.
const inShort = (one) => (Object.keys(one.does || {}).length ? Object.entries(one.does).map(([key, by]) => `${gainSaid(key, by)}.`).join(" ") : one.gives);
const CALLED = [["first", "The space tree"], ["further", "Places and people"]];

// Where the page is narrower than the tree (the Advisor open beside it), it goes sideways: by its bar, by the wheel, or dragged. A drag is no press of what it
// began on; and the one pressed is brought into view, wherever it was pressed.
function useSideways(pick) {
  const ref = useRef(null), drag = useRef(null);
  useEffect(() => {
    const page = ref.current, one = pick && page?.querySelector(".oh-tree-map > [aria-pressed=true]"); if (!one || page.scrollWidth <= page.clientWidth) return;
    const box = page.getBoundingClientRect(), at = one.getBoundingClientRect(), names = page.querySelector(".oh-tree-lines").getBoundingClientRect().right;
    if (at.left < names) page.scrollLeft -= names - at.left + 12; else if (at.right > box.right) page.scrollLeft += at.right - box.right + 12;
  }, [pick]);
  const end = () => { if (drag.current && !drag.current.moved) drag.current = null; };
  return { ref, onPointerUp: end, onPointerLeave: () => { drag.current = null; },
    onPointerDown: (event) => { const page = ref.current; drag.current = event.pointerType === "mouse" && event.button === 0 && page.scrollWidth > page.clientWidth && event.clientY < page.getBoundingClientRect().top + page.clientHeight ? { x: event.clientX, left: page.scrollLeft, moved: false } : null; },
    onPointerMove: (event) => { const on = drag.current; if (!on || !(event.buttons & 1)) return; const by = event.clientX - on.x; if (Math.abs(by) > 5) on.moved = true; if (on.moved) ref.current.scrollLeft = on.left - by; },
    onClickCapture: (event) => { if (drag.current?.moved) { event.preventDefault(); event.stopPropagation(); } drag.current = null; },
    onWheel: (event) => { if (!event.shiftKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) ref.current.scrollLeft += event.deltaY; } };
}

// `of`: "earth" for the Science screen's page; the Space screen's own two pages have a button each at the top.
export function ResearchTree({ world, pick, onPick, of = "" }) {
  const [seen, setSeen] = useState("first"), page = of || (pick && pageWith(pick) !== "earth" && pageWith(pick)) || seen, { half: HALF, levels, lines: LINES, roads: ROADS, spots: SPOTS } = PAGES[page];
  const all = useMemo(() => ageTechs(world), [world]), rows = all.filter((one) => SPOTS[one.name]), { goal } = treeOf(world), after = pick || goal;
  // The way to the one pressed, or else to the one he is after: what he has still to find, and the roads between.
  const way = useMemo(() => new Set(after ? wayTo(world, after).map((one) => one.name) : []), [world, after]), near = useMemo(() => new Set(pick ? [pick, ...leadsTo(pick)] : []), [pick]), has = useMemo(() => new Set(all.filter((one) => one.status === "found").map((one) => one.name)), [all]);
  const sideways = useSideways(pick);
  return <div className="oh-tree" {...sideways} data-page={page} data-picked={pick ? "" : undefined}>
    {!of && <div className="oh-tree-pages" role="group" aria-label="Which part of the tree">{CALLED.map(([key, name]) => <button type="button" key={key} aria-pressed={page === key} onClick={() => { setSeen(key); if (pick) onPick(""); }}>{name}</button>)}<button type="button" onClick={() => openScience()}>On Earth</button></div>}
    <div className="oh-tree-layers" aria-hidden="true">{of ? Array.from({ length: levels }, (_, at) => <div key={at}><b>{at + 1}</b></div>) : LAYERS.map(([name, says, from, to]) => <div key={name} style={{ gridColumn: `${from} / ${to + 1}` }}><b>{name}</b><span>{says}</span></div>)}</div>
    <div className="oh-tree-lines" aria-hidden="true">{LINES.map((line) => <b key={line}>{line}</b>)}</div>
    <div className="oh-tree-map">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        {ROADS.map(({ from, to, path }) => <path key={`${from}>${to}`} d={path} data-way={way.has(to) && (way.has(from) || has.has(from)) ? "" : undefined} data-done={has.has(to) ? "" : undefined} data-leads={pick && from === pick ? "" : undefined} />)}
      </svg>
      {rows.map((one) => { const { x, y } = SPOTS[one.name]; return <button type="button" key={one.name} data-state={one.nobody && one.status === "open" ? "locked" : one.status} data-goal={one.goal ? "" : undefined} data-opens={one.opens ? "" : undefined} data-goods={GOODS.has(one.name) ? "" : undefined} data-far={pick && !way.has(one.name) && !near.has(one.name) ? "" : undefined} aria-pressed={pick === one.name} aria-label={`${one.name}: ${one.nobody && one.status === "open" ? (one.deed ? `Needs ${one.deed.says} first` : NOBODY) : SAID[one.status]}${GOODS.has(one.name) ? ". It opens better goods" : ""}`} onClick={() => onPick(pick === one.name ? "" : one.name)} style={{ height: part(HALF.y * 2), left: part(x - HALF.x), top: part(y - HALF.y), width: part(HALF.x * 2) }}>
        <span>{one.name}</span>
        {["going", "rests"].includes(one.status) && <i aria-hidden="true"><b style={{ width: `${Math.max(3, one.done)}%` }} /></i>}
      </button>; })}
    </div>
    <p className="oh-tree-key" aria-hidden="true"><span data-state="found">Yours</span><span data-state="going">Under way</span><span data-state="next">On your way</span><span data-state="open">Can begin</span><span data-state="locked">Needs more first</span>{!of && <span data-opens="">Opens something new, or speeds everything up</span>}{page === "first" && <span data-goods="">Opens better goods</span>}</p>
  </div>;
}

const STEPS = [["paused", "Stopped"], ["low", "Little"], ["standard", "Normal"], ["crash", "Full"]];
// `side`: whose lines the card is of, space's or Earth's. `countries`: whom something found on Earth may be given to.
export function ResearchCard({ world, player, when, said, pick, onPick, onOthers, side = "space", countries = null, at = null, go = null }) {
  const tree = treeOf(world), LINES = side === "earth" ? EARTH_LINES : SPACE_LINES, everything = ageTechs(world), steps = LINES.map((line) => stepOf(world, line)).filter(Boolean), step = steps.find((row) => row.name === pick || (row.line === techNamed(pick)?.line && techNamed(pick)?.step)), one = step || (pick ? everything.find((row) => row.name === pick) : null), { date } = when, rows = everything.filter((row) => row.side === side);
  if (step) return <StepCard key={step.line} {...{ step, world, player, when, said, onPick }} />;
  if (one) return <>{go && <BackToWorld key={`back:${one.name}`} world={world} find={one.name} at={at} date={date} go={go} />}<TechCard key={one.name} one={one} world={world} player={player} when={when} said={said} goal={tree.goal} onPick={onPick} onOthers={onOthers} countries={countries} /></>;
  const found = rows.filter((row) => row.status === "found").length, under = [...rows.filter((row) => row.status === "going"), ...steps.filter((row) => row.status === "going")], could = [...nextOf(rows, LINES), ...steps.filter((row) => row.status !== "going")], toCome = side === "earth" ? [] : goodsToCome((name) => knows(world, name, date)), less = { crash: "standard", standard: "low" }[tree.funding], full = less ? under.filter((row) => !row.science && soonest(world, player, row.name, date, less)).length : 0, atOnce = under.filter((row) => !row.science && soonest(world, player, row.name, date)).length, paying = tree.funding === "paused" ? [] : [...everything.filter((row) => row.status === "going" && !row.science), ...under.filter((row) => row.step), ...tree.going.filter((row) => !row.rests && techNamed(row.name).step && techNamed(row.name).side !== side)].map((row) => [techNamed(row.name).side === "earth", costOf(world, row.name) * 12]), costs = [[false, creditSaid, "in space"], [true, moneySaid, "on the Earth"]].map(([earth, say, where]) => ({ sum: paying.reduce((sum, [its, much]) => sum + (its === earth ? much : 0), 0), say, where })).filter(({ sum }) => sum > 0), say = side === "earth" ? moneySaid : creditSaid, fast = Math.max(...LINES.map((line) => paceOfLine(world, player, line, date))), still = standsStill(world, player, rows[0]?.name), { day, has } = purseOf(world, player, side === "earth" ? "home" : "space"), lasts = day && has !== null && !still ? Math.floor(has / day) : null, short = lasts !== null && under.some((row) => !row.science && lasts < daysLeft(world, player, row.name, date));
  return <>
    <article>
      <small>{side === "earth" ? "Research on Earth" : "Space research"}</small>
      <p className="oh-space-says">You have found {found} of the {rows.length}. Press the one you want, and what it needs first is taken up by itself.</p>
      {tree.goal && techNamed(tree.goal).side === side && <Goal name={tree.goal} world={world} player={player} when={when} said={said} onPick={onPick} />}
    </article>
    {toCome.length > 0 && <article>
      <small>What opens better goods</small>
      {toCome.map(({ key, good, instead, find }) => <p className="oh-tree-name" key={key}><span>{good}, better than {instead.toLowerCase()}</span><button type="button" className="oh-link" onClick={() => onPick(find)}>{find}</button></p>)}
    </article>}
    <article>
      <small>Under way</small>
      {still && <p role="status" className="oh-tree-still"><b>It stands still for want of money.</b> A day of it costs {say(still.day)}, and you have {say(still.has)}. {still.has >= still.day ? "You can pay for it now, so it goes on from tomorrow." : "It goes on by itself on every day you can pay for. Nothing that is done is lost, and you owe nothing for it."}</p>}
      {!under.length && <p>Nothing yet. Each line can be on one find at a time.</p>}
      {LINES.flatMap((line) => { const on = under.find((row) => row.line === line && !row.science) || under.find((row) => row.line === line); if (!on) return []; const days = !on.science ? daysLeft(world, player, on.name, date) : null; return [<button type="button" className="oh-space-trip" key={line} onClick={() => onPick(on.name)}><span>{on.name}</span><em>{on.science ? "On your Science screen" : !days ? `${line}, stopped` : still ? `${line}, waits for money` : on.step ? `${spanSaid(days)} to go` : `${line}, ${spanSaid(days)} to go`}</em>{on.step && <p>{inShort(on)}</p>}<i aria-hidden="true"><b style={{ width: `${Math.round(on.done)}%` }} /></i></button>]; })}
      <label className="oh-space-tick"><input type="checkbox" checked={Boolean(side === "earth" ? tree.earth : tree.all)} disabled={said.busy} onChange={(event) => { const all = event.target.checked; void said.write((was) => withAllLines(was, all, when, side)); }} /><span>Keep every line busy</span></label>
    </article>
    <Crystals {...{ world, player, when, said }} />
    {could.length > 0 && <article>
      <small>You can begin these now</small>
      {could.map((row) => { const days = daysLeft(world, player, row.name, date); return <button type="button" className="oh-space-trip" key={row.line} onClick={() => onPick(row.name)}><span>{row.name}</span><em>{row.status === "rests" ? `${row.line}, put aside` : row.step ? spanSaid(days || 0) : `${row.line}${days ? `, ${spanSaid(days)}` : ""}`}</em><p>{inShort(row)}</p></button>; })}
    </article>}
    <article>
      <small>How much you spend on it</small>
      <p>One choice for all of it, on Earth and in space.</p>
      <div className="oh-space-line oh-tree-steps"><div role="group" aria-label="How much you spend on it">{STEPS.map(([key, name]) => <button type="button" key={key} aria-pressed={tree.funding === key} disabled={said.busy} onClick={() => void said.write((was) => withFunding(was, key))}>{name}</button>)}</div></div>
      <p>{tree.funding === "paused" ? "Nothing goes on, and nothing is lost." : <>{tree.funding === "crash" ? "Up to twice as fast, for up to three times the money." : tree.funding === "low" ? "Half as fast, for less than half the money." : "The usual."} {costs.length > 0 && <>It costs {costs.map(({ sum, say: its, where }, n) => <React.Fragment key={where}>{n > 0 && " and "}<b>{its(sum)}</b> a year {where}</React.Fragment>)} now.</>}</>}</p>
      {costs.some(({ where }) => (where === "in space") === (side !== "earth")) && <p>Every day of it is paid out of {side === "earth" ? "your money at home, down to the last of it" : "your credits, down to the last of them"}.</p>}
      {full > 0 ? <p className="oh-tree-still">{full === under.length && full > 1 ? "All of these come as soon as they ever can" : full === 1 ? (under.length === 1 ? "It comes as soon as it ever can" : "One of these comes as soon as it ever can") : `${full} of these come as soon as they ever can`} with {tree.funding === "crash" ? "Normal" : "Little"} already.</p>
        : atOnce > 0 && <p>{atOnce === under.length && atOnce > 1 ? "All of these come as soon as they ever can." : atOnce === 1 ? (under.length === 1 ? "It comes as soon as it ever can." : "One of these comes as soon as it ever can.") : `${atOnce} of these come as soon as they ever can.`}</p>}
      {short && <p>What you have now pays for {spanSaid(lasts)} of it.</p>}
      {fast >= 1.05 && <p>You research {Math.round(fast * 10) / 10} times as fast as most would: your mind, your powers, your AIs, your best free laboratory and what you have found already.</p>}
    </article>
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}
function Goal({ name, world, player, when, said, onPick }) {
  const still = standsStill(world, player, name);
  const day = useMemo(() => dayOf(world, player, name, when), [world, player, name, when]), left = wayTo(world, name).length;
  return <div className="oh-tree-goal"><em>What you are after</em><button type="button" onClick={() => onPick(name)}><b>{name}</b></button><p>{left > 1 ? `${left} to find, itself among them. ` : ""}{still ? "It waits till you can pay for it." : day ? <>Yours about {daySaid(day)}, as things stand.</> : "Nothing is being spent on it."}</p><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withGoal(was, "", when))}>Stop going after it</button></div>;
}
// The goods of the four lines it opens (lines.js), and how far he has to have come for them.
const FROM = { stars: "Once people of yours live round another star.", galaxy: "Once your people have begun to fill a region of the galaxy." };
function Opens({ name }) {
  const all = goodsOpenedBy(name); if (!all.length) return null;
  return <article>
    <small>Better goods</small>
    {all.map((one) => <React.Fragment key={one.line}>
      <div className="oh-space-line"><span>{one.line}</span><b>{one.good}</b></div>
      <p className="oh-space-under">{one.line === "Energy" ? `In place of ${one.instead.toLowerCase()}. A Power district makes ${one.times} times what sunlight at the Earth gives, however far its star is.` : `In place of ${one.instead.toLowerCase()}. Your colonies make ${one.times} times what they did at first.`}</p>
      {one.size && <p className="oh-space-under">A colony can grow into a {one.size} with it.</p>}
      {one.where && <p className="oh-space-under">{FROM[one.where]}</p>}
    </React.Fragment>)}
  </article>;
}

function TechCard({ one, world, player, when, said, goal, onPick, onOthers, countries }) {
  const { date } = when, still = standsStill(world, player, one.name), say = sayOf(one.name), own = useMemo(() => daysLeft(world, player, one.name, date), [world, player, one.name, date]), day = useMemo(() => (one.status === "found" ? "" : dayOf(world, player, one.name, when)), [world, player, one, when]), way = wayTo(world, one.name), leads = leadsTo(one.name), can = !one.missing.length, waits = Boolean(one.nobody), deed = one.deed;
  const Name = ({ name }) => <button type="button" className="oh-link" onClick={() => onPick(name)}>{name}</button>;
  return <>
    <article>
      <button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ Everything under way</button>
      <small>{one.line}, level {one.level}</small>
      <h3>{one.name}</h3>
      <p className="oh-space-says">{one.gives}</p>
      <OpensWeapon name={one.name} world={world} date={date} />
      <WorthNow world={world} name={one.name} date={date} found={one.status === "found"} shut={one.side === "earth"} />
      {one.status === "found" ? <p>Yours{one.on ? <> since <span data-no-translate="">{daySaid(one.on)}</span></> : ""}.</p> : <>
        {one.done > 0 && <div className="oh-tree-done"><em>{Math.floor(one.done)}% done{one.status === "rests" ? ", put aside" : ""}</em><i aria-hidden="true"><b style={{ width: `${one.done}%` }} /></i></div>}
        {!one.science && <>
          {own && !(still && one.status === "going") ? <div className="oh-space-line"><span>{one.done > 0 ? "Still to go" : "Takes"}</span><b>{spanSaid(own)}</b></div> : null}
          <div className="oh-space-line"><span>Costs</span><b>{say(costOf(world, one.name, treeOf(world).funding === "paused" ? "standard" : treeOf(world).funding) * 12)} a year{own ? `, ${say(costFor(world, one.name, own))} in all` : ""}</b></div>
          {way.length > 1 && <div className="oh-space-line"><span>With all it needs</span><b>{way.length} to find{day ? `, ${spanSaid(daysSince(date, day))}` : ""}</b></div>}
          {still && <p className="oh-tree-still">Your research stands still till you can pay for it.</p>}
          {own && !still && soonest(world, player, one.name, date) ? <p className="oh-space-under">As soon as it can be, whatever you spend.</p> : null}
          {day && !still && <div className="oh-space-line"><span>Yours about</span><b data-no-translate="">{daySaid(day)}</b></div>}
        </>}
        {deed && <div className="oh-tree-done"><em>It needs {deed.says} first</em><i aria-hidden="true"><b style={{ width: `${Math.max(0, Math.min(100, (100 * deed.has) / deed.need))}%` }} /></i><em>{deed.has.toLocaleString("en-GB")} of {deed.need.toLocaleString("en-GB")}{goal === one.name ? ". It begins by itself once that is done" : ""}</em></div>}
        {one.science && <p>It is under way on your Science screen.</p>}
        {!one.science && one.status !== "going" && can && !waits && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withResearch(was, one.name, when))}>{one.status === "rests" ? "Go on with it" : "Research it now"}</button>}
        {!one.science && !can && goal !== one.name && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withGoal(was, one.name, when))}>Go after it</button>}
        {waits && !deed && <p className="oh-tree-still">Somebody of yours, or a laboratory, has to be at {NAMED_PLACES[one.place]} before it can be begun{goal === one.name ? ". It begins the day they are there" : ""}.</p>}
        {waits && can && goal !== one.name && <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withGoal(was, one.name, when))}>{deed ? "Begin it when that is done" : "Begin it when they are there"}</button>}
        {goal === one.name && <p className="oh-tree-is">This is what you are after.</p>}
        {!one.science && one.status === "going" && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withRest(was, one.name))}>Put it aside, and keep what is done</button>}
        {!one.science && one.status !== "going" && can && !waits && way.length === 1 && <Instead world={world} one={one} />}
      </>}
    </article>
    <Opens name={one.name} />
    {one.needs.length > 0 && <article><small>What it needs</small>{one.needs.map((name) => <p className="oh-tree-name" key={name} data-has={one.missing.includes(name) ? undefined : ""}><Name name={name} /><em>{one.missing.includes(name) ? "Still to find" : "Yours"}</em></p>)}</article>}
    {leads.length > 0 && <article><small>What it leads to</small>{leads.map((name) => <p className="oh-tree-name" key={name}><Name name={name} /><em>{techNamed(name).line}</em></p>)}</article>}
    {one.status === "found" && one.name === AGELESS && <OnePerson {...{ world, player }}><Ageless {...{ world, when, said }} /></OnePerson>}
    {one.status === "found" && <GiveTech name={one.name} {...{ world, player, when, said, onOthers, countries }} />}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}
// A line with nothing left to find goes on by steps, for as long as he pays for them.
function StepCard({ step, world, player, when, said, onPick }) {
  const { date } = when, own = useMemo(() => daysLeft(world, player, step.name, date), [world, player, step.name, date]), still = standsStill(world, player, step.name), choose = (way) => void said.write((was) => withWay(was, step.line, way));
  return <>
    <article>
      <button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ Everything under way</button>
      <small>{step.line}</small>
      <h3>Step {step.step}</h3>
      <p className="oh-space-says">{inShort(step)}</p>
      <p>You have found everything in this line. It goes on in steps, for ever, each a little longer than the one before.</p>
      {step.done > 0 && <div className="oh-tree-done"><em>{Math.floor(step.done)}% done{step.status === "rests" ? ", put aside" : ""}</em><i aria-hidden="true"><b style={{ width: `${step.done}%` }} /></i></div>}
      {own ? <div className="oh-space-line"><span>{step.done > 0 ? "Still to go" : "Takes"}</span><b>{spanSaid(own)}</b></div> : null}
      <div className="oh-space-line"><span>Costs</span><b>{sayOf(step.name)(costOf(world, step.name, treeOf(world).funding === "paused" ? "standard" : treeOf(world).funding) * 12)} a year</b></div>
      {own && !still && soonest(world, player, step.name, date) ? <p className="oh-space-under">As soon as it can be, whatever you spend.</p> : null}
      {still && <p className="oh-tree-still">Your research stands still till you can pay for it.</p>}
      {step.status === "going" ? <><p>The next one begins by itself when it is done.</p><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withRest(was, step.name))}>Put it aside, and keep what is done</button></>
        : <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withResearch(was, step.name, when))}>{step.done > 0 ? "Go on with it" : "Begin it"}</button>}
    </article>
    <article className="oh-tree-ways" role="group" aria-label="What each step brings">
      <small>What each step brings</small>
      {step.ways.map(({ key, by, has }) => <button type="button" className="oh-space-trip" key={key} aria-pressed={step.want === key} disabled={said.busy} onClick={() => choose(key)}><span>{gainSaid(key, by)}</span><em>{has ? <>{pct(has)} so far</> : "None of it yet"}</em></button>)}
      <button type="button" className="oh-space-trip" aria-pressed={!step.want} disabled={said.busy} onClick={() => choose("")}><span>Each in turn</span><em>The one you have least of comes next</em></button>
    </article>
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}
// (One thing at a time in a line: what this would take the place of.)
function Instead({ world, one }) {
  const on = ageTechs(world).find((row) => row.line === one.line && row.status === "going" && !row.science && row.name !== one.name);
  return on ? <p className="oh-space-under">{on.name} is put aside for it, and keeps the {Math.floor(on.done)}% that is done.</p> : null;
}
