/*! Open Historia — the homes and property update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How can we improve buildings and ownership of homes?" (HazePURPLEx, 2026-12-15): the home he lives in, house prices
// that move, letting, mortgages, property held by his companies and work that adds to a property. Dressed as a terraced
// street at dusk: brick houses under slate roofs, their windows lighting one by one, and a green front door. With
// Reduce motion the windows are simply lit.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React from "react";

import { Brackets, FeatureCards, Plate, Reveal, Rule, forever, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { HOMES_BRICK, HOMES_DOOR, HOMES_INK, HOMES_LAMP, HOMES_PALE, HOMES_SANS, HOMES_SLATE } from "./homesChrome.js";

const PALE_SOFT = "rgba(250,250,249,0.74)";
const HOUSES = [20, 96, 172, 248, 324];

const Homes = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: HOMES_INK, border: "1px solid rgba(253,230,138,0.3)", borderRadius: "14px" }}>
      <Brackets colour={HOMES_LAMP} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={120} style={{ background: "#292524", borderBottom: "1px solid rgba(253,230,138,0.22)", overflow: "hidden" }}>
        <svg aria-hidden="true" className="oh-upd-svg" style={{ display: "block", width: "100%", height: narrow ? "6.5rem" : "8rem" }} viewBox="0 0 400 110" preserveAspectRatio="xMidYMid meet">
          {/* A terraced street: brick fronts under slate roofs, two windows up and one down, a door each. */}
          {HOUSES.map((x, index) => (
            <g key={x}>
              <polygon points={`${x},44 ${x + 38},24 ${x + 76},44`} fill={HOMES_SLATE} />
              <rect x={x} y="44" width="76" height="58" fill={HOMES_BRICK} stroke={HOMES_INK} strokeWidth="1.5" />
              {[[x + 10, 52], [x + 46, 52], [x + 46, 76]].map(([wx, wy], w) => (
                <rect key={w} x={wx} y={wy} width="20" height="16" fill={HOMES_LAMP} stroke={HOMES_INK} strokeWidth="1.5" style={forever(still, "ohUpdTwinkle", 3200, (index * 3 + w) * 260)} />
              ))}
              <rect x={x + 12} y="76" width="18" height="26" rx="1" fill={index === 2 ? HOMES_DOOR : HOMES_INK} />
              {index === 2 && <circle cx={x + 26} cy="90" r="1.6" fill={HOMES_LAMP} />}
            </g>
          ))}
          <rect x="0" y="102" width="400" height="8" fill={HOMES_INK} />
        </svg>
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={260}>
          <div style={{ color: HOMES_LAMP, fontFamily: HOMES_SANS, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: HOMES_PALE, fontFamily: HOMES_SANS, fontSize: narrow ? "1.9rem" : "clamp(2.1rem, 5vw, 2.9rem)", fontWeight: 800, lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: HOMES_LAMP, fontFamily: HOMES_SANS, fontSize: "1.02rem", fontWeight: 600, marginTop: "0.3rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={380}>
            <p style={{ color: PALE_SOFT, fontFamily: HOMES_SANS, fontSize: "0.98rem", lineHeight: 1.6, margin: "0.9rem 0 0", maxWidth: "46rem" }}>{banner.lead}</p>
          </Reveal>
        )}
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={HOMES_LAMP}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><polygon points="2,9 9,3 16,9" fill={HOMES_LAMP} /><rect x="4" y="9" width="10" height="7" fill={HOMES_LAMP} /><rect x="8" y="11" width="3" height="5" fill={HOMES_INK} /></svg>
        </Rule>
        <FeatureCards
          accent={HOMES_LAMP}
          caps={false}
          card={{ background: "rgba(250,250,249,0.04)", border: "1px solid rgba(253,230,138,0.22)", borderRadius: "10px" }}
          delay={500}
          font={HOMES_SANS}
          sections={banner.sections ?? []}
          soft={PALE_SOFT}
        />
      </div>
    </Plate>
  );
};

export default Homes;
