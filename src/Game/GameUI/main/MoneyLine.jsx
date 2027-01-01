/*! Open Historia — his money, first on the line on top of the one main screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useMemo } from "react";
import { shortMoneyWith } from "../characterScreen.jsx";
import { openCharacterTab } from "../characterTabs.js";
import { SHORT } from "../moneyLasts.jsx";
import { moneyOf } from "./money.js";
import { useLife } from "./useLife.js";

const A_YEAR = 12;
export function MoneyLine() {
  const { world, date, player } = useLife(), money = useMemo(() => moneyOf(world, { player, date }), [world, player, date]);
  if (!money) return null;
  const said = shortMoneyWith(money), months = money.months === null ? null : Math.max(0, Math.floor(money.months)), monthly = Math.round(money.monthly);
  return <button type="button" className="oh-main-money" title={`${said(money.bank)} in the bank, ${said(money.cash)} in cash`} onClick={() => openCharacterTab("wealth")}>
    <b data-no-translate="">{said(money.all)}</b>
    {months !== null && months < A_YEAR ? <span data-short={months < SHORT ? "" : undefined}>{months < 1 ? "less than a month" : months === 1 ? "about 1 month" : `about ${months} months`}</span>
      : monthly !== 0 && <span data-down={monthly < 0 ? "" : undefined}><span data-no-translate="">{said(monthly, { signed: true })}</span> a month</span>}
  </button>;
}
