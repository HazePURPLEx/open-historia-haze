/*! Open Historia — the notice of the places one can use and buy: a row of shopfronts whose awnings come down one after another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";

import { LOOKS } from "../../../PoliticalMap/places/looks.js";
import { FeatureCards, motion, noticeDate, Plate, Reveal, Rule, useNarrow, useStill } from "../updateKit.jsx";

const INK = "#24313a", RED = "#a3342b", PAPER = "#fbf7ee", WIDE = 112, GAP = 8, FLOOR = 232;
// Each house: what it is, its front, its awning, how high it is and how many windows are over it.
const HOUSES = [["shop", "#3f6f8f", "#dfe9ee", 168, 2], ["bar", "#7a4a2b", "#f0d9a8", 140, 2], ["gym", "#2f7d6b", "#d8ece5", 190, 3], ["food", "#a3342b", "#f6dcd5", 152, 2], ["out", "#3a3f58", "#f2c14e", 176, 3]];

function House({ at, look, front, awning, high, rows, still }) {
  const x = 12 + at * (WIDE + GAP), top = FLOOR - high, delay = 200 + at * 140, stripe = WIDE / 8;
  return <g>
    <rect x={x} y={top} width={WIDE} height={high} fill={front} stroke={INK} strokeWidth="2" />
    <rect x={x - 3} y={top - 7} width={WIDE + 6} height="9" fill={PAPER} stroke={INK} strokeWidth="2" />
    {Array.from({ length: rows }, (_, row) => [18, 64].map((left) => <rect key={`${row}-${left}`} x={x + left} y={top + 14 + row * 26} width="30" height="17" fill={awning} stroke={INK} strokeWidth="1.6" />))}
    <rect x={x + 10} y={FLOOR - 52} width="56" height="42" fill={PAPER} stroke={INK} strokeWidth="2" />
    <rect x={x + 75} y={FLOOR - 52} width="26" height="52" fill={INK} /><circle cx={x + 80} cy={FLOOR - 25} r="2" fill={awning} />
    <g style={{ transformBox: "fill-box", transformOrigin: "top", ...motion(still, "ohUpdRise", 480, delay) }}>
      {Array.from({ length: 8 }, (_, one) => <path key={one} d={`M${x + one * stripe} ${FLOOR - 74}h${stripe}v16a${stripe / 2} ${stripe / 2} 0 0 1 ${-stripe} 0z`} fill={one % 2 ? PAPER : awning} stroke={INK} strokeWidth="1.4" />)}
    </g>
    <g style={motion(still, "ohUpdRise", 420, delay + 260)}>
      <circle cx={x + 38} cy={FLOOR - 31} r="15" fill={LOOKS[look].colour} stroke={INK} strokeWidth="2" />
      <g transform={`translate(${x + 38 - 9} ${FLOOR - 40}) scale(.75)`} fill="none" stroke={INK} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">{LOOKS[look].paths.map((path) => <path key={path} d={path} />)}</g>
    </g>
  </g>;
}

const HighStreet = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow();
  return <Plate surface={{ background: PAPER, border: `2px solid ${INK}`, borderRadius: "10px", color: INK }}>
    <div style={{ padding: narrow ? "1.1rem" : "1.6rem 2rem 2rem" }}>
      <svg viewBox="0 20 620 234" role="img" aria-label="A row of shopfronts" style={{ display: "block", width: "100%" }}>
        {HOUSES.map(([look, front, awning, high, rows], at) => <House key={look} {...{ at, look, front, awning, high, rows, still }} />)}
        <rect x="0" y={FLOOR} width="620" height="8" fill="#b9bfc2" /><rect x="0" y={FLOOR + 8} width="620" height="14" fill={INK} />
      </svg>
      <Reveal delay={200}>
        <div style={{ color: RED, fontWeight: 700, marginTop: ".9rem" }}>{noticeDate(update.date)}</div>
        <h2 style={{ fontSize: narrow ? "1.7rem" : "2.3rem", fontWeight: 800, lineHeight: 1.1, margin: ".2rem 0 .5rem" }}>{banner.title}</h2>
        {banner.lead && <p style={{ color: "#44525b", lineHeight: 1.5, margin: 0, maxWidth: "62ch" }}>{banner.lead}</p>}
      </Reveal>
      <Rule colour={RED} />
      <FeatureCards accent={RED} soft="#44525b" caps={false} delay={500} columns="repeat(auto-fit, minmax(19rem, 1fr))" card={{ background: "#ffffff", border: "1px solid #d8d0bd", borderRadius: "8px" }} sections={banner.sections ?? []} />
    </div>
  </Plate>;
};

export default HighStreet;
