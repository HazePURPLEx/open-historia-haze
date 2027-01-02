/*! Open Historia — why a place is closed while he plays without the AI © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one line over a box nobody can answer in while the AI is off (runtime/aiSwitch.js): said before he writes, not after he has sent it. Nothing is
// drawn while the AI is on. What stays open where it stands is told in `children`; without any, that nobody can answer here.
import React from "react";
import { useAiOff } from "../../runtime/aiSwitch.js";

export const AiOffNote = ({ children = null, style = null }) => useAiOff() ? (
  <div role="note" data-ai-off="" style={{ background: "var(--oh-ui-overlay-card, rgba(255,255,255,0.05))", border: "1px solid var(--oh-ui-line, rgba(255,255,255,0.14))", borderRadius: "10px", color: "rgba(255,255,255,0.78)", fontSize: "0.78rem", lineHeight: 1.45, padding: "0.5rem 0.7rem", ...style }}>
    {children || <span>You're playing without AI, so nobody can answer here.</span>} <span>You can turn the AI on in Settings → AI.</span>
  </div>
) : null;
