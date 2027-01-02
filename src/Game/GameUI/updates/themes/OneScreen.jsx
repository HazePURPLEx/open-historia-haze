/*! Open Historia — the notice of the one screen for Earth and space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The change in one picture: his own house, the country round it, the Earth, the Sun's worlds and the stars stand on one line, and a small ship goes up it without a break. One clock hangs over all of it. Flat shapes;
// still, the ship is among the stars and the whole line is drawn.
import React from "react";

import { FeatureCards, Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";

const INK = "#f4f1ea", SOFT = "#c5cad0", NIGHT = "#090c11", CARD = "#0d1117", GOLD = "#f0b63d", SEA = "#1c2b36", LAND = "#3f8a80", FIELD = "#c08a4a", BRICK = "#a9544f";
const WAY = "M70 236C150 236 150 214 214 206S330 176 392 156 540 128 590 104 700 62 742 46", STOPS = [[70, 236, "Home"], [392, 156, "World"], [590, 104, "Solar System"], [742, 46, "Stars"]];
const STARS = Array.from({ length: 80 }, (_, n) => { const at = (k) => { const v = Math.sin(n * 57.3 + k) * 43758.5453; return v - Math.floor(v); }; return [300 + at(1) * 500, at(2) * 250, 0.5 + at(3) * 1.1]; });
const STYLE = `
@keyframes oh-one-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes oh-one-rise { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@keyframes oh-one-comes { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; } }
@keyframes oh-one-turns { to { transform: rotate(360deg); } }
@keyframes oh-one-drifts { from { transform: translateX(0); } to { transform: translateX(-36px); } }
@keyframes oh-one-blinks { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }
`;
const EASE = "cubic-bezier(.3,.6,.3,1)";

function Picture({ still, high, narrow }) {
  const once = (name, ms, delay) => motion(still, name, ms, delay, EASE), on = (name, ms, delay = 0) => forever(still, name, ms, delay, "linear");
  return <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ background: NIGHT, display: "block", height: high, width: "100%" }}>
    <style>{STYLE}</style>
    <defs><clipPath id="oh-one-earth"><circle cx="392" cy="156" r="44" /></clipPath></defs>
    {STARS.map(([x, y, r], n) => <circle key={x} cx={x} cy={y} r={r} fill={INK} opacity={0.2 + r * 0.35} style={n % 9 ? undefined : on("oh-one-blinks", 2600 + n * 30, n * 90)} />)}
    {/* His street, on the ground all the rest stands over. */}
    <path d="M0 250Q120 232 260 254T520 276T800 300H0z" fill={SEA} /><path d="M0 262Q110 246 240 268T470 300H0z" fill={LAND} /><path d="M0 282Q90 268 190 288L210 300H0z" fill={FIELD} />
    <g><path d="M46 238v-26l24-18 24 18v26z" fill={INK} /><path d="M40 214l30-24 30 24" fill="none" stroke={BRICK} strokeWidth="6" strokeLinejoin="round" /><rect x="63" y="220" width="14" height="18" fill={BRICK} /></g>
    <g fill="#22303b"><rect x="118" y="214" width="18" height="36" /><rect x="140" y="200" width="14" height="52" /><rect x="158" y="220" width="22" height="34" /></g>
    {/* The Earth in the flat map's own colours. */}
    <g style={once("oh-one-comes", 600, 500)}><circle cx="392" cy="156" r="44" fill={SEA} /><g clipPath="url(#oh-one-earth)"><g style={still ? undefined : { ...on("oh-one-drifts", 14000), animationDirection: "alternate" }}>
      <path d="M352 126l26-8 20 10-6 18-20 4-18-8z" fill={LAND} /><path d="M398 122l34-8 30 14-10 22-30 2-20-10z" fill={BRICK} /><path d="M374 156l20 2 8 20-14 24-14-18z" fill={FIELD} /><path d="M424 166l26-4 8 16-20 14z" fill={LAND} />
    </g></g><circle cx="392" cy="156" r="44" fill="none" stroke={GOLD} strokeWidth="1.5" /></g>
    {/* The Sun and its worlds. */}
    <g style={once("oh-one-comes", 600, 1100)}><circle cx="590" cy="104" r="13" fill={GOLD} />{[[24, 4, "#9aa3ab", 7000], [36, 5.5, LAND, 11000], [50, 5, BRICK, 17000]].map(([r, size, fill, ms], n) => <g key={r} transform="translate(590 104)"><circle r={r} fill="none" stroke="#3c4650" /><circle style={{ ...on("oh-one-turns", ms), transformBox: "view-box", transformOrigin: "0 0" }} cx={r * Math.cos(n * 2.1)} cy={r * Math.sin(n * 2.1)} r={size} fill={fill} /></g>)}</g>
    <g style={once("oh-one-comes", 600, 1700)}><path d="M742 24l4 18 18 4-18 4-4 18-4-18-18-4 18-4z" fill={INK} /></g>
    {/* The one line, and his ship on it. */}
    <path d={WAY} fill="none" pathLength="1" stroke={GOLD} strokeWidth="2" strokeDasharray="1" style={once("oh-one-draw", 2600, 300)} />
    {STOPS.map(([x, y, name], n) => <g key={name} style={once("oh-one-comes", 400, 300 + n * 620)}><circle cx={x} cy={y} r="4.5" fill={NIGHT} stroke={GOLD} strokeWidth="2" />{!narrow && n > 0 && <text x={x} y={y + (n === 1 ? 64 : n === 2 ? 74 : 40)} fill={SOFT} fontSize="12" textAnchor="middle">{name}</text>}</g>)}
    {!still && <g style={{ ...on("oh-one-rise", 9000), offsetPath: `path("${WAY}")`, offsetRotate: "auto" }}><path d="M13 0L-9 -7l4 7-4 7z" fill={INK} stroke={NIGHT} strokeWidth="1.5" /></g>}
    {/* One clock over all of it. */}
    {!narrow && <g><rect x="24" y="22" width="136" height="38" rx="9" fill={CARD} stroke="#3a424b" /><circle cx="46" cy="41" r="10" fill="none" stroke={GOLD} strokeWidth="2" /><g transform="translate(46 41)"><path d="M0 0v-6" stroke={GOLD} strokeWidth="2" style={{ ...on("oh-one-turns", 6000), transformBox: "view-box", transformOrigin: "0 0" }} /></g><path d="M70 35l9 6-9 6z" fill={INK} /><path d="M94 35l8 6-8 6zM102 35l8 6-8 6z" fill={SOFT} /><path d="M128 35l9 6-9 6zM139 35v12" fill={SOFT} stroke={SOFT} strokeWidth="2" /></g>}
  </svg>;
}

export default function OneScreen({ banner, update }) {
  const still = useStill(), narrow = useNarrow();
  return <Plate surface={{ background: CARD }}>
    <Picture still={still} high={narrow ? 160 : 310} narrow={narrow} />
    <div style={{ borderTop: `2px solid ${GOLD}`, padding: narrow ? "1.1rem" : "1.5rem 2rem 1.8rem" }}>
      <Reveal delay={150}>
        <div style={{ color: GOLD, fontSize: "0.85rem", fontWeight: 600 }}>{noticeDate(update.date)}</div>
        <div style={{ color: INK, fontSize: narrow ? "1.7rem" : "2.2rem", fontWeight: 700, lineHeight: 1.15 }}>{banner.title}</div>
        <p style={{ color: SOFT, fontSize: "1.05rem", lineHeight: 1.5, margin: "0.5rem 0 1.1rem", maxWidth: "46rem" }}>{banner.lead}</p>
      </Reveal>
      <FeatureCards accent={GOLD} delay={400} sections={banner.sections ?? []} columns={narrow ? "1fr" : "repeat(2, minmax(0, 1fr))"} />
    </div>
  </Plate>;
}
