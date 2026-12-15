/*! Open Historia — the "You, on the map" update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "how can we make the player feel more alive on the map" / "1 AND 3 sound good" (HazePURPLEx, 2026-12-13): where you
// are, and your homes, car, business, studies and people around you, on the map. Dressed as a city's streets at night,
// you as the map draws you (an amber disc with your initial, ringed as it pulses), your places as the map's own badges
// (Map/lifeIcons.js). The view starts off to one side: tap Find me and it glides to you. With Reduce motion the rings
// stand still, nothing drops in and the view jumps.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { LIFE_ICONS } from "../../../Map/lifeIcons.js";
import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { NIGHT_INK, NIGHT_RIVER, NIGHT_SOFT, NIGHT_STREET, NIGHT_WHITE, YOU_AMBER } from "./lifeOnMapChrome.js";

// Your places round you, in the scene's own units (a 400 × 220 map, you at its middle).
const PLACES = [
  { kind: "home", name: "Home", x: 132, y: 70 },
  { kind: "vehicle", name: "Your car", x: 104, y: 112 },
  { kind: "study", name: "University", x: 276, y: 62 },
  { kind: "business", name: "Your studio", x: 300, y: 150 },
  { kind: "friend", name: "Mia", x: 226, y: 170 },
  { kind: "agent", name: "Your agent", x: 82, y: 176 },
];
const YOU = { x: 200, y: 110 };
// Where the view starts, before Find me: you off to the lower right.
const AWAY = { x: -26, y: -18 };

const Badge = ({ kind, x, y, name, still, delay, narrow }) => {
  const icon = LIFE_ICONS[kind];
  return (
    <g style={{ transformBox: "fill-box", transformOrigin: "center", ...motion(still, "ohUpdRise", 520, delay) }}>
      <circle cx={x} cy={y} fill={NIGHT_INK} r="11" stroke={icon.colour} strokeWidth="2" />
      <g fill="none" stroke="#ffffff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" transform={`translate(${x - 8} ${y - 8}) scale(${16 / 24})`}>
        {icon.paths.map((path) => <path d={path} key={path} />)}
      </g>
      {!narrow && <text fill={NIGHT_WHITE} fontSize="8" fontWeight="600" textAnchor="middle" x={x} y={y + 21}>{name}</text>}
    </g>
  );
};

const City = ({ still, narrow }) => {
  const [found, setFound] = useState(false);
  const view = found ? { x: 0, y: 0 } : AWAY;
  return (
    <div style={{ inset: 0, overflow: "hidden", position: "absolute" }}>
      <svg aria-hidden="true" preserveAspectRatio="xMidYMid slice" style={{ height: "100%", left: 0, position: "absolute", top: 0, width: "100%" }} viewBox="0 0 400 220">
        <g style={{ transform: `translate(${view.x}px, ${view.y}px)`, transition: still ? "none" : "transform 900ms cubic-bezier(0.2, 0.7, 0.2, 1)" }}>
          <rect fill={NIGHT_INK} height="300" width="480" x="-40" y="-40" />
          {/* The river, and the streets: a grid, two avenues across it and a ring road. */}
          <path d="M-40 150 C 60 120, 140 210, 240 168 S 380 120, 460 150 L460 176 C 380 146, 300 196, 240 196 S 60 150, -40 178 Z" fill={NIGHT_RIVER} />
          {Array.from({ length: 13 }, (_, at) => <line key={`v${at}`} stroke={NIGHT_STREET} strokeWidth={at % 4 === 1 ? 4 : 1.5} x1={-40 + at * 40} x2={-20 + at * 40} y1="-40" y2="260" />)}
          {Array.from({ length: 8 }, (_, at) => <line key={`h${at}`} stroke={NIGHT_STREET} strokeWidth={at % 3 === 1 ? 4 : 1.5} x1="-40" x2="460" y1={-30 + at * 38} y2={-20 + at * 38} />)}
          <circle cx={YOU.x} cy={YOU.y} fill="none" r="88" stroke={NIGHT_STREET} strokeWidth="3" />
          {PLACES.map((place, at) => <Badge delay={350 + at * 140} key={place.kind} narrow={narrow} still={still} {...place} />)}
          {/* You: two rings going out from you, the disc with your initial, and where you are. */}
          {[0, 1].map((ring) => (
            <circle cx={YOU.x} cy={YOU.y} fill="none" key={ring} r="13" stroke={YOU_AMBER} strokeWidth="2" style={{ transformBox: "fill-box", transformOrigin: "center", ...(still ? { opacity: 0.35 } : forever(still, "ohUpdRing", 2600, ring * 1300, "ease-out")) }} />
          ))}
          <circle cx={YOU.x} cy={YOU.y} fill={YOU_AMBER} fillOpacity="0.22" r="17" />
          <circle cx={YOU.x} cy={YOU.y} fill={YOU_AMBER} r="11" stroke={NIGHT_INK} strokeWidth="2.5" />
          <text fill={NIGHT_INK} fontSize="12" fontWeight="800" textAnchor="middle" x={YOU.x} y={YOU.y + 4}>Y</text>
          <text fill={YOU_AMBER} fontSize="9" fontWeight="700" stroke={NIGHT_INK} strokeWidth="3" paintOrder="stroke" textAnchor="middle" x={YOU.x} y={YOU.y + 28}>You · today</text>
        </g>
      </svg>
      {/* The map switch's Find me, as in the game. */}
      <button
        className="oh-tap"
        onClick={() => setFound((now) => !now)}
        style={{ alignItems: "center", background: "rgba(16,20,26,0.88)", border: `1px solid ${YOU_AMBER}`, borderRadius: "999px", bottom: "0.7rem", color: YOU_AMBER, cursor: "pointer", display: "inline-flex", fontSize: narrow ? "0.72rem" : "0.78rem", fontWeight: 700, gap: "0.35rem", padding: "0.3rem 0.75rem", position: "absolute", right: "0.8rem", touchAction: "manipulation" }}
        type="button"
      >
        <svg aria-hidden="true" fill="none" height="14" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24" width="14">
          <circle cx="12" cy="12" r="6.5" />
          <circle cx="12" cy="12" fill="currentColor" r="2" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
        {found ? "Look around" : "Find me"}
      </button>
    </div>
  );
};

const LifeOnMap = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: NIGHT_INK, border: "1px solid rgba(242,193,78,0.3)", borderRadius: "14px" }}>
      <Brackets colour={YOU_AMBER} inset="0.7rem" length="1.4rem" thickness={1.5} />
      <Reveal delay={150} style={{ borderBottom: "1px solid rgba(242,193,78,0.25)", height: narrow ? "13rem" : "clamp(14rem, 27vw, 16.5rem)", overflow: "hidden", position: "relative" }}>
        <City narrow={narrow} still={still} />
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={300}>
          <div style={{ color: YOU_AMBER, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: NIGHT_WHITE, fontSize: narrow ? "2.1rem" : "clamp(2.3rem, 6vw, 3.2rem)", fontWeight: 900, letterSpacing: "-0.02em", lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: YOU_AMBER, fontSize: "0.95rem", fontWeight: 600, marginTop: "0.4rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={420}>
            <p style={{ color: NIGHT_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
          </Reveal>
        )}
        <Rule colour={YOU_AMBER}>
          <span style={{ color: YOU_AMBER, display: "inline-flex" }}>{ICONS.map(18)}</span>
        </Rule>
        <FeatureCards
          accent={YOU_AMBER}
          card={{ background: "rgba(244,239,228,0.03)", border: "1px solid rgba(242,193,78,0.2)", borderRadius: "10px" }}
          delay={520}
          sections={banner.sections ?? []}
          soft={NIGHT_SOFT}
        />
      </div>
    </Plate>
  );
};

export default LifeOnMap;
