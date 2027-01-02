/*! Open Historia — his next payday, seen beforehand: what comes in, what is due and what he owes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the phone's Bank and on Business, Money, from the same sums as the payday itself (runtime/character.js paydayAhead).
import React, { useMemo } from "react";
import { paydayAhead } from "../../runtime/character.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

export const usePayday = (player, date) => {
  const kept = useRuntimeState("world", (world) => JSON.stringify(paydayAhead(world, player, date)), `${player}|${date}`);
  return useMemo(() => JSON.parse(kept || "null"), [kept]);
};
export const paydayOn = (ahead) => formatGameDateReadable(ahead.date, "D MMMM");
/** What is said under it: that it is enough, or how much will stay owed. */
export const Left = ({ ahead, fmt }) => <>
  {ahead.owed > 0 && <><span>You won't be able to pay</span> <b data-no-translate>{fmt(ahead.owed)}</b> <span>{ahead.stays ? "of it, and that stays owed." : "of it."}</span> </>}
  <span>After it you have</span> <b data-no-translate>{fmt(ahead.left)}</b>.
</>;

export function PaydayAhead({ player = "", date = "", fmt, style = null }) {
  const ahead = usePayday(player, date);
  if (!ahead || !(ahead.comes.length || ahead.due.length)) return null;
  const list = (title, rows, sign) => rows.length > 0 && <div style={{ flex: "1 1 15rem", minWidth: 0 }}>
    <div style={{ color: "#bfc5cb", marginBottom: "0.2rem" }}>{title}</div>
    {rows.map((row, index) => <div key={`${row.what}${index}`} style={{ display: "flex", gap: "0.8rem", justifyContent: "space-between", padding: "0.12rem 0" }}><span data-no-translate style={{ minWidth: 0, overflowWrap: "anywhere" }}>{row.what}</span><span data-no-translate style={{ color: sign < 0 ? "#f28b82" : "#86efac", whiteSpace: "nowrap" }}>{fmt(sign * row.amount, { signed: true })}</span></div>)}
  </div>;
  return <section data-oh-payday="" aria-label="Your next payday" style={style}>
    <div style={{ fontWeight: 700, marginBottom: "0.45rem" }}><span>Your next payday</span>: <span data-no-translate>{paydayOn(ahead)}</span></div>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem 2rem" }}>{list("Coming in", ahead.comes, 1)}{list("Due", ahead.due, -1)}</div>
    <div style={{ color: ahead.owed > 0 ? "#f28b82" : "#f4f1ea", marginTop: "0.5rem" }}><Left ahead={ahead} fmt={fmt} /></div>
  </section>;
}
