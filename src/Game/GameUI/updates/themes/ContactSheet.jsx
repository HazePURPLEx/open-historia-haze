/*! Open Historia — Rostra reworked: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "i want it to work like a proper social media" (the player it was made for, 2026-12-17). Dressed as the contact sheet a
// photo is picked from: a strip of film with the frames of one day, its amber edge print, and the red pencil ringing the
// one that gets posted, whose likes then climb. Any frame can be picked. With Reduce motion the ring is simply there.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { FeatureCards, Plate, Reveal, forever, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { SHEET_EDGE, SHEET_FACE, SHEET_FILM, SHEET_PENCIL, SHEET_PRINT, SHEET_SOFT, SHEET_STAMP, SHEET_STRIP } from "./contactSheetChrome.js";

const STYLE_ID = "oh-update-contact-sheet-styles";
const ensureStyles = () => {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = "@keyframes ohSheetRing { from { stroke-dashoffset: 330; } to { stroke-dashoffset: 0; } }";
  document.head.appendChild(style);
};

// Six frames of a day, each 72 by 54, and the likes it would get.
const FRAMES = [
  { no: "11A", likes: "56", draw: <><rect width="72" height="54" fill="#27485a" /><rect y="40" width="72" height="14" fill="#1b3340" /><path d="M24 40V28l12-10 12 8-3 5-9-5-5 4v10z" fill="#e9b872" /><circle cx="36" cy="18" r="4" fill="#f3f1ec" /><path d="M48 26l7-3M48 27l6 4" stroke="#e9b872" strokeWidth="2.5" /></> },
  { no: "12", likes: "487", draw: <><rect width="72" height="54" fill="#6d747f" /><circle cx="56" cy="13" r="6" fill="#f3f1ec" /><rect y="30" width="72" height="24" fill="#2e3238" /><path d="M8 35h54l-5 5H14z" fill="#ffb02e" />{[18, 28, 38, 48].map((x) => <g key={x}><circle cx={x} cy="28" r="2.6" fill="#f3f1ec" /><path d={`M${x} 31v4M${x} 34l8 9`} stroke="#f3f1ec" strokeWidth="1.6" /></g>)}</> },
  { no: "12A", likes: "20.7K", draw: <><rect width="72" height="54" fill="#1f3f66" />{[4, 18, 34, 47, 60].map((x, n) => <rect key={x} x={x} y={[24, 14, 28, 10, 20][n]} width="11" height={54 - [24, 14, 28, 10, 20][n]} fill={n % 2 ? "#142a45" : "#356296"} />)}{[[7, 29], [21, 20], [21, 30], [50, 16], [50, 26], [63, 27]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="3" height="4" fill="#ffb02e" />)}</> },
  { no: "13", likes: "131", draw: <><rect width="72" height="54" fill="#5b3a2e" /><rect y="38" width="72" height="16" fill="#3d261e" /><path d="M24 22h20v14a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z" fill="#f3f1ec" /><path d="M44 26h4a4 4 0 0 1 0 8h-4" fill="none" stroke="#f3f1ec" strokeWidth="2.5" /><path d="M30 17c0-3 3-3 3-6M38 17c0-3 3-3 3-6" fill="none" stroke="#f0c987" strokeWidth="1.8" /></> },
  { no: "13A", likes: "1.2K", draw: <><rect width="72" height="54" fill="#24503f" /><circle cx="17" cy="14" r="5" fill="#f2e3a1" /><path d="M0 44l20-18 14 11 14-17 24 22v12H0z" fill="#173529" /><path d="M0 50l26-12 20 8 26-10v18H0z" fill="#3f7a61" /></> },
  { no: "14", likes: "904", draw: <><rect width="72" height="54" fill="#7a3434" /><circle cx="36" cy="22" r="9" fill="#f3c5a5" /><path d="M26 22c0-14 20-14 20 0 2 6 3 12 4 16H22c1-4 2-10 4-16z" fill="#4f2020" /><circle cx="36" cy="22" r="7.5" fill="#f3c5a5" /><path d="M16 54c2-14 38-14 40 0z" fill="#f2e3a1" /></> },
];
const HOLES = Array.from({ length: 33 }, (_, n) => 5 + n * 15.6);

const ContactSheet = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  const [picked, setPicked] = useState(2);
  ensureStyles();
  const pad = narrow ? "1.1rem" : "2rem";
  return (
    <Plate surface={{ background: SHEET_FILM, border: "1px solid rgba(255,176,46,0.3)", borderRadius: "6px" }}>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 0.9rem" : "1.6rem 2rem 1.1rem" }}>
        <Reveal delay={120}>
          <div style={{ alignItems: "baseline", color: SHEET_EDGE, display: "flex", flexWrap: "wrap", fontFamily: SHEET_STAMP, fontSize: "0.78rem", fontWeight: 700, gap: "0.3rem 1.4rem", letterSpacing: "0.04em" }}>
            <span>Major update</span>{update.date && <span>{noticeDate(update.date)}</span>}
          </div>
          <div style={{ color: SHEET_PRINT, fontFamily: SHEET_FACE, fontSize: narrow ? "2.2rem" : "clamp(2.6rem, 6vw, 3.6rem)", fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1, marginTop: "0.35rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: SHEET_PRINT, fontFamily: SHEET_FACE, fontSize: "1.05rem", fontWeight: 500, marginTop: "0.5rem" }}>{banner.subtitle}</div>}
        </Reveal>
      </div>
      {/* The strip: a whole width of film, its frames pressed to pick one. */}
      <Reveal delay={260} style={{ background: SHEET_STRIP, overflowX: "auto" }}>
        <svg className="oh-upd-svg" role="group" aria-label="Pick a photo" viewBox="0 0 516 108" style={{ display: "block", height: "auto", minWidth: narrow ? "34rem" : "100%", width: "100%" }}>
          <rect width="516" height="108" fill={SHEET_STRIP} />
          {HOLES.map((x) => <g key={x} fill={SHEET_FILM}><rect x={x} y="6" width="8" height="6.5" rx="1.6" /><rect x={x} y="95.5" width="8" height="6.5" rx="1.6" /></g>)}
          {FRAMES.map((frame, index) => {
            const x = 12 + index * 83;
            const on = picked === index;
            return (
              <g key={frame.no} role="button" tabIndex={0} aria-pressed={on} aria-label={`Photo ${frame.no}`} onClick={() => setPicked(index)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setPicked(index); } }} style={{ cursor: "pointer" }}>
                <g transform={`translate(${x} 27)`} opacity={on ? 1 : 0.62}>{frame.draw}</g>
                <text x={x} y="91.5" fill={SHEET_EDGE} fontFamily={SHEET_STAMP} fontSize="7.5" fontWeight="700">{`▸ ${frame.no}`}</text>
                <text x={x + 40} y="23.5" fill={SHEET_EDGE} fontFamily={SHEET_STAMP} fontSize="7" fontWeight="700" opacity="0.8">{index % 2 ? "ROSTRA 400" : "SAFETY FILM"}</text>
                {on && (
                  <g key={`ring${picked}`}>
                    <path d={`M${x + 8} 33 C${x + 30} 14 ${x + 76} 16 ${x + 77} 50 C${x + 78} 88 ${x + 20} 94 ${x - 2} 72 C${x - 14} 54 ${x - 4} 34 ${x + 22} 24`} fill="none" stroke={SHEET_PENCIL} strokeDasharray="330" strokeLinecap="round" strokeWidth="3.2" style={still ? undefined : { animation: "ohSheetRing 900ms cubic-bezier(0.3, 0.6, 0.3, 1) both" }} />
                    {[0, 1, 2].map((n) => (
                      <path key={n} d="M0 3.4C-4.4-1.6-1.8-4.4 0-2.2 1.8-4.4 4.4-1.6 0 3.4z" fill={SHEET_PENCIL} style={still ? { transform: `translate(${x + 24 + n * 12}px, 52px)` } : { ...forever(still, "ohUpdPulse", 1500 + n * 260, 900 + n * 300), transform: `translate(${x + 24 + n * 12}px, ${56 - n * 7}px) scale(${1.1 + n * 0.25})` }} />
                    ))}
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </Reveal>
      <div style={{ padding: `0.8rem ${pad} 0` }}>
        <div aria-live="polite" style={{ alignItems: "baseline", color: SHEET_PRINT, display: "flex", fontFamily: SHEET_FACE, fontSize: "0.9rem", gap: "0.5rem" }}>
          <span style={{ color: SHEET_PENCIL, fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.02em" }}>{FRAMES[picked].likes}</span> <span>likes, if you post this one</span>
        </div>
        {banner.lead && <Reveal delay={380}><p style={{ color: SHEET_SOFT, fontFamily: SHEET_FACE, fontSize: "0.98rem", lineHeight: 1.6, margin: "0.6rem 0 1.1rem", maxWidth: "44rem" }}>{banner.lead}</p></Reveal>}
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.8rem" }}>
        <FeatureCards
          accent={SHEET_EDGE}
          caps={false}
          columns={narrow ? "1fr" : "1fr 1fr"}
          card={{ background: SHEET_STRIP, border: "none", borderRadius: "3px", borderTop: `2px solid ${SHEET_EDGE}` }}
          delay={480}
          font={SHEET_FACE}
          sections={banner.sections ?? []}
          soft={SHEET_SOFT}
        />
      </div>
    </Plate>
  );
};

export default ContactSheet;
