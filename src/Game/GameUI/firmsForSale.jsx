/*! Open Historia — firms for sale, on his Business page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Who's for sale in France? Firms you could buy, and what they'd cost" (docs/integration/business-rework/plan.md): a country and a trade,
// and the three there are to buy, each with its people and what it makes (runtime/firmsForSale.js). His the moment he presses it.
import React, { useMemo, useState } from "react";
import { companyAccountOf, fortuneOf, wornIdentity } from "../../runtime/character.js";
import { TRADES, firmsFor } from "../../runtime/firmsForSale.js";
import { withThe } from "../../runtime/hisOffice.js";
import { polityDisplayName } from "../../runtime/polityNames.js";
import { countriesOfMap, countryNamed } from "../../runtime/regions/whereSaid.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { STANDINGS, standingOf } from "../../runtime/ventureAbroad.js";
import { isPlace, normalizeVentures, unitOf } from "../../runtime/ventures.js";
import { CITIES } from "../PoliticalMap/city/cities.js";
import { field, pill, soft } from "./window/kit.js";
import { goTo } from "./window/trail.js";

const pick = { ...field, flex: "1 1 11rem", minWidth: 0, width: "auto" };
const count = (value) => Number(value || 0).toLocaleString("en-GB");
const GROUPS = [...new Set(TRADES.map((one) => one.group))];

export function FirmsForSale({ game, fmt, busy, onBuy }) {
  const world = useRuntimeState("world", (state) => state), date = String(game?.gameDate || ""), player = String(game?.country || "");
  const home = countryNamed(world?.person?.home || ""), record = useMemo(() => normalizeVentures(world?.ventures), [world?.ventures]);
  const [country, setCountry] = useState(home), [trade, setTrade] = useState("cafe"), [by, setBy] = useState("");
  const land = country || home, lands = useMemo(() => [...countriesOfMap()].sort((a, b) => b[1] - a[1]).map(([name]) => name).filter((name) => name !== home), [home]);
  const firms = useMemo(() => firmsFor(world, { country: land, trade, date }), [world, land, trade, date]);
  const payers = (world?.character?.businesses || []).filter((one) => one?.account && !["closed", "sold"].includes(one.status)).map((one) => one.name);
  // (While he is one of his identities, that man buys it, out of his own bank; "him": himself all the same.)
  const worn = useMemo(() => wornIdentity(world?.character), [world?.character]), payer = by || (worn ? worn.name : "him"), own = fortuneOf(world, player);
  const holds = payer === "him" ? own : payer === worn?.name ? worn.fortune || 0 : companyAccountOf(world?.character, payer)?.bank ?? 0, limited = Number.isFinite(holds) && holds !== null;
  return <section className="ohc-card" aria-label="Firms for sale" style={{ display: "grid", gap: "0.5rem" }}><small>Firms for sale</small>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
      <select aria-label="Country" value={land} onChange={(event) => setCountry(event.target.value)} style={pick}>{[home, ...lands].filter(Boolean).map((name) => <option key={name} value={name} data-no-translate="">{polityDisplayName(name)}</option>)}</select>
      <select aria-label="Trade" value={trade} onChange={(event) => setTrade(event.target.value)} style={pick}>{GROUPS.map((group) => <optgroup key={group} label={group}>{TRADES.filter((one) => one.group === group).map((one) => <option key={one.key} value={one.key}>{one.label}</option>)}</optgroup>)}</select>
      {(payers.length > 0 || worn) && <select aria-label="Who buys it" value={payer} onChange={(event) => setBy(event.target.value)} style={pick}>{worn && <option value={worn.name}>{`${worn.name} buys it`}</option>}<option value="him">{worn ? "You buy it yourself" : "You buy it"}</option>{payers.map((name) => <option key={name} value={name}>{`${name} buys it`}</option>)}</select>}
    </div>
    <div style={soft}>Each comes with its people and its customers, and its manager stays.{limited ? <> <span>{payer === "him" ? "You have" : payer === worn?.name ? `${worn.name} has` : "It has"}</span> <span data-no-translate>{fmt(holds)}</span>.</> : null}{worn && payer === worn.name && <> <span>You are him now, so he pays and it's his.</span></>}</div>
    {firms[0]?.cheap && <div style={{ ...soft, color: "#86efac" }}><span>Times are bad there, so firms go at half what they're worth.</span></div>}
    {firms.length === 0 && <div style={soft}>There is nobody left to buy: that trade is yours there.</div>}
    {firms.map(({ venture, price, makes }) => { const dear = limited && holds < price, at = standingOf({ ventures: [] }, venture, home); const order = { country: land, trade, size: firms.find((one) => one.venture === venture).size }, mine = dear && worn && payer === worn.name && !(Number.isFinite(own) && own !== null && own < price); return <div key={venture.id} style={{ alignItems: "center", borderTop: "1px solid rgba(244,241,234,0.08)", display: "flex", flexWrap: "wrap", gap: "0.35rem 0.8rem", paddingTop: "0.5rem" }}>
      <div style={{ flex: "1 1 15rem", minWidth: 0 }}>
        <div style={{ fontSize: "1rem", fontWeight: 700 }}><span data-no-translate>{venture.name}</span> <span data-no-translate style={{ ...soft, fontWeight: 500 }}>{`${at ? STANDINGS[at][1] : "small"} in ${withThe(polityDisplayName(land))}`}</span></div>
        <div style={soft}><span data-no-translate>{count(venture.staff)}</span> <span>{Number(venture.staff) === 1 ? "person" : "people"}</span> · {isPlace(venture) ? <><span data-no-translate>{count(venture.sites)}</span> <span>{venture.sites === 1 ? "place" : "places"}</span></> : <><span data-no-translate>{count(venture.audience)}</span> <span>{unitOf(venture)}</span></>} · <span style={{ color: makes < 0 ? "#f28b82" : "#86efac" }}><span data-no-translate>{fmt(makes, { signed: true })}</span> <span>a month</span></span></div>
      </div>
      <button type="button" disabled={busy || dear} title={dear ? "More than there is to pay with" : ""} onClick={() => onBuy({ ...order, owner: payer })} style={{ ...pill(!dear), cursor: dear ? "default" : "pointer", opacity: dear ? 0.5 : 1 }}><span>Buy for</span> <span data-no-translate>{fmt(price)}</span></button>
      {mine && <button type="button" disabled={busy} title="Paid from your own bank, and yours, not his" onClick={() => onBuy({ ...order, owner: "him" })} style={pill(true)}>Pay with your own money</button>}
    </div>; })}
    {/* (Those that stand on the map of a city are bought there: PoliticalMap/places/OwnPlace.jsx.) */}
    {CITIES.map(({ id, name, lng, lat }) => <div key={id} style={{ alignItems: "center", borderTop: "1px solid rgba(244,241,234,0.08)", display: "flex", flexWrap: "wrap", gap: "0.35rem 0.8rem", paddingTop: "0.5rem" }}>
      <div style={{ ...soft, flex: "1 1 15rem", minWidth: 0 }}><span>Or buy a pub, shop, club, gym or hotel you pick yourself on the streets of</span> <span data-no-translate>{name}</span>.</div>
      <button type="button" onClick={() => goTo({ screen: "map", lng, lat, zoom: 15 })} style={pill(false)}><span>Open</span> <span data-no-translate>{name}</span></button>
    </div>)}
  </section>;
}
