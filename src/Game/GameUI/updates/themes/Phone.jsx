/*! Open Historia — the phone update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I actually like the phone idea" (HazePURPLEx, 2026-12-12): in a one-person game his phone takes Rostra's place.
// Dressed as the phone itself: a lock screen at night beside the words, its notifications sliding in one after the
// other (a text from Mum, a message from JAX, money in, the news). Each is a button: tapped, it opens as read and its
// badge goes, as the phone's do. With Reduce motion they are all simply there.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { FeatureCards, ICONS, Plate, Reveal, Rule, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { PHONE_GLASS, PHONE_GROUND, PHONE_INK, PHONE_RED, PHONE_SKY, PHONE_SOFT } from "./phoneChrome.js";

const NOTES = [
  { app: "Messages", title: "Mum", body: "Are you coming for Sunday lunch?", tone: "#16a34a" },
  { app: "Messages", title: "JAX", body: "Day Zero. Two things you should know.", tone: "#0369a1" },
  { app: "Bank", title: "+£2,100 in", body: "Wages", tone: "#0f766e" },
  { app: "News", title: "Storm floods the north", body: "and 3 more", tone: "#b91c1c" },
];

// The phone, its lock screen and the notifications to tap.
const LockScreen = ({ still, narrow }) => {
  const [read, setRead] = useState([]);
  const unread = NOTES.length - read.length;
  const width = narrow ? 13.5 : 15.5;
  return (
    <div style={{ background: "#17171a", borderRadius: "2.1rem", boxShadow: "0 0 0 1px #3a3a40, 0 18px 40px rgba(0,0,0,0.5)", flex: "0 0 auto", margin: "0 auto", padding: "0.45rem", width: `${width}rem` }}>
      <div style={{ background: PHONE_GROUND, borderRadius: "1.7rem", display: "flex", flexDirection: "column", gap: "0.4rem", minHeight: narrow ? "20rem" : "23rem", overflow: "hidden", padding: "0.6rem 0.6rem 0.9rem", position: "relative" }}>
        <svg aria-hidden="true" viewBox="0 0 90 190" preserveAspectRatio="xMidYMid slice" style={{ height: "100%", inset: 0, position: "absolute", width: "100%" }}>
          <rect width="90" height="190" fill={PHONE_GROUND} />
          <circle cx="78" cy="30" r="46" fill="#123049" opacity="0.55" />
          <circle cx="8" cy="150" r="52" fill="#0f2a2e" opacity="0.6" />
        </svg>
        <div style={{ alignSelf: "center", background: "#000", borderRadius: 999, height: "1.25rem", position: "relative", width: "4.4rem" }} />
        <div style={{ color: PHONE_INK, position: "relative", textAlign: "center" }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 600, opacity: 0.85 }}>Friday</div>
          <div style={{ fontSize: narrow ? "1.35rem" : "1.55rem", fontWeight: 300 }}>1 January 2016</div>
        </div>
        {NOTES.map((note, at) => {
          const done = read.includes(at);
          return (
            <button
              aria-label={done ? `${note.title}: read` : `Read ${note.title}`}
              aria-pressed={done}
              className="oh-tap"
              key={note.title}
              onClick={() => setRead((now) => (now.includes(at) ? now : [...now, at]))}
              style={{ alignItems: "center", background: done ? "rgba(30,34,42,0.45)" : "rgba(30,34,42,0.88)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "0.85rem", color: PHONE_INK, cursor: "pointer", display: "flex", fontFamily: "inherit", gap: "0.5rem", opacity: done ? 0.55 : 1, padding: "0.45rem 0.55rem", position: "relative", textAlign: "left", transition: "opacity 220ms ease, background 220ms ease", ...motion(still, "ohUpdRise", 520, 500 + at * 450, "cubic-bezier(0.2, 0.7, 0.2, 1)") }}
              type="button"
            >
              <span aria-hidden="true" style={{ background: note.tone, borderRadius: "0.45rem", flex: "0 0 auto", height: "1.5rem", width: "1.5rem" }} />
              <span style={{ display: "flex", flex: 1, flexDirection: "column", minWidth: 0 }}>
                <span style={{ fontSize: "0.55rem", fontWeight: 700, letterSpacing: "0.05em", opacity: 0.7, textTransform: "uppercase" }}>{note.app}</span>
                <span style={{ fontSize: "0.74rem", fontWeight: 700 }}>{note.title}</span>
                <span style={{ fontSize: "0.66rem", opacity: 0.85, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{note.body}</span>
              </span>
              {!done && <span aria-hidden="true" style={{ background: PHONE_RED, borderRadius: 999, flex: "0 0 auto", height: "0.5rem", width: "0.5rem" }} />}
            </button>
          );
        })}
        <div style={{ color: PHONE_SOFT, fontSize: "0.62rem", marginTop: "auto", position: "relative", textAlign: "center" }}>
          {unread ? `${unread} new · tap to read` : "All caught up"}
        </div>
      </div>
    </div>
  );
};

const Phone = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: PHONE_GLASS, border: "1px solid rgba(56,189,248,0.25)", borderRadius: "18px" }}>
      <div style={{ alignItems: "center", display: "flex", flexDirection: narrow ? "column" : "row", gap: narrow ? "1.2rem" : "2rem", padding: narrow ? "1.3rem 1.1rem 0.4rem" : "2rem 2rem 0.6rem" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Reveal delay={150}>
            <div style={{ color: PHONE_SKY, fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
              Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
            </div>
            <div style={{ color: PHONE_INK, fontSize: narrow ? "2.2rem" : "clamp(2.4rem, 5vw, 3.2rem)", fontWeight: 900, letterSpacing: "-0.015em", lineHeight: 1.04, marginTop: "0.3rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: PHONE_SKY, fontSize: "1rem", fontWeight: 600, marginTop: "0.4rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && (
            <Reveal delay={300}>
              <p style={{ color: PHONE_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
            </Reveal>
          )}
        </div>
        <Reveal delay={250}>
          <LockScreen narrow={narrow} still={still} />
        </Reveal>
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={PHONE_SKY}>
          <span style={{ color: PHONE_RED, display: "inline-flex" }}>{ICONS.phone(18)}</span>
        </Rule>
        <FeatureCards
          accent={PHONE_SKY}
          card={{ background: "rgba(241,245,249,0.04)", border: "1px solid rgba(56,189,248,0.18)", borderRadius: "12px" }}
          delay={520}
          sections={banner.sections ?? []}
          soft={PHONE_SOFT}
        />
      </div>
    </Plate>
  );
};

export default Phone;
