/*! Open Historia — firms for sale, on his Business page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Who's for sale in France? Firms you could buy, and what they'd cost" (docs/integration/business-rework/plan.md): a country and a trade,
// and the three there are to buy, each with its people and what it makes (runtime/firmsForSale.js). His the moment he presses it.
import React, { useMemo, useState } from "react";
import { companyAccountOf, fortuneOf } from "../../runtime/character.js";
import { TRADES, firmsFor } from "../../runtime/firmsForSale.js";
import { withThe } from "../../runtime/hisOffice.js";
import { polityDisplayName } from "../../runtime/polityNames.js";
import { countriesOfMap, countryNamed } from "../../runtime/regions/whereSaid.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { STANDINGS, standingOf } from "../../runtime/ventureAbroad.js";
import { isPlace, normalizeVentures, unitOf } from "../../runtime/ventures.js";

const soft = { color: "rgba(255,255,255,0.62)", fontSize: "0.75rem", lineHeight: 1.45 };
const pick = { background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: "8px", color: "white", flex: "1 1 11rem", fontFamily: "inherit", fontSize: "0.8rem", minHeight: "38px", minWidth: 0, padding: "0.3rem 0.5rem" };
const count = (value) => Number(value || 0).toLocaleString("en-GB");
const GROUPS = [...new Set(TRADES.map((one) => one.group))];

export function FirmsForSale({ game, fmt, busy, onBuy, onClose }) {
  const world = useRuntimeState("world", (state) => state), date = String(game?.gameDate || ""), player = String(game?.country || "");
  const home = countryNamed(world?.person?.home || ""), record = useMemo(() => normalizeVentures(world?.ventures), [world?.ventures]);
  const [country, setCountry] = useState(home), [trade, setTrade] = useState("cafe"), [by, setBy] = useState("");
  const land = country || home, lands = useMemo(() => [...countriesOfMap()].sort((a, b) => b[1] - a[1]).map(([name]) => name).filter((name) => name !== home), [home]);
  const firms = useMemo(() => firmsFor(world, { country: land, trade, date }), [world, land, trade, date]);
  const payers = (world?.character?.businesses || []).filter((one) => one?.account && !["closed", "sold"].includes(one.status)).map((one) => one.name);
  const holds = by ? companyAccountOf(world?.character, by)?.bank ?? 0 : fortuneOf(world, player), limited = Number.isFinite(holds) && holds !== null;
  return <section aria-label="Firms for sale" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "10px", display: "grid", gap: "0.5rem", marginBottom: "0.55rem", padding: "0.7rem 0.75rem" }}>
    <div style={{ alignItems: "baseline", display: "flex", gap: "0.6rem", justifyContent: "space-between" }}><strong style={{ fontSize: "0.92rem" }}>Firms for sale</strong><button type="button" onClick={onClose} style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.7)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.76rem", fontWeight: 600, minHeight: "32px" }}>Close</button></div>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
      <select aria-label="Country" value={land} onChange={(event) => setCountry(event.target.value)} style={pick}>{[home, ...lands].filter(Boolean).map((name) => <option key={name} value={name} data-no-translate="">{polityDisplayName(name)}</option>)}</select>
      <select aria-label="Trade" value={trade} onChange={(event) => setTrade(event.target.value)} style={pick}>{GROUPS.map((group) => <optgroup key={group} label={group}>{TRADES.filter((one) => one.group === group).map((one) => <option key={one.key} value={one.key}>{one.label}</option>)}</optgroup>)}</select>
      {payers.length > 0 && <select aria-label="Who buys it" value={by} onChange={(event) => setBy(event.target.value)} style={pick}><option value="">You buy it</option>{payers.map((name) => <option key={name} value={name}>{`${name} buys it`}</option>)}</select>}
    </div>
    <div style={soft}>Each comes with its people and its customers, and its manager stays.{limited ? <> <span>{by ? "It has" : "You have"}</span> <span data-no-translate>{fmt(holds)}</span>.</> : null}</div>
    {firms[0]?.cheap && <div style={{ ...soft, color: "#86efac" }}><span>Times are bad there, so firms go at half what they're worth.</span></div>}
    {firms.length === 0 && <div style={soft}>There is nobody left to buy: that trade is yours there.</div>}
    {firms.map(({ venture, price, makes }) => { const dear = limited && holds < price, at = standingOf({ ventures: [] }, venture, home); return <div key={venture.id} style={{ alignItems: "center", borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", flexWrap: "wrap", gap: "0.35rem 0.8rem", paddingTop: "0.5rem" }}>
      <div style={{ flex: "1 1 15rem", minWidth: 0 }}>
        <div style={{ fontSize: "0.86rem", fontWeight: 700 }}><span data-no-translate>{venture.name}</span> <span data-no-translate style={{ ...soft, fontWeight: 500 }}>{`${at ? STANDINGS[at][1] : "small"} in ${withThe(polityDisplayName(land))}`}</span></div>
        <div style={soft}><span data-no-translate>{count(venture.staff)}</span> <span>{Number(venture.staff) === 1 ? "person" : "people"}</span> · {isPlace(venture) ? <><span data-no-translate>{count(venture.sites)}</span> <span>{venture.sites === 1 ? "place" : "places"}</span></> : <><span data-no-translate>{count(venture.audience)}</span> <span>{unitOf(venture)}</span></>} · <span style={{ color: makes < 0 ? "#fca5a5" : "#86efac" }}><span data-no-translate>{fmt(makes, { signed: true })}</span> <span>a month</span></span></div>
      </div>
      <button type="button" disabled={busy || dear} title={dear ? "More than there is to pay with" : ""} onClick={() => onBuy({ country: land, trade, size: firms.find((one) => one.venture === venture).size, owner: by })} style={{ background: dear ? "transparent" : "var(--oh-ui-glass-active, rgba(59,130,246,0.3))", border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.18))", borderRadius: "999px", color: dear ? "rgba(255,255,255,0.45)" : "white", cursor: dear ? "default" : "pointer", fontFamily: "inherit", fontSize: "0.78rem", fontWeight: 650, minHeight: "38px", padding: "0.35rem 0.95rem" }}><span>Buy for</span> <span data-no-translate>{fmt(price)}</span></button>
    </div>; })}
  </section>;
}
