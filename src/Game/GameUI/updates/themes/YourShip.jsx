/*! Open Historia — the notice of flying your own ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The window of a cockpit: each of the four ships somewhere of its own, as the game draws it, with the light of the way rushing past from one to the next.
import React, { useEffect, useState } from "react";
import { Brackets, FeatureCards, Plate, Reveal, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { SHIP_INK, SHIP_LIGHT, SHIP_LINE, SHIP_NIGHT, SHIP_PANEL, SHIP_SOFT } from "./yourShipChrome.js";

const SHIPS = [["Kestrel", "earth", "Two fast guns"], ["Anvil", "jupiter", "One big gun that hits hard"], ["Splinter", "mars", "One steady beam"], ["Bastion", "saturn", "Missiles that chase what you aim at"]];
const STAYS = 5200, RUSH = 900;
// Lines out of the middle, each with a length and a place of its own along its way.
const LINES = Array.from({ length: 90 }, (_, n) => { const a = n * 2.39996, from = 60 + ((n * 97) % 260), long = 80 + ((n * 53) % 340); return { x1: 580 + Math.cos(a) * from, y1: 220 + Math.sin(a) * from, x2: 580 + Math.cos(a) * (from + long), y2: 220 + Math.sin(a) * (from + long), wide: 1 + (n % 4) * 0.8 }; });

function Window({ still, narrow }) {
  const [at, setAt] = useState(0), [rush, setRush] = useState(false), [his, setHis] = useState(false);
  useEffect(() => { if (still || his) return undefined; const timer = window.setTimeout(() => { setRush(true); setAt((at + 1) % SHIPS.length); }, STAYS); return () => window.clearTimeout(timer); }, [at, still, his]);
  useEffect(() => { if (!rush) return undefined; const timer = window.setTimeout(() => setRush(false), RUSH); return () => window.clearTimeout(timer); }, [rush, at]);
  const base = import.meta.env?.BASE_URL || "/";
  return <div>
    <div style={{ aspectRatio: narrow ? "4 / 3" : "1160 / 500", background: SHIP_NIGHT, border: `1px solid ${SHIP_LINE}`, borderRadius: "6px", overflow: "hidden", position: "relative" }}>
      {SHIPS.map(([name, file], n) => <img alt={n === at ? name : ""} key={name} src={`${base}space-age/own-ships/there/${file}.webp`} style={{ height: "100%", inset: 0, objectFit: "cover", opacity: n === at ? 1 : 0, position: "absolute", transform: still || n === at ? "none" : "scale(1.5)", transition: still ? "none" : "opacity 500ms ease 250ms, transform 1100ms cubic-bezier(.1,.7,.2,1) 150ms", width: "100%" }} />)}
      <svg aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1160 500" style={{ height: "100%", inset: 0, opacity: rush && !still ? 1 : 0, position: "absolute", transform: rush && !still ? "scale(2.1)" : "scale(.7)", transformOrigin: "50% 44%", transition: rush && !still ? "opacity 180ms linear, transform 900ms cubic-bezier(.4,0,.8,.4)" : "opacity 380ms cubic-bezier(0, 0, 1, 1)", width: "100%" }}>{LINES.map((one, n) => <line key={n} x1={one.x1} y1={one.y1} x2={one.x2} y2={one.y2} stroke={n % 3 ? "#dcecf6" : "#f2d9b4"} strokeOpacity={0.35 + (n % 5) * 0.13} strokeWidth={one.wide} />)}</svg>
      <Brackets colour={SHIP_LIGHT} inset="0.8rem" length="1.7rem" />
    </div>
    <div style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: narrow ? "repeat(2, minmax(0, 1fr))" : "repeat(4, minmax(0, 1fr))", marginTop: "0.6rem" }}>
      {SHIPS.map(([name, , gun], n) => <button type="button" key={name} aria-label={name} aria-pressed={n === at} onClick={() => { setHis(true); if (n !== at) { setRush(true); setAt(n); } }} style={{ background: n === at ? "#1c2a36" : SHIP_PANEL, border: `1px solid ${n === at ? SHIP_LIGHT : SHIP_LINE}`, borderRadius: "4px", color: SHIP_INK, cursor: "pointer", font: "inherit", minHeight: "3.4rem", padding: "0.5rem 0.75rem", textAlign: "left" }}><b style={{ display: "block", fontSize: "1rem" }}>{name}</b><span style={{ color: SHIP_SOFT, fontSize: "0.82rem" }}>{gun}</span></button>)}
    </div>
  </div>;
}

export default function YourShip({ banner, update }) {
  const still = useStill(), narrow = useNarrow(820);
  return (
    <Plate surface={{ background: SHIP_NIGHT, border: `1px solid ${SHIP_LINE}`, borderRadius: "8px", fontFamily: "Figtree, system-ui, sans-serif" }}>
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.25rem", padding: narrow ? "1.1rem 1rem" : "1.6rem 1.8rem 1.8rem" }}>
        <Reveal delay={80}>
          <div style={{ color: SHIP_LIGHT, fontSize: "0.9rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
          <div style={{ color: SHIP_INK, fontSize: narrow ? "2rem" : "2.8rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.05, marginTop: "0.2rem" }}>{banner.title}</div>
          <div style={{ color: SHIP_SOFT, fontSize: narrow ? "0.98rem" : "1.05rem", lineHeight: 1.5, marginTop: "0.5rem", maxWidth: "46rem" }}>{banner.lead}</div>
        </Reveal>
        <Reveal delay={240} name="ohUpdFade"><Window narrow={narrow} still={still} /></Reveal>
        <FeatureCards accent={SHIP_LIGHT} caps={false} card={{ background: SHIP_PANEL, border: `1px solid ${SHIP_LINE}`, borderRadius: "4px" }} columns={narrow ? "minmax(0, 1fr)" : `repeat(${(banner.sections ?? []).length}, minmax(0, 1fr))`} delay={420} sections={banner.sections ?? []} soft={SHIP_SOFT} />
      </div>
    </Plate>
  );
}
