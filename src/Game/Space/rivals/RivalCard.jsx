/*! Open Historia — somebody wants what is his, and the Kessari want their money © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he answers to runtime/space/owners/quarrels.js and loans.js. First among what he is asked to decide (Choices.jsx), on the page of the Kessari (others/GovernmentCard.jsx), and wherever a fleet that comes is
// pressed (RivalCard, which takes the world and the date alone). Each press has its Undo.
import React, { useState } from "react";
import { forceSaid } from "../../../runtime/space/age/battles.js";
import { canBorrow, collectorSides, loanAnswers, loanOpen, LOAN_NEVER, withLoan, withLoanAnswer } from "../../../runtime/space/owners/loans.js";
<<<<<<< HEAD
import { bluffWorks, quarrelOpen, quarrelSaid, sidesOf, whySaid, withQuarrelAnswer } from "../../../runtime/space/owners/quarrels.js";
import { wantsOf } from "../../../runtime/space/owners/seat.js";
=======
import { bluffWorks, luckyBluff, quarrelOpen, quarrelSaid, sidesOf, whySaid, winsOver, withQuarrelAnswer } from "../../../runtime/space/owners/quarrels.js";
>>>>>>> dbd27d9f6
import { wholeSaid } from "../../../runtime/space/coins.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { daySaid } from "../spaceView.js";
import { useSpaceSaid } from "../useSpaceSaid.js";

export const Answer = ({ says, more, off, onClick }) => <button type="button" className="oh-win-row oh-space-find" disabled={off} onClick={onClick}><span>{says}</span><em>{more}</em></button>;
const sizeOf = (side) => (Object.keys(side.ships).length ? forceSaid(side.ships) : "No warship");
const against = ({ yours, theirs }) => `${sizeOf(yours)} of yours against ${sizeOf(theirs)}, as things stand`;

/** Somebody who wants his land or a price: what they say, why, and his answers. */
export function RivalAsk({ world, player, when, said }) {
  const one = quarrelOpen(world); if (!one) return null;
  const { date } = when, asks = one.how === "asks", say = (answer) => void said.write((was) => withQuarrelAnswer(was, player, one.id, answer, when)), off = said.busy, fights = one.answer === "fight", chance = asks ? 0 : bluffWorks(world, one, date), wins = winsOver(world, one);
  return <>
    <h3>{quarrelSaid(one)}</h3>
    <p>{whySaid(one)}.</p>
    {asks ? <>
      <Answer off={off} onClick={() => say("sell")} says="Sell it" more={`You get ${wholeSaid(one.price)}, and they get the land with all who live there`} />
      <Answer off={off} onClick={() => say("no")} says="Say no" more="They let it rest" />
    </> : <>
      {fights && <p><b>{`You meet them on ${daySaid(one.due)}.`}</b></p>}
      <Answer off={off} onClick={() => say("pay")} says="Pay" more={`${wholeSaid(one.price)}, and they turn round`} />
      {one.called ? <p className="oh-space-under">They didn&apos;t believe your bluff.</p> : <Answer off={off} onClick={() => say("bluff")} says="Bluff" more={luckyBluff(world) ? "Say you have more than they can see. With your luck they believe it, and turn round" : `Say you have more than they can see. They believe it ${chance} times in 100. If not, they still come`} />}
      {wins && <Answer off={off} onClick={() => say("win")} says={<>Use <b data-no-translate="">{wins.name}</b></>} more={one.how === "tribute" ? "They like you, and leave you alone" : "They like you, turn round, and offer to buy the land instead"} />}
      {!fights && <Answer off={off} onClick={() => say("fight")} says="Fight" more={`${against(sidesOf(world, one, date))}. ${one.how === "tribute" ? "Lose, and they take twice the price" : "Whoever wins has the land"}`} />}
      {wantsOf(world).word?.about === one.id && <p className="oh-space-under">You gave the Liss your word not to fight.</p>}
      {!fights && <p className="oh-space-under">{`No answer by ${daySaid(one.due)} means you fight.`}</p>}
    </>}
  </>;
}
/** What he owes the Kessari, and how it ends. */
export function DebtAsk({ world, player, when, said }) {
  const one = loanOpen(world); if (!one) return null;
  const say = (answer) => void said.write((was) => withLoanAnswer(was, player, answer, when)), can = loanAnswers(world, one), fights = one.answer === "fight", top = ruleNumber(world, "k-top");
  return <>
    <h3>{one.comes ? `Ruzhan comes for ${wholeSaid(one.back)}` : `You owe the Kessari ${wholeSaid(one.back)}`}</h3>
    <p>{one.comes ? luckyBluff(world) ? `He is there on ${daySaid(one.comes)} with ${forceSaid(one.ships)}.` : `He is there on ${daySaid(one.comes)} with ${forceSaid(one.ships)}. Until this is settled nobody believes a bluff of yours.` : one.due === LOAN_NEVER ? "Pay it back whenever you like." : `To be paid back by ${daySaid(one.due)}.`}</p>
    {fights && <p><b>You meet him when he comes.</b></p>}
    <Answer off={said.busy} onClick={() => say("pay")} says="Pay it back" more={`${wholeSaid(one.back)}, and you owe nothing`} />
    {can.includes("more") && <Answer off={said.busy} onClick={() => say("more")} says="Ask for more time" more={`Once for each loan, for ${top} of every 100 on top again`} />}
    {can.includes("fight") && !fights && <Answer off={said.busy} onClick={() => say("fight")} says="Fight him" more={`${against(collectorSides(world, one, when.date))}. Win, and you owe nothing. Lose, and he takes what you owe out of your money`} />}
  </>;
}
/** On the page of the Kessari: what they lend him, or what he owes. */
export function KessariLoan({ world, player, when, said }) {
  const most = canBorrow(world, when.date), [sum, setSum] = useState(""), ask = sum === "" ? most : Math.max(0, Math.round(Number(sum)) || 0);
  if (loanOpen(world)) return <article><small>Your loan</small><DebtAsk {...{ world, player, when, said }} /></article>;
  if (!most) return null;
  return <article>
    <small>A loan</small>
    <p>{`They lend you up to ${wholeSaid(most)}. They want ${ruleNumber(world, "k-top")} of every 100 on top.`}</p>
    <label className="oh-space-line"><span>How much</span><input type="number" min="1" max={most} style={{ width: "9.5rem" }} value={ask} disabled={said.busy} onChange={(event) => setSum(event.target.value)} /></label>
    <button type="button" className="oh-space-go" disabled={said.busy || !(ask > 0) || ask > most} onClick={() => void said.write((was) => withLoan(was, player, ask, when), () => setSum(""))}>Borrow it</button>
  </article>;
}
const playerOf = (game) => String(game?.country ?? ""), roundOf = (game) => Number(game?.round) || 0;
/** The same wherever a fleet of theirs is pressed: everything that is open between him and them. */
export function RivalCard({ world, date }) {
  const player = useRuntimeState("game", playerOf) || "", round = useRuntimeState("game", roundOf) || 0, said = useSpaceSaid({ player, date, round }), when = { date, round }, debt = loanOpen(world)?.comes;
  if (!quarrelOpen(world) && !debt) return null;
  return <>
    {quarrelOpen(world) && <article className="oh-lands-first"><RivalAsk {...{ world, player, when, said }} /></article>}
    {debt && <article className="oh-lands-first"><DebtAsk {...{ world, player, when, said }} /></article>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}
