/*! Open Historia — the Shadow Ledger update: its banners behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I want to create a secret identity that actually works like one" and "part of the Architect system of creating a
// shadow of women" (HazePURPLEx, 2026-12-12). Two pages, told apart by `banner.scene`:
//   masks   a man in a doorway's light, and a button that makes him the other man: his name, his coat, his voice
//           change on the card beside him (Become / Be yourself), as the Character screen's identities do.
//   war     the Warlord's Ledger as a map of his turf: each piece a button, held ones lit red, a contested one
//           flickering, a lost one grey; pressing one shows where it stands, what it pays and who presses it.
//   light   the Paragon's Ledger as a world his gifts reach: a light at the middle and the countries around it; each
//           gift is a button, and the countries that took it up light gold along a ray drawn out to them.
//   ledger  the Shadow Ledger drawn as a web: him at the middle, a thread drawing out to each family, a small light
//           at each for a child raised there; each family is a button that shows where it stands and what it reaches.
// With Reduce motion the threads stand drawn and the lights steady; the buttons still work.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { LEDGER_AMBER, LEDGER_IVORY, LEDGER_NIGHT, LEDGER_PAPER, LEDGER_SERIF, LEDGER_SOFT, LEDGER_TEAL } from "./shadowLedgerChrome.js";

const SELF = { name: "Zandar", look: "Grey hoodie, trainers", voice: "Quiet London", coat: "#475569", tone: LEDGER_IVORY };
const OTHER = { name: "Nightshade", look: "Long dark coat, slicked-back hair", voice: "Low Belfast accent", coat: "#111827", tone: LEDGER_AMBER };

const Masks = ({ still, narrow }) => {
  const [worn, setWorn] = useState(true);
  const who = worn ? OTHER : SELF;
  return (
    <div style={{ alignItems: "center", display: "flex", flexDirection: narrow ? "column" : "row", gap: "1rem", maxWidth: "100%" }}>
      <svg aria-hidden="true" className="oh-upd-svg" viewBox="0 0 160 190" width={narrow ? 130 : 160} height={narrow ? 154 : 190}>
        <rect x="35" y="8" width="90" height="176" rx="2" fill="#0f1a1c" stroke="rgba(45,212,191,0.35)" />
        <rect x="42" y="16" width="76" height="168" fill={LEDGER_PAPER} />
        <polygon points="42,184 118,184 150,190 10,190" fill="rgba(245,158,11,0.09)" style={forever(still, "ohUpdPulse", 4200)} />
        <g key={who.name} style={motion(still, "ohUpdFade", 500)}>
          <circle cx="80" cy="62" r="15" fill={who.tone === LEDGER_AMBER ? "#1f2937" : "#334155"} />
          {worn && <path d="M66 58 Q80 50 94 58" stroke={LEDGER_AMBER} strokeWidth="2.4" fill="none" />}
          <path d={worn ? "M56 182 L60 92 Q80 78 100 92 L104 182 Z" : "M60 182 L62 94 Q80 82 98 94 L100 182 Z"} fill={who.coat} stroke={worn ? "rgba(245,158,11,0.55)" : "rgba(236,245,243,0.25)"} />
          {worn && <line x1="80" y1="96" x2="80" y2="180" stroke="rgba(245,158,11,0.35)" strokeWidth="1" />}
        </g>
      </svg>
      <div style={{ background: LEDGER_PAPER, border: `1px solid ${worn ? "rgba(245,158,11,0.55)" : "rgba(236,245,243,0.18)"}`, borderRadius: "6px", minWidth: narrow ? 0 : "13.5rem", padding: "0.75rem 0.9rem", width: narrow ? "100%" : "auto" }}>
        <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
          <span style={{ color: who.tone, fontFamily: LEDGER_SERIF, fontSize: "1.15rem", fontWeight: 700 }}>{who.name}</span>
          {worn && <span style={{ background: LEDGER_AMBER, borderRadius: "999px", color: "#1c1204", fontSize: "0.58rem", fontWeight: 800, padding: "0.06rem 0.45rem" }}>You are him now</span>}
        </div>
        <div style={{ color: LEDGER_SOFT, fontSize: "0.72rem", marginTop: "0.3rem" }}>Looks: {who.look}</div>
        <div style={{ color: LEDGER_SOFT, fontSize: "0.72rem" }}>Sounds: {who.voice}</div>
        {worn && <div style={{ color: LEDGER_SOFT, fontSize: "0.72rem" }}>Money in his name: £42,000</div>}
        <button aria-label={worn ? "Be yourself" : "Become Nightshade"} className="oh-tap" onClick={() => setWorn((was) => !was)} type="button"
          style={{ background: "transparent", border: `1px solid ${worn ? LEDGER_IVORY : LEDGER_AMBER}`, borderRadius: "3px", color: worn ? LEDGER_IVORY : LEDGER_AMBER, cursor: "pointer", fontFamily: LEDGER_SERIF, fontSize: "0.74rem", fontWeight: 700, marginTop: "0.6rem", padding: "0.3rem 0.8rem" }}>
          {worn ? "Be yourself" : "Become"}
        </button>
      </div>
    </div>
  );
};

const FAMILIES = [
  { x: 40, y: 40, name: "The Hales", stands: "Treasury, rising", reach: "Politics · Money", kids: 1 },
  { x: 250, y: 46, name: "The Coles", stands: "A Fleet Street paper", reach: "Media", kids: 2 },
  { x: 268, y: 160, name: "The Brandts", stands: "A Mayfair bank", reach: "Money · Business", kids: 1 },
  { x: 34, y: 168, name: "The Reillys", stands: "The Met, a commander", reach: "Police", kids: 0 },
];

const Web = ({ still, narrow }) => {
  const [open, setOpen] = useState(0);
  const family = FAMILIES[open];
  return (
    <div style={{ maxWidth: "100%", width: narrow ? "100%" : "20rem" }}>
      <svg aria-hidden="true" className="oh-upd-svg" viewBox="0 0 300 200" width="100%" style={{ display: "block" }}>
        <rect x="1" y="1" width="298" height="198" rx="4" fill={LEDGER_PAPER} stroke="rgba(45,212,191,0.28)" />
        {[40, 80, 120, 160].map((y) => <line key={y} x1="10" y1={y} x2="290" y2={y} stroke="rgba(45,212,191,0.06)" />)}
        {FAMILIES.map((f, at) => {
          const length = Math.hypot(f.x - 150, f.y - 100);
          return (
            <line key={f.name} x1="150" y1="100" x2={f.x} y2={f.y} stroke={open === at ? LEDGER_TEAL : "rgba(45,212,191,0.45)"} strokeWidth={open === at ? 1.8 : 1.1}
              strokeDasharray={length} style={{ "--oh-upd-length": length, ...motion(still, "ohUpdDraw", 900, 250 + at * 220, "cubic-bezier(0.4, 0, 0.2, 1)") }} />
          );
        })}
        <circle cx="150" cy="100" r="9" fill={LEDGER_NIGHT} stroke={LEDGER_TEAL} strokeWidth="1.6" />
        <circle cx="150" cy="100" r="3" fill={LEDGER_TEAL} style={forever(still, "ohUpdPulse", 2400)} />
        {FAMILIES.map((f, at) => (
          <g key={f.name} style={motion(still, "ohUpdFade", 500, 900 + at * 220)}>
            <circle cx={f.x} cy={f.y} r={open === at ? 8 : 6} fill={LEDGER_NIGHT} stroke={LEDGER_TEAL} strokeWidth="1.4" />
            {Array.from({ length: f.kids }, (_, k) => (
              <circle key={k} cx={f.x + 14 + k * 9} cy={f.y - 10} r="3.2" fill={LEDGER_AMBER} style={forever(still, "ohUpdTwinkle", 2600, k * 500 + at * 300)} />
            ))}
          </g>
        ))}
      </svg>
      <div role="group" aria-label="The families" style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", marginTop: "0.5rem" }}>
        {FAMILIES.map((f, at) => (
          <button aria-label={`Show ${f.name}`} aria-pressed={open === at} className="oh-tap" key={f.name} onClick={() => setOpen(at)} type="button"
            style={{ background: open === at ? "rgba(45,212,191,0.14)" : "transparent", border: `1px solid ${open === at ? LEDGER_TEAL : "rgba(45,212,191,0.3)"}`, borderRadius: "3px", color: open === at ? LEDGER_TEAL : LEDGER_SOFT, cursor: "pointer", fontFamily: LEDGER_SERIF, fontSize: "0.7rem", padding: "0.2rem 0.5rem" }}>
            {f.name}
          </button>
        ))}
      </div>
      <div style={{ borderLeft: `2px solid ${LEDGER_TEAL}`, color: LEDGER_SOFT, fontSize: "0.72rem", marginTop: "0.5rem", padding: "0.1rem 0 0.1rem 0.6rem" }}>
        <span style={{ color: LEDGER_IVORY, fontWeight: 700 }}>{family.name}</span> · {family.stands} · {family.reach}{family.kids ? ` · ${family.kids} of his raised there` : ""}
      </div>
    </div>
  );
};

const WAR_RED = "#ef4444";
const TURF = [
  { name: "Hackney Wick", status: "held", pays: "£4,000 a month", by: "run by Nightshade", d: "M18 22 L92 14 L104 70 L30 82 Z" },
  { name: "Mare Street", status: "held", pays: "£1,200 a month", by: "taken from Ray Doyle", d: "M104 70 L92 14 L170 26 L176 64 Z" },
  { name: "Dock Gate 4", status: "contested", pays: "£700 a week", by: "Ray Doyle's men at the gate", d: "M176 64 L170 26 L260 18 L282 76 Z" },
  { name: "Dalston", status: "lost", pays: "nothing now", by: "lost to the Kurdish crews", d: "M30 82 L104 70 L120 150 L22 160 Z" },
  { name: "Canning Town", status: "held", pays: "£2,500 a month", by: "run by Katya", d: "M104 70 L176 64 L190 146 L120 150 Z" },
  { name: "The Old Port", status: "contested", pays: "£9,000 a month", by: "Sterling Hayes wants it", d: "M176 64 L282 76 L276 156 L190 146 Z" },
];
const TURF_FILL = { held: "rgba(239,68,68,0.55)", contested: "rgba(245,158,11,0.5)", lost: "rgba(236,245,243,0.08)" };
const TURF_LABEL = { held: "Held", contested: "Contested", lost: "Lost" };

const War = ({ still, narrow }) => {
  const [open, setOpen] = useState(2);
  const piece = TURF[open];
  return (
    <div style={{ maxWidth: "100%", width: narrow ? "100%" : "20rem" }}>
      <svg aria-hidden="true" className="oh-upd-svg" viewBox="0 0 300 175" width="100%" style={{ display: "block" }}>
        <rect x="1" y="1" width="298" height="173" rx="4" fill="#140c0c" stroke="rgba(239,68,68,0.35)" />
        <path d="M0 118 C60 110 110 128 160 116 S250 104 300 112" stroke="rgba(147,197,253,0.18)" strokeWidth="6" fill="none" />
        {TURF.map((turf, at) => (
          <path key={turf.name} d={turf.d} fill={TURF_FILL[turf.status]} stroke={open === at ? LEDGER_IVORY : "rgba(20,12,12,0.9)"} strokeWidth={open === at ? 2 : 1.4}
            style={turf.status === "contested" ? forever(still, "ohUpdPulse", 1600, at * 200) : motion(still, "ohUpdFade", 500, 200 + at * 160)} />
        ))}
      </svg>
      <div role="group" aria-label="His turf" style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", marginTop: "0.5rem" }}>
        {TURF.map((turf, at) => (
          <button aria-label={`Show ${turf.name}`} aria-pressed={open === at} className="oh-tap" key={turf.name} onClick={() => setOpen(at)} type="button"
            style={{ background: open === at ? "rgba(239,68,68,0.16)" : "transparent", border: `1px solid ${open === at ? WAR_RED : "rgba(239,68,68,0.3)"}`, borderRadius: "3px", color: open === at ? LEDGER_IVORY : LEDGER_SOFT, cursor: "pointer", fontFamily: LEDGER_SERIF, fontSize: "0.7rem", padding: "0.2rem 0.5rem" }}>
            {turf.name}
          </button>
        ))}
      </div>
      <div style={{ borderLeft: `2px solid ${WAR_RED}`, color: LEDGER_SOFT, fontSize: "0.72rem", marginTop: "0.5rem", padding: "0.1rem 0 0.1rem 0.6rem" }}>
        <span style={{ color: LEDGER_IVORY, fontWeight: 700 }}>{piece.name}</span> · <span style={{ color: piece.status === "held" ? "#fca5a5" : piece.status === "contested" ? LEDGER_AMBER : LEDGER_SOFT }}>{TURF_LABEL[piece.status]}</span> · pays {piece.pays} · {piece.by}
      </div>
    </div>
  );
};

const LIGHT_GOLD = "#facc15";
const LIGHT_GREEN = "#4ade80";
const PLACES = [
  { name: "Japan", x: 262, y: 60 }, { name: "Germany", x: 168, y: 28 }, { name: "France", x: 110, y: 34 }, { name: "Brazil", x: 66, y: 140 },
  { name: "India", x: 214, y: 128 }, { name: "Kenya", x: 150, y: 156 }, { name: "Canada", x: 36, y: 50 }, { name: "Korea", x: 276, y: 112 },
];
const GIFTS = [
  { name: "Halcyon cell", what: "a battery that holds a week", reach: ["Japan", "Germany", "Korea", "France"] },
  { name: "Sepsis screen", what: "a ten-minute test that saves lives", reach: ["India", "Kenya", "Brazil", "France", "Canada"] },
  { name: "Lumière", what: "a movement, now a party in France", reach: ["France", "Canada"] },
];

const Light = ({ still, narrow }) => {
  const [open, setOpen] = useState(0);
  const gift = GIFTS[open];
  return (
    <div style={{ maxWidth: "100%", width: narrow ? "100%" : "20rem" }}>
      <svg aria-hidden="true" className="oh-upd-svg" viewBox="0 0 300 180" width="100%" style={{ display: "block" }}>
        <rect x="1" y="1" width="298" height="178" rx="4" fill="#0e140f" stroke="rgba(74,222,128,0.35)" />
        <ellipse cx="150" cy="92" rx="128" ry="70" fill="none" stroke="rgba(74,222,128,0.12)" />
        <ellipse cx="150" cy="92" rx="70" ry="38" fill="none" stroke="rgba(74,222,128,0.1)" />
        {PLACES.filter((place) => gift.reach.includes(place.name)).map((place, at) => {
          const length = Math.hypot(place.x - 150, place.y - 92);
          return (
            <line key={`${gift.name}${place.name}`} x1="150" y1="92" x2={place.x} y2={place.y} stroke={LIGHT_GOLD} strokeOpacity="0.7" strokeWidth="1.2"
              strokeDasharray={length} style={{ "--oh-upd-length": length, ...motion(still, "ohUpdDraw", 700, 100 + at * 180, "cubic-bezier(0.4, 0, 0.2, 1)") }} />
          );
        })}
        {PLACES.map((place) => {
          const lit = gift.reach.includes(place.name);
          return (
            <g key={place.name}>
              <circle cx={place.x} cy={place.y} r={lit ? 6 : 4} fill={lit ? LIGHT_GOLD : "#0e140f"} stroke={lit ? LIGHT_GOLD : "rgba(74,222,128,0.45)"} strokeWidth="1.2" />
              <text x={place.x} y={place.y + (place.y > 92 ? 16 : -10)} fill={lit ? LEDGER_IVORY : LEDGER_SOFT} fontSize="9" textAnchor="middle" fontFamily={LEDGER_SERIF}>{place.name}</text>
            </g>
          );
        })}
        <circle cx="150" cy="92" r="14" fill="rgba(250,204,21,0.12)" style={forever(still, "ohUpdPulse", 2600)} />
        <circle cx="150" cy="92" r="7" fill={LIGHT_GOLD} />
      </svg>
      <div role="group" aria-label="What he gives" style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", marginTop: "0.5rem" }}>
        {GIFTS.map((entry, at) => (
          <button aria-label={`Show ${entry.name}`} aria-pressed={open === at} className="oh-tap" key={entry.name} onClick={() => setOpen(at)} type="button"
            style={{ background: open === at ? "rgba(250,204,21,0.14)" : "transparent", border: `1px solid ${open === at ? LIGHT_GOLD : "rgba(74,222,128,0.35)"}`, borderRadius: "3px", color: open === at ? LEDGER_IVORY : LEDGER_SOFT, cursor: "pointer", fontFamily: LEDGER_SERIF, fontSize: "0.7rem", padding: "0.2rem 0.5rem" }}>
            {entry.name}
          </button>
        ))}
      </div>
      <div style={{ borderLeft: `2px solid ${LIGHT_GOLD}`, color: LEDGER_SOFT, fontSize: "0.72rem", marginTop: "0.5rem", padding: "0.1rem 0 0.1rem 0.6rem" }}>
        <span style={{ color: LEDGER_IVORY, fontWeight: 700 }}>{gift.name}</span> · {gift.what} · taken up in {gift.reach.length} countries
      </div>
    </div>
  );
};

const ShadowLedger = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  const ledger = banner.scene === "ledger";
  const war = banner.scene === "war";
  const light = banner.scene === "light";
  const accent = light ? LIGHT_GREEN : war ? WAR_RED : ledger ? LEDGER_TEAL : LEDGER_AMBER;
  return (
    <Plate surface={{ background: LEDGER_NIGHT, border: "1px solid rgba(45,212,191,0.25)", borderRadius: "10px" }}>
      <div style={{ alignItems: "center", display: "flex", flexDirection: narrow ? "column" : "row", gap: narrow ? "1.4rem" : "2rem", padding: narrow ? "1.3rem 1.1rem 0.6rem" : "2.2rem 2rem 0.8rem" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Reveal delay={150}>
            <div style={{ color: accent, fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" }}>
              Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
            </div>
            <div style={{ color: LEDGER_IVORY, fontFamily: LEDGER_SERIF, fontSize: narrow ? "2.1rem" : "clamp(2.3rem, 5vw, 3.1rem)", fontWeight: 700, lineHeight: 1.05, marginTop: "0.3rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: accent, fontFamily: LEDGER_SERIF, fontSize: "1rem", fontStyle: "italic", marginTop: "0.4rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && (
            <Reveal delay={300}>
              <p style={{ color: LEDGER_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
            </Reveal>
          )}
        </div>
        <Reveal delay={250} style={{ maxWidth: "100%" }}>
          {light ? <Light narrow={narrow} still={still} /> : war ? <War narrow={narrow} still={still} /> : ledger ? <Web narrow={narrow} still={still} /> : <Masks narrow={narrow} still={still} />}
        </Reveal>
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={accent}>
          <span style={{ color: accent, display: "inline-flex" }}>{(light ? ICONS.sun : war ? ICONS.swords : ledger ? ICONS.book : ICONS.eye)(18)}</span>
        </Rule>
        <FeatureCards
          accent={accent}
          card={{ background: "rgba(236,245,243,0.03)", border: `1px solid ${light ? "rgba(74,222,128,0.28)" : war ? "rgba(239,68,68,0.28)" : ledger ? "rgba(45,212,191,0.22)" : "rgba(245,158,11,0.22)"}`, borderRadius: "4px" }}
          delay={520}
          sections={banner.sections ?? []}
          soft={LEDGER_SOFT}
        />
      </div>
    </Plate>
  );
};

export default ShadowLedger;
