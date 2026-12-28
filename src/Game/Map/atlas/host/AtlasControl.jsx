/*! Open Historia — local map option and credits. AGPL-3.0-or-later. */
import React, { useEffect, useState, useSyncExternalStore } from "react";
import AtlasCredits from "./AtlasCredits.jsx";
import { isSpaceShown, onSpaceShown } from "../../../Space/openSpace.js";
import { toggleAtlas, useAtlasSession } from "./session.js";

// Past the advisor's button and the country's, which stand over the map bar's right end, as the legend is
// (MapModeSelector.jsx): the credit lay on the advisor's.
const BESIDE_BUTTONS = "4.5rem";

// How long the credit is on the map, once each time the game is opened. OpenStreetMap asks for five seconds, and that it
// can be found afterwards: it is in Settings, Map (osmfoundation.org/wiki/Licence/Attribution_Guidelines).
const CREDIT_MS = 5000;
let credited = false;

function useCredit(session) {
  const [over, setOver] = useState(credited);
  const drawn = !!session?.enabled && (session.state === "world" || session.state === "streets");
  useEffect(() => {
    if (!drawn || over) return undefined;
    const timer = setTimeout(() => { credited = true; setOver(true); }, CREDIT_MS);
    return () => clearTimeout(timer);
  }, [drawn, over]);
  return drawn && !over;
}

// `always`: the map's own button is the Atlas and it is never off (GameUI/MapModeSelector.jsx), so only the credit is drawn here. `compact`: no word on it; `alone`: on its own beside the advisor's button, not in the map bar (a phone); `over`: above that button, not beside it.
export default function AtlasControl({ compact = false, alone = false, over = false, always = false }) {
  const session = useAtlasSession();
  const credit = useCredit(session), space = useSyncExternalStore(onSpaceShown, isSpaceShown, () => false);
  if (!session) return null;
  const { state, enabled } = session;
  const message = enabled && !space && state === "offline" ? "Streets can't load right now" : "";
  return <>
    {(credit || message) && <div data-atlas-credit="" style={{ position: "absolute", right: BESIDE_BUTTONS, bottom: "calc(100% + 4px)",
      color: "white", background: "#14212cee", padding: "3px 7px", borderRadius: 5, fontSize: 11,
      lineHeight: 1.4, textAlign: "right", width: "max-content", maxWidth: "min(70vw, 360px)" }}>
      {message ? <div role="status">{message}</div> : <AtlasCredits />}
    </div>}
    {!always && <button type="button" onClick={toggleAtlas} aria-pressed={enabled} aria-label="Living Atlas" title="Living Atlas"
      style={{ ...(alone && { marginRight: over ? 0 : BESIDE_BUTTONS, minWidth: 40, minHeight: 36, justifyContent: "center", boxShadow: "var(--oh-hud-shadow-soft)" }),
        background: enabled ? "#16495c" : alone ? "var(--oh-ui-glass-pill, var(--oh-hud-bg))" : "transparent", color: enabled ? "#ffdc84" : "white",
        border: "none", borderRadius: 8, cursor: "pointer", fontSize: 12, display: "flex", gap: 5,
        alignItems: "center", padding: compact ? "0.35rem 0.5rem" : "0.35rem 0.65rem" }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="10"/><path d="m16 7-2 7-7 3 3-7z"/>
      </svg>
      {!compact && !alone && "Atlas"}
    </button>}
  </>;
}
