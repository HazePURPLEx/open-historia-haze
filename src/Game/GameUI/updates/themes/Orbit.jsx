/*! Open Historia — Into Orbit: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the story puts in space, drawn on the globe (Map/spaceScene.js), and
// the rocket launches that put it there (Map/strikeScene.js).
//
// Night over the Earth's limb, seen from high above it. Stars twinkle. Two
// satellites and a station circle the planet on their orbits, each a bright
// point between its panels; on the right the Moon hangs half lit with a base's
// light on it, and far off a small red Mars. From a launch pad on the limb a
// rocket climbs on its flame, again and again, its trail behind it. With
// Reduce motion nothing moves: the rocket is drawn mid-climb and the
// satellites where they stand.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { ORBIT_DEEP, ORBIT_FACE, ORBIT_FLAME, ORBIT_NIGHT, ORBIT_SIGNAL, ORBIT_WHITE, ORBIT_WHITE_SOFT } from "./orbitChrome.js";

const OCEAN = "#123a5e";
const LAND = "#2f5a3a";
const ATMOSPHERE = "rgba(95,211,230,0.35)";
const MOON = "#d9d6cc";
const MOON_DARK = "#3a3d46";
const MARS = "#d0623a";
const PANEL = "#8fb0de";
// The Earth's limb: a great circle whose top crosses the strip.
const EARTH = [400, 590, 430];

// A satellite: a bright point between two panels.
const Satellite = ({ big = false }) => (
  <g>
    <rect fill={PANEL} height={big ? 6 : 3.5} width={big ? 9 : 6} x={big ? -16 : -10} y={big ? -3 : -1.75} />
    <rect fill={PANEL} height={big ? 6 : 3.5} width={big ? 9 : 6} x={big ? 7 : 4} y={big ? -3 : -1.75} />
    <path d={big ? "M-7 0 L7 0" : "M-4 0 L4 0"} stroke={PANEL} strokeWidth="1.2" />
    <circle cx="0" cy="0" fill={ORBIT_WHITE} r={big ? 3.2 : 2} />
    <circle cx="0" cy="0" fill={ORBIT_FLAME} opacity="0.35" r={big ? 6 : 4} />
  </g>
);

// A rocket on its flame, pointing up.
const Rocket = () => (
  <g>
    <path d="M0 -14 L4 -6 L4 8 L-4 8 L-4 -6 Z" fill={ORBIT_WHITE} />
    <path d="M-4 4 L-8 10 L-4 9 Z M4 4 L8 10 L4 9 Z" fill={ORBIT_SIGNAL} />
    <path d="M-3 9 L0 22 L3 9 Z" fill={ORBIT_FLAME} />
    <path d="M-1.5 9 L0 16 L1.5 9 Z" fill="#fff3d6" />
  </g>
);

// (On a phone the picture is drawn whole but closer, from the pad to the Moon, and the strip is as tall as that needs.)
const NARROW_VIEW = "150 0 560 220";

const Sky = ({ still, narrow }) => (
  <svg aria-hidden="true" className="oh-upd-svg" preserveAspectRatio={narrow ? "xMidYMid meet" : "xMidYMid slice"} style={{ display: "block", height: "100%", width: "100%" }} viewBox={narrow ? NARROW_VIEW : "0 0 800 220"}>
    <rect fill={ORBIT_NIGHT} height="220" width="800" />
    {Array.from({ length: 40 }, (_, at) => (
      <circle cx={(at * 97 + 13) % 800} cy={(at * 53) % 170} fill={ORBIT_WHITE} key={`s${at}`} r={at % 6 === 0 ? 1.3 : 0.7} style={forever(still, "ohUpdTwinkle", 2400 + (at % 5) * 350, at * 130, "cubic-bezier(0.4, 0, 0.6, 1)")} />
    ))}
    {/* Mars, far off, and the Moon, half lit, with a base's light on it. */}
    <circle cx="214" cy="40" fill={MARS} r="4" />
    <circle cx="214" cy="40" fill="none" r="8" stroke={MARS} strokeOpacity="0.35" strokeWidth="1" />
    <g style={{ transform: "translate(668px, 58px)" }}>
      <circle cx="0" cy="0" fill={MOON_DARK} r="30" />
      <path d="M0 -30 A30 30 0 0 1 0 30 A12 30 0 0 1 0 -30 Z" fill={MOON} />
      {[[8, -10, 6], [16, 8, 4], [6, 14, 5]].map(([x, y, r]) => <circle cx={x} cy={y} fill="#b5b2a8" key={`m${x}`} r={r} />)}
      <circle cx="12" cy="-2" fill={ORBIT_FLAME} r="2" style={forever(still, "ohUpdPulse", 1600, 0, "cubic-bezier(0.4, 0, 0.6, 1)")} />
      <circle cx="12" cy="-2" fill="none" r="5" stroke={ORBIT_FLAME} strokeWidth="1" style={{ transformOrigin: "12px -2px", ...forever(still, "ohUpdRing", 2400, 400, "cubic-bezier(0.2, 0.7, 0.2, 1)") }} />
    </g>
    {/* The Earth's limb: ocean and land under a thin band of air. */}
    <clipPath id="oh-upd-orbit-earth">
      <circle cx={EARTH[0]} cy={EARTH[1]} r={EARTH[2]} />
    </clipPath>
    <circle cx={EARTH[0]} cy={EARTH[1]} fill={ATMOSPHERE} r={EARTH[2] + 7} />
    <circle cx={EARTH[0]} cy={EARTH[1]} fill={OCEAN} r={EARTH[2]} />
    <path clipPath="url(#oh-upd-orbit-earth)" d="M80 260 Q170 170 300 166 Q370 164 420 186 L440 260 Z M520 240 Q570 178 650 190 Q720 200 760 260 Z" fill={LAND} />
    {/* Orbits: circles round the Earth's centre, faint above the limb, and what is on them, coming up from behind
        the planet on the left and going down behind it on the right. */}
    {/* (Each: its orbit's radius, how long it takes, where on it it starts, whether it is a station, and where it stands still.) */}
    {[[465, 15000, 0, false, -40], [487, 18000, 7600, false, 22], [509, 23000, 3000, true, 14], [531, 17000, 12500, false, 42], [553, 20000, 17000, false, -24], [575, 22000, 5200, false, -10]].map(([r, period, delay, big, stands], at) => (
      <g key={`o${at}`} style={{ transform: `translate(${EARTH[0]}px, ${EARTH[1]}px)` }}>
        <circle cx="0" cy="0" fill="none" opacity={0.4 - at * 0.05} r={r} stroke={ORBIT_SIGNAL} strokeDasharray="3 6" strokeWidth="1" />
        <g style={{ transformBox: "fill-box", transformOrigin: "center", ...(still ? { transform: `rotate(${stands}deg)` } : forever(still, "ohUpdSpin", period, -delay)) }}>
          {/* (Its turn is about the Earth's centre: the group is as wide as its orbit, centred there.) */}
          <circle cx="0" cy="0" fill="none" r={r} />
          <g style={{ transform: `translate(0px, ${-r}px)` }}>
            <Satellite big={big} />
          </g>
        </g>
      </g>
    ))}
    {/* The pad on the limb, and a rocket climbing from it on its flame, its trail behind it. */}
    <path d="M336 166 L344 154 L352 166 Z" fill="#1d2a3a" />
    <circle cx="344" cy="164" fill={ORBIT_FLAME} opacity="0.5" r="7" style={forever(still, "ohUpdPulse", 900, 0, "cubic-bezier(0.4, 0, 0.6, 1)")} />
    <g style={{ transform: "translate(344px, 144px)" }}>
      <g style={{ "--oh-upd-fall": "-150px", ...(still ? { transform: "translateY(-70px)" } : forever(still, "ohUpdFall", 5200, 0, "cubic-bezier(0.55, 0, 0.9, 0.6)")) }}>
        <path d="M0 22 L0 90" stroke={ORBIT_WHITE} strokeLinecap="round" strokeOpacity="0.35" strokeWidth="5" />
        <path d="M0 22 L0 60" stroke={ORBIT_WHITE} strokeLinecap="round" strokeOpacity="0.7" strokeWidth="2" />
        <Rocket />
      </g>
    </g>
  </svg>
);

const Orbit = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: ORBIT_DEEP, border: "1px solid rgba(95,211,230,0.22)", borderRadius: "10px" }}>
      <Brackets colour={ORBIT_SIGNAL} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={150} style={{ borderBottom: `3px solid ${ORBIT_FLAME}`, overflow: "hidden", position: "relative", ...(narrow ? { aspectRatio: "56 / 22" } : { height: "clamp(12rem, 25vw, 16rem)" }) }}>
        <Sky narrow={narrow} still={still} />
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={300}>
          <div style={{ color: ORBIT_SIGNAL, fontFamily: ORBIT_FACE, fontSize: "0.8rem", letterSpacing: "0.24em", textTransform: "uppercase" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: ORBIT_WHITE, fontFamily: ORBIT_FACE, fontSize: narrow ? "2.2rem" : "clamp(2.4rem, 6vw, 3.4rem)", fontWeight: 700, letterSpacing: "0.06em", lineHeight: 1.02, marginTop: "0.2rem", textTransform: "uppercase", ...motion(still, "ohUpdRise", 700, 380) }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: ORBIT_FLAME, fontFamily: ORBIT_FACE, fontSize: "1.1rem", letterSpacing: "0.06em", marginTop: "0.25rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={420}>
            <p style={{ color: ORBIT_WHITE_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
          </Reveal>
        )}
        <Rule colour={ORBIT_SIGNAL}>
          <span style={{ color: ORBIT_FLAME, display: "inline-flex" }}>{ICONS.star(18)}</span>
        </Rule>
        <FeatureCards
          accent={ORBIT_FLAME}
          card={{ background: "rgba(95,211,230,0.05)", border: "1px solid rgba(95,211,230,0.18)", borderRadius: "8px" }}
          delay={520}
          font={ORBIT_FACE}
          sections={banner.sections ?? []}
          soft={ORBIT_WHITE_SOFT}
        />
      </div>
    </Plate>
  );
};

export default Orbit;
