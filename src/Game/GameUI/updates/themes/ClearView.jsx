/*! Open Historia — the notice of the clear view © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The change itself, in one picture: a planet behind the old boxes; they go, one after another, and one small card comes beside it. Flat shapes; still, it is how it ends.
import React from "react";

import { FeatureCards, Plate, Reveal, noticeDate, useNarrow, useStill } from "../updateKit.jsx";

const INK = "#f4f1ea", SOFT = "#c5cad0", NIGHT = "#07090c", CARD = "#0d1117", GOLD = "#f0b63d", RUST = "#b5562f", DARK = "#6e2f1b", ICE = "#e9e4dc";
// Where the old ones stood: [x, y, wide, high].
const BOXES = [[14, 12, 150, 26], [640, 12, 146, 30], [14, 252, 300, 34], [600, 258, 186, 26], [520, 56, 266, 186], [14, 52, 60, 186]];
const STARS = Array.from({ length: 70 }, (_, n) => { const at = (k) => { const v = Math.sin(n * 91.7 + k) * 43758.5453; return v - Math.floor(v); }; return [at(1) * 800, at(2) * 300, 0.5 + at(3)]; });
const STYLE = `
@keyframes oh-clear-goes { from { opacity: 1; } to { opacity: 0; transform: translateY(-10px); } }
@keyframes oh-clear-comes { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; } }
@keyframes oh-clear-line { from { stroke-dashoffset: 60; } to { stroke-dashoffset: 0; } }
@keyframes oh-clear-turns { from { transform: translateX(0); } to { transform: translateX(-44px); } }
.oh-clear-turning { animation: oh-clear-turns 26s linear infinite alternate; }
`;
const once = (name, ms, delay) => ({ animation: `${name} ${ms}ms cubic-bezier(.3,.7,.3,1) ${delay}ms both` });

function Picture({ still, high }) {
  return <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ background: NIGHT, display: "block", height: high, width: "100%" }}>
    <style>{STYLE}</style>
    <defs><clipPath id="oh-clear-disc"><circle cx="360" cy="150" r="104" /></clipPath></defs>
    {STARS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={INK} opacity={0.25 + r * 0.3} />)}
    <circle cx="360" cy="150" r="104" fill={RUST} />
    <g clipPath="url(#oh-clear-disc)">
      <g className={still ? undefined : "oh-clear-turning"}>
        <path d="M250 120q40-24 84-8t70 2q30-14 60 6t70 2v26q-50 14-92 0t-80 10q-54 16-112-6z" fill={DARK} opacity=".55" />
        <path d="M270 204q50-16 96 2t120-8v18q-64 16-110 4t-106 4z" fill={DARK} opacity=".45" />
      </g>
      <path d="M300 62q60-22 120 0l-8 12q-20-6-34 2t-34-2q-20 2-44-12z" fill={ICE} />
      <path d="M412 40a120 120 0 0 1 0 220a150 150 0 0 0 0-220z" fill={NIGHT} opacity=".6" />
    </g>
    {!still && BOXES.map(([x, y, wide, tall], n) => <g key={x + y} style={once("oh-clear-goes", 700, 900 + n * 260)}>
      <rect x={x} y={y} width={wide} height={tall} rx="8" fill="#11161c" stroke="#3a424b" />
      {Array.from({ length: Math.max(1, Math.floor(tall / 24)) }, (_, k) => <rect key={k} x={x + 10} y={y + 11 + k * 22} width={(wide - 20) * (k % 2 ? 0.7 : 0.9)} height="5" rx="2.5" fill="#59626c" />)}
    </g>)}
    <path d="M462 134H506" stroke={INK} strokeWidth="1.2" strokeDasharray="60" style={still ? undefined : once("oh-clear-line", 500, 2700)} />
    <g style={still ? undefined : once("oh-clear-comes", 500, 2950)}>
      <rect x="506" y="106" width="172" height="92" rx="8" fill={CARD} />
      <rect x="518" y="119" width="58" height="9" rx="4" fill={INK} /><rect x="518" y="136" width="92" height="5" rx="2.5" fill="#8fe0a2" />
      <rect x="518" y="152" width="32" height="34" rx="5" fill="#ffffff" />
      {[560, 598, 636].map((x) => <circle key={x} cx={x + 12} cy="169" r="7" fill="none" stroke={SOFT} strokeWidth="1.6" />)}
    </g>
    <g style={still ? undefined : once("oh-clear-comes", 500, 3300)}>
      <circle cx="36" cy="240" r="14" fill="#1a2028" /><path d="M30 235h12M30 240h12M30 245h12" stroke={INK} strokeWidth="1.6" /><circle cx="47" cy="229" r="4" fill={GOLD} />
    </g>
  </svg>;
}

export default function ClearView({ banner, update }) {
  const still = useStill(), narrow = useNarrow();
  return <Plate surface={{ background: CARD }}>
    <Picture still={still} high={narrow ? 170 : 250} />
    <div style={{ padding: narrow ? "1.1rem" : "1.5rem 2rem 1.8rem" }}>
      <Reveal delay={150}>
        <div style={{ color: GOLD, fontSize: "0.85rem", fontWeight: 600 }}>{noticeDate(update.date)}</div>
        <div style={{ color: INK, fontSize: narrow ? "1.7rem" : "2.2rem", fontWeight: 700, lineHeight: 1.15 }}>{banner.title}</div>
        <p style={{ color: SOFT, fontSize: "1.05rem", lineHeight: 1.5, margin: "0.5rem 0 1.1rem", maxWidth: "46rem" }}>{banner.lead}</p>
      </Reveal>
      <FeatureCards accent={GOLD} delay={400} sections={banner.sections ?? []} />
    </div>
  </Plate>;
}
