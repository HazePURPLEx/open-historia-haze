/*! Open Historia — Catch up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The line the Advisor's chat and the Week Planner show when the chat's story has gone ahead of the game's clock
// (runtime/storyDate.js): the two dates, and Catch up, which asks the Timeline (time.jsx) for a time skip to the story's
// date, told that the chat has already told those days.
import React, { useEffect, useState } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";

const readable = (date) => formatGameDateReadable(date, "D MMM") || date;

export const CatchUpStrip = ({ date, gameDate, compact = false }) => {
  const [asked, setAsked] = useState("");
  // A skip that failed, was cancelled or could not start leaves the button to be pressed again (the Timeline ignores
  // a second press while one runs).
  useEffect(() => {
    if (!asked) return undefined;
    const timer = setTimeout(() => setAsked(""), 6000);
    return () => clearTimeout(timer);
  }, [asked]);
  if (!date) return null;
  return (
    <div role="status" style={{ alignItems: "center", background: "rgba(56,189,248,0.08)", border: "1px solid rgba(56,189,248,0.35)", borderRadius: "10px", display: "flex", flexWrap: "wrap", gap: "0.5rem", margin: compact ? "0 0 0.5rem" : "0.4rem 0.6rem", padding: "0.45rem 0.7rem" }}>
      <span style={{ color: "rgba(255,255,255,0.85)", flex: "1 1 220px", fontSize: "0.76rem", lineHeight: 1.4 }}>
        {`The story is on ${readable(date)}, but the game is still on ${readable(gameDate)}.`}
      </span>
      <button type="button" disabled={asked === date} title="A time skip to the story's date, keeping to what the chat already told"
        onClick={() => { setAsked(date); window.dispatchEvent(new CustomEvent("oh:catch-up", { detail: { date } })); }}
        style={{ background: "#38bdf8", border: 0, borderRadius: "8px", color: "#06202d", cursor: asked === date ? "default" : "pointer", fontFamily: "inherit", fontSize: "0.74rem", fontWeight: 700, opacity: asked === date ? 0.6 : 1, padding: "0.3rem 0.8rem" }}>
        {asked === date ? "Catching up…" : "Catch up"}
      </button>
    </div>
  );
};
