/*! Open Historia — the card of one young people © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who they are, how far they have come and how fast they go on, what he does with them and what they think of him, with every reason. First
// a picture of one of them, by the kind of body they have (BODIES in peoples.js): public/space-age/young-<body>.webp. All else is runtime/space/age/young.js and
// peoples.js, each press has its Undo, and nothing is told to the AI.
import React from "react";
import { diffGameDays } from "../../../runtime/gameDates.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { climbOf, GIFTS, YOUNG_STEPS } from "../../../runtime/space/age/peoples.js";
import { starNamed } from "../../../runtime/space/age/stars.js";
import { guardsAt, heldFrom, thinksOf, warns, withDeal, YOUNG_DEALS, youngMonth } from "../../../runtime/space/age/young.js";
import { PeoplePicture } from "../others/PeoplePicture.jsx";
import { creditSaid, daySaid, spanSaid } from "../spaceView.js";

const DEAL = {
  alone: ["Leave them alone", () => "They climb by themselves."],
  watch: ["Watch them", (_, { learn }) => `They never notice. Each month does ${learn === 1 ? "a day" : `${learn} days`} of research, in everything you have under way.`],
  trade: ["Trade with them", ({ gift }, { trade }) => `They sell you ${GIFTS[gift]}. They climb ${trade} times as fast.`],
  help: ["Help them on", (_, { help }) => `They climb ${help} times as fast. It also sets them against each other, a little more every year.`],
};
const upper = (text) => text.slice(0, 1).toUpperCase() + text.slice(1);

export function YoungCard({ one, world, when, said, go, onPick }) {
  const { date } = when, { people, step } = one, { mood, reasons } = thinksOf(world, one.id, date), guards = guardsAt(world, people, date), rule = (id) => ruleNumber(world, `o-young-${id}`), need = rule("guards"), climb = climbOf(world), near = warns(world, one), star = starNamed(people.star).name, last = step === YOUNG_STEPS.length - 1;
  return <>
    <article>
      <button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ All of them</button>
      <PeoplePicture id={`young-${people.body}`} />
      <h3 data-no-translate="">The {people.name}</h3>
      <p>{people.looks}.</p>
      <p>{people.way}. They prize {people.prizes}, and fear {people.fears}.</p>
      <p>{people.life.map((each) => `${each}.`).join(" ")}</p>
      <p className="oh-space-under">You have known them since <span data-no-translate="">{daySaid(one.met)}</span>.</p>
      <button type="button" className="oh-win-row" onClick={() => go({ place: people.world, level: 1 })}><span>They live on <span data-no-translate="">{people.home}</span></span><em>Show it</em></button>
    </article>
    <article>
      <small>How far they have come</small>
      <ol className="oh-life-steps">{YOUNG_STEPS.map((name, at) => <li key={name} data-had={at <= step ? "" : undefined} aria-current={at === step ? "step" : undefined}><i><u style={{ width: `${at < step || last ? 100 : at === step ? one.way : 0}%` }} /></i><span>{upper(name)}</span></li>)}</ol>
      <p>From orbit you see {people.sign[YOUNG_STEPS[step]]}.{one.next && ` As they go now they come to ${YOUNG_STEPS[step + 1]} in about ${spanSaid(diffGameDays(date, one.next))}.`}</p>
      {one.unrest > 0 && Number.isFinite(climb.war) && <div className="oh-life-bar" data-warns={near ? "" : undefined}><b>Unrest, {one.unrest} of {climb.war}</b><i><u style={{ width: `${(one.unrest * 100) / climb.war}%` }} /></i></div>}
      {near && <p role="alert" className="oh-life-warns">They quarrel over what you bring them. At {climb.war} they go to war with each other, lose {climb.lost}% of the way to their next step, and shut their door for {climb.shut} years. Without your help it goes down by {climb.calms} a year.</p>}
      {one.shut && <p>They have fought each other over what you brought. Their door is shut until <b data-no-translate="">{daySaid(one.shut)}</b>.</p>}
    </article>
    <article>
      <small>What you do with them</small>
      {YOUNG_DEALS.map((deal) => { const held = heldFrom(one, deal), month = youngMonth(world, { step, deal }); return <button type="button" className="oh-life-deal" key={deal} aria-pressed={one.deal === deal} disabled={said.busy || (Boolean(held) && one.deal !== deal)} onClick={() => void said.write((was) => withDeal(was, one.id, deal, when))}><b>{DEAL[deal][0]}</b><em>{month > 0 ? `Brings ${creditSaid(month)} a month` : month < 0 ? `${creditSaid(month)} a month` : ""}</em><span>{held || DEAL[deal][1](people, { learn: rule("learn"), trade: rule("trade"), help: rule("help") })}</span></button>; })}
      {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
      {Number.isFinite(need) && <p>{guards >= need ? <>Your {guards} warships in port at <span data-no-translate="">{star}</span> guard them.</> : <>Keep {need} warships in port at <span data-no-translate="">{star}</span>, and they are guarded{guards > 0 && `. There ${guards === 1 ? "is 1" : `are ${guards}`} now`}.</>}</p>}
      <button type="button" className="oh-win-row" onClick={() => go({ page: "fleets", pick: "" })}><span>Your fleets</span><em>Send one</em></button>
    </article>
    <article>
      <small>What they think of you</small>
      <div className="oh-life-bar"><b>{mood} of 100</b><i><u style={{ width: `${mood}%` }} /></i></div>
      {reasons.map(({ says, worth }, n) => <div className="oh-space-line" key={says}><span>{says}</span><b data-no-translate="">{!n ? worth : worth > 0 ? `+${worth}` : `−${-worth}`}</b></div>)}
    </article>
  </>;
}
