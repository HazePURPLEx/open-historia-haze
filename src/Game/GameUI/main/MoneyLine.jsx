/*! Open Historia — his money, first on the line on top of the one main screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useMemo } from "react";
import { shortMoneyWith } from "../characterScreen.jsx";
import { openCharacterTab } from "../characterTabs.js";
import { SHORT } from "../moneyLasts.jsx";
import { creditsOf } from "../../../runtime/space/age/credits.js";
import { stoppedOf } from "../../../runtime/space/age/stopped.js";
import { formatGameDateShort } from "../../../runtime/gameDates.js";
import { moneyOf } from "./money.js";
import { useLife } from "./useLife.js";

// (Pounds and credits never pay for each other: they stand side by side and are never added up. Credits stand there once he has something in space.)
const A_YEAR = 12, inCredits = shortMoneyWith({ suffix: " cr" });
// `begun`: false while the start form of a new game still waits, which says what he begins with.
export function MoneyLine({ begun = true }) {
  const { world, date, player } = useLife(), money = useMemo(() => moneyOf(world, { player, date }), [world, player, date]);
  if (!money) return null;
  const said = shortMoneyWith(money), months = money.months === null ? null : Math.max(0, Math.floor(money.months)), monthly = Math.round(money.monthly);
  const stopped = stoppedOf(world), credits = world?.hisSpace?.age ? creditsOf(world) : 0;
  return <><button type="button" className="oh-main-money" title={`${said(money.bank)} in the bank, ${said(money.cash)} in cash`} onClick={() => openCharacterTab("wealth")}>
    <b data-no-translate="">{said(money.all)}</b>
    {!begun ? null : months !== null && months < A_YEAR ? <span data-short={months < SHORT ? "" : undefined}>{months < 1 ? "less than a month" : months === 1 ? "about 1 month" : `about ${months} months`}</span>
      : monthly !== 0 && <span data-down={monthly < 0 ? "" : undefined}><span data-no-translate="">{said(monthly, { signed: true })}</span> a month</span>}
    {credits > 0 && <em data-no-translate="">{inCredits(credits)}</em>}
  </button>
    {stopped && <span className="oh-main-stopped">Earth waits since <span data-no-translate="">{formatGameDateShort(stopped.since)}</span></span>}</>;
}
