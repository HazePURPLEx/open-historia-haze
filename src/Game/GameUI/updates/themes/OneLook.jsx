/*! Open Historia — the One Look update: its banners behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "thats perfect" (HazePURPLEx, 2026-12-23, of one look for every screen). Three pages, each with a picture that moves, told apart by the banner's
// scene: `six`, the bar itself, whose buttons can be pressed here too, each saying what is in it; `lives`, three rings on one line of years; and
// `years`, sixty months that fill in, one by one. With Reduce motion each stands as it ends. Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { FeatureCards, Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { LOOK_CARD, LOOK_FACE, LOOK_GOLD, LOOK_GROUND, LOOK_INK, LOOK_LINE, LOOK_LINK, LOOK_SOFT } from "./oneLookChrome.js";

const SIX = [
  { name: "You", art: <><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.7-4.200 3.500-6.400 7-6.400s6.300 2.200 7 6.400" /></>, says: "Who you are, what you own, and your three lives." },
  { name: "People", art: <><circle cx="9" cy="8" r="3.2" /><path d="M3 19.500c.6-3.600 3-5.500 6-5.500s5.400 1.900 6 5.500" /><circle cx="17.300" cy="9" r="2.400" /><path d="M17.600 14.300c2 .2 3.200 1.500 3.600 3.700" /></>, says: "Everybody in your life, and whoever you could meet." },
  { name: "Business", art: <><path d="M4 20V9.500L12 5l8 4.500V20" /><path d="M3 20h18M10 20v-4.500h4V20M8 12h.01M12 12h.01M16 12h.01" /></>, says: "Your companies, your money, and your deals." },
  { name: "Power", art: <><path d="M4 9.500 12 4l8 5.500" /><path d="M5 20h14M7 17v-6M12 17v-6M17 17v-6" /></>, says: "Who runs each country, and how you could." },
  { name: "Science", art: <><path d="M9.500 4h5M10.500 4v6L5.300 18.600A1 1 0 0 0 6.200 20h11.600a1 1 0 0 0 .9-1.400L13.500 10V4" /><path d="M8.200 15h7.600" /></>, says: "What you're finding out, your robots, and your projects." },
  { name: "Actions", art: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4M8 14h3M13 14h3" /></>, says: "What you do next, your week, and everything coming up." },
];
const box = { background: LOOK_CARD, border: `1px solid ${LOOK_LINE}`, borderRadius: "16px" };

const Six = ({ still }) => {
  const [open, setOpen] = useState(1);
  return (
    <div style={{ width: "100%" }}>
      <div style={{ ...box, color: LOOK_SOFT, minHeight: "5.4rem", padding: "0.9rem 1.1rem" }}>
        <div style={{ color: LOOK_INK, fontSize: "1.25rem", fontWeight: 800 }}>{SIX[open].name}</div>
        <div role="status" style={{ fontSize: "0.92rem", lineHeight: 1.5, marginTop: "0.25rem" }}>{SIX[open].says}</div>
      </div>
      <svg aria-hidden="true" viewBox="0 0 300 26" width="100%" style={{ display: "block" }}>
        <path key={open} d={`M24 0 V9 H${25 + open * 50} V26`} fill="none" stroke={LOOK_GOLD} strokeWidth="1.500" strokeDasharray="330" style={{ "--oh-upd-length": 330, ...motion(still, "ohUpdDraw", 700, 0) }} />
      </svg>
      <div role="group" aria-label="The six places" style={{ ...box, display: "grid", gap: "0.15rem", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", padding: "0.35rem" }}>
        {SIX.map((one, at) => (
          <button key={one.name} type="button" className="oh-tap" aria-pressed={open === at} onClick={() => setOpen(at)}
            style={{ alignItems: "center", background: open === at ? "rgba(214, 165, 75, 0.16)" : "transparent", border: `1px solid ${open === at ? LOOK_GOLD : "transparent"}`, borderRadius: "12px", color: open === at ? LOOK_INK : LOOK_SOFT, cursor: "pointer", display: "flex", flexDirection: "column", fontFamily: LOOK_FACE, fontSize: "clamp(0.62rem, 2.6vw, 0.78rem)", fontWeight: 600, gap: "0.2rem", minWidth: 0, padding: "0.5rem 0" }}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{one.art}</svg>
            <span>{one.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const THREE = [["Warlord", "#e5684d", 0.42], ["Architect", "#5fb8a5", 0.6], ["Paragon", "#8fb8e8", 0.74]];
const Lives = ({ still }) => (
  <svg role="img" aria-label="Three lives on one line of years" viewBox="0 0 330 190" width="100%" style={{ display: "block" }}>
    {THREE.map(([name, tone, far], at) => { const x = 58 + at * 107, round = 2 * Math.PI * 34; return (
      <g key={name}>
        <circle cx={x} cy="58" r="34" fill={LOOK_CARD} stroke={LOOK_LINE} strokeWidth="6" />
        <circle cx={x} cy="58" r="34" fill="none" stroke={tone} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${round * far} ${round}`} transform={`rotate(-90 ${x} 58)`} style={motion(still, "ohUpdFade", 900, 300 + at * 250)} />
        <text x={x} y="63" textAnchor="middle" fill={LOOK_INK} fontFamily={LOOK_FACE} fontSize="13" fontWeight="700">{name}</text>
        <path d={`M${x} 92 V139`} stroke={tone} strokeWidth="1.500" strokeDasharray="47" style={{ "--oh-upd-length": 47, ...motion(still, "ohUpdDraw", 500, 800 + at * 250) }} />
      </g>
    ); })}
    <path d="M14 142 H316" stroke={LOOK_GOLD} strokeWidth="2" strokeDasharray="302" style={{ "--oh-upd-length": 302, ...motion(still, "ohUpdDraw", 1400, 500) }} />
    {[2016, 2017, 2018, 2019, 2020].map((year, at) => (
      <g key={year}>
        <circle cx={30 + at * 67.500} cy="142" r="5.500" fill={at ? LOOK_GROUND : LOOK_GOLD} stroke={LOOK_GOLD} strokeWidth="2" style={at ? forever(still, "ohUpdPulse", 2600, at * 420) : undefined} />
        <text x={30 + at * 67.500} y="168" textAnchor="middle" fill={LOOK_SOFT} fontFamily={LOOK_FACE} fontSize="12" data-no-translate="">{year}</text>
      </g>
    ))}
  </svg>
);

const Years = ({ still }) => (
  <svg role="img" aria-label="Five years, a month at a time" viewBox="0 0 330 176" width="100%" style={{ display: "block" }}>
    {[2016, 2017, 2018, 2019, 2020].map((year, row) => (
      <g key={year}>
        <text x="0" y={25 + row * 33} fill={LOOK_SOFT} fontFamily={LOOK_FACE} fontSize="12" data-no-translate="">{year}</text>
        {Array.from({ length: 12 }, (_, month) => (
          <rect key={month} x={44 + month * 24} y={8 + row * 33} width="18" height="24" rx="5" fill={(month + row * 5) % 7 === 3 ? LOOK_GOLD : LOOK_CARD} stroke={(month + row * 5) % 7 === 3 ? LOOK_GOLD : LOOK_LINE}
            style={motion(still, "ohUpdFade", 320, 300 + (row * 12 + month) * 38)} />
        ))}
      </g>
    ))}
  </svg>
);

const SCENES = { six: Six, lives: Lives, years: Years };

const OneLook = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow(720), Picture = SCENES[banner.scene] || Six;
  return (
    <Plate surface={{ background: LOOK_GROUND, border: `1px solid ${LOOK_LINE}`, borderRadius: "18px" }}>
      <div style={{ alignItems: "center", display: "grid", fontFamily: LOOK_FACE, gap: narrow ? "1.3rem" : "2.2rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(0, 22rem)", padding: narrow ? "1.4rem 1.1rem 0.9rem" : "2.2rem 2.2rem 1.3rem" }}>
        <div style={{ minWidth: 0 }}>
          <Reveal delay={150}>
            <div style={{ color: LOOK_LINK, fontSize: "0.84rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
            <div style={{ color: LOOK_INK, fontSize: narrow ? "2.2rem" : "clamp(2.4rem, 4.600vw, 3.2rem)", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.05, marginTop: "0.3rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: LOOK_LINK, fontSize: "1.08rem", fontWeight: 600, marginTop: "0.45rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && <Reveal delay={300}><p style={{ color: LOOK_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p></Reveal>}
        </div>
        <Reveal delay={250} style={{ minWidth: 0, width: "100%" }}><Picture still={still} /></Reveal>
      </div>
      <div style={{ fontFamily: LOOK_FACE, padding: narrow ? "0 1.1rem 1.3rem" : "0 2.2rem 1.8rem" }}>
        <FeatureCards accent={LOOK_LINK} caps={false} card={box} delay={480} font={LOOK_FACE} sections={banner.sections ?? []} soft={LOOK_SOFT} />
      </div>
    </Plate>
  );
};

export default OneLook;
