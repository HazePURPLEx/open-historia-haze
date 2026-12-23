/*! Open Historia — the "what changed" page at the end of a time skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "One 'what changed' page. Three lines at most each … Nothing changed, nothing shown." (docs/integration/THE-PLAN.md; HazePURPLEx
// said yes to it, 2026-12-22.) Shown once every event of the skip has been read, under the last of them (time.jsx). The lines are
// the turn's own (runtime/whatChanged.js), in the order they matter to him.
import React from "react";
import { openCharacterTab } from "./characterTabs.js";

const WhatChanged = ({ parts }) => (parts.length ? (
  <section aria-label="What changed" data-oh-what-changed="" style={{ background: "var(--oh-ui-overlay-card, rgba(255,255,255,0.05))", border: "1px solid var(--oh-ui-line, rgba(255,255,255,0.16))", borderRadius: "16px", color: "#e4e4e7", display: "flex", flexDirection: "column", gap: "0.6rem", padding: "0.85rem 1rem" }}>
    <div style={{ fontSize: "0.86rem", fontWeight: 800 }}>What changed</div>
    {parts.map(({ system, title, lines }) => (
      <div key={system}>
        <div style={{ color: "rgba(228,228,231,0.65)", fontSize: "0.7rem", fontWeight: 700, marginBottom: "0.15rem" }}>{title}</div>
        {lines.map((line) => <div key={line} data-no-translate style={{ fontSize: "0.78rem", lineHeight: 1.5 }}>{line}</div>)}
        {system === "country" && (
          <button type="button" className="oh-tap-row" onClick={() => openCharacterTab("country")} style={{ background: "transparent", border: "none", color: "var(--oh-ui-accent, #93c5fd)", cursor: "pointer", font: "inherit", fontSize: "0.74rem", fontWeight: 600, padding: "0.3rem 0" }}>
            See how the country is doing
          </button>
        )}
      </div>
    ))}
  </section>
) : null);

export default WhatChanged;
