/*! Open Historia — the scene screen update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scene screen (HazePURPLEx, 2026-12-14: "a tab where sex is done with a person without having to do it via
// advisor"): a night played on its own screen, its track from Setting the mood to Afterwards, his and her bars, her
// moves and his. Dressed as the screen's own heartbeat: across the top, a heartbeat line is drawn and flattens into the
// night's track, five stops along it; a glow travels the track, two hearts beat, and stars come and go behind. Each
// stop is a button: touched, the track fills up to it. With Reduce motion everything keeps still, and the stops still
// fill the track.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { NIGHT_AMBER, NIGHT_CREAM, NIGHT_INK, NIGHT_PANEL, NIGHT_ROSE, NIGHT_SANS, NIGHT_SKY } from "./nightTrackChrome.js";

const CREAM_SOFT = "rgba(253,242,244,0.74)";
const STOP_NAMES = ["Setting the mood", "Getting close", "Together", "The peak", "Afterwards"];
// The stars behind (x, y in the 400 by 150 box, size, beat).
const STARS = [[22, 18, 1.2, 2600], [70, 34, 0.9, 3200], [118, 14, 1.4, 2300], [166, 40, 1.0, 3500], [214, 20, 1.3, 2800], [262, 30, 0.9, 3000], [310, 12, 1.5, 2500], [356, 36, 1.1, 3300], [388, 16, 0.9, 2900]];
// The heartbeat, drawn in from the left: flat, a beat, flat, a beat, and then the track.
const PULSE = "M0 74 H40 L52 74 L60 52 L70 98 L80 60 L88 74 H150 L160 74 L168 54 L178 96 L188 62 L196 74 H400";

const Heart = ({ x, y, colour, beat, still }) => (
  <g className="oh-upd-svg" style={still ? {} : forever(still, "ohUpdPulse", beat, 0, "cubic-bezier(0.45, 0, 0.55, 1)")} transform={`translate(${x} ${y})`}>
    <path d="M0 8 C-9 2 -9 -6 -4 -7 C-2 -8 0 -6 0 -4 C0 -6 2 -8 4 -7 C9 -6 9 2 0 8 Z" fill={colour} />
  </g>
);

const NightTrack = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  const [at, setAt] = useState(2);
  return (
    <Plate surface={{ background: NIGHT_INK, border: "1px solid rgba(251,113,133,0.35)", borderRadius: "16px" }}>
      <Brackets colour={NIGHT_ROSE} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={150} style={{ background: NIGHT_PANEL, borderBottom: "1px solid rgba(251,191,36,0.25)", overflow: "hidden", position: "relative" }}>
        <svg aria-hidden="true" className="oh-upd-svg" style={{ display: "block", width: "100%", height: narrow ? "9.5rem" : "clamp(10rem, 22vw, 13rem)" }} viewBox="0 0 400 150" preserveAspectRatio="xMidYMid meet">
          {STARS.map(([x, y, r, beat]) => (
            <circle cx={x} cy={y} fill={NIGHT_CREAM} key={`${x}-${y}`} r={r} style={still ? { opacity: 0.55 } : forever(still, "ohUpdTwinkle", beat, -beat * (x / 400), "cubic-bezier(0.45, 0, 0.55, 1)")} />
          ))}
          <path d={PULSE} fill="none" stroke="rgba(251,113,133,0.22)" strokeWidth="2" />
          <path d={PULSE} fill="none" stroke={NIGHT_ROSE} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" style={{ "--oh-upd-length": 620, strokeDasharray: 620, ...(still ? {} : motion(still, "ohUpdDraw", 2200, 200, "cubic-bezier(0.3, 0, 0.2, 1)")) }} />
          <Heart x={110} y={102} colour={NIGHT_SKY} beat={1100} still={still} />
          <Heart x={290} y={102} colour={NIGHT_ROSE} beat={760} still={still} />
        </svg>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", left: 0, position: "absolute", right: 0, bottom: narrow ? "0.15rem" : "0.35rem" }}>
          {/* The track behind the stops: from the first stop's middle to the last's, filled up to the one touched. */}
          <div aria-hidden="true" style={{ background: "rgba(251,191,36,0.2)", height: "4px", left: "10%", position: "absolute", right: "10%", top: "calc(0.2rem + 6px)" }}>
            <div style={{ background: NIGHT_AMBER, height: "4px", transition: still ? "none" : "width 0.5s ease-out", width: `${at * 25}%` }} />
            {!still && <div style={{ background: NIGHT_AMBER, borderRadius: "50%", height: "10px", left: 0, opacity: 0.7, position: "absolute", top: "-3px", width: "10px", "--oh-upd-from": "0px", "--oh-upd-to": "0px", ...forever(still, "ohUpdPulse", 1400, 0, "cubic-bezier(0.45, 0, 0.55, 1)"), marginLeft: `calc(${at * 25}% - 5px)` }} />}
          </div>
          {STOP_NAMES.map((name, index) => (
            <button
              aria-label={`Fill the track to ${name}`}
              aria-pressed={index === at}
              className="oh-tap"
              key={name}
              onClick={() => setAt(index)}
              style={{ alignItems: "center", background: "none", border: "none", position: "relative", zIndex: 1, color: index <= at ? NIGHT_CREAM : "rgba(253,242,244,0.45)", cursor: "pointer", display: "flex", flexDirection: "column", fontFamily: NIGHT_SANS, fontSize: narrow ? "0.58rem" : "0.72rem", fontWeight: index === at ? 800 : 500, gap: "0.2rem", padding: "0.2rem 0", touchAction: "manipulation" }}
              type="button"
            >
              <span aria-hidden="true" style={{ background: index < at ? NIGHT_AMBER : index === at ? NIGHT_INK : NIGHT_PANEL, border: `2px solid ${index <= at ? NIGHT_AMBER : "#475569"}`, borderRadius: "50%", boxSizing: "border-box", height: "16px", width: "16px", ...(index === at && !still ? forever(still, "ohUpdPulse", 1600, 0, "cubic-bezier(0.45, 0, 0.55, 1)") : {}) }} />
              {name}
            </button>
          ))}
        </div>
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={300}>
          <div style={{ color: NIGHT_AMBER, fontFamily: NIGHT_SANS, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: NIGHT_CREAM, fontFamily: NIGHT_SANS, fontSize: narrow ? "2rem" : "clamp(2.2rem, 5.5vw, 3.1rem)", fontWeight: 900, lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: NIGHT_ROSE, fontFamily: NIGHT_SANS, fontSize: "1.02rem", fontWeight: 600, marginTop: "0.3rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={420}>
            <p style={{ color: CREAM_SOFT, fontFamily: NIGHT_SANS, fontSize: "0.98rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
          </Reveal>
        )}
        <Rule colour={NIGHT_AMBER}>
          <span style={{ color: NIGHT_ROSE, display: "inline-flex" }}>{ICONS.heart(18)}</span>
        </Rule>
        <FeatureCards
          accent={NIGHT_AMBER}
          caps={false}
          card={{ background: "rgba(253,242,244,0.04)", border: "1px solid rgba(251,113,133,0.24)", borderRadius: "12px" }}
          delay={520}
          font={NIGHT_SANS}
          sections={banner.sections ?? []}
          soft={CREAM_SOFT}
        />
      </div>
    </Plate>
  );
};

export default NightTrack;
