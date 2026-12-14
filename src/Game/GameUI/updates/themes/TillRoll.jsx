/*! Open Historia — the businesses update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Businesses that run themselves (HazePURPLEx, 2026-12-14: "automate it to actually work and pick up more users"): a
// business counts its customers and orders, pays what they make each time skip and takes its costs. Dressed as a till
// at closing: a receipt prints out the week of a delivery business, line by line, while a rider runs his drops along
// the street above. The rider buttons are the receipt's: take on riders and the orders it loses turn into orders it
// serves, worked out the way the game works them out. With Reduce motion the rider keeps still and the receipt is
// simply there.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { TILL_AMBER, TILL_COUNTER, TILL_GREEN, TILL_INK, TILL_MONO, TILL_PANEL, TILL_PAPER, TILL_RED, TILL_SANS } from "./tillRollChrome.js";

const PAPER_SOFT = "rgba(244,239,226,0.74)";
// The week on the receipt: customers who order 0.4 times a week, £28 an order of which 25% is his, 100 drops a rider.
const CUSTOMERS = 980;
const A_WEEK = 0.4;
const ORDER = 28;
const CUT = 0.25;
const DROPS = 100;
const PROMO = 70;
const COSTS = 60;
const money = (value) => `${value < 0 ? "−" : ""}£${Math.abs(Math.round(value)).toLocaleString("en-GB")}`;
// The houses along the street the rider drops at (x in the 400 wide box).
const HOUSES = [70, 130, 190, 250, 310, 370];

const Line = ({ label, value, tone = TILL_INK, strong = false }) => (
  <div style={{ display: "flex", fontFamily: TILL_MONO, fontSize: "0.8rem", fontWeight: strong ? 800 : 500, gap: "0.5rem", lineHeight: 1.7 }}>
    <span style={{ color: TILL_INK }}>{label}</span>
    <span aria-hidden="true" style={{ borderBottom: "1px dotted rgba(31,41,51,0.35)", flex: 1, marginBottom: "0.45rem" }} />
    <span style={{ color: tone }}>{value}</span>
  </div>
);

const TillRoll = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  const [riders, setRiders] = useState(2);
  const wanted = Math.round(CUSTOMERS * A_WEEK);
  const served = Math.min(wanted, riders * DROPS);
  const lost = wanted - served;
  const taken = served * ORDER * CUT;
  const profit = taken - PROMO - COSTS;
  return (
    <Plate surface={{ background: TILL_COUNTER, border: "1px solid rgba(34,197,94,0.35)", borderRadius: "16px" }}>
      <Brackets colour={TILL_GREEN} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={120} style={{ background: TILL_PANEL, borderBottom: "1px solid rgba(245,158,11,0.25)", overflow: "hidden", position: "relative" }}>
        <svg aria-hidden="true" className="oh-upd-svg" style={{ display: "block", width: "100%", height: narrow ? "5.5rem" : "6.5rem" }} viewBox="0 0 400 90" preserveAspectRatio="xMidYMid meet">
          {/* The shop, the street and the houses it delivers to. */}
          <rect x="6" y="34" width="40" height="36" fill={TILL_GREEN} />
          <rect x="14" y="50" width="12" height="20" fill={TILL_COUNTER} />
          <rect x="30" y="44" width="10" height="10" fill={TILL_PAPER} />
          <path d="M4 34 L26 22 L48 34 Z" fill={TILL_AMBER} />
          <line x1="0" x2="400" y1="76" y2="76" stroke="rgba(244,239,226,0.25)" strokeDasharray="8 6" strokeWidth="2" />
          {HOUSES.map((x, index) => (
            <g key={x}>
              <rect x={x - 10} y="48" width="20" height="22" fill={index < riders * 1.5 ? TILL_PAPER : "rgba(244,239,226,0.25)"} />
              <path d={`M${x - 13} 48 L${x} 38 L${x + 13} 48 Z`} fill={index < riders * 1.5 ? TILL_RED : "rgba(239,68,68,0.3)"} />
            </g>
          ))}
          {/* His riders, each on the run from the shop to the far end and back. */}
          {Array.from({ length: riders }, (_, index) => (
            <g key={index} style={still ? { transform: `translateX(${60 + index * 90}px)` } : { "--oh-upd-from": "40px", "--oh-upd-to": "360px", ...forever(still, "ohUpdDrift", 3200 + index * 450, -index * 900, "cubic-bezier(0.45, 0, 0.55, 1)"), animationDirection: "alternate" }}>
              <circle cx="0" cy="80" r="4" fill={TILL_AMBER} />
              <rect x="-6" y="66" width="12" height="9" rx="2" fill={TILL_GREEN} />
            </g>
          ))}
        </svg>
      </Reveal>
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.6rem", gridTemplateColumns: narrow ? "1fr" : "minmax(0, 1.15fr) minmax(0, 1fr)", padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <div>
          <Reveal delay={260}>
            <div style={{ color: TILL_AMBER, fontFamily: TILL_MONO, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" }}>
              Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
            </div>
            <div style={{ color: TILL_PAPER, fontFamily: TILL_SANS, fontSize: narrow ? "2rem" : "clamp(2.2rem, 5vw, 3rem)", fontWeight: 900, lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: TILL_GREEN, fontFamily: TILL_SANS, fontSize: "1.02rem", fontWeight: 600, marginTop: "0.3rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && (
            <Reveal delay={380}>
              <p style={{ color: PAPER_SOFT, fontFamily: TILL_SANS, fontSize: "0.98rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
            </Reveal>
          )}
        </div>
        <Reveal delay={480}>
          <div style={{ background: TILL_PAPER, borderRadius: "4px 4px 0 0", boxShadow: "0 6px 0 rgba(0,0,0,0.25)", padding: "0.9rem 1rem 1rem" }}>
            <div style={{ color: TILL_INK, fontFamily: TILL_MONO, fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.2em", textAlign: "center" }}>THIS WEEK</div>
            <div aria-hidden="true" style={{ borderTop: "1px dashed rgba(31,41,51,0.4)", margin: "0.45rem 0" }} />
            <Line label="Customers" value={CUSTOMERS.toLocaleString("en-GB")} />
            <Line label="Orders wanted" value={wanted} />
            <Line label={`Served (${riders} rider${riders === 1 ? "" : "s"})`} value={served} />
            <Line label="Lost, no rider" value={lost} tone={lost ? TILL_RED : TILL_INK} />
            <Line label="Your 25% of £28" value={money(taken)} tone="#15803d" />
            <Line label="Free first order" value={money(-PROMO)} tone={TILL_RED} />
            <Line label="Running costs" value={money(-COSTS)} tone={TILL_RED} />
            <div aria-hidden="true" style={{ borderTop: "1px dashed rgba(31,41,51,0.4)", margin: "0.3rem 0" }} />
            <Line label="Into your Fortune" value={money(profit)} tone={profit < 0 ? TILL_RED : "#15803d"} strong />
            <div role="group" aria-label="Riders" style={{ display: "flex", gap: "0.35rem", justifyContent: "center", marginTop: "0.6rem" }}>
              {[1, 2, 3, 4].map((count) => (
                <button key={count} type="button" className="oh-tap" aria-pressed={count === riders} onClick={() => setRiders(count)}
                  style={{ background: count === riders ? TILL_INK : "transparent", border: `1px solid ${TILL_INK}`, borderRadius: "4px", color: count === riders ? TILL_PAPER : TILL_INK, cursor: "pointer", fontFamily: TILL_MONO, fontSize: "0.72rem", fontWeight: 700, minHeight: "2rem", minWidth: "2.6rem", touchAction: "manipulation" }}>
                  {count} rider{count === 1 ? "" : "s"}
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={TILL_AMBER}>
          <span style={{ color: TILL_GREEN, display: "inline-flex" }}>{ICONS.star(18)}</span>
        </Rule>
        <FeatureCards
          accent={TILL_AMBER}
          caps={false}
          card={{ background: "rgba(244,239,226,0.04)", border: "1px solid rgba(34,197,94,0.24)", borderRadius: "10px" }}
          delay={560}
          font={TILL_SANS}
          sections={banner.sections ?? []}
          soft={PAPER_SOFT}
        />
      </div>
    </Plate>
  );
};

export default TillRoll;
