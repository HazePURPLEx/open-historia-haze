/*! Open Historia — the Rise to power notice © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Four pages in the Political map's own flat colours, each with one moving picture made of what the game really draws: the climb up Britain
// (docs/integration/politics-rework/plan.md), his army's counters taking Libya district by district (PoliticalMap/counters.js), his firms
// feeding one another across Europe, and the years after 2016 filling up (runtime/laterYears.js). Shapes: the map's own, simplified.
import React from "react";

import { UNIT_ICONS } from "../../../PoliticalMap/unitIcons.js";
import { FeatureCards, Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import SHAPES from "./riseToPowerShapes.json";
import BRITAIN from "./theMapShapes.json";

const GOLD = "#ffc04a", INK = "#f3f1ea", SOFT = "#b3bac0", SEA = "#10161b", CARD = "#1a2128", LINE = "#2a343d", TEAL = "#3f8a80", OLIVE = "#8a8f4a", FAR = "#1c242b", TAG = "#12181e";
const TEXT = { fill: INK, fontFamily: "inherit", fontWeight: 700 };
const Scene = ({ label, box = "0 0 430 300", children }) => <svg viewBox={box} role="img" aria-label={label} style={{ borderRadius: "14px", display: "block", height: "auto", width: "100%" }}>{children}</svg>;

// --- The climb: Britain from London out, and the six steps beside it.
const STEPS = ["In charge", "Kingmaker", "Law changer", "Insider", "Known locally", "Nobody yet"];
const LONDON = [147, 279];
const middle = (shape) => { const all = shape.split("Z")[0].match(/-?\d+/g).map(Number), xs = all.filter((_, at) => at % 2 === 0), ys = all.filter((_, at) => at % 2); return [xs.reduce((a, b) => a + b, 0) / xs.length, ys.reduce((a, b) => a + b, 0) / ys.length]; };
const OUTWARD = [...BRITAIN].sort((a, b) => Math.hypot(middle(a)[0] - LONDON[0], middle(a)[1] - LONDON[1]) - Math.hypot(middle(b)[0] - LONDON[0], middle(b)[1] - LONDON[1]));
const Climb = ({ still }) => (
  <Scene label="Britain turning gold from London outwards, beside the six steps from nobody to in charge">
    <g transform="translate(222 4) scale(0.86)">
      {OUTWARD.map((shape, at) => <g key={at}><path d={shape} fill={TEAL} stroke={SEA} strokeWidth="1.5" strokeLinejoin="round" /><path d={shape} fill={GOLD} stroke={SEA} strokeWidth="1.5" strokeLinejoin="round" style={motion(still, "ohUpdFade", 620, 700 + at * 260)} /></g>)}
    </g>
    <rect x="26" y="30" width="5" height="240" rx="2.5" fill={LINE} />
    <path d="M28.5 270V30" fill="none" stroke={GOLD} strokeWidth="5" strokeDasharray="240" style={{ "--oh-upd-length": 240, ...motion(still, "ohUpdDraw", 3300, 600, "linear") }} />
    {STEPS.map((step, at) => { const y = 30 + at * 48, when = 600 + (STEPS.length - 1 - at) * 660; return (
      <g key={step}>
        <circle cx="28.5" cy={y} r="8" fill={SEA} stroke={LINE} strokeWidth="2.5" />
        <circle cx="28.5" cy={y} r="8" fill={GOLD} style={motion(still, "ohUpdFade", 260, when)} />
        <text x="50" y={y + 6} fontSize={at ? 17 : 21} style={{ ...TEXT, fill: at ? INK : GOLD, ...motion(still, "ohUpdFade", 380, when) }}>{step}</text>
      </g>
    ); })}
  </Scene>
);

// --- His army: a spearhead of counters going inland, and the ground behind it his.
const Counter = ({ x, y, icon, many, worn }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-37" y="-13" width="76" height="30" rx="8" fill="rgba(5,8,10,.4)" />
    <rect x="-38" y="-15" width="76" height="30" rx="8" fill={TAG} />
    <path d="M-30 -15H-9V15H-30A8 8 0 0 1 -38 7V-7A8 8 0 0 1 -30 -15Z" fill="#b98a2f" />
    <rect x="-38" y="-15" width="76" height="30" rx="8" fill="none" stroke="#f4f1e6" strokeWidth="1.5" />
    <path d={UNIT_ICONS[icon]} fill="#fff" transform="translate(-34 -10.5) scale(0.041)" />
    <text x="-3" y="2" fontSize="13" style={TEXT}>{many}</text>
    <rect x="-3" y="7" width="34" height="3" fill="rgba(255,255,255,.2)" /><rect x="-3" y="7" width={(34 * worn) / 100} height="3" fill="#e9ecef" />
  </g>
);
const FORCE = [[0, 0, "enhanced", "4,000", 82], [-58, -40, "wolf", "600", 91], [58, -40, "robot", "3,000", 94]];
const Army = ({ still }) => (
  <Scene label="Three counters in a spearhead going inland, and the land behind them turning gold">
    <path d={SHAPES.around} fill={FAR} />
    {SHAPES.rest.map((shape, at) => <path key={at} d={shape} fill={OLIVE} stroke={SEA} strokeWidth="1.2" strokeLinejoin="round" />)}
    {SHAPES.districts.map((shape, at) => <g key={at}><path d={shape} fill={OLIVE} stroke={SEA} strokeWidth="1.2" strokeLinejoin="round" /><path d={shape} fill={GOLD} stroke={SEA} strokeWidth="1.2" strokeLinejoin="round" style={motion(still, "ohUpdFade", 700, 700 + at * 330)} /></g>)}
    <g style={motion(still, "ohRiseMarch", 5200, 500, "ease-in-out")}>
      {FORCE.map(([x, y, icon, many, worn]) => <Counter key={icon} x={196 + x} y={226 + y} icon={icon} many={many} worn={worn} />)}
    </g>
  </Scene>
);

// --- His firms: each stands where it is, and what it makes goes to the next.
const FIRMS = [["Cafés", 199, 189, "start"], ["Farm", 331, 180, "middle"], ["Robots", 143, 64, "middle"], ["Ships", 229, 113, "start"], ["Medicine", 291, 220, "middle"]];
const FEEDS = [[1, 0], [3, 2], [4, 1], [3, 0]];
const HIS_LANDS = new Set([0, 2, 5, 6, 9]);
const Trade = ({ still }) => (
  <Scene label="Five companies across Europe, sending one another what they make" box="4 0 420 300">
    {SHAPES.europe.map((shape, at) => <path key={at} d={shape} fill={HIS_LANDS.has(at) ? TEAL : "#26313a"} stroke={SEA} strokeWidth="1.3" strokeLinejoin="round" />)}
    {FEEDS.map(([from, to], at) => {
      const [, x, y] = FIRMS[from], [, u, v] = FIRMS[to], line = `M${x} ${y}Q${(x + u) / 2 + (y - v) * 0.18} ${(y + v) / 2 + (u - x) * 0.18} ${u} ${v}`;
      return (
        <g key={at} fill="none" strokeLinecap="round">
          <path d={line} stroke={GOLD} strokeWidth="2.2" opacity="0.55" strokeDasharray="400" style={{ "--oh-upd-length": 400, ...motion(still, "ohUpdDraw", 900, 900 + at * 260) }} />
          {!still && <circle r="4" fill={GOLD} style={{ offsetPath: `path("${line}")`, ...forever(still, "ohRiseSend", 2600, 1800 + at * 520, "ease-in-out") }} />}
        </g>
      );
    })}
    {FIRMS.map(([name, x, y, anchor], at) => (
      <g key={name} style={motion(still, "ohUpdFade", 460, 300 + at * 170)}>
        <circle cx={x} cy={y} r="8" fill={GOLD} stroke={SEA} strokeWidth="2.5" />
        <text x={anchor === "start" ? x + 14 : x} y={anchor === "start" ? y + 5 : y - 15} textAnchor={anchor} fontSize="15" stroke={SEA} strokeWidth="4" paintOrder="stroke" style={TEXT}>{name}</text>
      </g>
    ))}
  </Scene>
);

// --- The years: each thing comes up on its own day as the marker goes by.
const YEARS = [
  { at: 2017.36, day: "12 May 2017", what: "WannaCry", up: 1 }, { at: 2018.54, day: "15 July 2018", what: "France win the World Cup", up: 0 },
  { at: 2020.19, day: "11 March 2020", what: "The world has a pandemic", up: 1 }, { at: 2022.91, day: "30 November 2022", what: "ChatGPT is let out", up: 0 },
  { at: 2024.78, day: "13 October 2024", what: "A tower catches a rocket", up: 1 },
];
const across = (year) => 20 + ((year - 2016) / 10) * 390, WHEN = 4600;
const Years = ({ still }) => (
  <Scene label="A line from 2016 to 2025 with things that really happened coming up along it">
    <rect x="20" y="148" width="390" height="5" rx="2.5" fill={LINE} />
    <rect x="20" y="148" width="390" height="5" rx="2.5" fill={GOLD} style={{ transformBox: "fill-box", transformOrigin: "left", ...motion(still, "ohUpdGrow", WHEN, 500, "linear") }} />
    {Array.from({ length: 10 }, (_, at) => 2016 + at).map((year) => <g key={year}><rect x={across(year) - 1} y="143" width="2" height="15" fill={SOFT} opacity="0.6" />{year % 3 === 0 && <text x={across(year) + 5} y="172" fontSize="12" style={{ ...TEXT, fill: SOFT }}>{year}</text>}</g>)}
    {YEARS.map(({ at, day, what, up }) => {
      const x = across(at), wide = 188, left = Math.max(8, Math.min(430 - wide - 8, x - (at < 2020 ? 40 : wide / 2))), top = up ? (at < 2019 ? 18 : at < 2023 ? 78 : 10) : (at < 2020 ? 180 : 240);
      return (
        <g key={day} style={motion(still, "ohUpdFade", 480, 500 + ((x - 20) / 390) * WHEN)}>
          <path d={`M${x} 150V${up ? top + 50 : top}`} stroke={GOLD} strokeWidth="1.6" />
          <circle cx={x} cy="150.5" r="5.5" fill={GOLD} stroke={SEA} strokeWidth="2" />
          <rect x={left} y={top} width={wide} height="50" rx="10" fill={CARD} stroke={LINE} strokeWidth="1.2" />
          <text x={left + 12} y={top + 20} fontSize="12" style={{ ...TEXT, fill: GOLD }}>{day}</text>
          <text x={left + 12} y={top + 38} fontSize="13" style={TEXT}>{what}</text>
        </g>
      );
    })}
  </Scene>
);

const SCENES = { climb: Climb, army: Army, trade: Trade, years: Years };
const MOVES = `
  @keyframes ohRiseMarch { from { transform: translate(-46px, -172px); } to { transform: none; } }
  @keyframes ohRiseSend { 0% { offset-distance: 0%; opacity: 0; } 12%, 88% { opacity: 1; } 100% { offset-distance: 100%; opacity: 0; } }
`;

const RiseToPower = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow(700), Picture = SCENES[banner.scene] || Climb;
  return (
    <Plate surface={{ background: SEA }}>
      <style>{MOVES}</style>
      <div style={{ color: INK, padding: narrow ? "1.1rem 1rem 1.4rem" : "1.9rem 2.2rem" }}>
        <div style={{ alignItems: "center", display: "grid", gap: narrow ? "0.9rem" : "2rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(0, 1.25fr)" }}>
          <Reveal delay={80} style={{ order: narrow ? 2 : 0 }}>
            <div style={{ color: GOLD, fontSize: "0.8rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
            <h2 style={{ fontSize: narrow ? "2rem" : "2.9rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.04, margin: "0.3rem 0 0.7rem" }}>{banner.title}</h2>
            <p style={{ color: SOFT, fontSize: narrow ? "0.95rem" : "1.05rem", lineHeight: 1.5, margin: 0 }}>{banner.lead}</p>
          </Reveal>
          <Picture key={banner.scene} still={still} />
        </div>
        <div style={{ background: GOLD, borderRadius: "99px", height: "3px", margin: "1.3rem 0 1rem", transformOrigin: "left", ...motion(still, "ohUpdGrow", 700, 600) }} />
        <FeatureCards accent={GOLD} soft={SOFT} card={{ background: CARD, border: "none", borderRadius: "12px" }} caps={false} delay={500} sections={banner.sections ?? []} {...(!narrow && banner.sections?.length === 4 ? { columns: "repeat(2, minmax(0, 1fr))" } : {})} />
      </div>
    </Plate>
  );
};

export default RiseToPower;
