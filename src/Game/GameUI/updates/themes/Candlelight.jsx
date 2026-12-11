/*! Open Historia — the Bedroom update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Bedroom grown up (HazePURPLEx, 2026-12-11: "THAT LOOKS AMAZING DO IT ALL"): his stamina stage counted by the
// game, a summary, his body in its own place, and each woman's card with their nights and her own limits. Dressed as a
// room at night: across the top an arched window with a crescent moon and stars that twinkle, silk drawn back on
// either side and swaying, petals drifting down, and two candles whose flames flicker. Each candle is a button:
// touched, it is snuffed, and touched again it is lit. With Reduce motion everything keeps still and the candles still
// light and go out.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { CANDLE_CREAM, CANDLE_GOLD, CANDLE_NIGHT, CANDLE_ROSE, CANDLE_SERIF, CANDLE_WINE } from "./candlelightChrome.js";

const CREAM_SOFT = "rgba(246,231,218,0.74)";
const ROOM = "#1c0e14";

// The stars in the window (x, y in its 200 by 160 box, size, beat).
const STARS = [
  [38, 34, 1.6, 2600], [62, 22, 1.1, 3100], [88, 46, 1.4, 2200], [120, 28, 1.2, 3400], [146, 52, 1.7, 2800],
  [160, 20, 1.0, 3600], [52, 70, 1.0, 3000], [132, 82, 1.3, 2500], [74, 98, 0.9, 3300], [152, 110, 1.1, 2900],
];
// The petals drifting down (per cent across, delay, pace, how far, tilt).
const PETALS = [[14, 0, 7200, 150, -12], [27, 2600, 8400, 170, 10], [41, 5200, 7600, 140, -6], [63, 1300, 8000, 165, 14], [76, 3900, 7000, 150, -10], [88, 6100, 8800, 175, 8]];

// The window: an arch of night with its moon and stars.
const Window = ({ still }) => (
  <svg aria-hidden="true" className="oh-upd-svg" style={{ height: "100%", left: "50%", position: "absolute", top: 0, transform: "translateX(-50%)", width: "auto" }} viewBox="0 0 200 160">
    <path d="M30 160 V70 A70 70 0 0 1 170 70 V160 Z" fill="#0c1220" stroke={CANDLE_GOLD} strokeOpacity="0.35" strokeWidth="1.5" />
    <path d="M100 4 V160 M30 96 H170" stroke={CANDLE_GOLD} strokeOpacity="0.22" strokeWidth="1.2" />
    {STARS.map(([x, y, r, beat]) => (
      <circle cx={x} cy={y} fill={CANDLE_CREAM} key={`${x}-${y}`} r={r} style={still ? { opacity: 0.6 } : forever(still, "ohUpdTwinkle", beat, -beat * (x / 200), "cubic-bezier(0.45, 0, 0.55, 1)")} />
    ))}
    <path d="M134 40 A18 18 0 1 1 116 62 A14 14 0 1 0 134 40 Z" fill={CANDLE_CREAM} opacity="0.92" />
  </svg>
);

// A curtain drawn back to one side, swaying a little from its top.
const Curtain = ({ side, still }) => (
  <svg
    aria-hidden="true"
    style={{ height: "100%", position: "absolute", top: 0, width: "24%", [side]: 0, transformOrigin: side === "left" ? "0 0" : "100% 0", ...(still ? {} : forever(still, "ohUpdSway", side === "left" ? 7400 : 8200, side === "left" ? 0 : -2600, "cubic-bezier(0.45, 0, 0.55, 1)")) }}
    preserveAspectRatio="none"
    viewBox="0 0 100 200"
  >
    <path d={side === "left" ? "M0 0 H100 C70 60 40 120 58 200 H0 Z" : "M100 0 H0 C30 60 60 120 42 200 H100 Z"} fill={CANDLE_WINE} />
    <path d={side === "left" ? "M30 0 C26 70 18 130 24 200 M62 0 C52 60 34 130 42 200" : "M70 0 C74 70 82 130 76 200 M38 0 C48 60 66 130 58 200"} fill="none" stroke={CANDLE_ROSE} strokeOpacity="0.28" strokeWidth="1.4" />
  </svg>
);

// A candle on its sill: a button that snuffs it and lights it again.
const Candle = ({ left, height, still, narrow }) => {
  const [lit, setLit] = useState(true);
  const scale = narrow ? 0.72 : 1;
  const tall = Math.round(height * scale);
  const wide = Math.round(26 * scale);
  return (
    <button
      aria-label={lit ? "Snuff the candle" : "Light the candle"}
      className="oh-tap"
      onClick={() => setLit((on) => !on)}
      style={{ background: "none", border: "none", bottom: 0, cursor: "pointer", left: `${left}%`, padding: 0, position: "absolute", touchAction: "manipulation", transform: "translateX(-50%)" }}
      type="button"
    >
      <svg aria-hidden="true" height={tall + Math.round(46 * scale)} style={{ display: "block", overflow: "visible" }} viewBox={`0 0 40 ${height + 46}`} width={wide + 14}>
        {lit && <circle cx="20" cy="22" fill={CANDLE_GOLD} fillOpacity="0.16" r="20" style={still ? null : forever(still, "ohUpdPulse", 2400, 0, "cubic-bezier(0.45, 0, 0.55, 1)")} />}
        {lit ? (
          <g style={{ transformOrigin: "20px 40px", ...(still ? {} : forever(still, "ohUpdSway", 900 + height * 4, -height * 7, "cubic-bezier(0.45, 0, 0.55, 1)")) }}>
            <path d="M20 8 C26 20 27 30 20 40 C13 30 14 20 20 8 Z" fill={CANDLE_GOLD} />
            <path d="M20 22 C23 28 23 34 20 39 C17 34 17 28 20 22 Z" fill={CANDLE_CREAM} />
          </g>
        ) : (
          <path d="M20 38 C17 30 23 26 19 18 C17 14 21 10 19 6" fill="none" opacity="0.5" stroke={CANDLE_CREAM} strokeLinecap="round" strokeWidth="1.4" style={motion(still, "ohUpdFade", 600)} />
        )}
        <path d="M20 40 V46" stroke="#3b2a22" strokeWidth="1.6" />
        <rect fill={CANDLE_CREAM} height={height} rx="3" width="22" x="9" y="46" />
        <path d={`M9 52 C13 56 15 52 18 58 C20 62 23 54 31 56`} fill="none" stroke="#e8d2bd" strokeWidth="2" />
      </svg>
    </button>
  );
};

const Candlelight = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: CANDLE_NIGHT, border: "1px solid rgba(226,85,122,0.35)", borderRadius: "16px" }}>
      <Brackets colour={CANDLE_ROSE} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={150} style={{ background: ROOM, borderBottom: "1px solid rgba(242,179,91,0.25)", height: narrow ? "11rem" : "clamp(12rem, 26vw, 16rem)", overflow: "hidden", position: "relative" }}>
        <Window still={still} />
        <Curtain side="left" still={still} />
        <Curtain side="right" still={still} />
        {!still && PETALS.map(([x, delay, pace, fall, tilt]) => (
          <svg aria-hidden="true" height="14" key={x} style={{ left: `${x}%`, position: "absolute", top: "-6px", "--oh-upd-fall": `${narrow ? fall * 0.7 : fall}px`, ...forever(still, "ohUpdFall", pace, delay, "linear") }} viewBox="0 0 12 14" width="12">
            <path d="M6 1 C11 4 11 10 6 13 C1 10 1 4 6 1 Z" fill={CANDLE_ROSE} opacity="0.85" transform={`rotate(${tilt} 6 7)`} />
          </svg>
        ))}
        <div aria-hidden="true" style={{ background: "#2b1610", bottom: 0, height: narrow ? "1.1rem" : "1.4rem", left: 0, position: "absolute", right: 0 }} />
        <Candle height={64} left={narrow ? 14 : 18} narrow={narrow} still={still} />
        <Candle height={44} left={narrow ? 25 : 26} narrow={narrow} still={still} />
        <Candle height={52} left={narrow ? 82 : 78} narrow={narrow} still={still} />
        <div style={{ bottom: narrow ? "1.35rem" : "1.7rem", color: CREAM_SOFT, fontFamily: CANDLE_SERIF, fontSize: "0.78rem", fontStyle: "italic", pointerEvents: "none", position: "absolute", ...(narrow ? { left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap" } : { right: "0.9rem" }) }}>Touch a candle</div>
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={300}>
          <div style={{ color: CANDLE_GOLD, fontFamily: CANDLE_SERIF, fontSize: "0.78rem", fontVariant: "small-caps", letterSpacing: "0.16em" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: CANDLE_CREAM, fontFamily: CANDLE_SERIF, fontSize: narrow ? "2.2rem" : "clamp(2.4rem, 6vw, 3.4rem)", fontStyle: "italic", lineHeight: 1.05, marginTop: "0.2rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: CANDLE_ROSE, fontFamily: CANDLE_SERIF, fontSize: "1.05rem", fontStyle: "italic", marginTop: "0.2rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={420}>
            <p style={{ color: CREAM_SOFT, fontFamily: CANDLE_SERIF, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
          </Reveal>
        )}
        <Rule colour={CANDLE_GOLD}>
          <span style={{ color: CANDLE_ROSE, display: "inline-flex" }}>{ICONS.heart(18)}</span>
        </Rule>
        <FeatureCards
          accent={CANDLE_GOLD}
          caps={false}
          card={{ background: "rgba(246,231,218,0.04)", border: "1px solid rgba(226,85,122,0.22)", borderRadius: "12px" }}
          delay={520}
          font={CANDLE_SERIF}
          sections={banner.sections ?? []}
          soft={CREAM_SOFT}
        />
      </div>
    </Plate>
  );
};

export default Candlelight;
