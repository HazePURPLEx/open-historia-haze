/*! Open Historia — the Ventures update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "If the player wants to create say a mobile game or a online youtube channel" (HazePURPLEx, 2026-12-13): his
// ventures, grown by the work he puts in. Dressed as a creator's studio at night: a monitor with a REC light, the
// audience counter and a chart of its growth. Tap Upload and a release goes out: the counter climbs and a new bar
// rises; leave it and nothing grows. With Reduce motion the REC light stays lit, the counter jumps and nothing rises.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useEffect, useRef, useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { STUDIO_AMBER, STUDIO_BLACK, STUDIO_DESK, STUDIO_GREEN, STUDIO_MONO, STUDIO_RED, STUDIO_SCREEN, STUDIO_WHITE } from "./venturesChrome.js";

const WHITE_SOFT = "rgba(238,242,245,0.72)";
// What each upload brings, in turn: some flop, most do steadily, one breaks out.
const UPLOADS = [
  { what: "Episode 1", gain: 120, came: "A start" },
  { what: "Episode 2", gain: 340, came: "Steady" },
  { what: "Collab", gain: 1500, came: "Took off!" },
  { what: "Episode 4", gain: 60, came: "Flopped" },
  { what: "Q&A", gain: 700, came: "Steady" },
];
const START_BARS = [40, 55, 70];

const Studio = ({ still, narrow }) => {
  const [bars, setBars] = useState(START_BARS);
  const [next, setNext] = useState(0);
  const [shown, setShown] = useState(START_BARS.reduce((sum, bar) => sum + bar, 0) * 4);
  const target = START_BARS.reduce((sum, bar) => sum + bar, 0) * 4 + UPLOADS.slice(0, next).reduce((sum, upload) => sum + upload.gain, 0);
  const counting = useRef(null);
  useEffect(() => {
    if (still) { setShown(target); return undefined; }
    if (shown === target) return undefined;
    counting.current = setTimeout(() => setShown((now) => (now < target ? Math.min(target, now + Math.max(7, Math.ceil((target - now) / 9))) : target)), 30);
    return () => clearTimeout(counting.current);
  }, [shown, target, still]);
  const done = next >= UPLOADS.length;
  const last = next > 0 ? UPLOADS[next - 1] : null;
  const upload = () => {
    if (done) { setBars(START_BARS); setNext(0); setShown(START_BARS.reduce((sum, bar) => sum + bar, 0) * 4); return; }
    setBars((now) => [...now, Math.min(100, Math.round(now.at(-1) * 0.8 + UPLOADS[next].gain / 18))]);
    setNext((at) => at + 1);
  };
  const most = Math.max(...bars, 1);
  return (
    <div style={{ background: STUDIO_SCREEN, border: "2px solid #2a3038", borderRadius: "10px", boxShadow: "0 0 0 6px #1d2228", left: "50%", padding: narrow ? "0.55rem 0.6rem" : "0.7rem 0.9rem", position: "absolute", top: "50%", transform: "translate(-50%, -52%)", width: narrow ? "86%" : "min(26rem, 80%)" }}>
      <div style={{ alignItems: "center", display: "flex", gap: "0.4rem", justifyContent: "space-between" }}>
        <span style={{ alignItems: "center", color: STUDIO_RED, display: "inline-flex", fontFamily: STUDIO_MONO, fontSize: "0.62rem", fontWeight: 800, gap: "0.3rem", letterSpacing: "0.12em" }}>
          <span aria-hidden="true" style={{ background: STUDIO_RED, borderRadius: "999px", display: "inline-block", height: "0.5rem", width: "0.5rem", ...forever(still, "ohUpdPulse", 1400, 0, "ease-in-out") }} />
          REC
        </span>
        <span style={{ color: WHITE_SOFT, fontFamily: STUDIO_MONO, fontSize: "0.6rem" }}>Your channel</span>
      </div>
      <div aria-live="polite" style={{ color: STUDIO_WHITE, fontFamily: STUDIO_MONO, fontSize: narrow ? "1.5rem" : "1.9rem", fontWeight: 800, letterSpacing: "-0.02em", marginTop: "0.15rem" }}>
        {shown.toLocaleString("en-GB")} <span style={{ color: WHITE_SOFT, fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.04em" }}>subscribers</span>
      </div>
      <div aria-hidden="true" style={{ alignItems: "flex-end", borderBottom: "1px solid rgba(238,242,245,0.18)", display: "flex", gap: "4px", height: narrow ? "3.4rem" : "4.2rem", marginTop: "0.3rem" }}>
        {bars.map((bar, at) => (
          <div key={at} style={{ background: at >= START_BARS.length ? STUDIO_GREEN : "rgba(74,222,128,0.4)", borderRadius: "2px 2px 0 0", flex: "1 1 0", height: `${Math.max(6, (bar / most) * 100)}%`, maxWidth: "2.2rem", transformOrigin: "bottom", ...(at >= START_BARS.length ? motion(still, "ohUpdRise", 420) : {}) }} />
        ))}
      </div>
      <div style={{ alignItems: "center", display: "flex", gap: "0.5rem", justifyContent: "space-between", marginTop: "0.45rem" }}>
        <span style={{ color: last ? (last.gain < 100 ? STUDIO_AMBER : STUDIO_GREEN) : WHITE_SOFT, fontFamily: STUDIO_MONO, fontSize: narrow ? "0.58rem" : "0.64rem" }}>
          {last ? <span key={next} style={motion(still, "ohUpdFade", 300)}>{last.what}: {last.came} (+{last.gain.toLocaleString("en-GB")})</span> : "Upload something and watch it grow"}
        </span>
        <button className="oh-tap" onClick={upload} style={{ background: done ? "transparent" : STUDIO_RED, border: `1px solid ${STUDIO_RED}`, borderRadius: "6px", color: STUDIO_WHITE, cursor: "pointer", fontFamily: STUDIO_MONO, fontSize: narrow ? "0.6rem" : "0.66rem", fontWeight: 800, letterSpacing: "0.06em", padding: "0.28rem 0.6rem", touchAction: "manipulation", whiteSpace: "nowrap" }} type="button">
          {done ? "Start over" : `Upload: ${UPLOADS[next].what}`}
        </button>
      </div>
    </div>
  );
};

const Ventures = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: STUDIO_BLACK, border: "1px solid rgba(239,68,68,0.3)", borderRadius: "14px" }}>
      <Brackets colour={STUDIO_RED} inset="0.7rem" length="1.4rem" thickness={1.5} />
      <Reveal delay={150} style={{ background: STUDIO_DESK, borderBottom: "1px solid rgba(239,68,68,0.25)", height: narrow ? "14rem" : "clamp(14.5rem, 27vw, 16.5rem)", overflow: "hidden", position: "relative" }}>
        {/* The desk lamp's pool of light and the stand under the monitor, in flat shapes. */}
        <svg aria-hidden="true" preserveAspectRatio="none" style={{ bottom: 0, height: "100%", left: 0, position: "absolute", width: "100%" }} viewBox="0 0 400 200">
          <circle cx="340" cy="40" fill="rgba(251,191,36,0.06)" r="70" />
          <circle cx="340" cy="40" fill="rgba(251,191,36,0.05)" r="40" />
          <rect fill="#1d2228" height="14" width="16" x="192" y="176" />
          <rect fill="#262c33" height="6" rx="3" width="70" x="165" y="188" />
          <rect fill="#20252b" height="10" rx="3" width="34" x="40" y="182" />
          <rect fill="#20252b" height="4" rx="2" width="54" x="300" y="188" />
        </svg>
        <Studio narrow={narrow} still={still} />
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={300}>
          <div style={{ color: STUDIO_RED, fontFamily: STUDIO_MONO, fontSize: "0.75rem", letterSpacing: "0.12em", textTransform: "uppercase" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: STUDIO_WHITE, fontSize: narrow ? "2.1rem" : "clamp(2.3rem, 6vw, 3.2rem)", fontWeight: 900, letterSpacing: "-0.02em", lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: STUDIO_GREEN, fontFamily: STUDIO_MONO, fontSize: "0.9rem", marginTop: "0.4rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={420}>
            <p style={{ color: WHITE_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
          </Reveal>
        )}
        <Rule colour={STUDIO_RED}>
          <span style={{ color: STUDIO_AMBER, display: "inline-flex" }}>{ICONS.star(18)}</span>
        </Rule>
        <FeatureCards
          accent={STUDIO_RED}
          card={{ background: "rgba(238,242,245,0.03)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "8px" }}
          delay={520}
          font={STUDIO_MONO}
          sections={banner.sections ?? []}
          soft={WHITE_SOFT}
        />
      </div>
    </Plate>
  );
};

export default Ventures;
