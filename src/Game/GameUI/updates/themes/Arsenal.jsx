/*! Open Historia — The Arsenal: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map's new strikes (runtime/strikes.js, drawn by Map/strikeScene.js):
// drones, paratroopers, gas and smoke, lasers, a gravity bomb, fireworks and a
// war robot that fires lasers from its eyes.
//
// A proving ground in the desert at dusk. Mesas along the horizon; on the
// nearest stands a war robot whose eyes glow, and from them a red beam keeps
// burning down onto the range's target, where it flares. Drones circle over
// the target, a transport crosses the sky with paratroopers drifting down
// under it, a green cloud of gas billows by the target, and fireworks burst
// high on the right. With Reduce motion nothing moves: the range is drawn as
// it stands, mid-test.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { ARSENAL_DUSK, ARSENAL_FACE, ARSENAL_SAND, ARSENAL_SAND_SOFT, ARSENAL_SIGNAL } from "./arsenalChrome.js";

const HORIZON = "#2b3b3c";
const MESA = "#121b1d";
const GROUND = "#3a3324";
const RANGE_LINE = "rgba(227,211,168,0.28)";
const ARMOUR = "#9c1d14";
const FRAME = "#2c3036";
const BEAM = "#ff3b2f";
const GAS = "#8bd53a";
const CANOPY = "#8e9866";
const FIRE = ["#f2c14e", "#3fd1c0", "#ef6a2c", "#f4f1e6"];
// Where the robot's eyes are, and the target the beam burns down onto.
const EYES = [118, 66.5];
const TARGET = [560, 186];

// The war robot on its mesa, in flat shapes: armour over a dark frame, a visored head, eyes that glow.
const Robot = ({ still }) => (
  <g style={{ transform: "translate(118px, 111px)" }}>
    <rect fill={FRAME} height="22" width="5" x="-11" y="-6" />
    <rect fill={FRAME} height="22" width="5" x="6" y="-6" />
    <rect fill={ARMOUR} height="5" width="9" x="-13" y="14" />
    <rect fill={ARMOUR} height="5" width="9" x="4" y="14" />
    <path d="M-15 -34 L15 -34 L10 -10 L-10 -10 Z" fill={ARMOUR} />
    <rect fill={FRAME} height="6" width="16" x="-8" y="-11" />
    <path d="M-27 -38 L-13 -38 L-13 -28 L-24 -26 Z M27 -38 L13 -38 L13 -28 L24 -26 Z" fill={ARMOUR} />
    <rect fill={FRAME} height="12" width="2.5" x="-22" y="-50" />
    <rect fill={FRAME} height="12" width="2.5" x="19.5" y="-50" />
    <rect fill={FRAME} height="22" width="5" x="-26" y="-28" />
    <rect fill={FRAME} height="22" width="5" x="21" y="-28" />
    <rect fill={ARMOUR} height="8" width="7" x="-27" y="-8" />
    <rect fill={ARMOUR} height="8" width="7" x="20" y="-8" />
    <path d="M-7 -48 L7 -48 L8 -38 L-8 -38 Z" fill={ARMOUR} />
    <rect fill="#1a0f0e" height="3" width="12" x="-6" y="-46" />
    <circle cx="0" cy="-23" fill={BEAM} r="2.6" style={forever(still, "ohUpdPulse", 1400, 0, "cubic-bezier(0.4, 0, 0.6, 1)")} />
    {[-3, 3].map((x) => (
      <circle cx={x} cy="-44.5" fill={BEAM} key={`e${x}`} r="1.4" style={forever(still, "ohUpdPulse", 900, 0, "cubic-bezier(0.4, 0, 0.6, 1)")} />
    ))}
  </g>
);

// A quadcopter, from above: an X, four rotors.
const Drone = () => (
  <g>
    <path d="M-5 -5 L5 5 M-5 5 L5 -5" stroke="#1e2226" strokeWidth="1.6" />
    {[[-5, -5], [5, -5], [-5, 5], [5, 5]].map(([x, y]) => <circle cx={x} cy={y} fill="rgba(227,211,168,0.45)" key={`${x}${y}`} r="2.6" />)}
    <circle cx="0" cy="0" fill={BEAM} r="1" />
  </g>
);

// A paratrooper under his canopy.
const Chute = () => (
  <g>
    <path d="M-7 0 Q0 -9 7 0 Q3.5 -1.6 0 0 Q-3.5 -1.6 -7 0 Z" fill={CANOPY} />
    <path d="M-6.5 0 L0 8 L6.5 0" fill="none" stroke="#2a2e22" strokeWidth="0.5" />
    <rect fill="#2a2e22" height="5" width="2" x="-1" y="7.5" />
  </g>
);

// (On a phone the picture is drawn whole but closer, from the robot to the fireworks, and the strip is as tall as that needs.)
const NARROW_VIEW = "80 10 620 200";

const Range = ({ still, narrow }) => (
  <svg aria-hidden="true" className="oh-upd-svg" preserveAspectRatio={narrow ? "xMidYMid meet" : "xMidYMid slice"} style={{ display: "block", height: "100%", width: "100%" }} viewBox={narrow ? NARROW_VIEW : "0 0 800 220"}>
    <rect fill={ARSENAL_DUSK} height="220" width="800" />
    <rect fill={HORIZON} height="40" width="800" y="118" />
    {Array.from({ length: 22 }, (_, at) => (
      <circle cx={(at * 89 + 30) % 800} cy={8 + ((at * 37) % 80)} fill={ARSENAL_SAND} key={`s${at}`} r={at % 5 === 0 ? 1.2 : 0.7} style={forever(still, "ohUpdTwinkle", 2800 + (at % 4) * 300, at * 170, "cubic-bezier(0.4, 0, 0.6, 1)")} />
    ))}
    {/* The mesas. */}
    <path d="M0 158 L0 140 L40 140 L52 130 L170 130 L186 142 L240 142 L250 158 Z" fill={MESA} />
    <path d="M420 158 L436 146 L520 146 L530 138 L620 138 L640 150 L800 150 L800 158 Z" fill={MESA} />
    {/* The range: sand, its lines, and the target on it. */}
    <rect fill={GROUND} height="62" width="800" y="158" />
    {[172, 190, 210].map((y, at) => <path d={`M0 ${y} L800 ${y}`} key={`l${y}`} stroke={RANGE_LINE} strokeDasharray={`${14 + at * 4} ${10 + at * 3}`} strokeWidth="1" />)}
    {[34, 24, 14, 6].map((r, at) => <ellipse cx={TARGET[0]} cy={TARGET[1]} fill={at % 2 === 0 ? ARSENAL_SIGNAL : ARSENAL_SAND} key={`t${r}`} opacity={at % 2 === 0 ? 0.85 : 0.7} rx={r} ry={r * 0.32} />)}
    {/* A cloud of gas billowing by the target. */}
    {[[640, 172, 16], [662, 166, 20], [688, 172, 15], [652, 160, 13]].map(([x, y, r], at) => (
      <circle cx={x} cy={y} fill={GAS} key={`g${x}`} opacity="0.5" r={r} style={{ transformOrigin: "center", ...forever(still, "ohUpdPulse", 2600 + at * 400, at * 300, "cubic-bezier(0.45, 0, 0.55, 1)") }} />
    ))}
    <Robot still={still} />
    {/* Its beam, burning down onto the target, and the flare where it strikes. */}
    <path d={`M${EYES[0]} ${EYES[1]} L${TARGET[0]} ${TARGET[1]}`} opacity="0.3" stroke={BEAM} strokeWidth="7" />
    <path d={`M${EYES[0]} ${EYES[1]} L${TARGET[0]} ${TARGET[1]}`} stroke={BEAM} strokeDasharray="460" strokeWidth="2.2" style={{ "--oh-upd-length": "460", ...forever(still, "ohUpdDraw", 2400, 300, "cubic-bezier(0.3, 0, 0.2, 1)") }} />
    <path d={`M${EYES[0]} ${EYES[1]} L${TARGET[0]} ${TARGET[1]}`} stroke="#ffe3dc" strokeWidth="0.7" />
    <circle cx={TARGET[0]} cy={TARGET[1]} fill="#ffb15c" r="7" style={forever(still, "ohUpdPulse", 600, 0, "cubic-bezier(0.4, 0, 0.6, 1)")} />
    <circle cx={TARGET[0]} cy={TARGET[1]} fill="none" r="10" stroke={BEAM} strokeWidth="2" style={forever(still, "ohUpdRing", 1500, 0, "cubic-bezier(0.2, 0.7, 0.2, 1)")} />
    {/* Drones circling over it. */}
    <g style={{ transform: `translate(${TARGET[0]}px, ${TARGET[1] - 40}px)` }}>
      <g style={{ transformOrigin: "0 0", ...forever(still, "ohUpdSpin", 9000, 0) }}>
        {[0, 72, 144, 216, 288].map((turn) => (
          <g key={`d${turn}`} style={{ transform: `rotate(${turn}deg) translate(46px, 0px) scale(1.35)` }}>
            <Drone />
          </g>
        ))}
      </g>
    </g>
    {/* A transport crossing, and the paratroopers drifting down under it. */}
    <g style={{ "--oh-upd-from": "-120px", "--oh-upd-to": "900px", ...(still ? { transform: "translateX(330px)" } : forever(still, "ohUpdDrift", 14000, 0)) }}>
      <g style={{ transform: "translate(0px, 34px)" }}>
        <path d="M-18 -2.5 L16 -2.5 L20 0 L16 2.5 L-18 2.5 Z M-2 -16 L4 -16 L4 16 L-2 16 Z M-18 -6 L-14 -6 L-14 6 L-18 6 Z" fill="#596258" stroke={ARSENAL_SAND} strokeOpacity="0.35" strokeWidth="0.6" />
        {[-34, -58, -82].map((x, at) => (
          <g key={`c${x}`} style={{ transform: `translate(${x}px, 18px)` }}>
            <g style={{ "--oh-upd-fall": "70px", ...forever(still, "ohUpdFall", 4200, at * 900, "linear") }}>
              <g style={forever(still, "ohUpdSway", 2200, at * 300, "cubic-bezier(0.45, 0, 0.55, 1)")}>
                <Chute />
              </g>
            </g>
          </g>
        ))}
      </g>
    </g>
    {/* Fireworks, high on the right. */}
    {[[700, 44, 0], [742, 74, 1], [664, 82, 2]].map(([x, y, at]) => (
      <g key={`f${x}`} style={{ transform: `translate(${x}px, ${y}px)` }}>
        <g style={{ transformOrigin: "0 0", ...forever(still, "ohUpdRing", 2100, at * 700, "cubic-bezier(0.1, 0.6, 0.3, 1)") }}>
          {Array.from({ length: 12 }, (_, ray) => {
            const turn = (ray * Math.PI) / 6;
            return <path d={`M${Math.cos(turn) * 5} ${Math.sin(turn) * 5} L${Math.cos(turn) * 14} ${Math.sin(turn) * 14}`} key={`r${ray}`} stroke={FIRE[(at + ray) % FIRE.length]} strokeLinecap="round" strokeWidth="1.6" />;
          })}
        </g>
      </g>
    ))}
  </svg>
);

const Arsenal = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: ARSENAL_DUSK, border: "1px solid rgba(227,211,168,0.22)", borderRadius: "4px" }}>
      <Brackets colour={ARSENAL_SIGNAL} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={150} style={{ borderBottom: `3px solid ${ARSENAL_SIGNAL}`, overflow: "hidden", position: "relative", ...(narrow ? { aspectRatio: "62 / 20" } : { height: "clamp(12rem, 25vw, 16rem)" }) }}>
        <Range narrow={narrow} still={still} />
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={300}>
          <div style={{ color: ARSENAL_SIGNAL, fontFamily: ARSENAL_FACE, fontSize: "0.8rem", letterSpacing: "0.22em", textTransform: "uppercase" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: ARSENAL_SAND, fontFamily: ARSENAL_FACE, fontSize: narrow ? "2.2rem" : "clamp(2.4rem, 6vw, 3.4rem)", fontWeight: 700, letterSpacing: "0.04em", lineHeight: 1.02, marginTop: "0.2rem", textTransform: "uppercase", ...motion(still, "ohUpdStamp", 600, 380) }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: ARSENAL_SIGNAL, fontFamily: ARSENAL_FACE, fontSize: "1.1rem", letterSpacing: "0.06em", marginTop: "0.25rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={420}>
            <p style={{ color: ARSENAL_SAND_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
          </Reveal>
        )}
        <Rule colour={ARSENAL_SAND}>
          <span style={{ color: ARSENAL_SIGNAL, display: "inline-flex" }}>{ICONS.star(18)}</span>
        </Rule>
        <FeatureCards
          accent={ARSENAL_SIGNAL}
          card={{ background: "rgba(227,211,168,0.05)", border: "1px solid rgba(227,211,168,0.18)", borderRadius: "2px" }}
          delay={520}
          font={ARSENAL_FACE}
          sections={banner.sections ?? []}
          soft={ARSENAL_SAND_SOFT}
        />
      </div>
    </Plate>
  );
};

export default Arsenal;
