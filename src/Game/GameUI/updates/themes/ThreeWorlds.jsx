/*! Open Historia — the notice of three worlds of their own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A page for each world, in that world's few colours: one view of it as the game draws it, by day and by night, with the edge between the two going over it from side to side until he takes hold of it himself.
import React, { useEffect, useState } from "react";

import { FeatureCards, forever, Plate, Reveal, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { WORLD_FACE, WORLDS } from "./threeWorldsChrome.js";

const STAYS = 5200, GOES = 2600, TAU = Math.PI * 2;
const SEEN = { coral: "Table corals as high as houses, by day and by night", light: "Trees like balls of threads, by day and by night", works: "A row of machines waiting in their docks, by day and by night" };

// A fan of coral: every branch forks until it is thin.
const branches = (x, y, turn, long, wide, deep) => { const X = x + Math.sin(turn) * long, Y = y - Math.cos(turn) * long, own = [[x, y, X, Y, wide]]; return deep ? [...own, ...branches(X, Y, turn - 0.34 - (deep % 2) * 0.1, long * 0.78, wide * 0.68, deep - 1), ...branches(X, Y, turn + 0.3 + (deep % 3) * 0.07, long * 0.8, wide * 0.68, deep - 1)] : own; };
const FAN = [branches(70, 120, -0.1, 27, 6, 5), branches(150, 120, 0.12, 20, 5, 5)];
const cog = (r, teeth) => Array.from({ length: teeth * 4 }, (_, n) => { const a = (n / (teeth * 4)) * TAU, out = n % 4 === 1 || n % 4 === 2 ? r : r * 0.82; return `${(Math.cos(a) * out).toFixed(2)},${(Math.sin(a) * out).toFixed(2)}`; }).join(" ");
const COGS = [[62, 66, 44, 14, 1], [138, 50, 32, 10, -1]];

function Sign({ scene, still, own }) {
  return <svg aria-hidden="true" className="oh-upd-svg" viewBox="0 0 200 120" style={{ display: "block", flex: "none", height: "7.5rem", width: "12.5rem" }}>
    {scene === "coral" && FAN.map((rows, n) => <g key={n} style={{ transformBox: "view-box", transformOrigin: `${n ? 150 : 70}px 120px`, ...forever(still, "ohUpdSway", 7000 + n * 1800, n * 600, "cubic-bezier(.45,0,.55,1)") }}>{rows.map(([x1, y1, x2, y2, wide], k) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={n ? own.line : own.bright} strokeLinecap="round" strokeWidth={wide} />)}</g>)}
    {scene === "light" && <g><path d="M100 120 C101 96 98 82 100 60" fill="none" stroke={own.line} strokeWidth="5" strokeLinecap="round" />{Array.from({ length: 34 }, (_, n) => { const a = n * 2.39996, r = 50 * Math.sqrt((n + 4) / 38), x = 100 + Math.cos(a) * r, y = 54 + Math.sin(a) * r; return <g key={n}><line x1="100" y1="54" x2={x} y2={y} stroke={own.line} strokeWidth="1" /><circle cx={x} cy={y} r="2.6" fill={own.bright} style={forever(still, "ohUpdTwinkle", 3200 + (n % 7) * 500, n * 140, "cubic-bezier(.4,0,.6,1)")} /></g>; })}</g>}
    {scene === "works" && COGS.map(([x, y, r, teeth, way]) => <g key={x} transform={`translate(${x} ${y})`}><g style={{ animationDirection: way < 0 ? "reverse" : "normal", ...forever(still, "ohUpdSpin", teeth * 1500) }}><polygon points={cog(r, teeth)} fill={way > 0 ? own.line : own.bright} /><circle r={r * 0.56} fill={own.ground} /><rect x={-r * 0.6} y={-r * 0.07} width={r * 1.2} height={r * 0.14} fill={way > 0 ? own.line : own.bright} /><rect x={-r * 0.07} y={-r * 0.6} width={r * 0.14} height={r * 1.2} fill={way > 0 ? own.line : own.bright} /><circle r={r * 0.16} fill={way > 0 ? own.line : own.bright} /></g></g>)}
  </svg>;
}

function View({ scene, still, narrow, own }) {
  const [night, setNight] = useState(still ? 50 : 0), [his, setHis] = useState(false), base = import.meta.env?.BASE_URL || "/", moves = still || his ? "none" : `${GOES}ms cubic-bezier(.45,0,.55,1)`;
  useEffect(() => { if (still || his) return undefined; const timer = window.setTimeout(() => setNight(night > 50 ? 0 : 100), night > 50 ? STAYS + GOES : STAYS); return () => window.clearTimeout(timer); }, [night, still, his]);
  const fill = { height: "100%", inset: 0, objectFit: "cover", position: "absolute", width: "100%" };
  return <div>
    <div style={{ aspectRatio: narrow ? "4 / 3" : "1280 / 560", border: `1px solid ${own.line}`, borderRadius: own.radius === "999px" ? "22px" : own.radius, overflow: "hidden", position: "relative" }}>
      <img alt={SEEN[scene]} src={`${base}space-age/three-worlds/${scene}-day.webp`} style={fill} />
      <img alt="" src={`${base}space-age/three-worlds/${scene}-night.webp`} style={{ ...fill, clipPath: `inset(0 0 0 ${100 - night}%)`, transition: moves === "none" ? "none" : `clip-path ${moves}` }} />
      <div aria-hidden="true" style={{ background: own.bright, height: "100%", left: `${100 - night}%`, position: "absolute", top: 0, transition: moves === "none" ? "none" : `left ${moves}`, width: "2px" }} />
    </div>
    <label style={{ alignItems: "center", color: own.soft, display: "flex", fontSize: "0.95rem", fontWeight: 600, gap: "0.8rem", marginTop: "0.6rem" }}>
      <span>Day</span><input aria-label="From day to night" type="range" min="0" max="100" value={night} onChange={(event) => { setHis(true); setNight(Number(event.target.value)); }} style={{ accentColor: own.bright, flex: 1, minHeight: "2rem" }} /><span>Night</span>
    </label>
  </div>;
}

export default function ThreeWorlds({ banner, update }) {
  const still = useStill(), narrow = useNarrow(820), scene = WORLDS[banner.scene] ? banner.scene : "coral", own = WORLDS[scene];
  return (
    <Plate surface={{ background: own.ground, border: `1px solid ${own.line}`, borderRadius: own.radius === "999px" ? "26px" : own.radius, color: own.ink, fontFamily: WORLD_FACE }}>
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.2rem", padding: narrow ? "1.1rem 1rem" : "1.5rem 1.8rem 1.8rem" }}>
        <Reveal delay={80} style={{ alignItems: "end", display: "flex", gap: "1.5rem", justifyContent: "space-between" }}>
          <div>
            <div style={{ color: own.soft, fontSize: "0.9rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
            <div style={{ color: own.ink, fontSize: narrow ? "2rem" : "2.8rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.05, marginTop: "0.2rem" }}>{banner.title}</div>
            <div style={{ color: own.soft, fontSize: narrow ? "0.98rem" : "1.06rem", lineHeight: 1.5, marginTop: "0.5rem", maxWidth: "44rem" }}>{banner.lead}</div>
          </div>
          {!narrow && <Sign own={own} scene={scene} still={still} />}
        </Reveal>
        <Reveal delay={240} name="ohUpdFade" key={scene}><View narrow={narrow} own={own} scene={scene} still={still} /></Reveal>
        <FeatureCards accent={own.bright} caps={false} card={{ background: own.card, border: `1px solid ${own.line}`, borderRadius: own.radius === "999px" ? "18px" : own.radius, color: own.ink }} columns={narrow ? "minmax(0, 1fr)" : `repeat(${(banner.sections ?? []).length}, minmax(0, 1fr))`} delay={420} sections={banner.sections ?? []} soft={own.soft} />
      </div>
    </Plate>
  );
}
