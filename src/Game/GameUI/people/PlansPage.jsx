/*! Open Historia — what people are up to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who is after what, for the player and against: what waits for an answer, the families, the plans the player has heard of, the player's own, and friends who
// would come aboard (runtime/schemes). Everything is the game's own; no AI is asked or told anything. `write(change)`: change is (world) => { world, problem }.
import React, { useMemo, useState } from "react";
import { diffGameDays } from "../../../runtime/gameDates.js";
import { LIFE_LABEL } from "../../../runtime/nature/life.js";
import { jobFor, skillFor, wouldCome } from "../../../runtime/schemes/aboard.js";
import { AGAINST, STEPS, alive, beginScheme, chanceOf, dropScheme, friendAboard, targetsFor, weeksOf } from "../../../runtime/schemes/deal.js";
import { feelOf, first, friendsOf, holdOn, lifeOf, rememberedBy, schemesOf, traitsSaid, whoIs } from "../../../runtime/schemes/minds.js";
import { SCHEME_MEMORY_TEXTS as REMEMBERS, SCHEME_WANT_TEXTS as WANTS, SCHEME_WORD_TEXTS as WORD } from "../../../runtime/schemes/texts.js";
import { JOBS } from "../../../runtime/space/age/crew.js";
import { dayOf } from "../window/kit.js";
import "./plans.css";

const KINDS = [["win", "Win somebody over", "They get on with you better, or owe you a favour."], ["dig", "Find out what somebody hides", "Whatever they try against you, you can end it with one sentence."], ["turn", "Bring one of a family over to you", "They tell you all the family plans, or walk out on it."], ["break", "Take a family's best customer", "The family grows weaker. With nothing left, it goes."]];
const TO = { name: "is telling stories about you", money: "is after your money", friend: "wants a friend of yours", crew: "wants one of your crew", shop: "is opening a place", job: "is after a better job", ship: "wants to come aboard" };
const YOURS = { win: "Winning over", dig: "Finding out what is hidden by", turn: "Bringing over", break: "After the best customer of" }, IS = { head: "Head of the family", child: "Grown-up child", sibling: "Sister or brother" };
const thinks = (feel) => (feel < -45 ? "Hates you" : feel < -15 ? "Doesn't like you" : feel < 20 ? "Hasn't made up their mind" : feel < 60 ? "Likes you" : "Would do a lot for you"), tone = (feel) => (feel < -15 ? "low" : feel < 20 ? "" : "high"), signed = (n) => (n > 0 ? `+${n}` : `−${-n}`);
const Name = ({ children }) => <b data-no-translate="">{children}</b>;
const Meter = ({ value, kind = "" }) => <i className="oh-plans-meter" data-kind={kind || undefined} aria-hidden="true"><i style={{ width: `${Math.max(2, Math.min(100, value))}%` }} /></i>;
const Steps = ({ step }) => <span className="oh-plans-steps" aria-label={`Step ${step + 1} of ${STEPS}`}>{Array.from({ length: STEPS }, (_, n) => <i key={n} data-on={n <= step || undefined} />)}</span>;

function Family({ family, world, date, onOpen, onPlan }) {
  const feel = feelOf(world, family.id, date), had = rememberedBy(world, family.id, date).slice(-4).reverse(), head = family.members[0];
  return <article className="ohc-card oh-plans-family" aria-label={`The ${family.name} family`}>
    <h3>The <span data-no-translate="">{family.name}</span> family</h3><p>{`They run ${WORD[family.trade]}.`}{family.told ? <> {WANTS[family.want]}</> : ""}</p>
    <div className="oh-plans-two"><div><span>{thinks(feel)}</span><b data-no-translate="">{feel}</b><Meter value={(feel + 100) / 2} kind={tone(feel)} /></div><div><span>How strong they are</span><b data-no-translate="">{family.force}</b><Meter value={family.force} /></div></div>
    <ul className="oh-plans-members">{family.members.map((one) => <li key={one.id}>{one.card ? <button type="button" className="oh-win-quiet" data-no-translate="" onClick={() => onOpen(one.name)}>{one.name}</button> : <Name>{one.name}</Name>}<span>{IS[one.is]}{lifeOf(world, one.name).map((key) => `, ${LIFE_LABEL[key].toLowerCase()}`).join("")}</span>{one.yours && <em data-yours="">{one.yours === "ear" ? "Tells you everything" : "Left them for you"}</em>}</li>)}</ul>
    {had.length > 0 && <div><small>What they remember</small>{had.map((one) => <p className="oh-plans-why" key={one.id}><span>{REMEMBERS[one.what]}</span><b data-no-translate="">{signed(one.now)}</b></p>)}</div>}
    {holdOn(world, family.id) && <p className="oh-plans-hold">{`You know something about ${first(head.name)} that ${first(head.name)} wants kept quiet.`}</p>}
    {onPlan && <button type="button" className="oh-plans-go" onClick={() => onPlan(family.id)}>Plan something</button>}
  </article>;
}

// A plan of the player's own: what, about whom, and who helps, with how likely it is and why.
function Planner({ world, date, player, about, busy, write, onDone }) {
  const [kind, setKind] = useState("win"), all = useMemo(() => targetsFor(world, kind, date), [world, kind, date]), [chosen, setChosen] = useState(about), [friends, setFriends] = useState([]);
  const who = all.some((one) => one.id === chosen) ? chosen : all.find((one) => one.family && one.family.id === about)?.id || all[0]?.id || "", can = friendsOf(world, date).filter((one) => one.id !== who), helpers = friends.filter((id) => can.some((one) => one.id === id)), plan = { kind, who, with: helpers }, { n, why } = who ? chanceOf(world, plan, date) : { n: 0, why: [] };
  const turn = (id) => setFriends(helpers.includes(id) ? helpers.filter((one) => one !== id) : [...helpers, id].slice(-2));
  return <article className="ohc-card oh-plans-new" aria-label="A plan of yours">
    <h3>A plan of yours</h3>
    <div className="oh-plans-kinds" role="radiogroup" aria-label="What you want">{KINDS.map(([key, name, does]) => <button type="button" key={key} role="radio" aria-checked={kind === key} onClick={() => setKind(key)}><b>{name}</b><span>{does}</span></button>)}</div>
    {!who ? <p>There is nobody for that at the moment.</p> : <>
      <label className="oh-plans-who"><span>Who it is about</span><select value={who} onChange={(event) => setChosen(event.target.value)} data-no-translate="">{all.map((one) => <option key={one.id} value={one.id}>{one.name}</option>)}</select></label>
      {can.length > 0 && <div role="group" aria-label="Who helps you"><small>Who helps you, two at most</small><div className="oh-plans-friends">{can.slice(0, 12).map((one) => <button type="button" key={one.id} aria-pressed={helpers.includes(one.id)} onClick={() => turn(one.id)}><b data-no-translate="">{first(one.name)}</b><span>{traitsSaid(world, one.name).join(", ")}</span></button>)}</div></div>}
      <div className="oh-plans-chance"><strong>{`${n}% likely`}</strong><Meter value={n} kind={n < 35 ? "low" : n < 60 ? "" : "high"} /><p>{`It takes ${weeksOf(world, helpers)} weeks.`}</p>{why.map(([said, by]) => <p className="oh-plans-why" key={said}><span>{said}</span><b data-no-translate="">{signed(by)}</b></p>)}</div>
      <div className="oh-plans-press"><button type="button" className="oh-plans-go" data-strong="" disabled={busy} onClick={async () => { if (await write((now) => beginScheme(now, plan, { player, date, file: false }))) onDone(); }}>Begin</button><button type="button" className="oh-win-quiet" onClick={onDone}>Not now</button></div>
    </>}
  </article>;
}

function Aboard({ one, world, date, player, busy, write }) {
  const [job, setJob] = useState(() => jobFor(world, one, date));
  return <div className="oh-plans-row"><Name>{one.name}</Name><select aria-label="What they would do aboard" value={job} onChange={(event) => setJob(event.target.value)}>{Object.entries(JOBS).map(([key, { name }]) => <option key={key} value={key}>{`${name}, skill ${skillFor(world, one, key, date)}`}</option>)}</select>
    <button type="button" className="oh-plans-go" disabled={busy} onClick={() => void write((now) => friendAboard(now, one.id, { job, player, date, file: false }))}>Ask aboard</button></div>;
}

export function PlansPage({ world, date, player, busy = false, locked = false, write, onOpen, cards = null }) {
  const state = schemesOf(world), families = alive(world), known = state.running.filter((one) => one.known), [about, setAbout] = useState(null), come = wouldCome(world, date), can = !locked && targetsFor(world, "win", date).length + families.length > 0;
  return <div className="oh-plans">
    {cards}
    {about !== null && can && <Planner key={about} {...{ world, date, player, about, busy, write }} onDone={() => setAbout(null)} />}
    <article className="ohc-card"><small>Yours</small>
      {state.yours.map((one) => { const all = Math.max(1, diffGameDays(one.since, one.ends)), gone = Math.max(0, diffGameDays(one.since, date)); return <div className="oh-plans-row" key={one.id}><span>{YOURS[one.kind]} <Name>{whoIs(world, one.who)?.name}</Name>{one.with.length > 0 && <em>with <span data-no-translate="">{one.with.map((id) => first(whoIs(world, id)?.name)).join(", ")}</span></em>}<em>{`${one.chance}% likely, by `}<span data-no-translate="">{dayOf(one.ends)}</span></em><Meter value={(gone / all) * 100} /></span>
        {!locked && <button type="button" className="oh-win-quiet" disabled={busy} onClick={() => void write((now) => dropScheme(now, one.id, { player, date, file: false }))}>Drop it</button>}</div>; })}
      {!state.yours.length && <p>You are up to nothing.</p>}
      {can && about === null && <button type="button" className="oh-plans-go" onClick={() => setAbout("")}>Plan something</button>}</article>
    {known.length > 0 && <article className="ohc-card"><small>What you have heard of</small>{known.map((one) => <div className="oh-plans-row" key={one.id} data-against={AGAINST.includes(one.kind) || undefined}><span><Name>{whoIs(world, one.by)?.name}</Name> {TO[one.kind]}{one.title ? `: ${WORD[one.title]}` : ""}</span><Steps step={one.step} /></div>)}</article>}
    {families.map((one) => <Family key={one.id} family={one} {...{ world, date, onOpen }} onPlan={can ? setAbout : null} />)}
    {!families.length && !known.length && <p>Nobody has plans that you know of. Friends, and people who can&apos;t stand you, begin things of their own as time passes.</p>}
    {!locked && come.length > 0 && <article className="ohc-card"><small>Friends who would work on your ship</small>{come.slice(0, 8).map((one) => <Aboard key={one.id} one={one} {...{ world, date, player, busy, write }} />)}<p>A friend asks for half of what anybody else would.</p></article>}
  </div>;
}
