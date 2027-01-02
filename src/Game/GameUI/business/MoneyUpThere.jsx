/*! Open Historia — his money in space, on Business, Money © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His credits beside his money of home, and never added up with it: neither pays for the other. A month of everything up there, a line for each thing of his, in the money it is paid in; a press shows it on the map
// of space (Space/openSpace.js). Changing one money into the other is the same as at a market (Space/ChangeMoney.jsx). The sums are runtime/space/age/moneyUpThere.js.
import React, { useMemo, useState } from "react";
import { creditsSaid, hasTwoPurses } from "../../../runtime/space/age/credits.js";
import { moneyUpThere } from "../../../runtime/space/age/moneyUpThere.js";
import { PER_CREDIT } from "../../../runtime/space/coins.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { ChangeMoney } from "../../Space/ChangeMoney.jsx";
import { openSpace } from "../../Space/openSpace.js";
import { useSaid } from "../power/useSaid.js";
import { openScience } from "../science/openScience.js";
import { card, soft } from "../window/kit.js";

// (The window makes way for the card.)
const show = (to) => { if (to === "science") return openScience(); window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "map" } })); openSpace(to); };
const FIRST = 6, signed = (amount, say) => `${amount < 0 ? "−" : "+"}${say(Math.abs(amount))}`, inCredits = (amount) => creditsSaid(amount / PER_CREDIT);

function Month({ title, sums, say }) {
  const [all, setAll] = useState(false), { rows, month } = sums; if (!rows.length) return null;
  return <section aria-label={title} style={{ flex: "1 1 18rem", minWidth: 0 }}>
    <div style={{ ...soft, display: "flex", gap: "0.8rem", justifyContent: "space-between" }}><span>{title}</span><b data-no-translate style={{ color: month < 0 ? "#f28b82" : "#86efac", whiteSpace: "nowrap" }}>{signed(month, say)}</b></div>
    {(all ? rows : rows.slice(0, FIRST)).map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => show(one.to)}><span data-no-translate style={{ flex: "1 1 auto" }}>{one.name}</span><em data-no-translate style={{ flex: "none", whiteSpace: "nowrap" }}>{signed(one.amount, say)}</em></button>)}
    {rows.length > FIRST && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : <><span>Show all</span> <span data-no-translate>{rows.length}</span></>}</button>}
  </section>;
}

export function MoneyUpThere({ player = "", date = "", round = 0, fmt }) {
  const world = useRuntimeState("world", (value) => value), now = useMemo(() => moneyUpThere(world, player, date), [world, player, date]), said = useSaid({ player, date, round, source: "You (Money)" }), [changes, setChanges] = useState(false), when = useMemo(() => ({ date, round }), [date, round]);
  const two = hasTwoPurses(world, player); if (!now.credits && !now.space.rows.length && !now.home.rows.length) return null;
  return <div style={card} data-oh-money-up-there="">
    {now.credits !== null && <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem 1.2rem" }}>
      <div><div style={soft}>Your credits, for space</div><div data-no-translate style={{ fontSize: "1.1rem", fontWeight: 800 }}>{creditsSaid(now.credits)}</div></div>
      <p style={{ ...soft, flex: "1 1 16rem", margin: 0 }}>Credits and your money at home are kept apart, and neither pays for the other.</p>
      <button type="button" className="oh-win-quiet" aria-expanded={changes} onClick={() => { said.setError(""); setChanges(!changes); }}>Change money</button>
    </div>}
    {changes && now.credits !== null && <div className="oh-space" style={{ margin: "0.6rem 0 1rem", maxWidth: "26rem" }}><ChangeMoney {...{ world, player, when, said }} />{said.error && <p role="alert" style={{ color: "#f28b82" }}>{said.error}</p>}</div>}
    {now.space.rows.length + now.home.rows.length > 0 && <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem 2rem", marginTop: now.credits !== null ? "0.7rem" : 0 }}>
      <Month title={two ? "A month in space, in credits" : "A month in space"} sums={now.space} say={inCredits} />
      <Month title="A month from space, in your money at home" sums={now.home} say={fmt} />
    </div>}
  </div>;
}
