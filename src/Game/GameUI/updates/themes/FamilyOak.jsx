/*! Open Historia — the family tree update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we need a family tree system i think?" (HazePURPLEx, 2026-12-28). Dressed as an old oak: its branches draw themselves, its
// leaves come out, and the family's portraits turn up on it in oval brass frames, generation by generation. With Reduce
// motion the whole tree is simply there.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React from "react";

import { Brackets, FeatureCards, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { OAK_BARK, OAK_BRASS, OAK_GROUND, OAK_LEAF, OAK_LEAF_DARK, OAK_PAPER, OAK_SERIF } from "./familyOakChrome.js";

const PAPER_SOFT = "rgba(243,234,214,0.78)";
// The branches: where each runs, how thick it is, and when it starts to grow.
const BRANCHES = [
  ["M200 150 C198 128 202 112 200 92", 11, 100],
  ["M200 118 C176 108 150 104 118 82", 6, 500],
  ["M200 112 C226 104 252 100 284 80", 6, 600],
  ["M200 96 C198 74 201 58 200 34", 6, 700],
  ["M118 82 C96 72 78 66 52 54", 3.5, 1000],
  ["M122 84 C116 66 112 54 116 36", 3.5, 1100],
  ["M284 80 C304 70 322 64 348 52", 3.5, 1050],
  ["M280 82 C286 64 288 52 284 34", 3.5, 1150],
];
const LEAVES = [[38, 60], [66, 38], [92, 58], [100, 26], [134, 28], [142, 78], [160, 92], [180, 30], [222, 28], [214, 62], [238, 88], [262, 72], [268, 26], [302, 28], [312, 56], [332, 38], [364, 58], [76, 80], [326, 78], [186, 60]];
// The portraits: a head and shoulders each, and the generation it belongs to.
const PORTRAITS = [[200, 104, 15, 0], [118, 80, 13, 1], [284, 78, 13, 1], [200, 36, 13, 1], [52, 52, 10, 2], [116, 34, 10, 2], [284, 32, 10, 2], [348, 50, 10, 2]];

const FamilyOak = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: OAK_GROUND, border: "1px solid rgba(217,181,95,0.4)", borderRadius: "8px" }}>
      <Brackets colour={OAK_BRASS} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={120} style={{ background: OAK_PAPER, borderBottom: `3px solid ${OAK_BRASS}`, overflow: "hidden" }}>
        <svg aria-hidden="true" className="oh-upd-svg" style={{ display: "block", width: "100%", height: narrow ? "9rem" : "13rem" }} viewBox="0 0 400 156" preserveAspectRatio="xMidYMid meet">
          <path d="M120 152 C160 144 240 144 280 152 Z" fill={OAK_LEAF_DARK} />
          {BRANCHES.map(([d, width, delay]) => (
            <path key={d} d={d} fill="none" stroke={OAK_BARK} strokeWidth={width} strokeLinecap="round" strokeDasharray="120" style={{ "--oh-upd-length": 120, ...motion(still, "ohUpdDraw", 900, delay) }} />
          ))}
          {LEAVES.map(([x, y], index) => (
            <g key={`${x}:${y}`} transform={`translate(${x} ${y})`}>
              <g style={forever(still, "ohUpdSway", 4200 + (index % 5) * 500, index * 170, "cubic-bezier(0.4, 0, 0.6, 1)")}>
                <path d="M-10 0 Q0 -11 10 0 Q0 11 -10 0 Z" fill={index % 3 ? OAK_LEAF : OAK_LEAF_DARK} transform={`rotate(${(index * 47) % 180})`} />
              </g>
            </g>
          ))}
          {PORTRAITS.map(([x, y, r, generation], index) => (
            <g key={`${x}:${y}`} style={motion(still, "ohUpdRise", 600, 900 + generation * 600 + index * 60)}>
              <ellipse cx={x} cy={y} rx={r} ry={r * 1.2} fill={OAK_GROUND} stroke={OAK_BRASS} strokeWidth="2.4" />
              <circle cx={x} cy={y - r * 0.25} r={r * 0.34} fill={OAK_PAPER} />
              <path d={`M${x - r * 0.62} ${y + r * 0.82} Q${x} ${y - r * 0.12} ${x + r * 0.62} ${y + r * 0.82} Z`} fill={OAK_PAPER} />
            </g>
          ))}
        </svg>
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={260}>
          <div style={{ color: OAK_BRASS, fontFamily: OAK_SERIF, fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: OAK_PAPER, fontFamily: OAK_SERIF, fontSize: narrow ? "2rem" : "clamp(2.2rem, 5vw, 3rem)", fontWeight: 700, lineHeight: 1.08, marginTop: "0.25rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: OAK_BRASS, fontFamily: OAK_SERIF, fontSize: "1.08rem", fontStyle: "italic", marginTop: "0.3rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={380}>
            <p style={{ color: PAPER_SOFT, fontFamily: OAK_SERIF, fontSize: "1.02rem", lineHeight: 1.6, margin: "0.9rem 0 0", maxWidth: "46rem" }}>{banner.lead}</p>
          </Reveal>
        )}
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={OAK_BRASS}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path d="M10 1 Q18 9 10 16 Q2 9 10 1 Z" fill={OAK_BRASS} /><path d="M10 6 V19" stroke={OAK_BRASS} strokeWidth="1.6" /></svg>
        </Rule>
        <FeatureCards
          accent={OAK_BRASS}
          caps={false}
          card={{ background: "rgba(243,234,214,0.05)", border: "1px solid rgba(217,181,95,0.3)", borderRadius: "6px" }}
          delay={500}
          font={OAK_SERIF}
          sections={banner.sections ?? []}
          soft={PAPER_SOFT}
        />
      </div>
    </Plate>
  );
};

export default FamilyOak;
