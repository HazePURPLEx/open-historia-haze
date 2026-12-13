/*! Open Historia — the Week Planner update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do the week planner" (HazePURPLEx, 2026-12-13): plan your days, and the time skip plays them out. Dressed as a wall
// planner: a board of days and parts of the day, with sticky notes on it. Tap a square to stick a note on it (or take
// one off), then Play the week: a marker runs along the days and each note turns over to say what came of it, as the
// game's time skip answers every plan. With Reduce motion the notes turn at once and nothing runs or swings.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useEffect, useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { PLANNER_BOARD, PLANNER_CORAL, PLANNER_HAND, PLANNER_INK, PLANNER_MINT, PLANNER_PAPER, PLANNER_SKY, PLANNER_YELLOW } from "./weekPlannerChrome.js";

const PAPER_SOFT = "rgba(244,239,226,0.74)";
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const PARTS = ["AM", "PM", "Eve"];
// What a note can be, in turn as it is tapped, with what came of it once the week is played.
const NOTES = [
  { label: "Study", colour: PLANNER_SKY, came: "Essay done" },
  { label: "Gym", colour: PLANNER_MINT, came: "Fitness +1" },
  { label: "Friends", colour: PLANNER_CORAL, came: "Callum warmer" },
  { label: "Date", colour: PLANNER_YELLOW, came: "She said yes" },
];
// The board to start with: day, part, note.
const START = { "0-0": 0, "1-2": 2, "2-1": 1, "4-2": 3, "5-1": 2 };

const Board = ({ still, narrow }) => {
  const [notes, setNotes] = useState(START);
  const [played, setPlayed] = useState(-1);
  const playing = played >= 0 && played < DAYS.length;
  useEffect(() => {
    if (!playing) return undefined;
    if (still) { setPlayed(DAYS.length); return undefined; }
    const step = setTimeout(() => setPlayed((day) => day + 1), 420);
    return () => clearTimeout(step);
  }, [played, playing, still]);
  const cell = narrow ? 34 : 46;
  const tap = (key) => {
    if (playing) return;
    setPlayed(-1);
    setNotes((now) => {
      const next = { ...now };
      const at = now[key];
      if (at === undefined) next[key] = 0;
      else if (at === NOTES.length - 1) delete next[key];
      else next[key] = at + 1;
      return next;
    });
  };
  return (
    <div style={{ background: "rgba(20,29,41,0.88)", border: "1px solid rgba(252,211,77,0.3)", borderRadius: "8px", left: "50%", padding: narrow ? "0.45rem" : "0.6rem 0.75rem", position: "absolute", top: "50%", transform: "translate(-50%, -50%)" }}>
      <div style={{ display: "grid", gap: narrow ? "0.2rem" : "0.3rem", gridTemplateColumns: `${narrow ? 1.9 : 2.4}rem repeat(7, ${cell}px)` }}>
        <div />
        {DAYS.map((day, at) => (
          <div key={day} style={{ borderBottom: `2px solid ${played >= at ? PLANNER_YELLOW : "transparent"}`, color: PLANNER_PAPER, fontFamily: PLANNER_HAND, fontSize: narrow ? "0.6rem" : "0.7rem", textAlign: "center", transition: still ? "none" : "border-color 200ms" }}>{day}</div>
        ))}
        {PARTS.map((part, row) => (
          <React.Fragment key={part}>
            <div style={{ alignSelf: "center", color: PAPER_SOFT, fontFamily: PLANNER_HAND, fontSize: narrow ? "0.55rem" : "0.65rem" }}>{part}</div>
            {DAYS.map((day, col) => {
              const key = `${col}-${row}`;
              const note = notes[key] === undefined ? null : NOTES[notes[key]];
              const turned = note && played >= col;
              return (
                <button
                  aria-label={note ? `${day} ${part}: ${note.label}. Tap to change it.` : `Plan something for ${day} ${part}`}
                  className="oh-tap"
                  key={key}
                  onClick={() => tap(key)}
                  style={{ alignItems: "center", background: note ? note.colour : "transparent", border: note ? "none" : "1px dashed rgba(244,239,226,0.25)", borderRadius: "3px", boxShadow: note ? "2px 2px 0 rgba(0,0,0,0.35)" : "none", color: PLANNER_INK, cursor: playing ? "default" : "pointer", display: "flex", fontFamily: PLANNER_HAND, fontSize: narrow ? "0.48rem" : "0.58rem", fontWeight: 700, height: cell * 0.86, justifyContent: "center", lineHeight: 1.1, padding: "0.1rem", textAlign: "center", touchAction: "manipulation", transform: note && !still ? `rotate(${((col * 7 + row * 3) % 5) - 2}deg)` : "none", width: cell }}
                  type="button"
                >
                  {note ? <span key={turned ? "came" : "plan"} style={motion(still, "ohUpdTurn", 360, 0, "cubic-bezier(0.2, 0.7, 0.2, 1)")}>{turned ? note.came : note.label}</span> : null}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div style={{ alignItems: "center", display: "flex", gap: "0.5rem", justifyContent: "space-between", marginTop: "0.45rem" }}>
        <span style={{ color: PAPER_SOFT, fontFamily: PLANNER_HAND, fontSize: narrow ? "0.58rem" : "0.66rem" }}>{played >= DAYS.length ? "What came of your week" : "Tap a square to plan it"}</span>
        <button className="oh-tap" disabled={playing} onClick={() => setPlayed(0)} style={{ background: PLANNER_YELLOW, border: "none", borderRadius: "3px", boxShadow: "2px 2px 0 rgba(0,0,0,0.35)", color: PLANNER_INK, cursor: playing ? "default" : "pointer", fontFamily: PLANNER_HAND, fontSize: narrow ? "0.62rem" : "0.7rem", fontWeight: 800, padding: "0.25rem 0.6rem", touchAction: "manipulation" }} type="button">
          {played >= DAYS.length ? "Play it again" : "Play the week"}
        </button>
      </div>
    </div>
  );
};

const WeekPlanner = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: PLANNER_BOARD, border: "1px solid rgba(252,211,77,0.3)", borderRadius: "14px" }}>
      <Brackets colour={PLANNER_YELLOW} inset="0.7rem" length="1.4rem" thickness={1.5} />
      <Reveal delay={150} style={{ background: PLANNER_INK, borderBottom: "1px solid rgba(252,211,77,0.25)", height: narrow ? "13.5rem" : "clamp(14rem, 27vw, 16.5rem)", overflow: "hidden", position: "relative" }}>
        {/* The pins along the top of the board. */}
        <svg aria-hidden="true" preserveAspectRatio="none" style={{ height: "1.2rem", left: 0, position: "absolute", top: "0.5rem", width: "100%" }} viewBox="0 0 400 12">
          {[20, 80, 140, 200, 260, 320, 380].map((x, at) => <circle cx={x} cy="6" fill={[PLANNER_CORAL, PLANNER_MINT, PLANNER_SKY, PLANNER_YELLOW][at % 4]} key={x} r="3" />)}
        </svg>
        <Board narrow={narrow} still={still} />
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={300}>
          <div style={{ color: PLANNER_YELLOW, fontFamily: PLANNER_HAND, fontSize: "0.8rem", letterSpacing: "0.06em" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: PLANNER_PAPER, fontSize: narrow ? "2.1rem" : "clamp(2.3rem, 6vw, 3.2rem)", fontWeight: 900, letterSpacing: "-0.01em", lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: PLANNER_MINT, fontFamily: PLANNER_HAND, fontSize: "1rem", marginTop: "0.35rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={420}>
            <p style={{ color: PAPER_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
          </Reveal>
        )}
        <Rule colour={PLANNER_YELLOW}>
          <span style={{ color: PLANNER_CORAL, display: "inline-flex" }}>{ICONS.calendar(18)}</span>
        </Rule>
        <FeatureCards
          accent={PLANNER_YELLOW}
          card={{ background: "rgba(244,239,226,0.04)", border: "1px solid rgba(252,211,77,0.2)", borderRadius: "6px" }}
          delay={520}
          font={PLANNER_HAND}
          sections={banner.sections ?? []}
          soft={PAPER_SOFT}
        />
      </div>
    </Plate>
  );
};

export default WeekPlanner;
