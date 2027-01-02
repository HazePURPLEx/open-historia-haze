/*! Open Historia — the update of people's own plans: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Dressed as a wall where somebody is working it all out: cards with a face on each are pinned up, and a red string is drawn
// from one to the next. With Reduce motion the whole wall is simply there. Flat shapes only: nothing is a gradient, nothing purple.

import React from "react";

import { FeatureCards, Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { STRING_CARD, STRING_FONT, STRING_INK, STRING_RED, STRING_WALL, STRING_WALL_LINE } from "./redStringChrome.js";

const SOFT = "rgba(242,239,230,0.8)";
// The cards: where each is pinned, how crooked it hangs, and what is on it.
const CARDS = [[34, 30, -6, "face"], [104, 74, 4, "house"], [150, 22, 3, "face"], [212, 64, -3, "face"], [272, 24, 5, "ship"], [330, 70, -5, "face"], [382, 26, 4, "coins"]];
const COATS = ["#3f7f78", "#b9683f", "#5b7f3c", "#8f3f35", "#41688c", "#9a7a2c", "#3f7f78"];
const ROPE = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [0, 2], [3, 5]];

const Drawn = ({ what, coat }) => {
  if (what === "house") return <path d="M-11 12 V-1 L0 -11 L11 -1 V12 H3 V4 H-3 V12 Z" fill={coat} />;
  if (what === "ship") return <><path d="M0 -14 Q7 -5 6 8 H-6 Q-7 -5 0 -14 Z" fill={coat} /><path d="M-6 3 L-12 12 H-5 Z M6 3 L12 12 H5 Z" fill={STRING_INK} /><circle cy="-4" r="2.4" fill={STRING_CARD} /></>;
  if (what === "coins") return <>{[9, 4, -1, -6].map((y) => <ellipse key={y} cy={y} rx="10" ry="4" fill={coat} stroke={STRING_INK} strokeWidth="1" />)}</>;
  return <><path d="M-12 14 Q-11 2 0 2 Q11 2 12 14 Z" fill={coat} /><circle cy="-5" r="6.4" fill={STRING_INK} /></>;
};

const RedString = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow();
  return (
    <Plate surface={{ background: STRING_WALL, border: "1px solid rgba(242,239,230,0.25)", borderRadius: "4px" }}>
      <svg aria-hidden="true" className="oh-upd-svg" style={{ display: "block", height: narrow ? "9rem" : "auto", width: "100%" }} viewBox="0 -10 416 122" preserveAspectRatio="xMidYMid slice">
        {[18, 46, 74, 102].map((y) => <path key={y} d={`M0 ${y} H416`} stroke={STRING_WALL_LINE} strokeWidth="1.5" />)}
        {CARDS.map(([x, y, turn, what], n) => (
          <g key={x} transform={`translate(${x} ${y})`}><g style={motion(still, "ohUpdRise", 500, 150 + n * 130)}><g transform={`rotate(${turn})`}>
            <rect x="-19" y="-20" width="38" height="44" fill="rgba(0,0,0,0.28)" transform="translate(2 2)" /><rect x="-19" y="-20" width="38" height="44" fill={STRING_CARD} /><Drawn what={what} coat={COATS[n]} /><path d="M-12 19 H12" stroke={STRING_INK} strokeWidth="1.4" opacity="0.55" />
          </g></g></g>
        ))}
        {ROPE.map(([from, to], n) => { const [x1, y1] = CARDS[from], [x2, y2] = CARDS[to], sag = Math.max(y1, y2) - 12; return <path key={`${from}-${to}`} d={`M${x1} ${y1 - 18} Q${(x1 + x2) / 2} ${sag} ${x2} ${y2 - 18}`} fill="none" stroke={STRING_RED} strokeWidth="1.5" strokeDasharray="160" style={{ "--oh-upd-length": 160, ...motion(still, "ohUpdDraw", 700, 1100 + n * 260) }} />; })}
        {CARDS.map(([x, y], n) => <g key={x} transform={`translate(${x} ${y - 18})`}><circle r="2.8" fill={STRING_RED} stroke={STRING_INK} strokeWidth="0.8" style={forever(still, "ohUpdSway", 3600 + n * 300, n * 200, "ease-in-out")} /></g>)}
      </svg>
      <div style={{ fontFamily: STRING_FONT, padding: narrow ? "1.2rem 1.1rem" : "1.6rem 2rem 1.8rem" }}>
        <Reveal delay={220}>
          <div style={{ color: SOFT, fontSize: "0.9rem", fontWeight: 600 }}>{noticeDate(update.date)}</div>
          <div style={{ color: STRING_CARD, fontSize: narrow ? "2rem" : "clamp(2.2rem, 5vw, 3.1rem)", fontWeight: 800, lineHeight: 1.05, marginTop: "0.2rem" }}>{banner.title}</div>
        </Reveal>
        {banner.lead && <Reveal delay={340}><p style={{ color: SOFT, fontSize: "1.05rem", lineHeight: 1.55, margin: "0.8rem 0 1.3rem", maxWidth: "44rem" }}>{banner.lead}</p></Reveal>}
        <FeatureCards accent={STRING_RED} caps={false} card={{ background: "rgba(242,239,230,0.06)", border: "1px solid rgba(242,239,230,0.2)", borderRadius: "3px" }} delay={460} font={STRING_FONT} sections={banner.sections ?? []} soft={SOFT} />
      </div>
    </Plate>
  );
};

export default RedString;
