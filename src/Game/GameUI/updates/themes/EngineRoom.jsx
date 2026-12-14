/*! Open Historia — the ventures-that-run-themselves update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Why do we have to work on stuff to even to work" and "we have a quatum AI that should be uselful" (HazePURPLEx,
// 2026-12-14): ventures that grow by themselves, make money every way, keep staff, belong to companies with their own
// accounts, and can be handed to JAX. Dressed as an engine room: brass gears turning, a chart of a venture's audience
// climbing bar by bar, and a switch that hands the café over, its last week's report changing with it. With Reduce
// motion the gears keep still and the bars simply stand.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { ENGINE_BRASS, ENGINE_CHALK, ENGINE_COPPER, ENGINE_GREEN, ENGINE_MONO, ENGINE_PLATE, ENGINE_SANS, ENGINE_STEEL } from "./engineRoomChrome.js";

const CHALK_SOFT = "rgba(233,236,230,0.74)";
// A gear's outline: `teeth` square teeth round a wheel of radius `r`, as one shape.
const gearPoints = (r, teeth) => {
  const points = [];
  const step = (Math.PI * 2) / teeth;
  for (let index = 0; index < teeth; index += 1) {
    const at = index * step;
    for (const [angle, radius] of [[at, r], [at + step * 0.12, r * 1.25], [at + step * 0.45, r * 1.25], [at + step * 0.57, r]]) {
      points.push(`${(Math.cos(angle) * radius).toFixed(2)},${(Math.sin(angle) * radius).toFixed(2)}`);
    }
  }
  return points.join(" ");
};
// A gear: a ring of teeth round a hub, `teeth` of them.
const Gear = ({ cx, cy, r, teeth, fill, spin, still, reverse = false }) => (
  <g transform={`translate(${cx} ${cy})`}>
    <g style={{ transformBox: "fill-box", transformOrigin: "50% 50%", ...forever(still, "ohUpdSpin", spin), ...(reverse && !still ? { animationDirection: "reverse" } : {}) }}>
      <polygon points={gearPoints(r, teeth)} fill={fill} />
      <circle r={r * 0.35} fill={ENGINE_STEEL} />
    </g>
  </g>
);
// A venture's audience over twelve skips, bar by bar.
const BARS = [4, 7, 11, 16, 22, 29, 37, 46, 56, 67, 79, 92];
// The café's last week, run by him and run by JAX.
const WEEKS = Object.freeze({
  you: { label: "You run it", lines: ["Orders served: 50 of 214", "Lost for want of staff: 164", "Nothing shipped, no promo"] },
  jax: { label: "JAX runs it", lines: ["JAX: hired 2, shipped an update", "Orders served: 214 of 250", "Marketing £60 a week"] },
});

const EngineRoom = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  const [who, setWho] = useState("jax");
  const week = WEEKS[who];
  return (
    <Plate surface={{ background: ENGINE_STEEL, border: "1px solid rgba(212,167,44,0.32)", borderRadius: "14px" }}>
      <Brackets colour={ENGINE_BRASS} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={120} style={{ background: ENGINE_PLATE, borderBottom: "1px solid rgba(212,167,44,0.25)", overflow: "hidden" }}>
        <svg aria-hidden="true" className="oh-upd-svg" style={{ display: "block", width: "100%", height: narrow ? "6.5rem" : "8rem" }} viewBox="0 0 400 110" preserveAspectRatio="xMidYMid meet">
          {/* Copper pipes along the wall. */}
          <rect x="0" y="14" width="400" height="5" fill={ENGINE_COPPER} />
          <rect x="0" y="96" width="400" height="5" fill={ENGINE_COPPER} />
          {[60, 180, 330].map((x) => <rect key={x} x={x} y="11" width="9" height="11" fill={ENGINE_COPPER} />)}
          {/* The gears that turn it. */}
          <Gear cx={52} cy={58} r={22} teeth={10} fill={ENGINE_BRASS} spin={9000} still={still} />
          <Gear cx={92} cy={40} r={13} teeth={8} fill={ENGINE_COPPER} spin={5400} still={still} reverse />
          {/* Its audience, rising skip by skip. */}
          {BARS.map((height, index) => (
            <rect key={index} x={140 + index * 19} y={92 - height * 0.72} width="12" height={height * 0.72} fill={index === BARS.length - 1 ? ENGINE_GREEN : "rgba(95,211,161,0.55)"}
              style={{ transformBox: "fill-box", transformOrigin: "50% 100%", ...motion(still, "ohUpdRise", 500, 300 + index * 70) }} />
          ))}
          <rect x="134" y="92" width="236" height="2" fill="rgba(233,236,230,0.4)" />
          <circle cx="363" cy="28" r="4" fill={ENGINE_GREEN} style={forever(still, "ohUpdPulse", 1800)} />
        </svg>
      </Reveal>
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.6rem", gridTemplateColumns: narrow ? "1fr" : "minmax(0, 1.15fr) minmax(0, 1fr)", padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <div>
          <Reveal delay={260}>
            <div style={{ color: ENGINE_BRASS, fontFamily: ENGINE_SANS, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" }}>
              Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
            </div>
            <div style={{ color: ENGINE_CHALK, fontFamily: ENGINE_SANS, fontSize: narrow ? "1.9rem" : "clamp(2.1rem, 5vw, 2.9rem)", fontWeight: 800, lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: ENGINE_GREEN, fontFamily: ENGINE_SANS, fontSize: "1.02rem", fontWeight: 600, marginTop: "0.3rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && (
            <Reveal delay={380}>
              <p style={{ color: CHALK_SOFT, fontFamily: ENGINE_SANS, fontSize: "0.98rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
            </Reveal>
          )}
        </div>
        <Reveal delay={480}>
          <div style={{ background: ENGINE_PLATE, border: `1px solid ${ENGINE_BRASS}`, borderRadius: "8px", padding: "0.8rem 0.9rem" }}>
            <div style={{ color: ENGINE_BRASS, fontFamily: ENGINE_SANS, fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase" }}>The café, last week</div>
            {week.lines.map((line, index) => (
              <div key={`${who}-${index}`} style={{ color: index === 0 ? ENGINE_CHALK : CHALK_SOFT, fontFamily: ENGINE_MONO, fontSize: "0.82rem", marginTop: "0.3rem", ...motion(still, "ohUpdFade", 300, index * 90) }}>{line}</div>
            ))}
          </div>
          <div role="group" aria-label="Who runs the café" style={{ display: "flex", gap: "0.35rem", justifyContent: "center", marginTop: "0.6rem" }}>
            {Object.entries(WEEKS).map(([key, entry]) => (
              <button key={key} type="button" className="oh-tap" aria-pressed={who === key} onClick={() => setWho(key)}
                style={{ background: who === key ? ENGINE_BRASS : "transparent", border: `1px solid ${ENGINE_BRASS}`, borderRadius: "6px", color: who === key ? ENGINE_STEEL : ENGINE_BRASS, cursor: "pointer", fontFamily: ENGINE_SANS, fontSize: "0.78rem", fontWeight: 700, minHeight: "2.2rem", padding: "0 0.9rem", touchAction: "manipulation" }}>
                {entry.label}
              </button>
            ))}
          </div>
        </Reveal>
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={ENGINE_BRASS}>
          <span style={{ color: ENGINE_GREEN, display: "inline-flex" }}>{ICONS.star(18)}</span>
        </Rule>
        <FeatureCards
          accent={ENGINE_BRASS}
          caps={false}
          card={{ background: "rgba(233,236,230,0.04)", border: "1px solid rgba(95,211,161,0.22)", borderRadius: "8px" }}
          delay={560}
          font={ENGINE_SANS}
          sections={banner.sections ?? []}
          soft={CHALK_SOFT}
        />
      </div>
    </Plate>
  );
};

export default EngineRoom;
