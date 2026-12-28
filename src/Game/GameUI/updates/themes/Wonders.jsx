/*! Open Historia — the notice of what goes on round your ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A logbook of sights: the one he looks at large, drifting slowly as if his ship went by it, and the northern lights waving along the top of the page.
import React, { useEffect, useState } from "react";
import { FeatureCards, Plate, Reveal, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { SEEN_GREEN, SEEN_INK, SEEN_LINE, SEEN_NIGHT, SEEN_PANEL, SEEN_SOFT } from "./wondersChrome.js";

const SIGHTS = [["night", "Northern lights", "Over the poles of the Earth"], ["yard", "Your shipyards", "Where a station of yours is built"], ["io", "Volcanoes on Io", "Beside Jupiter"], ["comet", "A comet close by", "Follow its tail"], ["storm", "The Stormweaver", "In the storms of Jupiter"], ["swarm", "A swarm", "At other stars"], ["maw", "The Maw", "In clouds of gas"]];
const STAYS = 5600, FOLDS = 190;

// The curtain: thin upright strips, each waving a little after the one before.
function Curtain({ still }) {
  return <div aria-hidden="true" style={{ display: "flex", gap: "1px", height: "3.4rem", overflow: "hidden" }}>
    <style>{"@keyframes ohWondersFold{0%,100%{transform:scaleY(.35);opacity:.25}50%{transform:scaleY(1);opacity:.8}}"}</style>
    {Array.from({ length: FOLDS }, (_, n) => { const high = 0.5 + 0.5 * Math.sin(n * 0.12) * Math.cos(n * 0.037); return <span key={n} style={{ ...(still ? {} : { animationDelay: `${(-n * 0.07).toFixed(2)}s`, animationDuration: "7s", animationIterationCount: "infinite", animationName: "ohWondersFold", animationTimingFunction: "ease-in-out" }), background: SEEN_GREEN, flex: "1 1 0", height: `${30 + 70 * high}%`, opacity: 0.25 + 0.4 * high, transformOrigin: "50% 0" }} />; })}
  </div>;
}

function Logbook({ still, narrow }) {
  const [at, setAt] = useState(0), [his, setHis] = useState(false), base = import.meta.env?.BASE_URL || "/";
  useEffect(() => { if (still || his) return undefined; const timer = window.setTimeout(() => setAt((at + 1) % SIGHTS.length), STAYS); return () => window.clearTimeout(timer); }, [at, still, his]);
  return <div style={{ display: "grid", gap: "0.8rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1fr) 16rem" }}>
    <div style={{ aspectRatio: "16 / 9", background: "#000", border: `1px solid ${SEEN_LINE}`, borderRadius: "14px", overflow: "hidden", position: "relative" }}>
      {SIGHTS.map(([file, name], n) => <img alt={n === at ? name : ""} key={file} src={`${base}space-age/wonders/seen/${file}.webp`} style={{ height: "100%", inset: 0, objectFit: "cover", opacity: n === at ? 1 : 0, position: "absolute", transform: still ? "none" : n === at ? "scale(1.12) translateX(-1.5%)" : "scale(1.02)", ...(still ? {} : { transitionDelay: n === at ? "0ms" : "0ms, 900ms", transitionDuration: n === at ? `900ms, ${STAYS + 900}ms` : "900ms, 0ms", transitionProperty: "opacity, transform", transitionTimingFunction: "ease, linear" }), width: "100%" }} />)}
    </div>
    <div style={{ display: "grid", gap: "0.35rem", gridTemplateColumns: narrow ? "repeat(2, minmax(0, 1fr))" : "minmax(0, 1fr)" }}>
      {SIGHTS.map(([file, name, where], n) => <button type="button" key={file} aria-label={name} aria-pressed={n === at} onClick={() => { setHis(true); setAt(n); }} style={{ background: n === at ? "#17251f" : "transparent", border: 0, borderLeft: `3px solid ${n === at ? SEEN_GREEN : SEEN_LINE}`, color: SEEN_INK, cursor: "pointer", font: "inherit", minHeight: "2.75rem", padding: "0.35rem 0.8rem", textAlign: "left" }}><b style={{ display: "block", fontSize: "0.98rem" }}>{name}</b><span style={{ color: SEEN_SOFT, fontSize: "0.82rem" }}>{where}</span></button>)}
    </div>
  </div>;
}

export default function Wonders({ banner, update }) {
  const still = useStill(), narrow = useNarrow(820);
  return (
    <Plate surface={{ background: SEEN_NIGHT, border: `1px solid ${SEEN_LINE}`, borderRadius: "18px", fontFamily: "Figtree, system-ui, sans-serif", overflow: "hidden" }}>
      <Curtain still={still} />
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.2rem", padding: narrow ? "0.6rem 1rem 1.2rem" : "0.6rem 1.8rem 1.8rem" }}>
        <Reveal delay={80}>
          <div style={{ color: SEEN_GREEN, fontSize: "0.9rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
          <div style={{ color: SEEN_INK, fontSize: narrow ? "2rem" : "2.8rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.05, marginTop: "0.2rem" }}>{banner.title}</div>
          <div style={{ color: SEEN_SOFT, fontSize: narrow ? "0.98rem" : "1.05rem", lineHeight: 1.5, marginTop: "0.5rem", maxWidth: "46rem" }}>{banner.lead}</div>
        </Reveal>
        <Reveal delay={240} name="ohUpdFade"><Logbook narrow={narrow} still={still} /></Reveal>
        <FeatureCards accent={SEEN_GREEN} caps={false} card={{ background: SEEN_PANEL, border: `1px solid ${SEEN_LINE}`, borderRadius: "14px" }} columns={narrow ? "minmax(0, 1fr)" : `repeat(${(banner.sections ?? []).length}, minmax(0, 1fr))`} delay={420} sections={banner.sections ?? []} soft={SEEN_SOFT} />
      </div>
    </Plate>
  );
}
