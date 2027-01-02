/*! Open Historia — the notice of rivals in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The edge of the Moon with the flags of everybody who got there, going up one after another, and three warships that come in over them. All of it stands still under Reduce motion.
import React from "react";
import { FeatureCards, Plate, Reveal, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { FLAG_INK, FLAG_LINE, FLAG_PANEL, FLAG_RED, FLAG_SKY, FLAG_SOFT } from "./rivalFlagsChrome.js";

const MOVES = `@keyframes ohRivalUp { from { transform: translateY(70px); } to { transform: none; } }
@keyframes ohRivalIn { from { transform: translate(330px, -70px); } to { transform: none; } }
@keyframes ohRivalBurn { 50% { transform: scaleX(.55); } }
@keyframes ohRivalWave { 50% { transform: skewY(5deg) scaleX(.94); } }`;
// Where the edge of the Moon is at x: one big circle, its top at 215.
const edge = (x) => 215 + 1500 - Math.sqrt(1500 ** 2 - (x - 580) ** 2);
const FLAGS = [[130, "#c9a24b", 62], [285, "#4f8fb8", 74], [430, FLAG_RED, 92], [585, "#e8e4da", 70], [725, "#6d9a62", 66]];
const STARS = Array.from({ length: 70 }, (_, n) => [(n * 397) % 1160, (n * 151) % 205, n % 9 ? 1.1 : 2]);
const HOLES = [[235, 300, 40, 9], [350, 262, 30, 7], [520, 305, 64, 14], [770, 268, 38, 8], [960, 300, 52, 12]];

const Ship = ({ x, y, size, still, delay }) => <g transform={`translate(${x} ${y}) scale(${size})`}>
  <g style={still ? undefined : { animation: `ohRivalIn 2.6s cubic-bezier(.1,.7,.2,1) ${delay}ms both` }}>
    <path d="M112 -5h46l-9 5 9 5h-46z" fill="#f2c27a" style={still ? undefined : { animation: "ohRivalBurn .5s ease-in-out infinite", transformOrigin: "112px 0" }} />
    <path d="M0 0L34 -11H92L112 -17V17L92 11H34Z" fill="#8c969e" /><path d="M0 0L34 0H112V17L92 11H34Z" fill="#626c74" />
    <path d="M48 -11L60 -22H82V-11Z" fill="#a7b0b6" /><path d="M20 -2H72V2H20Z" fill={FLAG_RED} /><path d="M52 11V17H24V14H46V11Z" fill="#4a535a" />
  </g>
</g>;

function Edge({ still, narrow }) {
  return <svg aria-hidden="true" viewBox={narrow ? "300 0 620 330" : "0 0 1160 330"} style={{ background: FLAG_SKY, display: "block", overflow: "hidden", width: "100%" }}>
    <style>{MOVES}</style>
    {STARS.map(([x, y, r], n) => <circle key={n} cx={x} cy={y} r={r} fill={n % 5 ? "#dfe5ea" : "#f0cf9a"} opacity={n % 3 ? 0.55 : 0.95} />)}
    {FLAGS.map(([x, colour, high], n) => <g key={x} transform={`translate(${x} ${edge(x) + 4})`}><g style={still ? undefined : { animation: `ohRivalUp .7s cubic-bezier(.2,.8,.3,1) ${500 + n * 260}ms both` }}>
      <path d={`M0 0V${-high}`} stroke="#d7dadb" strokeWidth="3" />
      <path d={`M1.5 ${-high}H${high * 0.72}V${-high * 0.56}H1.5Z`} fill={colour} style={still ? undefined : { animation: `ohRivalWave ${3.4 + n * 0.3}s ease-in-out infinite`, transformOrigin: `0 ${-high}px` }} />
    </g></g>)}
    <circle cx="580" cy="1715" r="1500" fill="#a9a8a3" /><circle cx="600" cy="1735" r="1500" fill="#8f8e8a" />
    {HOLES.map(([x, y, rx, ry]) => <g key={x}><ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#767571" /><ellipse cx={x + 3} cy={y + 3} rx={rx * 0.86} ry={ry * 0.7} fill="#84837e" /></g>)}
    <Ship x={790} y={52} size={1.25} still={still} delay={1700} /><Ship x={690} y={112} size={0.8} still={still} delay={2000} /><Ship x={940} y={122} size={0.7} still={still} delay={2200} />
  </svg>;
}

export default function RivalFlags({ banner, update }) {
  const still = useStill(), narrow = useNarrow(820), pad = narrow ? "1.1rem 1rem" : "1.5rem 1.8rem 1.8rem";
  return (
    <Plate surface={{ background: FLAG_SKY, border: `1px solid ${FLAG_LINE}`, borderRadius: "6px", fontFamily: "Figtree, system-ui, sans-serif" }}>
      <Reveal delay={60} name="ohUpdFade"><Edge narrow={narrow} still={still} /></Reveal>
      <div style={{ borderTop: `4px solid ${FLAG_RED}`, display: "grid", gap: narrow ? "1rem" : "1.25rem", padding: pad }}>
        <Reveal delay={160}>
          <div style={{ color: FLAG_RED, fontSize: "0.9rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
          <div style={{ color: FLAG_INK, fontSize: narrow ? "2rem" : "2.8rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.05, marginTop: "0.2rem" }}>{banner.title}</div>
          <div style={{ color: FLAG_SOFT, fontSize: narrow ? "0.98rem" : "1.05rem", lineHeight: 1.5, marginTop: "0.5rem", maxWidth: "46rem" }}>{banner.lead}</div>
        </Reveal>
        <FeatureCards accent={FLAG_RED} caps={false} card={{ background: FLAG_PANEL, border: `1px solid ${FLAG_LINE}`, borderRadius: "4px" }} columns={narrow ? "minmax(0, 1fr)" : `repeat(${(banner.sections ?? []).length}, minmax(0, 1fr))`} delay={420} sections={banner.sections ?? []} soft={FLAG_SOFT} />
      </div>
    </Plate>
  );
}
