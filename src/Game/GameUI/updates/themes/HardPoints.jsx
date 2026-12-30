/*! Open Historia — the notice of the weapons and the armor for your own ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first page (`scene: "weapons"`): what a pilot sees as he fires. At one side the rack, as it stands in a flight, each weapon a button; beside it the picture of the one that is chosen, with
// a gunsight that closes on it. They take turns by themselves till one is pressed. The second (`scene: "armor"`): the plates, and the four grades as bars that fill. Still (Reduce motion), nothing moves by itself.
import React, { useEffect, useState } from "react";

import { GRADES } from "../../../../runtime/space/age/gear.js";
import { WeaponSign } from "../../../Space/fly/arsenal/signs.jsx";
import { Plate, Reveal, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";

const HULL = "#0c1013", PANEL = "#141a1f", EDGE = "#34404a", INK = "#eef1ec", SOFT = "#aeb8bd", GOLD = "#e0b050", TURN_MS = 5200;
const MOVES = "@keyframes hardPointsClose { from { opacity: 0; transform: scale(1.7) rotate(18deg); } to { opacity: 1; transform: none; } } @keyframes hardPointsLoad { from { transform: scaleX(0); } to { transform: scaleX(1); } }";
const pictureOf = (key) => `${import.meta.env?.BASE_URL || "/"}space-age/ship-weapons/${key}.webp`;
const Bolt = ({ style }) => <svg aria-hidden="true" height="12" style={{ position: "absolute", ...style }} viewBox="0 0 12 12" width="12"><circle cx="6" cy="6" fill="#2a333a" r="5.5" stroke="#4a5761" /><path d="M3.4 8.6 8.6 3.4" stroke="#0c1013" strokeWidth="1.6" /></svg>;
const Sight = ({ still, name }) => (
  <svg aria-hidden="true" key={name} style={{ height: "58%", left: "50%", marginLeft: "-29%", position: "absolute", top: "14%", transformOrigin: "50% 50%", width: "58%", ...motion(still, "hardPointsClose", 620, 60) }} viewBox="0 0 200 200">
    <g fill="none" stroke={GOLD} strokeWidth="2.2"><path d="M20 52V20h32M148 20h32v32M180 148v32h-32M52 180H20v-32" /><path d="M100 4v16M100 180v16M4 100h16M180 100h16" strokeWidth="1.6" /></g>
  </svg>
);
const Head = ({ banner, update, narrow }) => (
  <Reveal delay={120}>
    <div style={{ color: GOLD, fontSize: "0.88rem", fontWeight: 600 }}>{noticeDate(update.date)}</div>
    <div style={{ color: INK, fontSize: narrow ? "1.7rem" : "2.3rem", fontWeight: 800, letterSpacing: "-0.015em", lineHeight: 1.1, marginTop: "0.15rem" }}>{banner.title}</div>
    <div style={{ color: SOFT, fontSize: narrow ? "0.96rem" : "1.04rem", lineHeight: 1.5, marginTop: "0.5rem", maxWidth: "46rem" }}>{banner.lead}</div>
  </Reveal>
);

const Weapons = ({ sections, narrow, still }) => {
  const [at, setAt] = useState(0), [pressed, setPressed] = useState(false), shown = sections[at] ?? sections[0], turns = !still && !pressed && sections.length > 1;
  useEffect(() => { if (!turns) return undefined; const timer = setInterval(() => setAt((n) => (n + 1) % sections.length), TURN_MS); return () => clearInterval(timer); }, [turns, sections.length]);
  return (
    <div style={{ display: "grid", gap: "0.9rem", gridTemplateColumns: narrow ? "1fr" : "minmax(0, 1fr) 13.5rem", marginTop: "1.1rem" }}>
      <div style={{ background: "#000", border: `1px solid ${EDGE}`, borderRadius: "10px", overflow: "hidden" }}>
        <div style={{ aspectRatio: "8 / 5", overflow: "hidden", position: "relative" }}>
          {sections.map((one, n) => <img alt={n === at ? one.heading : ""} aria-hidden={n !== at} key={one.picture} src={pictureOf(one.picture)} style={{ display: "block", height: "100%", inset: 0, objectFit: "cover", opacity: n === at ? 1 : 0, position: "absolute", transition: still ? "none" : "opacity 420ms cubic-bezier(0.4, 0, 0.6, 1)", width: "100%" }} />)}
          <Sight name={shown?.picture} still={still} />
        </div>
        <div aria-live="off" style={{ background: PANEL, borderTop: `1px solid ${EDGE}`, minHeight: narrow ? "6.4rem" : "5.2rem", padding: "0.75rem 1rem 0.85rem" }}>
          <div style={{ color: INK, fontSize: "1.1rem", fontWeight: 750 }}>{shown?.heading}</div>
          {(shown?.items ?? []).map((line) => <div key={line} style={{ color: SOFT, fontSize: "0.94rem", lineHeight: 1.45, marginTop: "0.2rem" }}>{line}</div>)}
        </div>
      </div>
      <div style={{ alignContent: "space-between", display: "grid", gap: "0.4rem", gridTemplateColumns: narrow ? "repeat(4, minmax(0, 1fr))" : "1fr" }}>
        {sections.map((one, n) => {
          const on = n === at;
          return (
            <Reveal delay={260 + n * 70} key={one.heading} style={{ display: "flex" }}>
              <button aria-label={one.heading} aria-pressed={on} onClick={() => { setAt(n); setPressed(true); }} style={{ alignItems: "center", background: on ? "#2b2517" : PANEL, border: `1px solid ${on ? GOLD : EDGE}`, borderRadius: "9px", color: on ? INK : SOFT, cursor: "pointer", display: "flex", font: "inherit", fontSize: "0.94rem", fontWeight: 600, gap: "0.6rem", justifyContent: narrow ? "center" : "flex-start", minHeight: "2.75rem", overflow: "hidden", padding: "0.3rem 0.7rem", position: "relative", textAlign: "left", width: "100%" }} type="button">
                <WeaponSign kind={one.picture} />{!narrow && <span>{one.heading}</span>}
                {on && <span key={`${one.picture} ${turns}`} style={{ background: GOLD, bottom: 0, height: "3px", left: 0, position: "absolute", transformOrigin: "left", width: "100%", ...motion(!turns, "hardPointsLoad", TURN_MS, 0, "linear") }} />}
              </button>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
};

const Armor = ({ sections, narrow, still, grades }) => (
  <>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem", marginTop: "1.1rem" }}>
      {sections.map((one, n) => (
        <Reveal delay={240 + n * 90} key={one.heading} style={{ display: "flex", flex: narrow ? "1 1 100%" : n < 3 ? "1 1 30%" : "1 1 45%" }}>
          <div style={{ background: PANEL, border: `1px solid ${EDGE}`, borderRadius: "10px", color: GOLD, display: "grid", gap: "0.2rem 0.8rem", alignContent: "start", gridTemplateColumns: "auto 1fr", padding: "0.8rem 0.95rem", width: "100%" }}>
            <WeaponSign kind={one.picture} /><div style={{ color: INK, fontSize: "1.02rem", fontWeight: 750 }}>{one.heading}</div>
            <div style={{ color: SOFT, fontSize: "0.92rem", gridColumn: 2, lineHeight: 1.45 }}>{(one.items ?? []).map((line) => <div key={line}>{line}</div>)}</div>
          </div>
        </Reveal>
      ))}
    </div>
    <div style={{ display: "grid", gap: "0.45rem", marginTop: "1.1rem" }}>
      {Object.values(GRADES).map((one, n) => (
        <Reveal delay={700 + n * 110} key={one.key}>
          <div style={{ alignItems: "center", display: "grid", gap: "0.8rem", gridTemplateColumns: narrow ? "4.6rem 1fr" : "5rem 11rem 1fr" }}>
            <b style={{ color: one.tint, fontSize: "0.98rem", fontWeight: 700 }}>{one.name}</b>
            {!narrow && <span style={{ background: "#232c33", borderRadius: "4px", height: "0.55rem", overflow: "hidden" }}><span style={{ background: one.tint, display: "block", height: "100%", transformOrigin: "left", width: `${(one.more / 1.8) * 100}%`, ...motion(still, "hardPointsLoad", 700, 800 + n * 110) }} /></span>}
            <span style={{ color: SOFT, fontSize: "0.92rem" }}>{grades?.[n]}</span>
          </div>
        </Reveal>
      ))}
    </div>
  </>
);

export default function HardPoints({ banner, update }) {
  const still = useStill(), narrow = useNarrow(), sections = banner.sections ?? [];
  return (
    <Plate surface={{ background: HULL, border: `1px solid ${EDGE}`, borderRadius: "14px", fontFamily: "Figtree, system-ui, sans-serif" }}>
      <style>{MOVES}</style>
      {!narrow && <><Bolt style={{ left: 12, top: 12 }} /><Bolt style={{ right: 12, top: 12 }} /><Bolt style={{ bottom: 12, left: 12 }} /><Bolt style={{ bottom: 12, right: 12 }} /></>}
      <div style={{ padding: narrow ? "1rem" : "1.7rem 2.1rem 2rem" }}>
        <Head {...{ banner, update, narrow }} />
        {banner.scene === "armor" ? <Armor grades={banner.items} {...{ sections, narrow, still }} /> : <Weapons {...{ sections, narrow, still }} />}
      </div>
    </Plate>
  );
}
