/*! Open Historia — the night-on-the-scene-screen update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Sex ONLY plays in the sex screen", "his bar climbs fast", "partner bands do not seem to impact at all", "more options
// where he finishes" and "appearance effect him" (HazePURPLEx, 2026-12-15): the night played on its own screen, by his
// stamina stage, her band and how attractive he finds her. Dressed as a room after dark: a window with the moon and its
// stars, a candle, and a heartbeat across the wall; and his stages to try, each with how many times a night. With Reduce
// motion the stars, the flame and the heartbeat keep still.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { NIGHT_CANDLE, NIGHT_INK, NIGHT_PALE, NIGHT_ROSE, NIGHT_SANS, NIGHT_SKY, NIGHT_WALL } from "./afterHoursChrome.js";

const PALE_SOFT = "rgba(241,245,249,0.74)";
const STARS = [[40, 30], [58, 22], [92, 34], [108, 24], [76, 46], [116, 52]];
// His stages, as Fate counts them: how many times a night at each.
const STAGES = Object.freeze({
  virgin: { label: "Virgin Phase", most: 3, line: "Very sensitive: his bar climbs fast. Up to three times a night, with a break after each." },
  awakening: { label: "Awakening", most: 4, line: "Quicker recovery and more control. Up to four times a night." },
  mastery: { label: "Mastery", most: 6, line: "Stamina keeps growing. Up to six times a night." },
});

const AfterHours = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  const [stage, setStage] = useState("virgin");
  const shown = STAGES[stage];
  return (
    <Plate surface={{ background: NIGHT_INK, border: "1px solid rgba(251,113,133,0.3)", borderRadius: "14px" }}>
      <Brackets colour={NIGHT_CANDLE} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={120} style={{ background: NIGHT_WALL, borderBottom: "1px solid rgba(251,191,36,0.22)", overflow: "hidden" }}>
        <svg aria-hidden="true" className="oh-upd-svg" style={{ display: "block", width: "100%", height: narrow ? "6.5rem" : "8rem" }} viewBox="0 0 400 110" preserveAspectRatio="xMidYMid meet">
          {/* A window on the night: the moon and its stars. */}
          <rect x="24" y="12" width="110" height="84" rx="4" fill={NIGHT_INK} stroke={NIGHT_CANDLE} strokeWidth="2" />
          <rect x="78" y="12" width="2" height="84" fill={NIGHT_CANDLE} />
          <circle cx="104" cy="70" r="11" fill={NIGHT_PALE} />
          <circle cx="109" cy="66" r="10" fill={NIGHT_INK} />
          {STARS.map(([x, y], index) => <circle key={index} cx={x} cy={y} r="1.6" fill={NIGHT_PALE} style={forever(still, "ohUpdTwinkle", 2400, index * 320)} />)}
          {/* A candle on the sill. */}
          <rect x="168" y="62" width="12" height="32" rx="2" fill={NIGHT_PALE} />
          <rect x="173" y="56" width="2" height="7" fill={NIGHT_INK} />
          <g style={{ transformBox: "fill-box", transformOrigin: "50% 100%", ...forever(still, "ohUpdSway", 1600) }}>
            <path d="M174 57 C168 48 172 42 174 36 C176 42 180 48 174 57 Z" fill={NIGHT_CANDLE} />
          </g>
          {/* A heartbeat across the wall. */}
          <polyline points="206,64 246,64 256,46 266,82 276,40 286,64 330,64 340,54 350,72 358,64 384,64" fill="none" stroke={NIGHT_ROSE} strokeWidth="2.5" strokeLinejoin="round" strokeDasharray="420" style={{ "--oh-upd-length": 420, ...motion(still, "ohUpdDraw", 1800, 300) }} />
          <circle cx="384" cy="64" r="3.5" fill={NIGHT_ROSE} style={forever(still, "ohUpdPulse", 1400)} />
        </svg>
      </Reveal>
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.6rem", gridTemplateColumns: narrow ? "1fr" : "minmax(0, 1.15fr) minmax(0, 1fr)", padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <div>
          <Reveal delay={260}>
            <div style={{ color: NIGHT_CANDLE, fontFamily: NIGHT_SANS, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" }}>
              Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
            </div>
            <div style={{ color: NIGHT_PALE, fontFamily: NIGHT_SANS, fontSize: narrow ? "1.9rem" : "clamp(2.1rem, 5vw, 2.9rem)", fontWeight: 800, lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: NIGHT_ROSE, fontFamily: NIGHT_SANS, fontSize: "1.02rem", fontWeight: 600, marginTop: "0.3rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && (
            <Reveal delay={380}>
              <p style={{ color: PALE_SOFT, fontFamily: NIGHT_SANS, fontSize: "0.98rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
            </Reveal>
          )}
        </div>
        <Reveal delay={480}>
          <div style={{ background: NIGHT_WALL, border: `1px solid ${NIGHT_ROSE}`, borderRadius: "10px", padding: "0.8rem 0.9rem" }}>
            <div style={{ color: NIGHT_CANDLE, fontFamily: NIGHT_SANS, fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase" }}>{shown.label}</div>
            <div style={{ display: "flex", gap: "0.35rem", margin: "0.5rem 0 0.35rem" }} aria-label={`Up to ${shown.most} times a night`}>
              {Array.from({ length: 6 }, (_, index) => (
                <span key={`${stage}-${index}`} style={{ background: index < shown.most ? NIGHT_ROSE : "rgba(251,113,133,0.16)", borderRadius: "50%", display: "inline-block", height: "0.8rem", width: "0.8rem", ...motion(still, "ohUpdFade", 260, index * 60) }} />
              ))}
            </div>
            <div key={stage} style={{ color: PALE_SOFT, fontFamily: NIGHT_SANS, fontSize: "0.84rem", lineHeight: 1.5, ...motion(still, "ohUpdFade", 300) }}>{shown.line}</div>
          </div>
          <div role="group" aria-label="His stamina stage" style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", justifyContent: "center", marginTop: "0.6rem" }}>
            {Object.entries(STAGES).map(([key, entry]) => (
              <button key={key} type="button" className="oh-tap" aria-pressed={stage === key} onClick={() => setStage(key)}
                style={{ background: stage === key ? NIGHT_ROSE : "transparent", border: `1px solid ${NIGHT_ROSE}`, borderRadius: "999px", color: stage === key ? NIGHT_INK : NIGHT_ROSE, cursor: "pointer", fontFamily: NIGHT_SANS, fontSize: "0.78rem", fontWeight: 700, minHeight: "2.2rem", padding: "0 0.9rem", touchAction: "manipulation" }}>
                {entry.label}
              </button>
            ))}
          </div>
        </Reveal>
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={NIGHT_CANDLE}>
          <span style={{ color: NIGHT_SKY, display: "inline-flex" }}>{ICONS.moon(18)}</span>
        </Rule>
        <FeatureCards
          accent={NIGHT_ROSE}
          caps={false}
          card={{ background: "rgba(241,245,249,0.04)", border: "1px solid rgba(251,191,36,0.22)", borderRadius: "10px" }}
          delay={560}
          font={NIGHT_SANS}
          sections={banner.sections ?? []}
          soft={PALE_SOFT}
        />
      </div>
    </Plate>
  );
};

export default AfterHours;
