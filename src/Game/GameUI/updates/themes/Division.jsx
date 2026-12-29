/*! Open Historia — the "Brexit you can change" update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// HazePURPLEx's yes to "Brexit you can change", 28 December 2026. The House of Commons from above on 13 March 2019: 312 seats on one side, 308 on the
// other, each a dot. The button changes three minds: three gold dots cross the floor and the count turns, as pressing it in the game does. With Reduce
// motion they are simply on the other side.
//
// Flat shapes only: nothing is a gradient, nothing purple.
import React, { useState } from "react";
import { FeatureCards, Plate, Reveal, Rule, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { AYE, BENCH, BENCH_DEEP, GOLD, INK, NO, PAPER } from "./divisionChrome.js";

const FOR = 312, AGAINST = 308, MINDS = 3, ROWS = 7, STEP = 8;
const seats = (many, y) => Array.from({ length: many }, (_, at) => ({ x: 18 + Math.floor(at / ROWS) * STEP, y: y + (at % ROWS) * STEP }));
const TOP = seats(FOR, 16), BELOW = seats(AGAINST + MINDS, 126), LAST = FOR - MINDS;

const House = ({ turned, still }) => (
  <svg viewBox="0 0 392 194" role="img" aria-label={turned ? "For 309, Against 311" : "For 312, Against 308"} style={{ display: "block", width: "100%" }}>
    <rect width="392" height="194" fill={BENCH_DEEP} />
    <rect x="8" y="8" width="376" height="64" rx="3" fill={BENCH} /><rect x="8" y="118" width="376" height="64" rx="3" fill={BENCH} />
    <g stroke={NO} strokeOpacity="0.45" strokeWidth="1"><line x1="8" x2="384" y1="84" y2="84" /><line x1="8" x2="384" y1="106" y2="106" /></g>
    <rect x="176" y="89" width="40" height="12" rx="2" fill="#5b4326" /><line x1="182" x2="210" y1="95" y2="95" stroke={GOLD} strokeWidth="2.4" strokeLinecap="round" />
    <g style={motion(still, "ohUpdRise", 700, 200)}>{TOP.slice(0, LAST).map(({ x, y }) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.7" fill={AYE} />)}</g>
    <g style={motion(still, "ohUpdRise", 700, 350)}>{BELOW.slice(0, AGAINST).map(({ x, y }) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.7" fill={NO} />)}</g>
    {TOP.slice(LAST).map(({ x, y }, at) => { const to = BELOW[AGAINST + at]; return <circle key={at} cx={x} cy={y} r="3.4" fill={GOLD} style={{ transform: turned ? `translate(${to.x - x}px, ${to.y - y}px)` : "none", transition: still ? "none" : `transform 900ms ${at * 160}ms cubic-bezier(.3,.7,.2,1)` }} />; })}
  </svg>
);

const Count = ({ name, n, colour, wins }) => <span style={{ alignItems: "baseline", color: wins ? PAPER : "rgba(243,236,220,0.6)", display: "inline-flex", gap: "0.45rem" }}><span style={{ background: colour, borderRadius: "50%", display: "inline-block", height: "0.6rem", width: "0.6rem" }} /><span>{name}</span><b style={{ fontSize: "1.35rem", fontVariantNumeric: "tabular-nums" }}>{n}</b></span>;

const Division = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow(), [turned, setTurned] = useState(false);
  return <Plate surface={{ background: BENCH_DEEP, border: `1px solid ${GOLD}`, borderRadius: "8px" }}>
    <div style={{ color: PAPER, padding: narrow ? "1.1rem" : "1.6rem 2rem" }}>
      <Reveal delay={120}>
        <div style={{ color: GOLD, fontSize: "0.8rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
        <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: narrow ? "1.7rem" : "2.4rem", fontWeight: 700, lineHeight: 1.1, margin: "0.2rem 0 0.5rem" }}>{banner.title}</h2>
        <p style={{ color: "rgba(243,236,220,0.82)", lineHeight: 1.5, margin: "0 0 1rem", maxWidth: "46rem" }}>{banner.lead}</p>
      </Reveal>
      <Reveal delay={260} style={{ background: BENCH_DEEP, border: "1px solid rgba(243,236,220,0.2)", borderRadius: "6px", overflow: "hidden" }}>
        <House turned={turned} still={still} />
        <div style={{ alignItems: "center", borderTop: "1px solid rgba(243,236,220,0.2)", display: "flex", flexWrap: "wrap", gap: "0.6rem 1.4rem", justifyContent: "space-between", padding: "0.6rem 0.9rem" }}>
          <span style={{ display: "inline-flex", flexWrap: "wrap", gap: "0.3rem 1.4rem" }}><Count name="For" n={turned ? FOR - MINDS : FOR} colour={AYE} wins={!turned} /><Count name="Against" n={turned ? AGAINST + MINDS : AGAINST} colour={NO} wins={turned} /></span>
          <button type="button" className="oh-tap" aria-pressed={turned} onClick={() => setTurned((now) => !now)} style={{ background: PAPER, border: "none", borderRadius: "5px", color: INK, cursor: "pointer", font: "inherit", fontWeight: 700, padding: "0.45rem 0.9rem" }}>{turned ? "As it really went" : "Change 3 minds"}</button>
        </div>
      </Reveal>
      <Rule colour={GOLD} />
      <FeatureCards accent={GOLD} delay={420} sections={banner.sections ?? []} />
    </div>
  </Plate>;
};
export default Division;
