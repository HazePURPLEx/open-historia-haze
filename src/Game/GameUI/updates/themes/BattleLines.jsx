/*! Open Historia — the notice of the fleets that fight in lines © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// An officer's plot of the fight, over the whole width: his line at the left, theirs at the right, far apart; three of his going round their side along a broken line, shells on their way, and the nearest of
// theirs with the four sides of its shield round it. One of those flickers and is gone, its engine goes dark, and the plot says so. Flat shapes; still, it is the moment after.
import React from "react";

import { FeatureCards, Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";

const GROUND = "#0b1214", GRID = "#18272b", OURS = "#7fd3d0", THEIRS = "#ff8a5c", GOLD = "#ffb454", INK = "#eaf1ef", SOFT = "#a9bbbb";
const MOVES = "@keyframes battleLinesFly { from { transform: translateX(0); opacity: 0; } 8%, 86% { opacity: 1; } to { transform: translateX(var(--far)); opacity: 0; } } @keyframes battleLinesBreak { 0%, 44% { opacity: 1; } 47% { opacity: 0.2; } 50% { opacity: 0.9; } 54%, 96% { opacity: 0; } 100% { opacity: 1; } } @keyframes battleLinesDark { 0%, 62% { opacity: 1; } 66%, 96% { opacity: 0.12; } 100% { opacity: 1; } } @keyframes battleLinesSays { 0%, 64% { opacity: 0; } 68%, 95% { opacity: 1; } 100% { opacity: 0; } } @keyframes battleLinesMarch { to { stroke-dashoffset: -28; } }";
const TURN_MS = 7000;
// Ships from above, their bow at the right, a hundred long.
const SHIP = "M-50 -9 L-34 -13 L8 -12 L30 -7 L50 0 L30 7 L8 12 L-34 13 L-50 9 Z", DECK = "M-30 -5 L6 -5 L22 0 L6 5 L-30 5 Z", DART = "M7 0 L-5 -4 L-2 0 L-5 4 Z";
const Ship = ({ x, y, k = 1, way = 1, colour }) => <g transform={`translate(${x} ${y}) scale(${k * way} ${k})`}><path d={SHIP} fill={GROUND} stroke={colour} strokeWidth={1.8 / k} /><path d={DECK} fill={colour} opacity="0.35" /></g>;
// A quarter of an oval round a ship.
const Side = ({ from, r, style, colour }) => { const at = (deg) => { const t = (deg * Math.PI) / 180; return `${Math.cos(t) * r} ${Math.sin(t) * r * 0.5}`; }; return <path d={`M${at(from + 6)} A${r} ${r * 0.5} 0 0 1 ${at(from + 84)}`} fill="none" stroke={colour} strokeLinecap="round" strokeWidth="4" style={style} />; };

const Plot = ({ still, high }) => (
  <svg aria-label="Two fleets in lines, far apart. One side of a ship's shield breaks, and its engines go out" preserveAspectRatio="xMidYMid slice" role="img" style={{ background: GROUND, display: "block", height: `${high}px`, width: "100%" }} viewBox="0 0 900 260">
    <style>{MOVES}</style>
    <g stroke={GRID} strokeWidth="1">{Array.from({ length: 17 }, (_, n) => <path d={`M${n * 56 + 2} 0V260`} key={n} />)}{Array.from({ length: 5 }, (_, n) => <path d={`M0 ${n * 56 + 18}H900`} key={n} />)}</g>
    {[52, 130, 208].map((y, n) => <Ship colour={OURS} k={n === 1 ? 1.15 : 0.9} key={y} x={130 + (n === 1 ? 24 : 0)} y={y} />)}
    <path d="M200 40 C330 8 520 6 690 24" fill="none" stroke={OURS} strokeDasharray="8 6" strokeWidth="1.8" style={forever(still, "battleLinesMarch", 900)} />
    {[330, 400, 470].map((x, n) => <path d={DART} fill={OURS} key={x} transform={`translate(${x} ${[19.5, 14.5, 11.5][n]}) rotate(${[-6, -3, -1][n]}) scale(1.5)`} />)}
    <path d="M704 25 l-13 -7 l2 7 l-3 6 Z" fill={OURS} />
    {[46, 222].map((y) => <Ship colour={THEIRS} k={0.85} key={y} way={-1} x={810} y={y} />)}
    {/* The one that is shot at: its shield in four sides, the one towards his line broken. */}
    <g transform="translate(700 134)">
      <Ship colour={THEIRS} k={1.45} way={-1} x={0} y={0} />
      <g fill={GOLD} style={forever(still, "battleLinesDark", TURN_MS)} opacity={still ? 0.12 : undefined}><path d="M74 -9 L96 -5 L74 -1 Z" /><path d="M74 1 L96 5 L74 9 Z" /></g>
      <Side colour={THEIRS} from={-45} r={112} /><Side colour={THEIRS} from={45} r={112} /><Side colour={THEIRS} from={225} r={112} />
      <Side colour={INK} from={135} r={112} style={still ? { opacity: 0 } : forever(still, "battleLinesBreak", TURN_MS)} />
    </g>
    {[[215, 127, 365, 0], [215, 137, 365, 1100], [190, 54, 560, 500], [190, 206, 560, 1500]].map(([x, y, far, late]) => <path d={`M${x} ${y}h16`} key={`${x} ${y}`} stroke={GOLD} strokeLinecap="round" strokeWidth="3" style={{ "--far": `${far}px`, ...forever(still, "battleLinesFly", 2200, late) }} />)}
    <g style={still ? undefined : forever(still, "battleLinesSays", TURN_MS)}><circle cx="782" cy="134" fill="none" r="17" stroke={GOLD} strokeWidth="1.8" /></g>
  </svg>
);

export default function BattleLines({ banner, update }) {
  const still = useStill(), narrow = useNarrow();
  return (
    <Plate surface={{ background: "#0e1619", border: "1px solid #3d5a60", borderRadius: "4px", fontFamily: "Figtree, system-ui, sans-serif", overflow: "hidden" }}>
      <Reveal delay={60}><Plot high={narrow ? 160 : 250} still={still} /></Reveal>
      <div style={{ background: GOLD, height: "3px", transformOrigin: "left", ...motion(still, "ohUpdGrow", 900, 250) }} />
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.25rem", padding: narrow ? "1rem" : "1.6rem" }}>
        <Reveal delay={220}>
          <div style={{ color: GOLD, fontSize: "0.9rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
          <div style={{ color: INK, fontSize: narrow ? "1.75rem" : "2.5rem", fontWeight: 800, letterSpacing: "-0.01em", lineHeight: 1.1, marginTop: "0.2rem" }}>{banner.title}</div>
          <div style={{ color: SOFT, fontSize: narrow ? "0.98rem" : "1.06rem", lineHeight: 1.5, marginTop: "0.55rem", maxWidth: "46rem" }}>{banner.lead}</div>
        </Reveal>
        <FeatureCards accent={GOLD} caps={false} columns="repeat(auto-fit, minmax(min(100%, 24rem), 1fr))" delay={380} sections={banner.sections ?? []} soft={SOFT} />
      </div>
    </Plate>
  );
}
