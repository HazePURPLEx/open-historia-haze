/*! Open Historia — the notice of the Liss' world: down through the clouds, and the city on the water © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two pages. "descent": his ship falls out of the night, past their ring, glowing, into the clouds. "city": shells, towers of discs and flowers of coral over the sea, whose lamps come on one after another.
import React from "react";

import { FeatureCards, Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";

const PEARL = "#f0e4d0", CORAL = "#e98b6d", TEAL = "#4fb3a5", SOFT = "#b9d8d2", W = 720, H = 260;
const hash = (n) => { const x = Math.sin(n * 91.7 + 4.3) * 43758.5453; return x - Math.floor(x); };
const KEYS = `
@keyframes ohLissUp { from { transform: translateY(0); } to { transform: translateY(-${H}px); } }
@keyframes ohLissGlow { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
@keyframes ohLissSway { 0%, 100% { transform: translate(0, 0) rotate(-1.6deg); } 50% { transform: translate(5px, 4px) rotate(1.6deg); } }
@keyframes ohLissDrift { from { transform: translateX(-60px); } to { transform: translateX(${W + 60}px); } }
@keyframes ohLissWave { 0%, 100% { transform: translateX(-9px); } 50% { transform: translateX(9px); } }
@keyframes ohLissLamp { from { opacity: 0; } to { opacity: 1; } }
`;

// One bank of cloud: round heaps in a row, as flat shapes.
const bank = (seed, y, size) => Array.from({ length: 15 }, (_, n) => { const x = (n / 14) * (W + 80) - 40, r = size * (0.6 + hash(seed + n) * 0.8); return `M${(x - r).toFixed(1)} ${y}a${r.toFixed(1)} ${(r * 0.62).toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${(r * 0.62).toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`; }).join("");
const Clouds = ({ still, seed, colour, size, rows, long }) => <g style={forever(still, "ohLissUp", long)} fill={colour}>{Array.from({ length: rows * 2 }, (_, n) => <path key={n} d={bank(seed + (n % rows) * 31, (n / rows) * H + 40, size)} />)}</g>;

function Descent({ still }) {
  return <>
    <rect width={W} height={H} fill="#081a24" />
    {Array.from({ length: 70 }, (_, n) => <circle key={n} cx={hash(n) * W} cy={hash(n + 200) * 130} r={0.5 + hash(n + 400) ** 4 * 1.3} fill="#e8f4f1" opacity={0.3 + hash(n + 600) * 0.6} />)}
    <g fill="none"><ellipse cx={W * 0.62} cy="250" rx="430" ry="196" stroke={PEARL} strokeWidth="5" opacity="0.85" /><ellipse cx={W * 0.62} cy="250" rx="430" ry="196" stroke={TEAL} strokeWidth="1.6" strokeDasharray="3 9" /></g>
    <ellipse cx={W * 0.62} cy="372" rx="560" ry="230" fill="#1d7f7c" /><ellipse cx={W * 0.62} cy="372" rx="560" ry="230" fill="none" stroke="#8fd8d0" strokeWidth="2.5" />
    {Array.from({ length: 26 }, (_, n) => <ellipse key={n} cx={190 + hash(n + 70) * 480} cy={176 + hash(n + 90) * 70} rx={8 + hash(n) * 30} ry={2 + hash(n + 5) * 4} fill={n % 3 ? "#e6f1ee" : "#2f9c8f"} opacity="0.75" />)}
    <g opacity="0.96"><Clouds still={still} seed={3} colour="#8fb3b8" size={48} rows={1} long={5200} /></g>
    <g transform={`translate(${W * 0.47} 142) rotate(27)`}><g style={forever(still, "ohLissSway", 3600, 0, "cubic-bezier(0.4, 0, 0.6, 1)")}>
      {[[-19, 250, 7, CORAL, 700], [-9, 330, 10, "#f2a877", 900], [2, 380, 12, CORAL, 1100], [12, 300, 9, "#f2a877", 800], [21, 220, 6, CORAL, 950]].map(([y, long, wide, colour, beat], n) => <path key={n} d={`M34 ${y - wide / 2}L${-long} ${y - 1}L${-long} ${y + 1}L34 ${y + wide / 2}Z`} fill={colour} opacity="0.75" style={forever(still, "ohLissGlow", beat, -n * 170, "cubic-bezier(0.4, 0, 0.6, 1)")} />)}
      <path d="M-46 -7L-58 -24L-34 -22L-8 -10L26 -8C44 -6 56 -2 62 1C56 5 44 8 26 10L-8 12L-34 24L-58 26L-46 9Z" fill="#17252c" /><path d="M-46 -7L-8 -10L26 -8C44 -6 56 -2 62 1L-50 1Z" fill="#33505a" /><path d="M18 -5C32 -5 42 -2 46 0L18 0Z" fill="#8fd8d0" /><path d="M-48 -4H-58V-1H-48ZM-48 3H-58V6H-48Z" fill="#fff1d8" />
      <g fill="none" strokeLinecap="round" style={forever(still, "ohLissGlow", 640, 0, "cubic-bezier(0.4, 0, 0.6, 1)")}><path d="M30 -30C58 -24 74 -12 76 1C74 14 58 26 30 32" stroke="#fff1d8" strokeWidth="4" /><path d="M16 -40C58 -34 84 -16 87 1C84 18 58 36 16 42" stroke={CORAL} strokeWidth="5" opacity="0.8" /></g>
    </g></g>
    <Clouds still={still} seed={11} colour="#dfeceb" size={34} rows={1} long={2600} />
  </>;
}

// A shell that stands on its foot, its ribs in darker lines; a tower of discs on one stem; a flower of coral.
const Shell = ({ x, y, s, turn = 0 }) => <g transform={`translate(${x} ${y}) scale(${s}) rotate(${turn})`}><path d="M0 0C-26 -8 -30 -52 -8 -96C-4 -104 6 -104 9 -96C30 -52 26 -8 0 0Z" fill={PEARL} /><path d="M9 -96C30 -52 26 -8 0 0C12 -24 16 -60 9 -96Z" fill="#c9b79b" />{[-16, -8, 0].map((k) => <path key={k} d={`M0 0C${k - 4} -24 ${k - 4} -66 ${k / 3} -98`} fill="none" stroke="#b59f80" strokeWidth="1.4" />)}</g>;
const Discs = ({ x, y, s }) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-2" y="-118" width="4" height="118" fill="#c9b79b" />{[0, 1, 2, 3, 4, 5].map((n) => <g key={n}><ellipse cx="0" cy={-14 - n * 18} rx={26 - n * 3.4} ry={6 - n * 0.6} fill={n % 2 ? "#8fd8d0" : PEARL} /><ellipse cx="0" cy={-11.5 - n * 18} rx={24 - n * 3.4} ry={4 - n * 0.4} fill="#2a6d6c" /></g>)}<circle cx="0" cy="-121" r="3.4" fill={CORAL} /></g>;
const Flower = ({ x, y, s }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-2 0C-3 -18 -2 -30 0 -40C2 -30 3 -18 2 0Z" fill="#c9b79b" />{[-62, -32, 0, 32, 62].map((a) => <path key={a} transform={`translate(0 -38) rotate(${a})`} d="M0 0C-8 -8 -7 -22 0 -30C7 -22 8 -8 0 0Z" fill={Math.abs(a) > 40 ? "#d5775b" : CORAL} />)}</g>;
const FAR = Array.from({ length: 26 }, (_, n) => [n * 29 + hash(n) * 14 - 8, 150 + hash(n + 9) * 5, 0.34 + hash(n + 3) * 0.32, hash(n + 12) * 14 - 7]), LAMPS = Array.from({ length: 46 }, (_, n) => [n % 23 * 31 + hash(n + 50) * 22, 118 + hash(n + 80) * 74]);

function City({ still }) {
  return <>
    <rect width={W} height={H} fill="#153f4a" /><rect y="86" width={W} height="70" fill="#1f5760" />
    <circle cx="560" cy="60" r="15" fill="#dff0f4" /><circle cx="592" cy="78" r="9" fill="#bfe8c4" />
    <path d={`M-20 128A420 210 0 0 1 ${W + 20} 96`} fill="none" stroke={PEARL} strokeWidth="4" opacity="0.7" /><path d={`M-20 128A420 210 0 0 1 ${W + 20} 96`} fill="none" stroke={TEAL} strokeWidth="1.4" strokeDasharray="2 8" />
    <g opacity="0.55">{FAR.map(([x, y, s, turn], n) => <Shell key={n} {...{ x, y, s, turn }} />)}</g>
    <rect y="150" width={W} height="110" fill="#17767a" />
    <g fill="none" stroke="#5cc4b8" strokeWidth="1.6" opacity="0.7">{[0, 1, 2, 3, 4, 5, 6].map((row) => <path key={row} style={forever(still, "ohLissWave", 4200 + row * 500, -row * 700, "cubic-bezier(0.4, 0, 0.6, 1)")} d={Array.from({ length: 13 }, (_, n) => { const x = n * 62 - 20 + (row % 2) * 30 + hash(row * 13 + n) * 18; return `M${x.toFixed(0)} ${168 + row * 13}q9 -4 18 0t18 0`; }).join("")} />)}</g>
    <Discs x="84" y="196" s="1.05" /><Shell x="146" y="190" s="1.12" turn={-5} /><Flower x="196" y="206" s="1" /><Discs x="250" y="182" s="0.8" /><Shell x="318" y="188" s="1.3" turn={4} /><Shell x="364" y="194" s="0.86" turn={12} /><Discs x="424" y="198" s="1.2" /><Flower x="476" y="192" s="0.8" /><Shell x="538" y="196" s="1.05" turn={-8} /><Discs x="604" y="188" s="0.86" /><Shell x="664" y="202" s="1.25" turn={6} /><Flower x="38" y="214" s="0.9" />
    {LAMPS.map(([x, y], n) => <circle key={n} cx={x} cy={y} r="1.7" fill="#ffd9a0" style={motion(still, "ohLissLamp", 900, 600 + hash(n + 7) * 5200)} />)}
    <g style={forever(still, "ohLissDrift", 30000, -9000)}><g transform="translate(0 228)"><path d="M-34 -4C-20 8 22 8 40 -6C24 -4 -16 -4 -34 -4Z" fill={PEARL} /><path d="M-6 -5C-4 -20 14 -22 22 -6Z" fill="#8fd8d0" /><path d="M-44 6H-90M-40 11H-74" stroke="#d6f0ec" strokeWidth="1.6" fill="none" /></g></g>
    <g style={forever(still, "ohLissDrift", 47000, -30000)}><path transform="translate(0 164) scale(0.5)" d="M-34 -4C-20 8 22 8 40 -6C24 -4 -16 -4 -34 -4Z" fill={PEARL} /></g>
  </>;
}
const SCENES = { descent: [Descent, "A ship falls glowing past the ring of the Liss into their clouds"], city: [City, "The city of the Liss at dusk: shells, towers and coral over the sea, and a boat on its way"] };

export default function TheLiss({ banner, update }) {
  const still = useStill(), narrow = useNarrow(), [Scene, said] = SCENES[banner.scene] || SCENES.descent;
  return (
    <Plate surface={{ background: "#0c2b30", border: `1px solid ${TEAL}`, borderRadius: "22px", fontFamily: "Figtree, system-ui, sans-serif" }}>
      <style>{KEYS}</style>
      <svg className="oh-upd-anim" role="img" aria-label={said} viewBox={narrow ? `${W * 0.2} 0 ${W * 0.5} ${H}` : `0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{ display: "block", height: narrow ? "11.5rem" : "17rem", width: "100%" }}><Scene still={still} /></svg>
      <div style={{ borderTop: `3px solid ${CORAL}`, display: "grid", gap: narrow ? "1rem" : "1.2rem", padding: narrow ? "1.1rem" : "1.4rem 1.7rem 1.7rem" }}>
        <Reveal delay={200}>
          <div style={{ color: CORAL, fontSize: "0.92rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
          <div style={{ color: PEARL, fontSize: narrow ? "1.7rem" : "2.4rem", fontWeight: 800, letterSpacing: "-0.01em", lineHeight: 1.1, marginTop: "0.2rem" }}>{banner.title}</div>
          <div style={{ color: SOFT, fontSize: narrow ? "1rem" : "1.08rem", lineHeight: 1.5, marginTop: "0.5rem", maxWidth: "46rem" }}>{banner.lead}</div>
        </Reveal>
        <FeatureCards accent={TEAL} soft={SOFT} caps={false} delay={360} sections={banner.sections ?? []} />
      </div>
    </Plate>
  );
}
