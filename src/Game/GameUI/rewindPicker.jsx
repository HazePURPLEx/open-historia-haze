/*! Open Historia — choosing the moment to go back to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Today's moments (runtime/rewind.js), newest first: each the message he sent, as it stood before it. Opened by his
// power's Use button, or REWIND in the Advisor's box (advisor.jsx rewindTo).

import React, { useState } from "react";

const button = { background: "#232b3a", border: "1px solid rgba(255,255,255,0.14)", borderRadius: 10, color: "#e5e7eb", cursor: "pointer", fontFamily: "inherit", fontSize: 13, minHeight: 40, padding: "0 14px" };

export const RewindPicker = ({ moments, busy = false, onPick, onCancel }) => {
  const [picked, setPicked] = useState("");
  return (
    <div role="dialog" aria-modal="true" aria-label="Go back to earlier today" style={{ alignItems: "flex-start", background: "rgba(5,8,13,0.9)", color: "#e5e7eb", display: "flex", fontFamily: "Inter, system-ui, sans-serif", inset: 0, justifyContent: "center", overflow: "auto", position: "fixed", zIndex: 10045 }}>
      <div style={{ background: "#141a24", border: "1px solid rgba(251,191,36,0.35)", borderRadius: 16, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 12, margin: "8vh 12px 12px", padding: 18, width: "min(560px, 100%)" }}>
        <h1 style={{ color: "#fff", fontSize: 18, margin: 0 }}>Go back to earlier today</h1>
        <p style={{ color: "#9ca3af", fontSize: 13, lineHeight: 1.5, margin: 0 }}>Pick the moment. Everything after it never happened: money, injuries, texts and what people know go back to how they were. Only you remember.</p>
        {moments.length ? [...moments].reverse().map((moment) => (
          <button key={moment.id} type="button" data-oh-moment={moment.id} aria-pressed={picked === moment.id} disabled={busy} onClick={() => setPicked(moment.id)}
            style={{ ...button, background: picked === moment.id ? "#3a2a0e" : "#1f2633", borderColor: picked === moment.id ? "#fbbf24" : "rgba(255,255,255,0.14)", lineHeight: 1.4, padding: "10px 12px", textAlign: "left" }}>
            <span style={{ color: "#9ca3af" }}>Before you said: </span><span data-no-translate>{moment.text}</span>
          </button>
        )) : <p style={{ color: "#d1d5db", fontSize: 13, margin: 0 }}>There is nothing to go back to yet. You can go back to any message you send your Advisor today, until the next time skip or a scene.</p>}
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button type="button" style={button} onClick={onCancel}>Cancel</button>
          {moments.length ? <button type="button" disabled={!picked || busy} onClick={() => onPick(picked)} style={{ ...button, background: "#fbbf24", border: 0, color: "#1a1405", fontWeight: 700, opacity: picked && !busy ? 1 : 0.5 }}>Go back</button> : null}
        </div>
      </div>
    </div>
  );
};
