/*! Open Historia — Standing orders. AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { Brackets, FeatureCards, Plate, Reveal, Rule, noticeDate } from "../updateKit.jsx";
import { accent } from "./pathOrdersChrome.js";

export default function PathOrders({ banner, update }) {
  return <Plate surface={{ background: "#102427" }}>
    <Brackets colour={accent} />
    <div style={{ padding: "clamp(16px, 4vw, 36px)", color: "#f3f1df" }}>
      <Reveal delay={120} style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" style={{ flexShrink: 0 }}>
          <path d="M32 3 61 32 32 61 3 32Z M32 15 V33 L15 42 M32 33 49 42" fill="none" stroke={accent} strokeWidth="2"/>
          {[[32,15],[15,42],[49,42]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="4" fill="#efbf67"/>)}
        </svg>
        <div>
          <div style={{ color: accent, letterSpacing: "0.12em" }}>{noticeDate(update.date)}</div>
          <div style={{ font: "bold clamp(22px, 5vw, 40px) Georgia, serif" }}>{banner.title}</div>
        </div>
      </Reveal>
      <p style={{ lineHeight: 1.5 }}>{banner.lead}</p>
      <Rule colour={accent} />
      <FeatureCards accent={accent} delay={280} sections={banner.sections} />
    </div>
  </Plate>;
}
