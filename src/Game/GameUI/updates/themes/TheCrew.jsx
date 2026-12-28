/*! Open Historia — the notice of a ship's crew © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three rooms of a ship with its crew at work, as the game draws them, seen through the door between two rooms: it slides shut and open again on the next.
import React, { useEffect, useState } from "react";
import { FeatureCards, Plate, Reveal, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { CREW_DARK, CREW_INK, CREW_LAMP, CREW_LINE, CREW_PANEL, CREW_SOFT } from "./theCrewChrome.js";

const ROOMS = [["Mess", "mess"], ["Bridge", "bridge"], ["Medical bay", "bay"]], STAYS = 5600, SHUTS = 520;
const leaf = (left, shut, still) => ({ background: "#8d8f8d", bottom: 0, [left ? "borderRight" : "borderLeft"]: "3px solid #2b2d2e", boxShadow: "inset 0 0 0 10px #a9aaa6, inset 0 0 0 13px #5f6365", [left ? "left" : "right"]: 0, position: "absolute", top: 0, transform: shut ? "none" : `translateX(${left ? "-101%" : "101%"})`, transition: still ? "none" : `transform ${SHUTS}ms cubic-bezier(.6,0,.3,1)`, width: "50%" });

function Doorway({ still, narrow }) {
  const [at, setAt] = useState(0), [next, setNext] = useState(-1), [his, setHis] = useState(false), shut = next >= 0, base = import.meta.env?.BASE_URL || "/";
  useEffect(() => { if (still || his || shut) return undefined; const timer = window.setTimeout(() => setNext((at + 1) % ROOMS.length), STAYS); return () => window.clearTimeout(timer); }, [at, still, his, shut]);
  // (Behind the shut door the room is changed for the next.)
  useEffect(() => { if (!shut) return undefined; const timer = window.setTimeout(() => { setAt(next); setNext(-1); }, still ? 0 : SHUTS + 160); return () => window.clearTimeout(timer); }, [shut, next, still]);
  return <div>
    <div style={{ aspectRatio: narrow ? "4 / 3" : "1160 / 500", background: CREW_DARK, border: "10px solid #93492f", borderRadius: "26px", overflow: "hidden", position: "relative" }}>
      {ROOMS.map(([name, file], n) => <img alt={n === at ? name : ""} key={file} src={`${base}space-age/crew/${file}.webp`} style={{ height: "100%", inset: 0, objectFit: "cover", opacity: n === at ? 1 : 0, position: "absolute", width: "100%" }} />)}
      <i aria-hidden="true" style={leaf(true, shut, still)} /><i aria-hidden="true" style={leaf(false, shut, still)} />
    </div>
    <div style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", marginTop: "0.6rem" }}>
      {ROOMS.map(([name, file], n) => <button type="button" key={file} aria-pressed={n === at} onClick={() => { setHis(true); if (n !== at) setNext(n); }} style={{ background: n === at ? "#2c241b" : CREW_PANEL, border: `1px solid ${n === at ? CREW_LAMP : CREW_LINE}`, borderRadius: "10px", color: CREW_INK, cursor: "pointer", font: "inherit", fontWeight: 700, minHeight: "2.8rem", padding: "0.4rem 0.75rem" }}>{name}</button>)}
    </div>
  </div>;
}

export default function TheCrew({ banner, update }) {
  const still = useStill(), narrow = useNarrow(820);
  return (
    <Plate surface={{ background: CREW_DARK, border: `1px solid ${CREW_LINE}`, borderRadius: "16px", fontFamily: "Figtree, system-ui, sans-serif" }}>
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.25rem", padding: narrow ? "1.1rem 1rem" : "1.6rem 1.8rem 1.8rem" }}>
        <Reveal delay={80}>
          <div style={{ color: CREW_LAMP, fontSize: "0.9rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
          <div style={{ color: CREW_INK, fontSize: narrow ? "2rem" : "2.8rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.05, marginTop: "0.2rem" }}>{banner.title}</div>
          <div style={{ color: CREW_SOFT, fontSize: narrow ? "0.98rem" : "1.05rem", lineHeight: 1.5, marginTop: "0.5rem", maxWidth: "46rem" }}>{banner.lead}</div>
        </Reveal>
        <Reveal delay={240} name="ohUpdFade"><Doorway narrow={narrow} still={still} /></Reveal>
        <FeatureCards accent={CREW_LAMP} caps={false} card={{ background: CREW_PANEL, border: `1px solid ${CREW_LINE}`, borderRadius: "10px" }} columns={narrow ? "minmax(0, 1fr)" : `repeat(${(banner.sections ?? []).length}, minmax(0, 1fr))`} delay={420} sections={banner.sections ?? []} soft={CREW_SOFT} />
      </div>
    </Plate>
  );
}
