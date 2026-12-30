/*! Open Historia — how long his money lasts, said the same wherever his money stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the phone's Bank, on Business, Money, and under the money of the last time skip, where it leads to a job for whoever has none and runs short.
import React, { useMemo } from "react";
import { fortuneOf } from "../../runtime/character.js";
import { moneyAYear } from "../../runtime/phoneLife.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { spotOfTab } from "./characterTabs.js";
import { goTo } from "./window/trail.js";

// { months, said }: `months` is null while what comes in covers what goes out. (His cash pays what the bank can't.)
export const lastsFor = (fortune, cash, { in: income, out: costs }) => {
  if (fortune === null || fortune === undefined) return { months: null, said: "" };
  const monthly = (income - costs) / 12, months = monthly < 0 ? (fortune + (cash || 0)) / -monthly : null;
  return { months, said: monthly >= 0 ? "Money in covers money out." : months <= 0 ? "You have no money left to pay your bills." : months < 1 ? "At this rate your money runs out within a month." : `At this rate your money lasts about ${Math.floor(months).toLocaleString("en-GB")} month${Math.floor(months) === 1 ? "" : "s"}.` };
};
export const SHORT = 3;

// `quiet`: said only where it runs short.
export function MoneyLasts({ player = "", date = "", quiet = false, className = "" }) {
  const kept = useRuntimeState("world", (world) => JSON.stringify([lastsFor(fortuneOf(world, player), world?.character?.cash, moneyAYear(world, player, { date })), (world?.character?.jobs || []).some((job) => job?.status === "working") || (world?.character?.businesses || []).length > 0 || (world?.ventures?.ventures || []).length > 0]), `${player}|${date}`);
  const [{ months, said }, earns] = useMemo(() => JSON.parse(kept || "[{}]"), [kept]), short = months !== null && months < SHORT;
  if (!said || (quiet && !short)) return null;
  return <p className={className} data-oh-lasts="" style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.3rem 0.8rem", margin: "0 0 0.7rem" }}><span style={{ color: short ? "#f28b82" : "#bfc5cb" }}>{said}</span>
    {short && !earns && <button type="button" className="oh-win-quiet" onClick={() => goTo(spotOfTab("work"))}>Find a job</button>}</p>;
}
