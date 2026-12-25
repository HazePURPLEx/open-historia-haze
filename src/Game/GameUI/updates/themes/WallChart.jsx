/*! Open Historia — the ten bars update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "design a system that impacts, we don't want anything that is meaningless" (HazePURPLEx, 2026-12-25). A training chart pinned to a wall: ten
// columns ruled into five levels, each coloured in to where a month's work took it, one after another, with a red pencil's tick where one passes a
// level. With Reduce motion they stand coloured in already. Flat shapes only: nothing is a gradient, nothing purple, nothing flashes.
import React from "react";
import { BARS, levelOf } from "../../../../runtime/yourStats.js";
import { FeatureCards, ICONS, Plate, Reveal, Rule, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { CHART_CARD, CHART_FACE, CHART_INK, CHART_LINE, CHART_PAPER, CHART_RED, CHART_SOFT } from "./wallChartChrome.js";

// Where each began the month and where it ended it.
const MONTH = { fitness: [18, 42], intellect: [46, 57], charm: [30, 44], publicProfile: [12, 27], connections: [8, 24], reputation: [40, 66], business: [35, 63], leadership: [14, 30], politicalInfluence: [6, 18], underworld: [17, 81] };
const WIDE = 30, GAP = 9, HIGH = 170, LEFT = 20;
const Chart = ({ still }) => {
  const at = (n) => LEFT + n * (WIDE + GAP), y = (value) => 10 + HIGH - (value * HIGH) / 100, width = at(BARS.length) + 6;
  return <svg aria-hidden="true" className="oh-upd-svg" viewBox={`0 0 ${width} 262`} width="100%" style={{ display: "block" }}>
    <rect x="1" y="1" width={width - 2} height="260" fill={CHART_CARD} stroke={CHART_LINE} strokeWidth="1.5" />
    {[20, 40, 60, 80].map((level) => <line key={level} x1={LEFT - 6} x2={width - 8} y1={y(level)} y2={y(level)} stroke={CHART_LINE} strokeWidth="1.2" strokeDasharray="4 4" />)}
    {[1, 2, 3, 4, 5].map((level) => <text key={level} x="5" y={y(level * 20 - 10) + 4} fill={CHART_SOFT} fontFamily={CHART_FACE} fontSize="10">{level}</text>)}
    {BARS.map(({ key, label, color }, n) => {
      const [from, to] = MONTH[key], passed = levelOf(to) > levelOf(from), delay = 500 + n * 170;
      return <g key={key}>
        <rect x={at(n)} y={y(100)} width={WIDE} height={HIGH} fill="none" stroke={CHART_LINE} strokeWidth="1" />
        <rect x={at(n)} y={y(from)} width={WIDE} height={(from * HIGH) / 100} fill={color} />
        <rect x={at(n)} y={y(to)} width={WIDE} height={((to - from) * HIGH) / 100} fill={color} fillOpacity="0.72" style={motion(still, "ohUpdFade", 700, delay)} />
        {passed && <path d={`M ${at(n) + 7} ${y(to) - 9} l 6 6 l 12 -14`} fill="none" stroke={CHART_RED} strokeWidth="3.2" strokeLinecap="round" style={{ "--oh-upd-length": 40, strokeDasharray: 40, ...motion(still, "ohUpdDraw", 420, delay + 600) }} />}
        <text x={at(n) + WIDE / 2 + 4} y={y(0) + 9} fill={CHART_INK} fontFamily={CHART_FACE} fontSize="11" fontWeight="700" transform={`rotate(-58 ${at(n) + WIDE / 2 + 4} ${y(0) + 9})`} textAnchor="end" style={{ transformBox: "view-box", transformOrigin: "0 0" }}>{label}</text>
      </g>;
    })}
    <line x1={LEFT - 6} x2={width - 8} y1={y(0)} y2={y(0)} stroke={CHART_INK} strokeWidth="2" />
  </svg>;
};
const Pin = ({ side }) => <span aria-hidden="true" style={{ background: CHART_RED, borderRadius: "50%", boxShadow: "0 2px 0 rgba(38,35,29,0.35)", height: "0.85rem", position: "absolute", top: "0.8rem", width: "0.85rem", [side]: "0.9rem" }} />;

const WallChart = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow();
  return (
    <Plate surface={{ background: CHART_PAPER, border: `1px solid ${CHART_LINE}`, borderRadius: "4px" }}>
      <Pin side="left" /><Pin side="right" />
      <div style={{ alignItems: "center", display: "flex", flexDirection: narrow ? "column" : "row", gap: narrow ? "1.2rem" : "2rem", padding: narrow ? "2rem 1.1rem 0.4rem" : "2.3rem 2.2rem 0.6rem" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Reveal delay={150}>
            <div style={{ color: CHART_RED, fontFamily: CHART_FACE, fontSize: "0.88rem", fontWeight: 700 }}>Major update{update.date ? <> · {noticeDate(update.date)}</> : null}</div>
            <div style={{ color: CHART_INK, fontFamily: CHART_FACE, fontSize: narrow ? "2.1rem" : "clamp(2.2rem, 4.6vw, 3rem)", fontWeight: 900, lineHeight: 1.08, marginTop: "0.35rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: CHART_RED, fontFamily: CHART_FACE, fontSize: "1.02rem", fontWeight: 700, marginTop: "0.5rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && <Reveal delay={300}><p style={{ color: CHART_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p></Reveal>}
        </div>
        <Reveal delay={250} style={{ flex: "none", maxWidth: "100%", width: narrow ? "100%" : "25rem" }}><Chart still={still} /></Reveal>
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2.2rem 1.7rem" }}>
        <Rule colour={CHART_RED}><span style={{ color: CHART_RED, display: "inline-flex" }}>{ICONS.star ? ICONS.star(18) : ICONS.flag(18)}</span></Rule>
        <FeatureCards accent={CHART_RED} card={{ background: CHART_CARD, border: `1px solid ${CHART_LINE}`, borderRadius: "3px" }} delay={520} font={CHART_FACE} sections={banner.sections ?? []} soft={CHART_SOFT} />
      </div>
    </Plate>
  );
};
export default WallChart;
