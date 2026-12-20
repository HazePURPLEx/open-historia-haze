/*! Open Historia — the character screen update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Right the charachter screen" (HazePURPLEx, 2026-12-12): the character sheet as a screen of its own. Dressed as a
// case file open on a desk: his initials in the photo frame, his name typed across the top, and folder tabs along its
// edge. Each tab is a button: pressed, the file turns to that page (his stats filling as bars, his things as cards, his
// studies and work). With Reduce motion the bars stand full and the pages still turn.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { FeatureCards, ICONS, Plate, Reveal, Rule, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { DOSSIER_BRASS, DOSSIER_DESK, DOSSIER_FILE, DOSSIER_IVORY, DOSSIER_SERIF, DOSSIER_SOFT } from "./dossierChrome.js";

const STATS = [["Fitness", 62, "#22c55e"], ["Intellect", 48, "#60a5fa"], ["Charm", 71, "#f472b6"], ["Suspicion", 18, "#f97316"]];
const THINGS = [["Black suit", "£150"], ["Rented flat", "£12,000 a year"], ["The ring", "Wearing"]];
const LIFE = [["University College London", "Economics, year 2"], ["The Crown, Soho", "Barman · £9,000 a year"]];
const PAGES = [["stats", "Stats"], ["things", "Things"], ["life", "Life"]];

const CaseFile = ({ still, narrow }) => {
  const [page, setPage] = useState("stats");
  return (
    <div style={{ background: DOSSIER_FILE, border: "1px solid rgba(214,165,75,0.35)", borderRadius: "6px", boxShadow: "0 16px 36px rgba(0,0,0,0.45)", flex: "0 0 auto", margin: "0 auto", maxWidth: "100%", position: "relative", width: narrow ? "100%" : "22rem" }}>
      <div role="tablist" aria-label="The file's pages" style={{ display: "flex", gap: "0.25rem", left: "0.8rem", position: "absolute", top: "-1.7rem" }}>
        {PAGES.map(([key, label]) => (
          <button aria-selected={page === key} className="oh-tap" key={key} onClick={() => setPage(key)} role="tab" type="button"
            style={{ background: page === key ? DOSSIER_FILE : "#12161c", border: "1px solid rgba(214,165,75,0.35)", borderBottom: "none", borderRadius: "5px 5px 0 0", color: page === key ? DOSSIER_BRASS : DOSSIER_SOFT, cursor: "pointer", fontFamily: "inherit", fontSize: "0.7rem", fontWeight: 700, padding: "0.35rem 0.7rem" }}>
            {label}
          </button>
        ))}
      </div>
      <div style={{ alignItems: "center", borderBottom: "1px solid rgba(244,241,234,0.1)", display: "flex", gap: "0.8rem", padding: "0.9rem 1rem" }}>
        <span aria-hidden="true" style={{ alignItems: "center", border: `1px solid ${DOSSIER_BRASS}`, borderRadius: "4px", color: DOSSIER_BRASS, display: "inline-flex", fontFamily: DOSSIER_SERIF, fontSize: "1.2rem", fontWeight: 700, height: "3rem", justifyContent: "center", width: "2.6rem" }}>Y</span>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: DOSSIER_IVORY, fontFamily: DOSSIER_SERIF, fontSize: "1.2rem", fontWeight: 700, letterSpacing: "0.06em" }}>YOUR NAME</div>
          <div style={{ color: DOSSIER_SOFT, fontSize: "0.7rem" }}>27 · born 3 July 1988 · lives in London</div>
        </div>
        <div style={{ color: DOSSIER_BRASS, fontSize: "1rem", fontWeight: 800, marginLeft: "auto" }}>£5,000</div>
      </div>
      <div style={{ minHeight: "8.4rem", padding: "0.8rem 1rem 1rem" }}>
        {page === "stats" && STATS.map(([label, value, colour], at) => (
          <div key={label} style={{ marginBottom: "0.5rem" }}>
            <div style={{ color: DOSSIER_IVORY, display: "flex", fontSize: "0.72rem", justifyContent: "space-between" }}><span>{label}</span><span style={{ color: DOSSIER_SOFT }}>{value}</span></div>
            <div style={{ background: "rgba(244,241,234,0.08)", borderRadius: "999px", height: "6px", marginTop: "0.2rem", overflow: "hidden" }}>
              <div style={{ background: colour, borderRadius: "999px", height: "6px", transformOrigin: "left", width: `${value}%`, ...motion(still, "ohUpdGrow", 700, 300 + at * 140, "cubic-bezier(0.2, 0.7, 0.2, 1)") }} />
            </div>
          </div>
        ))}
        {page === "things" && THINGS.map(([name, note]) => (
          <div key={name} style={{ border: "1px solid rgba(244,241,234,0.1)", borderRadius: "6px", display: "flex", fontSize: "0.74rem", justifyContent: "space-between", marginBottom: "0.4rem", padding: "0.45rem 0.6rem" }}>
            <span style={{ color: DOSSIER_IVORY, fontWeight: 700 }}>{name}</span><span style={{ color: DOSSIER_BRASS }}>{note}</span>
          </div>
        ))}
        {page === "life" && LIFE.map(([name, note]) => (
          <div key={name} style={{ borderLeft: `2px solid ${DOSSIER_BRASS}`, marginBottom: "0.55rem", padding: "0.1rem 0 0.1rem 0.6rem" }}>
            <div style={{ color: DOSSIER_IVORY, fontSize: "0.78rem", fontWeight: 700 }}>{name}</div>
            <div style={{ color: DOSSIER_SOFT, fontSize: "0.7rem" }}>{note}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Dossier = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: DOSSIER_DESK, border: "1px solid rgba(214,165,75,0.28)", borderRadius: "12px" }}>
      <div style={{ alignItems: "center", display: "flex", flexDirection: narrow ? "column" : "row", gap: narrow ? "2.4rem" : "2rem", padding: narrow ? "1.3rem 1.1rem 0.6rem" : "2.2rem 2rem 0.8rem" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Reveal delay={150}>
            <div style={{ color: DOSSIER_BRASS, fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase" }}>
              Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
            </div>
            <div style={{ color: DOSSIER_IVORY, fontFamily: DOSSIER_SERIF, fontSize: narrow ? "2.1rem" : "clamp(2.3rem, 5vw, 3.1rem)", fontWeight: 700, lineHeight: 1.05, marginTop: "0.3rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: DOSSIER_BRASS, fontSize: "1rem", marginTop: "0.4rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && (
            <Reveal delay={300}>
              <p style={{ color: DOSSIER_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
            </Reveal>
          )}
        </div>
        <Reveal delay={250} style={{ maxWidth: "100%", paddingTop: "1.7rem" }}>
          <CaseFile narrow={narrow} still={still} />
        </Reveal>
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={DOSSIER_BRASS}>
          <span style={{ color: DOSSIER_BRASS, display: "inline-flex" }}>{ICONS.people(18)}</span>
        </Rule>
        <FeatureCards
          accent={DOSSIER_BRASS}
          card={{ background: "rgba(244,241,234,0.035)", border: "1px solid rgba(214,165,75,0.2)", borderRadius: "8px" }}
          delay={520}
          sections={banner.sections ?? []}
          soft={DOSSIER_SOFT}
        />
      </div>
    </Plate>
  );
};

export default Dossier;
