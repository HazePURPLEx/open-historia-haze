/*! Open Historia — the her-own-turn update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one-to-one rework (docs/integration/one-to-one-rework.md): in a scene she now plays her own turn, from her own
// drive and what she likes, and both of them carry a drive from one night to the next. Dressed as an evening in: two
// hearts taking turns across the wall, his and hers, and a lamp. Below, the same evening with her drive set three ways:
// what she does with it changes. With Reduce motion the hearts and the lamp keep still.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { TURN_CORAL, TURN_GLASS, TURN_INK, TURN_LAMP, TURN_PALE, TURN_SANS, TURN_WALL } from "./herTurnChrome.js";

const PALE_SOFT = "rgba(241,245,249,0.74)";
const HEART = "M0 6 C-6 -2 -14 4 -8 11 L0 19 L8 11 C14 4 6 -2 0 6 Z";
// The same evening at home, her drive set three ways.
const EVENINGS = Object.freeze({
  high: { label: "High", line: "She reaches for him first, her familiar way, before he has his coat off." },
  medium: { label: "Medium", line: "She welcomes him in and lets him set the pace, glad he came." },
  low: { label: "Low", line: "She would rather curl up together and talk tonight, and says so." },
});

const HerTurn = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  const [drive, setDrive] = useState("high");
  const shown = EVENINGS[drive];
  return (
    <Plate surface={{ background: TURN_INK, border: "1px solid rgba(94,234,212,0.28)", borderRadius: "14px" }}>
      <Brackets colour={TURN_CORAL} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={120} style={{ background: TURN_WALL, borderBottom: "1px solid rgba(251,124,107,0.22)", overflow: "hidden" }}>
        <svg aria-hidden="true" className="oh-upd-svg" style={{ display: "block", width: "100%", height: narrow ? "6.5rem" : "8rem" }} viewBox="0 0 400 110" preserveAspectRatio="xMidYMid meet">
          {/* A lamp on a side table. */}
          <rect x="34" y="84" width="46" height="6" rx="2" fill={TURN_PALE} opacity="0.5" />
          <rect x="55" y="54" width="4" height="30" fill={TURN_PALE} opacity="0.6" />
          <path d="M40 54 L74 54 L66 30 L48 30 Z" fill={TURN_LAMP} style={forever(still, "ohUpdPulse", 3200)} />
          {/* A line between them, drawn as the turns pass. */}
          <path d="M130 62 C180 30 220 94 270 62" fill="none" stroke={TURN_LAMP} strokeWidth="2" strokeDasharray="4 6" style={{ "--oh-upd-length": 200, ...motion(still, "ohUpdDraw", 1600, 300) }} />
          {/* His heart and hers, each beating on its own turn. */}
          <g transform="translate(112 52)"><g style={{ transformBox: "fill-box", transformOrigin: "50% 50%", ...forever(still, "ohUpdPulse", 2400) }}><path d={HEART} fill={TURN_GLASS} transform="scale(1.6)" /></g></g>
          <g transform="translate(290 52)"><g style={{ transformBox: "fill-box", transformOrigin: "50% 50%", ...forever(still, "ohUpdPulse", 2400, 1200) }}><path d={HEART} fill={TURN_CORAL} transform="scale(1.6)" /></g></g>
          {/* Her move: a small spark beside her heart. */}
          {[[326, 34], [336, 48], [322, 58]].map(([x, y], index) => <circle key={index} cx={x} cy={y} r="2" fill={TURN_LAMP} style={forever(still, "ohUpdTwinkle", 2000, index * 400)} />)}
        </svg>
      </Reveal>
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.6rem", gridTemplateColumns: narrow ? "1fr" : "minmax(0, 1.15fr) minmax(0, 1fr)", padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <div>
          <Reveal delay={260}>
            <div style={{ color: TURN_GLASS, fontFamily: TURN_SANS, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" }}>
              Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
            </div>
            <div style={{ color: TURN_PALE, fontFamily: TURN_SANS, fontSize: narrow ? "1.9rem" : "clamp(2.1rem, 5vw, 2.9rem)", fontWeight: 800, lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: TURN_CORAL, fontFamily: TURN_SANS, fontSize: "1.02rem", fontWeight: 600, marginTop: "0.3rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && (
            <Reveal delay={380}>
              <p style={{ color: PALE_SOFT, fontFamily: TURN_SANS, fontSize: "0.98rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
            </Reveal>
          )}
        </div>
        <Reveal delay={480}>
          <div style={{ background: TURN_WALL, border: `1px solid ${TURN_CORAL}`, borderRadius: "10px", padding: "0.8rem 0.9rem" }}>
            <div style={{ color: TURN_GLASS, fontFamily: TURN_SANS, fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase" }}>The same evening, her drive {shown.label}</div>
            <div key={drive} style={{ color: TURN_PALE, fontFamily: TURN_SANS, fontSize: "0.9rem", lineHeight: 1.5, marginTop: "0.45rem", ...motion(still, "ohUpdFade", 300) }}>{shown.line}</div>
          </div>
          <div role="group" aria-label="Her drive" style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", justifyContent: "center", marginTop: "0.6rem" }}>
            {Object.entries(EVENINGS).map(([key, entry]) => (
              <button key={key} type="button" className="oh-tap" aria-pressed={drive === key} onClick={() => setDrive(key)}
                style={{ background: drive === key ? TURN_CORAL : "transparent", border: `1px solid ${TURN_CORAL}`, borderRadius: "999px", color: drive === key ? TURN_INK : TURN_CORAL, cursor: "pointer", fontFamily: TURN_SANS, fontSize: "0.78rem", fontWeight: 700, minHeight: "2.2rem", padding: "0 0.9rem", touchAction: "manipulation" }}>
                {entry.label}
              </button>
            ))}
          </div>
        </Reveal>
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={TURN_GLASS}>
          <span style={{ color: TURN_CORAL, display: "inline-flex" }}>{ICONS.heart(18)}</span>
        </Rule>
        <FeatureCards
          accent={TURN_CORAL}
          caps={false}
          card={{ background: "rgba(241,245,249,0.04)", border: "1px solid rgba(94,234,212,0.22)", borderRadius: "10px" }}
          delay={560}
          font={TURN_SANS}
          sections={banner.sections ?? []}
          soft={PALE_SOFT}
        />
      </div>
    </Plate>
  );
};

export default HerTurn;
