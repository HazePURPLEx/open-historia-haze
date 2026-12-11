/*! Open Historia — the routines update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Routines that pay off" (HazePURPLEx, 2026-12-11): what you do regularly moves your stats by itself. Dressed as a
// planner at dawn: across the top a sun rising behind a skyline, and a week of days to tick. Each day is a button:
// ticked, it fills, and every three ticks a point rises on the bar beside it, as the game counts a routine kept. With
// Reduce motion the sun stays risen and the ticks still work.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { ROUTINE_GROUND, ROUTINE_INK, ROUTINE_LIME, ROUTINE_MONO, ROUTINE_PAPER, ROUTINE_SUN } from "./routinesChrome.js";

const PAPER_SOFT = "rgba(241,238,228,0.74)";
const SKY = "#122626";
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SESSIONS_A_POINT = 3;
// The skyline, as boxes along the bottom of a 400 by 100 view (x, width, height).
const TOWERS = [[0, 34, 26], [30, 22, 40], [50, 40, 20], [88, 18, 48], [104, 46, 30], [148, 26, 42], [172, 40, 24], [210, 20, 52], [228, 52, 28], [278, 24, 38], [300, 44, 22], [342, 18, 46], [358, 42, 30]];
// The sun: to the right of the week on a wide page; on a phone, where the picture shows only its middle, higher in it.
const SUN_AT = { wide: { x: 318, y: 44, r: 15 }, narrow: { x: 248, y: 30, r: 12 } };

// The sun coming up behind the skyline, its rays turning slowly.
const Dawn = ({ still, narrow }) => {
  const SUN = narrow ? SUN_AT.narrow : SUN_AT.wide;
  return (
  <svg aria-hidden="true" preserveAspectRatio="xMidYMax slice" style={{ height: "100%", inset: 0, position: "absolute", width: "100%" }} viewBox="0 0 400 100">
    <g style={still ? { transform: "translateY(0)" } : { transformBox: "fill-box", ...motion(still, "ohUpdRise", 1600, 200, "cubic-bezier(0.2, 0.7, 0.2, 1)") }}>
      <g style={{ transformOrigin: `${SUN.x}px ${SUN.y}px`, ...(still ? {} : forever(still, "ohUpdSpin", 60000, 0, "linear")) }}>
        {Array.from({ length: 12 }, (_, at) => (
          <path d={`M${SUN.x + Math.cos((at * Math.PI) / 6) * 21} ${SUN.y + Math.sin((at * Math.PI) / 6) * 21} L${SUN.x + Math.cos((at * Math.PI) / 6) * 30} ${SUN.y + Math.sin((at * Math.PI) / 6) * 30}`} key={at} stroke={ROUTINE_SUN} strokeLinecap="round" strokeOpacity="0.55" strokeWidth="2" />
        ))}
      </g>
      <circle cx={SUN.x} cy={SUN.y} fill={ROUTINE_SUN} r={SUN.r} />
    </g>
    {TOWERS.map(([x, w, h]) => <rect fill={ROUTINE_INK} height={h} key={x} width={w} x={x} y={100 - h} />)}
    <path d="M0 99.5 H400" stroke={ROUTINE_LIME} strokeOpacity="0.35" />
  </svg>
  );
};

// The week to tick, and the bar a kept routine raises.
const Week = ({ still, narrow }) => {
  const [ticked, setTicked] = useState([true, false, true, false, false, false, false]);
  const kept = ticked.filter(Boolean).length;
  const points = Math.floor(kept / SESSIONS_A_POINT);
  const toward = (kept % SESSIONS_A_POINT) / SESSIONS_A_POINT;
  const size = narrow ? 34 : 44;
  return (
    <div style={{ alignItems: "center", background: "rgba(11,20,20,0.82)", border: "1px solid rgba(163,230,53,0.3)", borderRadius: "8px", bottom: "0.7rem", display: "flex", flexWrap: "wrap", gap: narrow ? "0.35rem" : "0.6rem", left: narrow ? "50%" : "1.2rem", padding: "0.5rem 0.65rem", position: "absolute", transform: narrow ? "translateX(-50%)" : "none" }}>
      <div style={{ display: "flex", gap: narrow ? "0.25rem" : "0.35rem" }}>
        {DAYS.map((day, at) => (
          <button
            aria-label={ticked[at] ? `Untick ${day}` : `Tick ${day}`}
            aria-pressed={ticked[at]}
            className="oh-tap"
            key={day}
            onClick={() => setTicked((now) => now.map((on, index) => (index === at ? !on : on)))}
            style={{ alignItems: "center", background: ticked[at] ? ROUTINE_LIME : "transparent", border: `1px solid ${ticked[at] ? ROUTINE_LIME : "rgba(241,238,228,0.35)"}`, borderRadius: "6px", color: ticked[at] ? ROUTINE_INK : PAPER_SOFT, cursor: "pointer", display: "flex", flexDirection: "column", fontFamily: ROUTINE_MONO, fontSize: narrow ? "0.55rem" : "0.62rem", fontWeight: 700, height: size, justifyContent: "center", padding: 0, touchAction: "manipulation", transition: "background 160ms cubic-bezier(0.2, 0.7, 0.2, 1)", width: size }}
            type="button"
          >
            <span>{day}</span>
            <svg aria-hidden="true" height={narrow ? 10 : 12} viewBox="0 0 12 12" width={narrow ? 10 : 12}>
              {ticked[at] && <path d="M2 6.5 L5 9 L10 3" fill="none" key={`t${at}`} stroke={ROUTINE_INK} strokeDasharray="14" strokeLinecap="round" strokeWidth="2" style={{ "--oh-upd-length": 14, ...motion(still, "ohUpdDraw", 320, 0, "cubic-bezier(0.2, 0.7, 0.2, 1)") }} />}
            </svg>
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gap: "0.2rem", minWidth: narrow ? "6.5rem" : "8rem" }}>
        <div style={{ color: ROUTINE_PAPER, fontFamily: ROUTINE_MONO, fontSize: "0.66rem", letterSpacing: "0.05em" }}>FITNESS {25 + points}</div>
        <div style={{ background: "rgba(241,238,228,0.14)", borderRadius: "3px", height: "7px", overflow: "hidden" }}>
          <div style={{ background: ROUTINE_LIME, height: "7px", transition: "width 260ms cubic-bezier(0.2, 0.7, 0.2, 1)", width: `${Math.round(toward * 100)}%` }} />
        </div>
      </div>
    </div>
  );
};

const Routines = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: ROUTINE_GROUND, border: "1px solid rgba(163,230,53,0.3)", borderRadius: "14px" }}>
      <Brackets colour={ROUTINE_LIME} inset="0.7rem" length="1.4rem" thickness={1.5} />
      <Reveal delay={150} style={{ background: SKY, borderBottom: "1px solid rgba(245,158,66,0.3)", height: narrow ? "12rem" : "clamp(12.5rem, 26vw, 16rem)", overflow: "hidden", position: "relative" }}>
        <Dawn narrow={narrow} still={still} />
        <Week narrow={narrow} still={still} />
        <div style={{ color: PAPER_SOFT, fontFamily: ROUTINE_MONO, fontSize: "0.68rem", letterSpacing: "0.04em", pointerEvents: "none", position: "absolute", top: "0.7rem", ...(narrow ? { left: "0.9rem" } : { right: "0.9rem" }) }}>Tick the days</div>
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={300}>
          <div style={{ color: ROUTINE_SUN, fontFamily: ROUTINE_MONO, fontSize: "0.72rem", letterSpacing: "0.14em", textTransform: "uppercase" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: ROUTINE_PAPER, fontSize: narrow ? "2.1rem" : "clamp(2.3rem, 6vw, 3.2rem)", fontWeight: 900, letterSpacing: "-0.01em", lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: ROUTINE_LIME, fontFamily: ROUTINE_MONO, fontSize: "0.95rem", marginTop: "0.35rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={420}>
            <p style={{ color: PAPER_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
          </Reveal>
        )}
        <Rule colour={ROUTINE_LIME}>
          <span style={{ color: ROUTINE_SUN, display: "inline-flex" }}>{ICONS.calendar(18)}</span>
        </Rule>
        <FeatureCards
          accent={ROUTINE_LIME}
          card={{ background: "rgba(241,238,228,0.04)", border: "1px solid rgba(163,230,53,0.2)", borderRadius: "8px" }}
          delay={520}
          font={ROUTINE_MONO}
          sections={banner.sections ?? []}
          soft={PAPER_SOFT}
        />
      </div>
    </Plate>
  );
};

export default Routines;
