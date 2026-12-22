/*! Open Historia — Living Atlas notice. AGPL-3.0-or-later. */
import React from "react";
import { FeatureCards, Plate, Reveal, Rule, noticeDate } from "../updateKit.jsx";

const gold = "#f2c14e";
export default function LivingAtlas({ banner, update }) {
  return <Plate surface={{ background: "#102632" }}>
    <div style={{ padding: "clamp(1rem, 4vw, 2.5rem)", color: "#f8f3e7" }}>
      <Reveal delay={80}>
        <div style={{ color: gold, fontSize: 12, letterSpacing: "0.16em" }}>{noticeDate(update.date)}</div>
        <h2 style={{ fontFamily: "Georgia, serif", fontSize: "clamp(2rem, 6vw, 3rem)", margin: "0.4rem 0" }}>{banner.title}</h2>
        <p style={{ lineHeight: 1.45 }}>{banner.lead}</p>
      </Reveal>
      <Reveal delay={200}>
        <svg viewBox="0 0 680 110" width="100%" aria-hidden="true" style={{ display: "block", borderRadius: 9 }}>
          <defs><pattern id="atlas-blocks" width="52" height="31" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
            <rect width="52" height="31" fill="#d8d0bc"/><path d="M0 0H52V31M31 0V31" stroke="#fff6df" strokeWidth="4" fill="none"/>
            <path d="M5 6h19v17H5zm31 0h9v16h-9z" fill="#b9ae9d"/>
          </pattern></defs>
          <rect width="680" height="110" fill="url(#atlas-blocks)"/>
          <path d="M58 22l85-29 18 46-87 29zM441 110l-8-28 125-41 28 69z" fill="#89aa78"/>
          <path d="M-15 77Q88 20 166 79T306 60T438 37T578 65T700 23" fill="none" stroke="#237e9c" strokeWidth="24"/>
          <path d="M289 28l36 75M409 5l-4 61M549 28l18 83" fill="none" stroke="#fff5d3" strokeWidth="7"/>
          <circle cx="363" cy="64" r="16" fill={gold} stroke="#14181f" strokeWidth="4"/>
          <circle cx="363" cy="64" r="5" fill="#14181f"/>
        </svg>
      </Reveal>
      <Rule colour={gold}/>
      <FeatureCards accent={gold} delay={310} sections={banner.sections}/>
    </div>
  </Plate>;
}
