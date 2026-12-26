/*! Open Historia — the Shadow Ledger tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Character screen's Shadow Ledger (runtime/affairs.js shadowLedgerOf), beside the Warlord's and the Paragon's
// ("can you move shadow ledger to the same place where warlord and paragon ledgers are?", HazePURPLEx, 2026-12-13):
// first his web (web/WebPage.jsx), then the Architect's families, one card each, of the women on it and of affairs in his voice: the family, where it stands and
// what it reaches, the woman it runs through, the children of his raised there and any on the way. The affairs
// themselves are kept, and edited, on the Household's Affairs tab; this tab only reads them.
//
// Flat colours, a teal accent: no gradient, nothing purple.

import React, { useMemo } from "react";
import { LifeHead } from "./lives/LifeHead.jsx";
import { shadowLedgerOf } from "../../runtime/affairs.js";
import { womenOf } from "../../runtime/theWeb.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { ChildRow, REACH_LABEL } from "./affairsTab.jsx";
import { RaisedByOthers } from "./hisChildren.jsx";
import { WebPage } from "./web/WebPage.jsx";
import { card as kitCard, faint, soft } from "./window/kit.js";

const TEAL = "#2dd4bf";
const INK = "#f4f1ea";
const LINE = "rgba(244,241,234,0.09)";
const card = { ...kitCard, marginBottom: 0 };
const STATUS_LABEL = { ongoing: "Ongoing", paused: "Paused", ended: "Ended", "found out": "Found out" };
const STATUS_TONE = { ongoing: "#4ade80", paused: "#fbbf24", ended: "#9ca3af", "found out": "#f87171" };

const Tag = ({ tone, children }) => (
  <span style={{ border: `1px solid ${tone}`, borderRadius: "999px", color: tone, fontSize: "0.78rem", fontWeight: 700, padding: "0.05rem 0.45rem", whiteSpace: "nowrap" }}>{children}</span>
);
const Line = ({ label, value }) => (value ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}><span style={faint}>{label}: </span>{value}</div> : null);

const selectHousehold = (world) => world?.household ?? null;
const selectWeb = (world) => womenOf(world).map((her) => her.name).join("|");

// `children`: his women, as this form keeps them (threeForms.jsx), under its heading.
export const ShadowLedgerTab = ({ children = null, date = "", fmt }) => {
  const household = useRuntimeState("world", selectHousehold);
  const onWeb = useRuntimeState("world", selectWeb) || "";
  const ledger = useMemo(() => shadowLedgerOf(household, { date, web: onWeb.split("|").filter(Boolean) }), [household, date, onWeb]);
  const reach = Object.entries(ledger.reach);
  return (
    <div data-oh-shadow-ledger="">
      <LifeHead life="architect" facts={[["They give a month", fmt(ledger.monthly || 0)]]} />
      <WebPage />
      {children}
      {reach.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", marginBottom: "0.8rem" }}>
          <span style={{ ...soft, marginRight: "0.2rem" }}>Its reach:</span>
          {reach.map(([kind, n]) => <span key={kind} style={{ background: "rgba(45,212,191,0.12)", borderRadius: "999px", color: "#99f6e4", fontSize: "0.82rem", fontWeight: 700, padding: "0.1rem 0.55rem" }}>{REACH_LABEL[kind]} <span data-no-translate>{n}</span></span>)}
        </div>
      )}
      {ledger.families.length === 0 ? (
        <div style={soft}>No families yet. Once a woman on your web is yours, the family she has stands here, with the children of yours raised in it.</div>
      ) : (
        <div className="ohc-cards">
          {ledger.families.map(({ lover, seeded, pregnancies }) => (
            <div key={lover.id} style={{ ...card, display: "flex", flexDirection: "column", gap: "0.1rem" }} data-oh-shadow-family="">
              <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                <span data-no-translate style={{ color: INK, fontSize: "1.05rem", fontWeight: 700 }}>{lover.cheatingOn ? `The ${lover.cheatingOn.split(/\s+/).at(-1)} family` : lover.name}</span>
                <Tag tone={STATUS_TONE[lover.status] || TEAL}>{STATUS_LABEL[lover.status] || lover.status}</Tag>
              </div>
              <Line label="Head" value={lover.cheatingOn ? `${lover.cheatingOn}${lover.partnerRole ? `, ${lover.partnerRole}` : ""}` : ""} />
              <Line label="Through" value={lover.name} />
              <Line label="Stands" value={lover.standing} />
              <Line label="Reaches" value={(lover.reach || []).map((kind) => REACH_LABEL[kind]).join(", ")} />
              {seeded.length > 0 && (
                <div style={{ marginTop: "0.3rem" }}>
                  <div style={{ ...soft, fontWeight: 700 }}>Your children raised there</div>
                  {seeded.map((child) => <ChildRow key={child.id} child={child} date={date} fmt={fmt} />)}
                </div>
              )}
              {pregnancies.length > 0 && <div style={{ color: "#f9a8d4", fontSize: "0.86rem", fontWeight: 700, marginTop: "0.3rem" }}>A child on the way{pregnancies[0].due ? <>, due <span data-no-translate>{pregnancies[0].due}</span></> : null}</div>}
            </div>
          ))}
        </div>
      )}
      <RaisedByOthers date={date} fmt={fmt} />
      <div style={{ ...soft, ...faint, marginTop: "0.9rem" }}>The affairs behind it are kept, and edited, on the log in People.</div>
    </div>
  );
};
