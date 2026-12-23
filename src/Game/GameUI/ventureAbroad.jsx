/*! Open Historia — a company of his in other countries, on its card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where it is, in a sentence ("A giant in the United Kingdom, known in France"), each of its places abroad in a row that opens that
// company's own card, and the button that takes it to another country (runtime/ventureAbroad.js). It opens at the next count and is paid
// for then, as another location at home is.
import React, { useMemo, useState } from "react";
import { withThe } from "../../runtime/hisOffice.js";
import { polityDisplayName } from "../../runtime/polityNames.js";
import { millions } from "../../runtime/regions/stats.js";
import { GROWING_STAGES, monthlyIncome, ownerOf, unitOf } from "../../runtime/ventures.js";
import { branchesOf, countriesFor, openCostOf, peopleOf, whereItIs } from "../../runtime/ventureAbroad.js";

const soft = { color: "rgba(255,255,255,0.62)", fontSize: "0.75rem", lineHeight: 1.45 };
const button = { background: "transparent", border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.18))", borderRadius: "999px", color: "white", cursor: "pointer", fontFamily: "inherit", fontSize: "0.74rem", fontWeight: 600, minHeight: "36px", padding: "0.3rem 0.8rem" };
const count = (value) => Number(value || 0).toLocaleString("en-GB");
const named = (country) => withThe(polityDisplayName(country));

export function VentureAbroad({ record, venture, home, owners, fmt, locked, busy, open, onOpen, onAsk, onCancel }) {
  const [picking, setPicking] = useState(false), [where, setWhere] = useState("");
  const there = useMemo(() => branchesOf(record, venture), [record, venture]), said = useMemo(() => whereItIs(record, venture, home), [record, venture, home]);
  const may = !locked && !venture.branchOf && GROWING_STAGES.includes(venture.stage) && ownerOf(venture, owners) !== "other", places = useMemo(() => (picking ? countriesFor(record, venture, home) : []), [picking, record, venture, home]);
  const waiting = venture.openIn || [], cost = openCostOf(venture);
  if (!there.length && !waiting.length && !may) return null;
  const sentence = said.map(({ word, country }) => `${word} in ${named(country)}`).join(", ");
  return <div style={{ borderTop: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))", display: "grid", gap: "0.35rem", marginTop: "0.5rem", paddingTop: "0.5rem" }}>
    {sentence && <div data-no-translate style={{ fontSize: "0.86rem", fontWeight: 700 }}>{`${sentence[0].toUpperCase()}${sentence.slice(1)}.`}</div>}
    {there.map((one) => <button type="button" key={one.id} className="oh-tap-row" aria-expanded={open === one.id} onClick={() => onOpen(open === one.id ? "" : one.id)} style={{ alignItems: "baseline", background: "transparent", border: "none", color: "inherit", cursor: "pointer", display: "flex", flexWrap: "wrap", font: "inherit", gap: "0.1rem 0.8rem", justifyContent: "space-between", padding: "0.3rem 0", textAlign: "left", width: "100%" }}>
      <span data-no-translate style={{ fontSize: "0.8rem", fontWeight: 700 }}>{polityDisplayName(one.country)}{one.place && one.place !== one.country ? <span style={soft}> · {one.place}</span> : null}</span>
      <span style={soft}><span data-no-translate>{count(one.audience)}</span> <span>{unitOf(one)}</span> · <span data-no-translate>{count(one.staff)}</span> <span>staff</span> · <span data-no-translate>{fmt(monthlyIncome(one) - one.costs, { signed: true })}</span> <span>a month</span> <span aria-hidden="true">{open === one.id ? "▴" : "▾"}</span></span>
    </button>)}
    {waiting.map((one) => <div key={one} style={{ ...soft, alignItems: "center", color: "#86efac", display: "flex", gap: "0.6rem" }}>
      <span><span>Opens at the next count in</span> <span data-no-translate>{one}</span>{cost ? <span data-no-translate>{` · ${fmt(cost)}`}</span> : null}</span>
      {!locked && <button type="button" style={button} disabled={busy} onClick={() => onCancel(one)}>Cancel</button>}
    </div>)}
    {may && (picking
      ? <form style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }} onSubmit={(event) => { event.preventDefault(); if (where) { onAsk(where); setPicking(false); setWhere(""); } }}>
        <select aria-label="Which country" value={where} onChange={(event) => setWhere(event.target.value)} style={{ background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: "8px", color: "white", flex: "1 1 12rem", fontSize: "0.8rem", minHeight: "36px", padding: "0.3rem 0.5rem" }}>
          <option value="">Which country?</option>
          {places.map((country) => <option key={country} value={country} data-no-translate="">{`${polityDisplayName(country)}, ${millions(peopleOf(country))} people`}</option>)}
        </select>
        <button type="submit" style={{ ...button, background: "var(--oh-ui-glass-active, rgba(59,130,246,0.3))" }} disabled={!where || busy}>{cost ? `Open there for ${fmt(cost)}` : "Open there"}</button>
        <button type="button" style={button} onClick={() => setPicking(false)}>Not now</button>
      </form>
      : <div><button type="button" style={button} onClick={() => setPicking(true)}>Open in another country</button></div>)}
    {picking && <div style={soft}>A manager is sent, and it grows by itself. The people it takes on count as jobs in that country.</div>}
  </div>;
}
