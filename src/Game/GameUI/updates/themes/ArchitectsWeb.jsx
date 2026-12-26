/*! Open Historia — the Architect's web update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His word for it: "a ever expqnding web of women" (HazePURPLEx, 2026-12-25). Drawn as an architect would: a blueprint, with him at the foot of
// it and the levels ruled across. Each press puts one more on, a line drawn to her from whoever knew her, and she is dashed till she is his,
// then drawn in full with a brass pin. With Reduce motion everything stands drawn; the button still works.
//
// Flat shapes only: nothing is a gradient, nothing purple.
import React, { useState } from "react";
import { FeatureCards, Plate, Reveal, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { DRAFT_BRASS, DRAFT_DEEP, DRAFT_HAND, DRAFT_LINE, DRAFT_PAPER, DRAFT_SOFT } from "./architectsWebChrome.js";

const W = 420, H = 380, WIDE = 96, HIGH = 36, YOU = { x: 210, y: 346 };
const LEVELS = [["The world", 52], ["National", 124], ["Regional", 196], ["Local", 268]];
// Each: where she stands, what she is, and whose line leads to her (-1 for his own).
const WOMEN = [
  { x: 112, y: 268, is: "Police", by: -1 }, { x: 300, y: 268, is: "Media", by: -1 }, { x: 112, y: 196, is: "Police", by: 0 }, { x: 232, y: 196, is: "Business", by: 1 },
  { x: 352, y: 196, is: "Fame", by: 1 }, { x: 170, y: 124, is: "Politics", by: 3 }, { x: 300, y: 124, is: "Money", by: 3 }, { x: 232, y: 52, is: "Science", by: 6 },
];
const Drawing = ({ still, narrow }) => {
  const [many, setMany] = useState(4), full = many >= WOMEN.length, shown = WOMEN.slice(0, many);
  return <div>
    <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} style={{ background: DRAFT_DEEP, border: `1px solid ${DRAFT_SOFT}`, display: "block", height: "auto", width: "100%" }}>
      {Array.from({ length: 20 }, (_, n) => <line key={`v${n}`} x1={n * 21 + 10} x2={n * 21 + 10} y1="0" y2={H} stroke={DRAFT_LINE} strokeOpacity="0.07" />)}
      {Array.from({ length: 18 }, (_, n) => <line key={`h${n}`} y1={n * 21 + 10} y2={n * 21 + 10} x1="0" x2={W} stroke={DRAFT_LINE} strokeOpacity="0.07" />)}
      {LEVELS.map(([name, y]) => <g key={name}><line x1="10" x2={W - 10} y1={y + 36} y2={y + 36} stroke={DRAFT_SOFT} strokeOpacity="0.45" strokeDasharray="2 6" /><text x="12" y={y + 30} fill={DRAFT_SOFT} fontFamily={DRAFT_HAND} fontSize="11">{name}</text></g>)}
      {shown.map((one, at) => { const from = one.by < 0 ? YOU : WOMEN[one.by], length = Math.hypot(one.x - from.x, one.y - from.y); return <line key={`${one.x}:${one.y}`} x1={from.x} y1={from.y} x2={one.x} y2={one.y} stroke={DRAFT_LINE} strokeWidth="1.6" strokeDasharray={length} style={{ "--oh-upd-length": length, ...motion(still, "ohUpdDraw", 700, at < 4 ? 300 + at * 180 : 0) }} />; })}
      {shown.map((one, at) => { const his = at < many - 1 || full; return <g key={`${one.x}:${one.y}`} style={motion(still, "ohUpdFade", 450, at < 4 ? 600 + at * 180 : 350)}>
        <rect x={one.x - WIDE / 2} y={one.y - HIGH / 2} width={WIDE} height={HIGH} fill={DRAFT_PAPER} stroke={DRAFT_LINE} strokeWidth="1.6" strokeDasharray={his ? undefined : "5 4"} />
        <text x={one.x} y={one.y + 5} fill={DRAFT_LINE} fontFamily={DRAFT_HAND} fontSize="14" textAnchor="middle">{one.is}</text>
        {his && <circle cx={one.x + WIDE / 2 - 1} cy={one.y - HIGH / 2 + 1} r="4.5" fill={DRAFT_BRASS} />}
      </g>; })}
      <rect x={YOU.x - 32} y={YOU.y - 16} width="64" height="32" fill={DRAFT_BRASS} /><text x={YOU.x} y={YOU.y + 5} fill="#1c2a10" fontFamily={DRAFT_HAND} fontSize="15" fontWeight="700" textAnchor="middle">You</text>
    </svg>
    <button type="button" className="oh-tap" onClick={() => setMany(full ? 2 : many + 1)} style={{ background: "transparent", border: `1px dashed ${DRAFT_LINE}`, borderRadius: 0, color: DRAFT_LINE, cursor: "pointer", font: "inherit", fontFamily: DRAFT_HAND, marginTop: "0.7rem", minHeight: "2.75rem", padding: "0.4rem 1.1rem", width: narrow ? "100%" : "auto" }}>{full ? "Begin again" : "One more on the web"}</button>
  </div>;
};

const ArchitectsWeb = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow(760);
  return <Plate surface={{ background: DRAFT_PAPER, border: `1px solid ${DRAFT_LINE}`, borderRadius: "0" }}>
    <div aria-hidden="true" style={{ border: `1px solid ${DRAFT_SOFT}`, inset: "0.6rem", opacity: 0.6, pointerEvents: "none", position: "absolute" }} />
    <div style={{ color: DRAFT_LINE, padding: narrow ? "1.7rem 1.3rem 1.5rem" : "2.3rem 2.4rem 2rem" }}>
      <div style={{ alignItems: "center", display: "grid", gap: narrow ? "1.4rem" : "2.2rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(0, 24rem)" }}>
        <Reveal delay={150}>
          <div style={{ color: DRAFT_SOFT, fontSize: "0.85rem" }}>{noticeDate(update.date)}</div>
          <div style={{ fontFamily: DRAFT_HAND, fontSize: narrow ? "2.4rem" : "3.4rem", fontWeight: 700, lineHeight: 1.05, marginTop: "0.4rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: DRAFT_BRASS, fontFamily: DRAFT_HAND, fontSize: "1.15rem", marginTop: "0.6rem" }}>{banner.subtitle}</div>}
          {banner.lead && <p style={{ fontSize: "1.02rem", lineHeight: 1.6, margin: "1.1rem 0 0", maxWidth: "34rem" }}>{banner.lead}</p>}
        </Reveal>
        <Reveal delay={300}><Drawing narrow={narrow} still={still} /></Reveal>
      </div>
      <div style={{ borderTop: `1px dashed ${DRAFT_SOFT}`, margin: "1.6rem 0 1.2rem" }} />
      <FeatureCards accent={DRAFT_BRASS} caps={false} card={{ background: DRAFT_DEEP, border: `1px solid ${DRAFT_SOFT}`, borderRadius: "0" }} columns={narrow ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))"} delay={500} sections={banner.sections ?? []} soft={DRAFT_LINE} />
    </div>
  </Plate>;
};

export default ArchitectsWeb;
