/*! Open Historia — local map option and credits. AGPL-3.0-or-later. */
import React from "react";
import { toggleAtlas, useAtlasSession } from "./session.js";

export default function AtlasControl({ compact }) {
  const session = useAtlasSession();
  if (!session) return null;
  const { enabled, state } = session;
  const message = state === "missing" ? "No local city packs" : state === "error" ? "City detail unavailable" :
    state === "partial" ? "Partial city coverage" : "";
  return <>
    {enabled && <div data-atlas-credit="" style={{ position: "absolute", right: 0, bottom: "calc(100% + 4px)",
      color: "white", background: "#14212cee", padding: "3px 7px", borderRadius: 5, fontSize: 11,
      lineHeight: 1.4, textAlign: "right", width: "max-content", maxWidth: "min(76vw, 360px)" }}>
      {message && <div role="status">{message}</div>}
      <a href="https://www.openstreetmap.org/copyright" style={{ color: "white" }} target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
      <div>Protomaps · Natural Earth · NOAA/NCEI ETOPO1</div>
    </div>}
    <button type="button" onClick={toggleAtlas} aria-pressed={enabled} aria-label="Living Atlas" title="Living Atlas"
      style={{ background: enabled ? "#16495c" : "transparent", color: enabled ? "#ffdc84" : "white",
        border: "none", borderRadius: 8, cursor: "pointer", fontSize: 12, display: "flex", gap: 5,
        alignItems: "center", padding: compact ? "0.35rem 0.5rem" : "0.35rem 0.65rem" }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="10"/><path d="m16 7-2 7-7 3 3-7z"/>
      </svg>
      {!compact && "Atlas"}
    </button>
  </>;
}
