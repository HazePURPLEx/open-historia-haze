/*! Open Historia — local map option and credits. AGPL-3.0-or-later. */
import React from "react";
import { toggleAtlas, useAtlasSession } from "./session.js";

// Past the advisor's button and the country's, which stand over the map bar's right end, as the legend is
// (MapModeSelector.jsx): the credit lay on the advisor's.
const BESIDE_BUTTONS = "4.5rem";

// `compact`: no word on it; `alone`: on its own beside the advisor's button, not in the map bar (a phone).
export default function AtlasControl({ compact = false, alone = false }) {
  const session = useAtlasSession();
  if (!session) return null;
  const { enabled, state } = session;
  const message = state === "offline" ? "Streets can't load right now" : "";
  return <>
    {enabled && <div data-atlas-credit="" style={{ position: "absolute", right: BESIDE_BUTTONS, bottom: "calc(100% + 4px)",
      color: "white", background: "#14212cee", padding: "3px 7px", borderRadius: 5, fontSize: 11,
      lineHeight: 1.4, textAlign: "right", width: "max-content", maxWidth: "min(70vw, 360px)" }}>
      {message && <div role="status">{message}</div>}
      <a href="https://www.openstreetmap.org/copyright" style={{ color: "white" }} target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
      <div><a href="https://openfreemap.org" style={{ color: "white" }} target="_blank" rel="noreferrer">OpenFreeMap</a>{" "}<a href="https://www.openmaptiles.org/" style={{ color: "white" }} target="_blank" rel="noreferrer">© OpenMapTiles</a> · Mapzen · NOAA</div>
    </div>}
    <button type="button" onClick={toggleAtlas} aria-pressed={enabled} aria-label="Living Atlas" title="Living Atlas"
      style={{ ...(alone && { marginRight: BESIDE_BUTTONS, minWidth: 40, minHeight: 36, justifyContent: "center", boxShadow: "var(--oh-hud-shadow-soft)" }),
        background: enabled ? "#16495c" : alone ? "var(--oh-ui-glass-pill, var(--oh-hud-bg))" : "transparent", color: enabled ? "#ffdc84" : "white",
        border: "none", borderRadius: 8, cursor: "pointer", fontSize: 12, display: "flex", gap: 5,
        alignItems: "center", padding: compact ? "0.35rem 0.5rem" : "0.35rem 0.65rem" }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="10"/><path d="m16 7-2 7-7 3 3-7z"/>
      </svg>
      {!compact && !alone && "Atlas"}
    </button>
  </>;
}
