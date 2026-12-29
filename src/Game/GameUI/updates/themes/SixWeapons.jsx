/*! Open Historia — the notice of the six new superweapons © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three of them to a page. The one that is chosen has the whole width, drawn in slowly; below it hang the three, each a button with its own picture, name and
// lines. They take turns by themselves till one is pressed. Still (Reduce motion), the first is shown and nothing moves by itself.
import React, { useEffect, useState } from "react";

import { Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";

const NIGHT = "#020303", IRON = "#15181c", EDGE = "#363c44", BONE = "#e9e4d8", SOFT = "#b9b6ae", COLD = "#8fc0ee", EMBER = "#f0935a", TURN_MS = 6500;
// (What each burns with: cold light or fire. Its picture is the one on its card.)
const LIGHT = { storm: COLD, hush: COLD, knell: COLD, grasp: COLD, scythe: EMBER, maw: EMBER };
const pictureOf = (file) => `${import.meta.env?.BASE_URL || "/"}space-age/works/${file}.webp`;

export default function SixWeapons({ banner, update }) {
  const still = useStill(), narrow = useNarrow(), [at, setAt] = useState(0), [pressed, setPressed] = useState(false), sections = banner.sections ?? [], shown = sections[at] ?? sections[0], light = LIGHT[shown?.picture] ?? COLD;
  useEffect(() => {
    if (still || pressed || sections.length < 2) return undefined;
    const timer = setInterval(() => setAt((n) => (n + 1) % sections.length), TURN_MS);
    return () => clearInterval(timer);
  }, [still, pressed, sections.length]);
  return (
    <Plate surface={{ background: NIGHT, border: `1px solid ${EDGE}`, borderRadius: "4px", fontFamily: "Figtree, system-ui, sans-serif" }}>
      <div style={{ aspectRatio: narrow ? "736 / 336" : "736 / 270", overflow: "hidden", position: "relative" }}>
        {sections.map((one, n) => (
          <div aria-hidden={n !== at} key={one.heading} style={{ inset: 0, opacity: n === at ? 1 : 0, position: "absolute", transition: still ? "none" : "opacity 900ms cubic-bezier(0.4, 0, 0.6, 1)" }}>
            <img alt={n === at ? one.heading : ""} src={pictureOf(one.picture)} style={{ display: "block", height: "100%", objectFit: "cover", objectPosition: "50% 25%", width: "100%", ...(n === at ? motion(still, "sixWeaponsNear", TURN_MS + 1500, 0, "linear") : {}) }} />
          </div>
        ))}
        <style>{"@keyframes sixWeaponsNear { from { transform: scale(1); } to { transform: scale(1.07); } }"}</style>
        {!narrow && <div style={{ bottom: "1rem", color: BONE, fontSize: "1.05rem", fontWeight: 700, left: "1.6rem", position: "absolute", textShadow: "0 1px 6px #000" }}>{shown?.heading}</div>}
      </div>
      <div style={{ background: EDGE, height: "2px", position: "relative" }}>
        <div style={{ background: light, height: "2px", left: `${(at * 100) / Math.max(1, sections.length)}%`, position: "absolute", transition: still ? "none" : "left 500ms cubic-bezier(0.2, 0.7, 0.2, 1)", width: `${100 / Math.max(1, sections.length)}%`, ...forever(still, "ohUpdPulse", 2600) }} />
      </div>
      <div style={{ padding: narrow ? "1rem" : "1.4rem 1.6rem 1.6rem" }}>
        <Reveal delay={200}>
          <div style={{ color: SOFT, fontSize: "0.88rem", fontWeight: 600 }}>{noticeDate(update.date)}</div>
          <div style={{ color: BONE, fontSize: narrow ? "1.7rem" : "2.4rem", fontWeight: 800, letterSpacing: "-0.015em", lineHeight: 1.1, marginTop: "0.15rem" }}>{banner.title}</div>
          <div style={{ color: SOFT, fontSize: narrow ? "0.96rem" : "1.04rem", lineHeight: 1.5, marginTop: "0.5rem", maxWidth: "46rem" }}>{banner.lead}</div>
        </Reveal>
        <div style={{ display: "grid", gap: "0.8rem", gridTemplateColumns: narrow ? "1fr" : `repeat(${Math.max(1, sections.length)}, minmax(0, 1fr))`, marginTop: "1.1rem" }}>
          {sections.map((one, n) => {
            const on = n === at, own = LIGHT[one.picture] ?? COLD;
            return (
              <Reveal delay={360 + n * 130} key={one.heading} style={{ display: "flex" }}>
                <button aria-label={one.heading} aria-pressed={on} onClick={() => { setAt(n); setPressed(true); }} style={{ background: IRON, border: `1px solid ${on ? own : EDGE}`, borderRadius: "3px", color: SOFT, cursor: "pointer", display: "flex", flexDirection: "column", font: "inherit", overflow: "hidden", padding: 0, textAlign: "left", width: "100%" }} type="button">
                  {!narrow && <img alt="" src={pictureOf(one.picture)} style={{ aspectRatio: "736 / 300", display: "block", objectFit: "cover", opacity: on ? 1 : 0.62, width: "100%" }} />}
                  <span style={{ display: "block", padding: "0.75rem 0.9rem 0.9rem" }}>
                    <span style={{ color: own, display: "block", fontSize: "1.02rem", fontWeight: 750 }}>{one.heading}</span>
                    {(one.items ?? []).map((line) => <span key={line} style={{ display: "block", fontSize: "0.86rem", lineHeight: 1.45, marginTop: "0.42rem" }}>{line}</span>)}
                  </span>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>
    </Plate>
  );
}
