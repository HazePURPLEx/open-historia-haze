/*! Open Historia — the Shadow Ledger tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Character screen's Shadow Ledger (runtime/affairs.js shadowLedgerOf), beside the Warlord's and the Paragon's
// ("can you move shadow ledger to the same place where warlord and paragon ledgers are?", HazePURPLEx, 2026-12-13):
// the Architect's families, one card each, built from the affairs set to his voice: the family, where it stands and
// what it reaches, the woman it runs through, the children of his raised there and any on the way. The affairs
// themselves are kept, and edited, on the Household's Affairs tab; this tab only reads them.
//
// Flat colours, a teal accent: no gradient, nothing purple.

import React, { useMemo } from "react";
import { Network } from "./pathOrders.jsx";
import { shadowLedgerOf } from "../../runtime/affairs.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { ChildRow, REACH_LABEL } from "./affairsTab.jsx";

const TEAL = "#2dd4bf";
const INK = "#f4f1ea";
const soft = { color: "rgba(244,241,234,0.6)", fontSize: "0.75rem", lineHeight: 1.45 };
const faint = { color: "rgba(244,241,234,0.42)" };
const LINE = "rgba(244,241,234,0.09)";
const card = { background: "rgba(244,241,234,0.035)", border: `1px solid ${LINE}`, borderRadius: "12px", padding: "0.75rem 0.85rem" };
const STATUS_LABEL = { ongoing: "Ongoing", paused: "Paused", ended: "Ended", "found out": "Found out" };
const STATUS_TONE = { ongoing: "#4ade80", paused: "#fbbf24", ended: "#9ca3af", "found out": "#f87171" };

const Tag = ({ tone, children }) => (
  <span style={{ border: `1px solid ${tone}`, borderRadius: "999px", color: tone, fontSize: "0.62rem", fontWeight: 700, padding: "0.05rem 0.45rem", whiteSpace: "nowrap" }}>{children}</span>
);
const Line = ({ label, value }) => (value ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}><span style={faint}>{label}: </span>{value}</div> : null);

const selectHousehold = (world) => world?.household ?? null;

// `children`: his women, as this form keeps them (threeForms.jsx), under its heading.
export const ShadowLedgerTab = ({ children = null, date = "", fmt }) => {
  const household = useRuntimeState("world", selectHousehold);
  const ledger = useMemo(() => shadowLedgerOf(household, { date }), [household, date]);
  const reach = Object.entries(ledger.reach);
  return (
    <div data-oh-shadow-ledger="">
      <Network />
      <div style={{ ...card, alignItems: "center", background: "rgba(45,212,191,0.06)", border: "1px solid rgba(45,212,191,0.35)", display: "flex", flexWrap: "wrap", gap: "0.4rem 1.2rem", marginBottom: "1rem" }}>
        <div style={{ flex: "1 1 14rem" }}>
          <div style={{ color: "#5eead4", fontSize: "0.82rem", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>The Shadow Ledger</div>
          <div style={soft}>Kept by the Architect: the families his children are raised in, and what they reach.</div>
        </div>
        <div><div style={soft}>Families</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 800 }}>{ledger.families.length}</div></div>
        <div><div style={soft}>Children</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 800 }}>{ledger.children}</div></div>
        <div><div style={soft}>They give a month</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 800 }}>{fmt(ledger.monthly || 0)}</div></div>
      </div>
      {children}
      {reach.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", marginBottom: "0.8rem" }}>
          <span style={{ ...soft, marginRight: "0.2rem" }}>Its reach:</span>
          {reach.map(([kind, n]) => <span key={kind} style={{ background: "rgba(45,212,191,0.12)", borderRadius: "999px", color: "#99f6e4", fontSize: "0.68rem", fontWeight: 700, padding: "0.1rem 0.55rem" }}>{REACH_LABEL[kind]} <span data-no-translate>{n}</span></span>)}
        </div>
      )}
      {ledger.families.length === 0 ? (
        <div style={soft}>No families yet. Set an affair's voice to Architect on the Household's Affairs tab, and her family joins the ledger here, with the children of his raised in it.</div>
      ) : (
        <div className="ohc-cards">
          {ledger.families.map(({ lover, seeded, pregnancies }) => (
            <div key={lover.id} style={{ ...card, display: "flex", flexDirection: "column", gap: "0.1rem" }} data-oh-shadow-family="">
              <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                <span data-no-translate style={{ color: INK, fontSize: "0.9rem", fontWeight: 700 }}>{lover.cheatingOn ? `The ${lover.cheatingOn.split(/\s+/).at(-1)} family` : lover.name}</span>
                <Tag tone={STATUS_TONE[lover.status] || TEAL}>{STATUS_LABEL[lover.status] || lover.status}</Tag>
              </div>
              <Line label="Head" value={lover.cheatingOn ? `${lover.cheatingOn}${lover.partnerRole ? `, ${lover.partnerRole}` : ""}` : ""} />
              <Line label="Through" value={lover.name} />
              <Line label="Stands" value={lover.standing} />
              <Line label="Reaches" value={(lover.reach || []).map((kind) => REACH_LABEL[kind]).join(", ")} />
              {seeded.length > 0 && (
                <div style={{ marginTop: "0.3rem" }}>
                  <div style={{ ...soft, fontWeight: 700 }}>His children raised there</div>
                  {seeded.map((child) => <ChildRow key={child.id} child={child} date={date} fmt={fmt} />)}
                </div>
              )}
              {pregnancies.length > 0 && <div style={{ color: "#f9a8d4", fontSize: "0.72rem", fontWeight: 700, marginTop: "0.3rem" }}>A child on the way{pregnancies[0].due ? <>, due <span data-no-translate>{pregnancies[0].due}</span></> : null}</div>}
            </div>
          ))}
        </div>
      )}
      <div style={{ ...soft, ...faint, marginTop: "0.9rem" }}>The affairs behind it are kept, and edited, on the Household's Affairs tab.</div>
    </div>
  );
};
