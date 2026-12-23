/*! Open Historia — what a company of his is, in a sentence, what it is known for and who supplies it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "The top of a company's page is one sentence: a giant in Britain, known in France. 12,000 people work for you. Known for: cheap" (docs/
// integration/business-rework/plan.md). Under its figures, the two choices of his that lean its sums: what it is known for (runtime/
// firmKnown.js) and which of his others supply it (runtime/ventures.js suppliedIn).
import React, { useMemo, useState } from "react";
import { withThe } from "../../runtime/hisOffice.js";
import { polityDisplayName } from "../../runtime/polityNames.js";
import { KNOWN } from "../../runtime/firmKnown.js";
import { knownFor, ownsWhole } from "../../runtime/industry.js";
import { EARNING_STAGES, GROWING_STAGES, ownerOf, suppliedIn, suppliersOf } from "../../runtime/ventures.js";
import { branchesOf, whereItIs } from "../../runtime/ventureAbroad.js";

const soft = { color: "rgba(255,255,255,0.62)", fontSize: "0.75rem", lineHeight: 1.45 };
const pick = { background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: "8px", color: "white", fontFamily: "inherit", fontSize: "0.8rem", minHeight: "36px", padding: "0.3rem 0.5rem" };
const count = (value) => Number(value || 0).toLocaleString("en-GB");
const capital = (text) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

export function VentureSentence({ record, venture, home }) {
  const where = useMemo(() => (venture.branchOf ? [] : whereItIs(record, venture, home)), [record, venture, home]);
  if (!where.length) return null;
  const people = [venture, ...branchesOf(record, venture)].filter((one) => !one.aiRun).reduce((sum, one) => sum + (Number(one.staff) || 0), 0), known = knownFor(venture);
  return <div style={{ fontSize: "0.86rem", fontWeight: 650, lineHeight: 1.45, margin: "0.3rem 0 0.1rem" }}>
    <span data-no-translate>{capital(where.map(({ word, country }) => `${word} in ${withThe(polityDisplayName(country))}`).join(", "))}.</span>
    {people > 0 && <> <span data-no-translate>{count(people)}</span> <span>{people === 1 ? "person works for it." : "people work for it."}</span></>}
    {known && <> <span>Known for:</span> <span>{KNOWN[known.key].label.toLowerCase()}</span>.</>}
    {ownsWhole(record, venture, home) && <> <span style={{ color: "#fcd34d" }}>You own it from end to end.</span></>}
  </div>;
}

export function VentureChoices({ record, venture, owners, fmt, locked, busy, onKnown, onSupplier }) {
  const [adding, setAdding] = useState(false);
  const from = suppliersOf(record, venture), saved = useMemo(() => suppliedIn(record, owners)[venture.id], [record, owners, venture.id]), run = knownFor({ ...venture, known: "" });
  const others = record.ventures.filter((one) => one.id !== venture.id && !one.branchOf && EARNING_STAGES.includes(one.stage) && ownerOf(one, owners) !== "other" && !from.includes(one));
  if (venture.branchOf || !GROWING_STAGES.includes(venture.stage) || ownerOf(venture, owners) === "other") return null;
  return <div style={{ borderTop: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))", display: "grid", gap: "0.45rem", marginTop: "0.5rem", paddingTop: "0.5rem" }}>
    <label style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.3rem 0.6rem" }}>
      <span style={{ fontSize: "0.8rem", fontWeight: 700 }}>Known for</span>
      <select value={venture.known || ""} disabled={locked || busy} onChange={(event) => onKnown(event.target.value)} style={pick}>
        <option value="">{run ? `As it's run: ${KNOWN[run.key].label.toLowerCase()}` : "Nothing yet"}</option>
        {Object.entries(KNOWN).map(([key, entry]) => <option key={key} value={key}>{entry.label}</option>)}
      </select>
      {venture.known && <span style={{ ...soft, flex: "1 1 14rem" }}>{KNOWN[venture.known].does}</span>}
    </label>
    {(from.length > 0 || (!locked && others.length > 0)) && <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.3rem 0.6rem" }}>
      <span style={{ fontSize: "0.8rem", fontWeight: 700 }}>Supplied by</span>
      {from.map((one) => <span key={one.id} style={{ alignItems: "center", border: "1px solid rgba(255,255,255,0.18)", borderRadius: "999px", display: "inline-flex", fontSize: "0.76rem", gap: "0.35rem", padding: locked ? "0.25rem 0.7rem" : "0.1rem 0.2rem 0.1rem 0.7rem" }}>
        <span data-no-translate>{one.name}</span>
        {!locked && <button type="button" disabled={busy} aria-label={`${one.name}: no longer`} onClick={() => onSupplier(one.id, false)} style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.7)", cursor: "pointer", fontSize: "0.95rem", minHeight: "32px", minWidth: "32px" }}>×</button>}
      </span>)}
      {!locked && others.length > 0 && (adding
        ? <select autoFocus aria-label="Which of yours supplies it" value="" onBlur={() => setAdding(false)} onChange={(event) => { if (event.target.value) onSupplier(event.target.value, true); setAdding(false); }} style={pick}>
          <option value="">One of yours…</option>
          {others.map((one) => <option key={one.id} value={one.id} data-no-translate="">{one.name}</option>)}
        </select>
        : <button type="button" disabled={busy} onClick={() => setAdding(true)} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.18)", borderRadius: "999px", color: "white", cursor: "pointer", fontFamily: "inherit", fontSize: "0.74rem", fontWeight: 600, minHeight: "36px", padding: "0.3rem 0.8rem" }}>{from.length ? "Add another" : "One of yours"}</button>)}
      {saved
        ? <span style={{ ...soft, color: "#86efac" }}><span data-no-translate>{fmt(saved.saved)}</span> <span>a month saved</span></span>
        : <span style={soft}>{from.length ? "It takes in too little yet to make a difference." : "Each one that supplies it makes it cheaper to run, up to a quarter off."}</span>}
    </div>}
  </div>;
}
