/*! Open Historia — the Three Sides of Him update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His three forms each keep their own women on their own ledger (HazePURPLEx, 2026-12-17). Three tall cards, dealt side
// by side: the Warlord with his crown, the Architect over his plans, and the Paragon, whose shadow on the wall is not his
// own shape. Pressing a card turns it to the front and says what its ledger keeps. With Reduce motion the cards stand
// dealt, and the buttons still work. Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { SIDES_BLACK, SIDES_BONE, SIDES_CARD, SIDES_FACE, SIDES_RED, SIDES_SOFT } from "./threeSidesChrome.js";

const SIDES = [
  { name: "Warlord", tone: "#e5484d", says: "Loud, crude, wants them all. Conquests, orders, photos, videos and tattoos." },
  { name: "Architect", tone: "#2dd4bf", says: "Patient and calculating. Arrangements, the roster, and training." },
  { name: "Paragon", tone: "#93c5fd", says: "Swears there is nobody else. What he says, and what he does." },
];

const Figure = ({ at, tone, still }) => (
  <svg aria-hidden="true" className="oh-upd-svg" viewBox="0 0 90 120" width="100%" style={{ display: "block" }}>
    <rect width="90" height="120" fill={SIDES_BLACK} />
    {/* The Paragon's shadow, behind him: horns on it, and it moves when he does not. */}
    {at === 2 && <g style={forever(still, "ohUpdPulse", 3600)}><path d="M52 112 L55 66 Q66 54 78 66 L82 112 Z" fill="#2a1718" /><circle cx="67" cy="46" r="10" fill="#2a1718" /><path d="M58 40 L55 27 L63 37 Z M76 40 L79 27 L71 37 Z" fill="#2a1718" /></g>}
    {at === 1 && [30, 45, 60, 75, 90, 105].map((y) => <line key={y} x1="0" x2="90" y1={y} y2={y} stroke="rgba(45,212,191,0.12)" />)}
    {at === 1 && <path d="M8 30 L30 18 L60 26 L82 14" fill="none" stroke={tone} strokeWidth="1.2" strokeDasharray="90" style={{ "--oh-upd-length": 90, ...motion(still, "ohUpdDraw", 1200, 500) }} />}
    <path d={at === 0 ? "M18 120 L24 66 Q45 52 66 66 L72 120 Z" : "M24 120 L29 68 Q45 56 61 68 L66 120 Z"} fill={at === 2 ? "#e2e8f0" : at === 1 ? "#1e293b" : "#3a1214"} stroke={tone} strokeWidth="1" />
    <circle cx="45" cy="46" r="13" fill={SIDES_BONE} />
    {at === 0 && <path d="M30 34 L32 18 L39 28 L45 14 L51 28 L58 18 L60 34 Z" fill={tone} style={forever(still, "ohUpdTwinkle", 3000)} />}
    {at === 1 && <path d="M36 45 h7 M47 45 h7 M43 45 h4" stroke={SIDES_BLACK} strokeWidth="2" />}
    {at === 2 && <path d="M39 50 Q45 55 51 50" stroke={SIDES_BLACK} strokeWidth="1.6" fill="none" />}
  </svg>
);

const Cards = ({ still, narrow }) => {
  const [open, setOpen] = useState(0);
  return (
    <div style={{ maxWidth: "100%", width: narrow ? "100%" : "20rem" }}>
      <div role="group" aria-label="His three sides" style={{ alignItems: "end", display: "grid", gap: "0.45rem", gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
        {SIDES.map((side, at) => (
          <button key={side.name} type="button" className="oh-tap" aria-pressed={open === at} onClick={() => setOpen(at)}
            style={{ background: SIDES_CARD, border: `1px solid ${open === at ? side.tone : "rgba(241,233,220,0.16)"}`, borderRadius: "3px", color: open === at ? side.tone : SIDES_SOFT, cursor: "pointer", fontFamily: SIDES_FACE, fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.05em", overflow: "hidden", padding: 0, textTransform: "uppercase", transform: open === at ? "translateY(-6px)" : "none", transition: still ? "none" : "transform 200ms ease", ...motion(still, "ohUpdFade", 500, 250 + at * 180) }}>
            <Figure at={at} tone={side.tone} still={still} />
            <span style={{ display: "block", padding: "0.4rem 0.1rem" }}>{side.name}</span>
          </button>
        ))}
      </div>
      <div style={{ borderLeft: `2px solid ${SIDES[open].tone}`, color: SIDES_SOFT, fontSize: "0.78rem", lineHeight: 1.5, marginTop: "0.7rem", minHeight: "2.4rem", paddingLeft: "0.6rem" }}>{SIDES[open].says}</div>
    </div>
  );
};

const ThreeSides = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: SIDES_BLACK, border: "1px solid rgba(229,72,77,0.35)", borderRadius: "6px" }}>
      <div style={{ alignItems: "center", display: "flex", flexDirection: narrow ? "column" : "row", gap: narrow ? "1.4rem" : "2rem", padding: narrow ? "1.3rem 1.1rem 0.6rem" : "2.2rem 2rem 0.8rem" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Reveal delay={150}>
            <div style={{ color: SIDES_RED, fontFamily: SIDES_FACE, fontSize: "0.74rem", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase" }}>Major update{update.date ? <> · {noticeDate(update.date)}</> : null}</div>
            <div style={{ color: SIDES_BONE, fontFamily: SIDES_FACE, fontSize: narrow ? "2.2rem" : "clamp(2.4rem, 5vw, 3.2rem)", fontWeight: 900, letterSpacing: "-0.01em", lineHeight: 1, marginTop: "0.35rem", textTransform: "uppercase" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: SIDES_RED, fontSize: "1rem", marginTop: "0.5rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && <Reveal delay={300}><p style={{ color: SIDES_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p></Reveal>}
        </div>
        <Reveal delay={250} style={{ maxWidth: "100%", width: narrow ? "100%" : "auto" }}><Cards narrow={narrow} still={still} /></Reveal>
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={SIDES_RED}><span style={{ color: SIDES_RED, display: "inline-flex" }}>{ICONS.book(18)}</span></Rule>
        <FeatureCards accent={SIDES_RED} card={{ background: SIDES_CARD, border: "1px solid rgba(241,233,220,0.12)", borderRadius: "3px" }} delay={520} font={SIDES_FACE} sections={banner.sections ?? []} soft={SIDES_SOFT} />
      </div>
    </Plate>
  );
};

export default ThreeSides;
