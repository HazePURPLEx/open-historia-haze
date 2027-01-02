/*! Open Historia — the crew of his ships, on the card of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every ship of his with who works on it and what they add; one that is pressed says all there is to know of somebody, and what he can do; and those who are for hire where he is.
// All of it is runtime/space/age/crewed.js, every number is on the Rules & AI page, and each press has its Undo. `pick`: "" the ships, a person's id, or "hire/" and a ship's id.
import React, { useState } from "react";
import { spaceHolds } from "../../../runtime/space/age/credits.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { addsAlone, JOBS, riskOf, TASTES, thinks, turnsOf } from "../../../runtime/space/age/crew.js";
import { ageNow, crewBy, crewGone, crewOf, forHire, helpOf, hiresAt, hisCrew, shipCalled, wagesOf, canHeal, himAboard, withCrewHealed, withCrewLetGo, withCrewMoved, withHired } from "../../../runtime/space/age/crewed.js";
import { computerNamed, NAME_MOST, withComputerNamed } from "../../../runtime/space/age/vesper.js";
import { wordsFor } from "../../../runtime/space/age/names.js";
import { flownShip, OWN_DESIGN, ownShips } from "../../../runtime/space/age/pilot.js";
import { Bar, signed, up } from "../people/bars.jsx";
import { PersonFace } from "../people/PersonFace.jsx";
import { creditSaid, daySaid } from "../spaceView.js";
import { TalkAboard } from "./TalkAboard.jsx";
import { shipWithHim } from "../../../runtime/space/age/shipStays.js";
import { canWalkIn } from "./ofShip.js";
import "./crew.css";

export const HIRE_PICK = "hire/";
const monthSaid = (date) => daySaid(date).replace(/^\d+ /, ""), part = (times) => `${Math.round((times - 1) * 1000) / 10}%`;
const ADDS = { turn: (much) => `Turns the ship ${much} quicker`, aim: (much) => `Its shots do ${much} more harm`, mend: (much) => `Mends the ship ${much} quicker`, heal: (much) => `The hurt get well ${much} quicker` };
const WHY = { wins: "You won a fight", loses: "You lost a fight", hurt: "Was hurt in a fight", paid: "Paid on time", unpaid: "Wages not paid", talked: "You talked", bonus: "You paid them more", side: "You took their side", against: "You took the other side", quiet: "You left a quarrel alone" }, GONE = { died: "Died", left: "Left you", robbed: "Robbed you and left", sold: "Told pirates of your ship", mutiny: "Took your ship", home: "Let go" };
const whySaid = ({ key, name }) => (key === "died" ? `${name} died` : WHY[key] || up(TASTES[key] || key)), feels = (loyal) => (loyal < 25 ? "low" : loyal < 45 ? "" : "high");
const listed = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);
const Named = ({ world, ship }) => <span data-no-translate={ship === OWN_DESIGN ? undefined : ""}>{shipCalled(world, ship)}</span>;
const Tastes = ({ one }) => <><div className="oh-space-line"><span>Likes</span><b>{one.likes.map((key) => TASTES[key]).join(", ")}</b></div><div className="oh-space-line"><span>Can&apos;t stand</span><b>{TASTES[one.hates]}</b></div></>;

/** All the numbers of one of them. (On the card, and beside a talk aboard.) */
export function CrewFacts({ one, world }) {
  const words = wordsFor(one), turns = Math.round(turnsOf(world, one) * 10) / 10, crew = crewOf(world, one.ship);
  return <>
    <Bar says={`Skill ${Math.round(one.skill)}`} value={one.skill} kind="skill" />
    <p>{ADDS[JOBS[one.job].adds](part(addsAlone(world, one)))}</p>
    {one.hurt > 0 && <><Bar says={`Hurt ${one.hurt}`} value={one.hurt} kind="low" /><p>{`${riskOf(world, one, crew)}% likely to die if the ship is hit hard again before ${words.sub} is well.`}</p></>}
    <Tastes one={one} />
    <h4>{`What ${words.sub} thinks of you`}</h4>
    <Bar says={`${thinks(one)}, ${Math.round(one.loyal)}`} value={one.loyal} kind={feels(one.loyal)} />
    {one.why.slice(-5).reverse().map((why, n) => <div className="oh-space-line" key={n}><span>{whySaid(why)}, <span data-no-translate="">{monthSaid(why.on)}</span></span><b>{signed(why.worth)}</b></div>)}
    {turns > 0 && <p className="oh-space-under">{`${turns}% likely to turn on you each month.`}</p>}
  </>;
}

const Row = ({ one, date, onOpen }) => <button type="button" onClick={onOpen}>
  <PersonFace one={one} date={date} />
  <span><strong data-no-translate="">{one.name}</strong><span>{`${JOBS[one.job].name}, skill ${Math.round(one.skill)}`}</span><em>{one.hurt ? `Hurt, ${thinks(one).toLowerCase()}` : thinks(one)}</em></span>
</button>;

/** Those for hire at a place, with one more look round as often as he likes. `at`: a place or a station; `ship`: which of his they would come aboard, or his own choice of them. */
export function ForHire({ at, ship = "", world, player, when, said, onHired }) {
  const { date } = when, his = ownShips(world), [on, setOn] = useState(ship), [from, setFrom] = useState(0), aboard = his.some(({ id }) => id === (ship || on)) ? ship || on : flownShip(world)?.id || "", some = forHire(world, at, date, { from });
  if (!his.length) return <p>You need a ship of your own before anybody works on it.</p>;
  return <>
    {!ship && his.length > 1 && <label className="oh-crew-ship"><span>Aboard</span><select value={aboard} onChange={(event) => setOn(event.target.value)}>{his.map(({ id }) => <option key={id} value={id}>{shipCalled(world, id)}</option>)}</select></label>}
    <div className="oh-crew-hire">{some.map((one) => <section key={one.id}>
      <PersonFace one={one} date={date} />
      <div><h4 data-no-translate="">{one.name}</h4><p>{`${JOBS[one.job].name}, ${one.age}`}, from <span data-no-translate="">{one.from}</span></p></div>
      <div><Bar says={`Skill ${one.skill}`} value={one.skill} kind="skill" /><p>{ADDS[JOBS[one.job].adds](part(addsAlone(world, one)))}</p><Tastes one={one} />
        <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withHired(was, aboard, one, when), () => onHired?.(one))}>Hire for {creditSaid(one.pay)} a month</button></div>
    </section>)}</div>
    <button type="button" className="oh-win-quiet" onClick={() => setFrom(from + 4)}>See somebody else</button>
  </>;
}

// Some of his crew, and beside each who isn't on the ship he flies, the way there in one press.
function Rows({ all, world, when, said, onPick }) {
  const flown = flownShip(world);
  return <div className="oh-aloft-list">{all.map((one) => <React.Fragment key={one.id}><Row one={one} date={when.date} onOpen={() => onPick(one.id)} />
    {flown && one.ship !== flown.id && <button type="button" className="oh-crew-moves" disabled={said.busy} onClick={() => void said.write((was) => withCrewMoved(was, one.id, flown.id, when))}>{flown.kind === OWN_DESIGN ? "Move to your design" : <>Move to the <Named world={world} ship={flown.id} /></>}</button>}</React.Fragment>)}</div>;
}

function Ship({ ship, world, when, said, onPick, map }) {
  const crew = crewOf(world, ship.id), you = himAboard(world, ship.id), adds = helpOf(world, ship.id), all = ["turn", "aim", "mend", "heal"].filter((key) => adds[key] > 1);
  return <article>
    <small><Named world={world} ship={ship.id} /></small>
    {crew.length ? <Rows all={crew} {...{ world, when, said, onPick }} /> : <p>Nobody works on it yet. You fly it alone.</p>}
    {you.length > 0 && <p>{((jobs, skill) => (you[0].job === "engineer" ? `By your powers you count as an ${jobs} too, with a skill of ${skill}.` : `By your powers you count as a ${jobs} too, with a skill of ${skill}.`))(listed(you.map(({ job }) => JOBS[job].name.toLowerCase())), you[0].skill)}</p>}
    {(crew.length > 1 || you.length > 0) && all.length > 0 && <><h4>Together</h4>{all.map((key) => <p key={key}>{ADDS[key](part(adds[key]))}</p>)}</>}
    {canWalkIn(world, ship.kind) && shipWithHim(world, when.date) && <button type="button" className="oh-space-go" onClick={() => map.board(ship.id)}>Walk aboard</button>}
    <button type="button" className="oh-space-go" data-quiet={canWalkIn(world, ship.kind) ? "" : undefined} onClick={() => onPick(`${HIRE_PICK}${ship.id}`)}>Hire somebody</button>
  </article>;
}

// The computer of his ships, and what he calls her.
function Computer({ world, when, said }) {
  const name = computerNamed(world), [text, setText] = useState(name), problem = text.trim() === name ? "" : withComputerNamed(world, text, when).problem;
  return <article><small>Your ship&apos;s computer</small><p>She stands on the bridge as light, tells you how things are when you come aboard, and answers when you talk to her.</p>
    <form className="oh-crew-name" onSubmit={(event) => { event.preventDefault(); void said.write((was) => withComputerNamed(was, text, when)); }}><input value={text} maxLength={NAME_MOST} aria-label="Her name" onChange={(event) => setText(event.target.value)} data-no-translate="" /><button type="submit" className="oh-win-quiet" disabled={said.busy || text.trim() === name || Boolean(problem)}>Rename her</button></form>{problem && <p className="oh-space-under">{problem}</p>}</article>;
}

// (The ship he flies first: its part stands open.)
export function CrewCard({ world, player, when, said, pick, onPick, map }) {
  const { date } = when, one = crewBy(world, pick), flown = flownShip(world), his = [...ownShips(world)].sort((a, b) => (b.id === flown.id) - (a.id === flown.id)), gone = crewGone(world), idle = hisCrew(world).filter(({ ship }) => !ship), wages = wagesOf(world), holds = spaceHolds(world, player), wrong = said.error && <p role="alert" className="oh-space-no">{said.error}</p>;
  if (one) return <CrewPerson key={one.id} {...{ one, world, when, said, onPick }} />;
  if (pick.startsWith(HIRE_PICK) && his.length) { const ship = pick.slice(HIRE_PICK.length); return <article><button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ Your crew</button><small>For hire here</small><ForHire at={hiresAt(world, date)} ship={ship} {...{ world, player, when, said }} onHired={() => onPick("")} />{wrong}</article>; }
  return <>
    {!his.length && <article><small>Crew</small><p>You need a ship of your own before anybody works on it.</p></article>}
    {his.map((ship) => <Ship key={ship.id} {...{ ship, world, when, said, onPick, map }} />)}
    {his.some(({ kind }) => canWalkIn(world, kind)) && <Computer key={computerNamed(world)} {...{ world, when, said }} />}
    {idle.length > 0 && <article><small>Without a ship</small><Rows all={idle} {...{ world, when, said, onPick }} /></article>}
    {wages > 0 && <article><small>Wages</small><div className="oh-space-line"><span>On the 1st of each month</span><b>{creditSaid(wages)}</b></div>{Number.isFinite(holds) && holds !== null && holds < wages && <p className="oh-space-no">{`You have ${creditSaid(holds)}. Not everybody can be paid.`}</p>}</article>}
    {gone.length > 0 && <article><small>No longer with you</small>{gone.map((each) => <div className="oh-space-line" key={each.id}><span data-no-translate="">{each.name}</span><b>{GONE[each.left.how] || "Left you"}, <span data-no-translate="">{monthSaid(each.left.on)}</span></b></div>)}</article>}
    {wrong}
  </>;
}

function CrewPerson({ one, world, when, said, onPick }) {
  const { date } = when, [sure, setSure] = useState(false), [talks, setTalks] = useState(false), words = wordsFor(one), others = ownShips(world).filter(({ id }) => id !== one.ship);
  return <>
    <article>
      <button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ Your crew</button>
      <div className="oh-aloft-head"><PersonFace one={one} date={date} big /><div><h3 data-no-translate="">{one.name}</h3><p>{ageNow(one, date)}, from <span data-no-translate="">{one.from}</span></p><p>{`${JOBS[one.job].name}, with you since`} <span data-no-translate="">{monthSaid(one.since)}</span></p>{one.ship && <p>Aboard: <Named world={world} ship={one.ship} /></p>}</div></div>
      <CrewFacts one={one} world={world} />
      <div className="oh-space-line"><span>Wages</span><b>{creditSaid(one.pay)} a month</b></div>
    </article>
    <article>
      {one.ship && <button type="button" className="oh-space-go" onClick={() => setTalks(true)}>Talk to {words.ob}</button>}
      {canHeal(world, one) && <button type="button" className="oh-space-go" data-quiet={one.ship ? "" : undefined} disabled={said.busy} onClick={() => void said.write((was) => withCrewHealed(was, one.id, when))}>Heal {words.ob}</button>}
      {others.map(({ id }) => <button type="button" className="oh-win-row" key={id} disabled={said.busy} onClick={() => void said.write((was) => withCrewMoved(was, one.id, id, when))}><Named world={world} ship={id} /><em>Move {words.ob} there</em></button>)}
      {sure ? <><p>{`${up(words.sub)} goes home for good.`}</p>
        <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withCrewLetGo(was, one.id, when), () => onPick(""))}>Yes, let {words.ob} go</button>
        <button type="button" className="oh-win-quiet" onClick={() => setSure(false)}>No, keep {words.ob}</button></>
        : <button type="button" className="oh-win-quiet" onClick={() => setSure(true)}>Let {words.ob} go</button>}
      {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
    </article>
    {talks && <TalkAboard id={one.id} spot="" onClose={() => setTalks(false)} />}
  </>;
}

/** The crew in a line, on the card of the ship he flies. */
export const CrewRow = ({ world, ship, onOpen }) => { const many = crewOf(world, ship).length; return <button type="button" className="oh-win-row" onClick={onOpen}><span>Crew</span><em>{many ? `${many} aboard` : "Hire somebody"}</em></button>; };
