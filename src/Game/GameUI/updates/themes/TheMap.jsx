/*! Open Historia — the Map's notice © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's new home (docs/integration/the-map/README.md): Britain in flat colour on a dark sea, its provinces lighting one after
// another as on an election night, and Yorkshire lifted out of it in gold with its card beside it. Flat shapes from the map's own.
import React from "react";

import { FeatureCards, Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
// Britain's provinces from the north down, Yorkshire last.
import PROVINCES from "./theMapShapes.json";

const GOLD = "#ffc04a", INK = "#f3f1ea", SOFT = "#b3bac0", SEA = "#10161b", LAND = "#3f8a80", LIT = "#5fb0a5", CARD = "#1a2128";

const Britain = ({ still }) => (
  <svg viewBox="-6 -4 210 340" role="img" aria-label="Britain in its twelve provinces, Yorkshire lifted out in gold" style={{ display: "block", height: "auto", width: "100%" }}>
    {PROVINCES.slice(0, -1).map((shape, at) => (
      <g key={at} style={motion(still, "ohUpdFade", 420, 200 + at * 70)}>
        <path d={shape} fill={LAND} stroke={SEA} strokeWidth="1.4" strokeLinejoin="round" />
        {!still && <path d={shape} fill={LIT} stroke={SEA} strokeWidth="1.4" strokeLinejoin="round" style={forever(still, "ohUpdTwinkle", 7200, at * 640, "ease-in-out")} />}
      </g>
    ))}
    <g style={motion(still, "ohUpdRise", 700, 1150)}>
      <path d={PROVINCES.at(-1)} fill="#05080a" transform="translate(0 9)" />
      <path d={PROVINCES.at(-1)} fill={GOLD} stroke="#fff" strokeWidth="2" strokeLinejoin="round" transform="translate(0 -4)" />
    </g>
  </svg>
);

const Row = ({ name, value }) => (
  <div style={{ borderTop: "1px solid #333d46", display: "flex", gap: "1rem", justifyContent: "space-between", padding: "0.45rem 0" }}><span style={{ color: SOFT }}>{name}</span><b>{value}</b></div>
);

const TheMap = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow(620);
  return (
    <Plate surface={{ background: SEA }}>
      <div style={{ color: INK, padding: narrow ? "1.2rem 1rem 1.4rem" : "2rem 2.2rem" }}>
        <div style={{ alignItems: "center", display: "grid", gap: narrow ? "0.8rem" : "2rem", gridTemplateColumns: narrow ? "minmax(0, 1fr) 40%" : "minmax(0, 1fr) 14rem" }}>
          <Reveal delay={80}>
            <div style={{ color: GOLD, fontSize: "0.8rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
            <h2 style={{ fontSize: narrow ? "1.9rem" : "3.1rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.02, margin: "0.3rem 0 0.7rem" }}>{banner.title}</h2>
            <p style={{ color: SOFT, fontSize: narrow ? "0.92rem" : "1.05rem", lineHeight: 1.5, margin: 0 }}>{banner.lead}</p>
            {!narrow && banner.card && (
              <div style={{ background: CARD, borderRadius: "14px", fontSize: "0.92rem", marginTop: "1.2rem", maxWidth: "20rem", padding: "0.9rem 1.1rem 0.5rem", ...motion(still, "ohUpdRise", 600, 1400) }}>
                <b style={{ display: "block", fontSize: "1.25rem", marginBottom: "0.45rem" }}>{banner.card.title}</b>
                {banner.card.rows.map(([name, value]) => <Row key={name} name={name} value={value} />)}
              </div>
            )}
          </Reveal>
          <Britain still={still} />
        </div>
        <div style={{ background: GOLD, borderRadius: "99px", height: "3px", margin: "1.3rem 0 1rem", transformOrigin: "left", ...motion(still, "ohUpdGrow", 700, 600) }} />
        <FeatureCards accent={GOLD} soft={SOFT} card={{ background: CARD, border: "none", borderRadius: "12px" }} caps={false} delay={500} sections={banner.sections ?? []} />
      </div>
    </Plate>
  );
};

export default TheMap;
