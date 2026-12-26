/*! Open Historia — the "One map" update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Merge both maps so they swap easily, especially i want the atlas to just be a layer" (the owner, 2026-12-25; docs/integration/one-map/plan.md).
// Dressed as a plate out of an old atlas. Its picture is the update itself: Britain in the Political map's colours, the Atlas's ground
// drawn in under it from one side to the other, and what is his (the gold edges, the labels, himself) not moving by a hair. The two
// buttons under it are the game's own two, and work. With Reduce motion the ground is there at once, and nothing slides.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useEffect, useState } from "react";

import { LIFE_ICONS } from "../../../Map/lifeIcons.js";
import { FeatureCards, Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { PLATE_GOLD, PLATE_INK, PLATE_PAPER, PLATE_SEA, PLATE_SOFT } from "./oneMapChrome.js";
import PROVINCES from "./theMapShapes.json";

const SERIF = "Georgia, 'Times New Roman', serif";
const VIEW = "-44 -6 288 344", FLAT = ["#3f8c80", "#5a7fa8", "#b98a4c", "#4a7fae", "#a8556a", "#8d934a", "#3f8c80", "#b0644a", "#5f9a57", "#7d8a96", "#b98a4c", "#8d934a"];
// Where he is strong, by its place in the list, and how thick its edge is: London a stronghold, Yorkshire known, the South West a foothold.
const STRONG = [[8, 1.6], [11, 2.8], [10, 4]];
const LABELS = [{ x: 87, y: 296, kinds: ["cafe"] }, { x: 133, y: 206, kinds: ["home", "car"] }, { x: 82, y: 104, kinds: ["island"] }, { x: 156, y: 304, kinds: ["home", "office", "robots"], many: 5 }];
const HILLS = ["M50 60l6-9 6 9M66 72l6-9 6 9M58 90l6-9 6 9M78 58l6-9 6 9M88 78l5-8 5 8", "M108 172l5-8 5 8M111 190l5-8 5 8M104 206l5-8 5 8", "M68 238l5-8 5 8M76 254l5-8 5 8M66 268l5-8 5 8"];
const RIVERS = ["M112 268c-6-8-18-4-20-16", "M160 281c-10-3-16 3-26-1s-14 2-20-2", "M146 212c-8 2-12-4-20-2", "M96 116c-6 2-8 8-15 8"];
const TOWNS = [[80, 122], [99, 188], [131, 200], [112, 246], [76, 276], [92, 278], [173, 252], [66, 318]];

const Britain = ({ ground }) => (
  <svg aria-hidden="true" preserveAspectRatio="xMidYMid slice" style={{ display: "block", height: "100%", width: "100%" }} viewBox={VIEW}>
    <rect fill={ground ? PLATE_SEA : "#12181d"} height="500" width="700" x="-250" y="-80" />
    {/* The sea by its depth: the coast drawn again, wider and lighter. */}
    {ground && [[34, "#34888f"], [22, "#3b929a"], [11, "#489fa6"]].map(([wide, colour]) => <g fill={colour} key={wide} stroke={colour} strokeLinejoin="round" strokeWidth={wide}>{PROVINCES.map((shape) => <path d={shape} key={shape.slice(0, 24)} />)}</g>)}
    {PROVINCES.map((shape, at) => <path d={shape} fill={ground ? "#d3c79f" : FLAT[at]} key={shape.slice(0, 24)} stroke={ground ? "#8d8462" : "#12181d"} strokeLinejoin="round" strokeWidth={ground ? 0.8 : 1.1} />)}
    {ground && <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {HILLS.map((line) => <path d={line} key={line} stroke="#94865a" strokeWidth="1.3" />)}
      {RIVERS.map((line) => <path d={line} key={line} stroke="#3b929a" strokeWidth="1.5" />)}
      <path d="M154 279L133 240 113 247 99 190 80 124M154 283L104 285 88 302 66 318M104 285L92 278M133 240L131 200" stroke="#fbf5e2" strokeWidth="1.1" />
    </g>}
    {ground && TOWNS.map(([x, y]) => <circle cx={x} cy={y} fill="#fbf5e2" key={`${x} ${y}`} r="1.8" stroke={PLATE_INK} strokeWidth="0.9" />)}
  </svg>
);

const Label = ({ x, y, kinds, many = 0, still, delay }) => {
  const wide = kinds.length * 13 + (many ? 9 : 0) + 6;
  return (
    <g style={{ transformBox: "fill-box", transformOrigin: "center", ...motion(still, "ohUpdRise", 480, delay) }}>
      <rect fill="#10161a" height="16" rx="8" stroke={PLATE_GOLD} strokeWidth="1.2" width={wide} x={x - wide / 2} y={y - 8} />
      {kinds.map((kind, at) => <g fill="none" key={kind} stroke="#ffffff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" transform={`translate(${x - wide / 2 + 4 + at * 13 + (at && many ? 9 : 0)} ${y - 5.5}) scale(${11 / 24})`}>{LIFE_ICONS[kind].paths.map((path) => <path d={path} key={path} />)}</g>)}
      {many > 0 && <text fill={PLATE_GOLD} fontSize="10" fontWeight="800" x={x - wide / 2 + 17} y={y + 3.6}>{many}</text>}
    </g>
  );
};

const Picture = ({ still, narrow }) => {
  const [ground, setGround] = useState(still);
  useEffect(() => { if (still) return undefined; const wait = setTimeout(() => setGround(true), 1500); return () => clearTimeout(wait); }, [still]);
  const slides = (what) => (still ? "none" : `${what} 1300ms cubic-bezier(0.6, 0, 0.3, 1)`), at = ground ? 0 : 100;
  const side = (on, name, pick) => (
    <button aria-pressed={on} className="oh-tap" onClick={pick} style={{ background: on ? PLATE_INK : "transparent", border: "none", borderRadius: "2px", color: on ? PLATE_PAPER : PLATE_INK, cursor: "pointer", font: "inherit", fontSize: "0.85rem", fontWeight: 700, minHeight: "2.4rem", padding: "0 1rem" }} type="button">{name}</button>
  );
  return (
    <div>
      <div style={{ border: `1px solid ${PLATE_INK}`, outline: `1px solid ${PLATE_INK}`, outlineOffset: "4px", overflow: "hidden", position: "relative", height: narrow ? "19rem" : "27rem" }}>
        <Britain ground={false} />
        <div style={{ clipPath: `inset(0 0 0 ${at}%)`, inset: 0, position: "absolute", transition: slides("clip-path") }}><Britain ground /></div>
        <div aria-hidden="true" style={{ background: PLATE_PAPER, bottom: 0, left: ground ? "-3px" : "100%", position: "absolute", top: 0, transition: slides("left"), width: "3px" }} />
        {/* What is his: the same on both, and never moving. */}
        <svg aria-hidden="true" preserveAspectRatio="xMidYMid slice" style={{ height: "100%", inset: 0, position: "absolute", width: "100%" }} viewBox={VIEW}>
          {STRONG.map(([which, wide]) => <path d={PROVINCES[which]} fill="none" key={which} stroke={PLATE_GOLD} strokeLinejoin="round" strokeWidth={wide} />)}
          <circle cx="155" cy="282" fill="none" r="7" stroke={PLATE_GOLD} strokeWidth="1.5" style={{ transformBox: "fill-box", transformOrigin: "center", ...(still ? { opacity: 0 } : forever(still, "ohUpdRing", 2800, 0, "ease-out")) }} />
          <circle cx="155" cy="282" fill={PLATE_GOLD} r="4" stroke="#ffffff" strokeWidth="1.6" />
          {LABELS.map((label, n) => <Label delay={500 + n * 130} key={label.x} still={still} {...label} />)}
        </svg>
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: "0.8rem" }}>
        <div aria-label="The two looks of the map" role="group" style={{ border: `1px solid ${PLATE_INK}`, borderRadius: "3px", display: "inline-flex", padding: "2px" }}>
          {side(!ground, "Political", () => setGround(false))}
          {side(ground, "Atlas", () => setGround(true))}
        </div>
      </div>
    </div>
  );
};

const OneMap = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow(760);
  return (
    <Plate surface={{ background: PLATE_PAPER, border: `1px solid ${PLATE_INK}`, borderRadius: "4px" }}>
      <div aria-hidden="true" style={{ border: `1px solid ${PLATE_SOFT}`, inset: "0.55rem", pointerEvents: "none", position: "absolute" }} />
      <div style={{ color: PLATE_INK, padding: narrow ? "1.6rem 1.3rem 1.5rem" : "2.2rem 2.3rem 2rem" }}>
        <div style={{ alignItems: "center", display: "grid", gap: narrow ? "1.4rem" : "2.2rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 21rem) minmax(0, 1fr)" }}>
          <Reveal delay={150}><Picture narrow={narrow} still={still} /></Reveal>
          <Reveal delay={320} style={{ order: narrow ? -1 : 0 }}>
            <div style={{ color: PLATE_SOFT, fontSize: "0.85rem" }}>{noticeDate(update.date)}</div>
            <div style={{ fontFamily: SERIF, fontSize: narrow ? "2.8rem" : "4rem", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1, marginTop: "0.35rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: "#1f666e", fontFamily: SERIF, fontSize: "1.2rem", fontStyle: "italic", marginTop: "0.6rem" }}>{banner.subtitle}</div>}
            {banner.lead && <p style={{ fontSize: "1.02rem", lineHeight: 1.6, margin: "1.1rem 0 0", maxWidth: "34rem" }}>{banner.lead}</p>}
          </Reveal>
        </div>
        <div style={{ borderTop: `1px solid ${PLATE_SOFT}`, margin: "1.6rem 0 1.2rem" }} />
        <FeatureCards accent="#1f666e" caps={false} columns={narrow ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))"} card={{ background: "#f7f1e0", border: `1px solid ${PLATE_SOFT}`, borderRadius: "3px" }} delay={520} font={SERIF} sections={banner.sections ?? []} soft={PLATE_INK} />
      </div>
    </Plate>
  );
};

export default OneMap;
