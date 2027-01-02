/*! Open Historia — changing money of home into credits and back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same at a market in space (stations/Trade.jsx), on the Space screen, and beside a price in credits he can't pay. It only presses what runtime/space/age/buying.js does.
import React, { useState } from "react";
import { fortuneOf } from "../../runtime/space/purse.js";
import { withChanged } from "../../runtime/space/age/buying.js";
import { creditsOf, creditsSaid, creditWorth, hasTwoPurses } from "../../runtime/space/age/credits.js";
import { PER_CREDIT } from "../../runtime/space/coins.js";
import { openCharacterTab } from "../GameUI/characterTabs.js";
import { creditSaid, moneySaid } from "./spaceView.js";
import "./stations/trade.css";

/** `start`: how many credits it offers to change at first. */
export function ChangeMoney({ world, player, when, said, start = 5000 }) {
  const [back, setBack] = useState(false), [text, setText] = useState(String(start)), worth = creditWorth(world), holds = fortuneOf(world, player), counted = Number.isFinite(holds) && holds !== null;
  const most = back ? creditsOf(world) : counted ? Math.floor(holds / worth) : Infinity, many = Math.floor(Number(text.replace(/[,\s]/g, "")) || 0), fits = many > 0 && many <= most;
  return <div className="oh-trade-change">
    <div className="oh-space-line"><span>Rate</span><b>1,000 cr is {moneySaid(1000 * worth)}</b></div>
    <div className="oh-trade-ways"><div role="group" aria-label="Which way"><button type="button" aria-pressed={!back} onClick={() => setBack(false)}>Into credits</button><button type="button" aria-pressed={back} onClick={() => setBack(true)}>Out of credits</button></div></div>
    <label className="oh-space-line"><span>How many credits</span><input inputMode="numeric" value={text} maxLength={15} onChange={(event) => setText(event.target.value)} /></label>
    {counted && <div className="oh-space-line"><span>Your money at home</span><b>{moneySaid(holds)}</b></div>}
    <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || !fits} onClick={() => void said.write((was) => withChanged(was, player, { many, back }, when), null, { stay: true })}>{back ? `Change ${creditsSaid(many)} into ${moneySaid(many * worth)}` : `Change ${moneySaid(many * worth)} into ${creditsSaid(many)}`}</button>
  </div>;
}

/** What he has in credits, on the Space screen, with changing money under it. */
export function YourCredits({ world, player, when, said }) {
  if (!hasTwoPurses(world, player)) return null;
  return <article data-form="credits">
    <small>Your credits</small>
    <div className="oh-space-line"><span>For everything in space</span><b>{creditsSaid(creditsOf(world))}</b></div>
    <ChangeMoney {...{ world, player, when, said }} />
    <button type="button" className="oh-win-quiet" onClick={() => openCharacterTab("wealth")}>All your money</button>
  </article>;
}

/** Under a price: what he has in the purse that pays for it. `home`: that of home; else the one of space. Nothing where the game keeps no such sum. */
export function YouHave({ holds, home = false }) {
  return Number.isFinite(holds) && holds !== null ? <p className="oh-space-under">You have {(home ? moneySaid : creditSaid)(holds)}.</p> : null;
}

/** The same under a price in credits (`price` and `holds` as space reckons them, coins.js), with changing as much as is missing where he can't pay it. */
export function YourPurse({ world, player, when, said, price, holds }) {
  const [open, setOpen] = useState(false), missing = Math.ceil((price - holds) / PER_CREDIT - 1e-6);
  return <>
    <YouHave holds={holds} />
    {missing > 0 && hasTwoPurses(world, player) && (open ? <ChangeMoney key={missing} {...{ world, player, when, said }} start={missing} /> : <button type="button" className="oh-space-go" data-quiet="" onClick={() => setOpen(true)}>Change money</button>)}
  </>;
}
