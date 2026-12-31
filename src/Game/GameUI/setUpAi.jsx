/*! Open Historia — "Set up the AI" where the game says no AI can answer © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The key hides under Edit in Settings, AI, and somebody new looked for it there in vain. While nothing in the list has
// what its provider needs, this button stands where the game says so (the Advisor's and the Timeline's red box, and on
// top of Settings, AI) and opens the first window again (apiSetupPrompt.jsx, mounted by main.jsx).
import React, { useEffect, useState } from "react";
import { isFallbackListConfigured } from "../AI/providerConfig.js";

export const SET_UP_AI_EVENT = "oh:set-up-ai";

export const useAiMissing = () => {
  const [missing, setMissing] = useState(() => !isFallbackListConfigured());
  useEffect(() => {
    const refresh = () => setMissing(!isFallbackListConfigured());
    refresh();
    window.addEventListener("ai:fallback-changed", refresh);
    return () => window.removeEventListener("ai:fallback-changed", refresh);
  }, []);
  return missing;
};

export const SetUpAiButton = ({ style = null }) => useAiMissing() ? (
  <button
    type="button"
    className="oh-tap-row"
    onClick={() => window.dispatchEvent(new CustomEvent(SET_UP_AI_EVENT))}
    style={{ background: "var(--oh-ui-active, rgba(255,255,255,0.14))", border: "1px solid var(--oh-ui-accent, rgba(255,255,255,0.4))", borderRadius: "8px", color: "var(--oh-ui-text, #fff)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.82rem", fontWeight: 700, padding: "0.4rem 0.8rem", ...style }}
  >
    Set up the AI
  </button>
) : null;
