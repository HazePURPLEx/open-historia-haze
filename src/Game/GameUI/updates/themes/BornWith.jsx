/*! Open Historia — the traits update's banner © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two counters with a number on each half, a mother's and a father's: one half of each comes down and makes the child's. What it says is notes.js's.
import React from "react";

import { FeatureCards, Plate, Reveal, Rule, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { BORN_CARD, BORN_FONT, BORN_GOLD, BORN_GREEN, BORN_INK, BORN_LINE, BORN_RED } from "./bornWithChrome.js";

const SOFT = "rgba(29,51,40,0.82)";
const R = 30;
const Half = ({ x, y, left = false, fill, n }) => <g transform={`translate(${x} ${y})`}>
  <path d={left ? `M0 ${-R} A${R} ${R} 0 0 0 0 ${R} Z` : `M0 ${-R} A${R} ${R} 0 0 1 0 ${R} Z`} fill={fill} stroke={BORN_CARD} strokeWidth="2" />
  <text x={left ? -13 : 13} y="7" fill={BORN_CARD} fontFamily={BORN_FONT} fontSize="20" fontWeight="700" textAnchor="middle">{n}</text>
</g>;

const BornWith = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow();
  return (
    <Plate surface={{ background: BORN_CARD, border: `1px solid ${BORN_LINE}`, borderRadius: "10px" }}>
      <Reveal delay={120} style={{ borderBottom: `1px solid ${BORN_LINE}` }}>
        <svg aria-hidden="true" className="oh-upd-svg" data-no-translate="" style={{ display: "block", height: narrow ? "9rem" : "12rem", width: "100%" }} viewBox="0 0 400 180" preserveAspectRatio="xMidYMid meet">
          <path d="M110 50 H290 M200 50 V96" fill="none" stroke={BORN_LINE} strokeWidth="2" />
          <Half x={110} y={50} left fill={BORN_RED} n="9" /><Half x={110} y={50} fill={BORN_RED} n="6" />
          <Half x={290} y={50} left fill={BORN_GREEN} n="5" /><Half x={290} y={50} fill={BORN_GREEN} n="8" />
          <g style={motion(still, "ohUpdRise", 900, 700)}><Half x={200} y={126} left fill={BORN_RED} n="9" /></g>
          <g style={motion(still, "ohUpdRise", 900, 1100)}><Half x={200} y={126} fill={BORN_GREEN} n="8" /></g>
          <g style={motion(still, "ohUpdRise", 700, 1700)}><circle cx="252" cy="126" r="17" fill={BORN_GOLD} /><text x="252" y="133" fill={BORN_INK} fontFamily={BORN_FONT} fontSize="20" fontWeight="700" textAnchor="middle">8</text></g>
        </svg>
      </Reveal>
      <div style={{ padding: narrow ? "1.1rem 1.1rem 0" : "1.4rem 2rem 0" }}>
        <Reveal delay={260}>
          <div style={{ color: BORN_RED, fontFamily: BORN_FONT, fontSize: "0.9rem" }}>Major update{update.date ? <> · {noticeDate(update.date)}</> : null}</div>
          <div style={{ color: BORN_INK, fontFamily: BORN_FONT, fontSize: narrow ? "2rem" : "clamp(2.2rem, 5vw, 3rem)", fontWeight: 700, lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
        </Reveal>
        {banner.lead && <Reveal delay={380}><p style={{ color: SOFT, fontFamily: BORN_FONT, fontSize: "1.08rem", lineHeight: 1.55, margin: "0.8rem 0 0", maxWidth: "46rem" }}>{banner.lead}</p></Reveal>}
      </div>
      <div style={{ color: BORN_INK, padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={BORN_LINE} />
        <FeatureCards accent={BORN_GREEN} caps={false} card={{ background: "#fbf6ea", border: `1px solid ${BORN_LINE}`, borderRadius: "8px" }} delay={500} font={BORN_FONT} sections={banner.sections ?? []} soft={SOFT} />
      </div>
    </Plate>
  );
};

export default BornWith;
