/*! Open Historia — the cash and identities update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Cash in his pocket and lives of his own (HazePURPLEx, 2026-12-14: "if you become a criminal makes no sense to be paid
// into your bank account"; "you click a button and you become it"). Dressed as a street at night: a man under the one
// lamp, the light swaying, his breath on the cold. The two buttons are the Identities tab's: be yourself and he is in a
// coat with your bank and your cash; become the other man and the mask goes on, and the wallet shown is that man's.
// With Reduce motion the lamp keeps still and the mask simply changes.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { NIGHT_BRICK, NIGHT_CHALK, NIGHT_LAMP, NIGHT_NOTE, NIGHT_SANS, NIGHT_SERIF, NIGHT_TARMAC, NIGHT_WALL } from "./doubleLifeChrome.js";

const CHALK_SOFT = "rgba(236,232,223,0.74)";
// The two lives the picture switches between.
const LIVES = Object.freeze({
  you: { label: "You", bank: "£2,940", cash: "£60", note: "Card for the shop, cash for the pub." },
  him: { label: "The other man", bank: "£0", cash: "£1,840", note: "Paid in cash. Nothing in your name." },
});

const Wallet = ({ life }) => (
  <div style={{ background: NIGHT_WALL, border: `1px solid ${NIGHT_NOTE}`, borderRadius: "10px", padding: "0.8rem 0.9rem" }}>
    <div style={{ color: NIGHT_NOTE, fontFamily: NIGHT_SANS, fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase" }}>{life.label}</div>
    <div style={{ display: "flex", gap: "1.2rem", marginTop: "0.35rem" }}>
      <div>
        <div style={{ color: CHALK_SOFT, fontFamily: NIGHT_SANS, fontSize: "0.72rem" }}>In the bank</div>
        <div style={{ color: NIGHT_CHALK, fontFamily: NIGHT_SERIF, fontSize: "1.35rem", fontWeight: 700 }}>{life.bank}</div>
      </div>
      <div>
        <div style={{ color: CHALK_SOFT, fontFamily: NIGHT_SANS, fontSize: "0.72rem" }}>Cash on him</div>
        <div style={{ color: NIGHT_LAMP, fontFamily: NIGHT_SERIF, fontSize: "1.35rem", fontWeight: 700 }}>{life.cash}</div>
      </div>
    </div>
    <div style={{ color: CHALK_SOFT, fontFamily: NIGHT_SANS, fontSize: "0.78rem", marginTop: "0.3rem" }}>{life.note}</div>
  </div>
);

const DoubleLife = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  const [who, setWho] = useState("him");
  const masked = who === "him";
  return (
    <Plate surface={{ background: NIGHT_TARMAC, border: "1px solid rgba(245,179,1,0.3)", borderRadius: "16px" }}>
      <Brackets colour={NIGHT_LAMP} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={120} style={{ background: NIGHT_WALL, borderBottom: "1px solid rgba(245,179,1,0.25)", overflow: "hidden", position: "relative" }}>
        <svg aria-hidden="true" className="oh-upd-svg" style={{ display: "block", width: "100%", height: narrow ? "6.5rem" : "8rem" }} viewBox="0 0 400 110" preserveAspectRatio="xMidYMid meet">
          {/* Brick walls either side, their windows dark but one. */}
          {[0, 300].map((x) => (
            <g key={x}>
              <rect x={x} y="8" width="100" height="92" fill={NIGHT_BRICK} />
              {[0, 1, 2].map((row) => [0, 1].map((col) => (
                <rect key={`${row}-${col}`} x={x + 18 + col * 42} y={20 + row * 26} width="22" height="14"
                  fill={x === 300 && row === 0 && col === 1 ? NIGHT_LAMP : NIGHT_TARMAC}
                  style={x === 300 && row === 0 && col === 1 ? forever(still, "ohUpdPulse", 4200) : undefined} />
              )))}
            </g>
          ))}
          <rect x="0" y="100" width="400" height="10" fill={NIGHT_TARMAC} />
          {/* The lamp and its pool of light, swaying a little in the wind. */}
          <rect x="246" y="14" width="4" height="86" fill="#2a3034" />
          <rect x="232" y="12" width="22" height="4" fill="#2a3034" />
          <g style={{ transformBox: "fill-box", transformOrigin: "50% 0%", ...forever(still, "ohUpdSway", 5200, 0, "ease-in-out") }}>
            <rect x="228" y="16" width="10" height="7" fill={NIGHT_LAMP} />
            <path d="M233 23 L196 100 L270 100 Z" fill="rgba(245,179,1,0.16)" />
          </g>
          <ellipse cx="233" cy="102" rx="44" ry="4" fill="rgba(245,179,1,0.22)" />
          {/* Him, in his coat, under the lamp; his breath on the cold air. */}
          <g transform="translate(218 0)">
            <rect x="4" y="58" width="22" height="34" rx="4" fill={masked ? "#0b0d0f" : "#3b4a55"} />
            <rect x="7" y="92" width="6" height="9" fill="#0b0d0f" />
            <rect x="17" y="92" width="6" height="9" fill="#0b0d0f" />
            <circle cx="15" cy="50" r="8" fill="#d9b99b" />
            {masked && <rect key="mask" x="7" y="46" width="16" height="6" rx="2" fill="#0b0d0f" style={motion(still, "ohUpdFade", 400)} />}
            {masked && <rect key="hood" x="6" y="40" width="18" height="6" rx="3" fill="#0b0d0f" style={motion(still, "ohUpdFade", 400)} />}
            {/* The notes in his hand. */}
            <rect x="24" y="72" width="10" height="6" fill={NIGHT_NOTE} transform="rotate(-12 29 75)" />
            <circle cx="30" cy="46" r="2.5" fill="rgba(236,232,223,0.35)" style={forever(still, "ohUpdTwinkle", 2600)} />
            <circle cx="35" cy="43" r="2" fill="rgba(236,232,223,0.25)" style={forever(still, "ohUpdTwinkle", 2600, 400)} />
          </g>
        </svg>
      </Reveal>
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.6rem", gridTemplateColumns: narrow ? "1fr" : "minmax(0, 1.15fr) minmax(0, 1fr)", padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <div>
          <Reveal delay={260}>
            <div style={{ color: NIGHT_LAMP, fontFamily: NIGHT_SANS, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" }}>
              Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
            </div>
            <div style={{ color: NIGHT_CHALK, fontFamily: NIGHT_SERIF, fontSize: narrow ? "2rem" : "clamp(2.2rem, 5vw, 3rem)", fontWeight: 700, lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: NIGHT_NOTE, fontFamily: NIGHT_SANS, fontSize: "1.02rem", fontWeight: 600, marginTop: "0.3rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && (
            <Reveal delay={380}>
              <p style={{ color: CHALK_SOFT, fontFamily: NIGHT_SANS, fontSize: "0.98rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
            </Reveal>
          )}
        </div>
        <Reveal delay={480}>
          <Wallet life={LIVES[who]} />
          <div role="group" aria-label="Who you are" style={{ display: "flex", gap: "0.35rem", justifyContent: "center", marginTop: "0.6rem" }}>
            {[["you", "Be yourself"], ["him", "Become him"]].map(([key, label]) => (
              <button key={key} type="button" className="oh-tap" aria-pressed={who === key} onClick={() => setWho(key)}
                style={{ background: who === key ? NIGHT_LAMP : "transparent", border: `1px solid ${NIGHT_LAMP}`, borderRadius: "999px", color: who === key ? NIGHT_TARMAC : NIGHT_LAMP, cursor: "pointer", fontFamily: NIGHT_SANS, fontSize: "0.78rem", fontWeight: 700, minHeight: "2.2rem", padding: "0 0.9rem", touchAction: "manipulation" }}>
                {label}
              </button>
            ))}
          </div>
        </Reveal>
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={NIGHT_LAMP}>
          <span style={{ color: NIGHT_NOTE, display: "inline-flex" }}>{ICONS.star(18)}</span>
        </Rule>
        <FeatureCards
          accent={NIGHT_LAMP}
          caps={false}
          card={{ background: "rgba(236,232,223,0.04)", border: "1px solid rgba(143,191,154,0.24)", borderRadius: "10px" }}
          delay={560}
          font={NIGHT_SANS}
          sections={banner.sections ?? []}
          soft={CHALK_SOFT}
        />
      </div>
    </Plate>
  );
};

export default DoubleLife;
