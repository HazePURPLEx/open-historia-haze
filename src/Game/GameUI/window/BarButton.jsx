/*! Open Historia — the bar's buttons, in a game played as one person © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (Their order since is the owner's of 30 December 2026: You · People · Actions · Power · Science · Business · Fate · Love life. On a phone they go sideways under a finger.)
// "Six buttons, not a row of odd ones: You · People · Business · Power · Science · Plan. The Advisor and the phone keep their own"
// (docs/integration/one-look/plan.md; HazePURPLEx: "thats perfect", 2026-12-23). Each has its name, and is gold while it is open. On a wide
// screen they are one bar at the bottom left, the Advisor and the phone first; on a phone the six are along the bottom, and those two over
// the map. How wide it is, and what stands beside it: hudDock.js.
import React from "react";
import { useCanHover } from "../../../runtime/mobileUi.js";
import "./bar.css";

const ICONS = {
  Advisor: <path d="M12 4c.6 4.700 2.300 6.900 7 8-4.700 1.100-6.400 3.300-7 8-.6-4.700-2.300-6.900-7-8 4.700-1.100 6.400-3.300 7-8Z" />,
  Phone: <><rect x="7" y="3" width="10" height="18" rx="2.2" /><path d="M11 18h2" /></>,
  You: <><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.7-4.200 3.500-6.400 7-6.400s6.300 2.200 7 6.400" /></>,
  People: <><circle cx="9" cy="8" r="3.2" /><path d="M3 19.500c.6-3.600 3-5.500 6-5.500s5.400 1.900 6 5.500" /><circle cx="17.300" cy="9" r="2.400" /><path d="M17.600 14.300c2 .2 3.200 1.500 3.600 3.700" /></>,
  Business: <><path d="M4 20V9.500L12 5l8 4.500V20" /><path d="M3 20h18M10 20v-4.500h4V20M8 12h.01M12 12h.01M16 12h.01" /></>,
  Power: <><path d="M4 9.500 12 4l8 5.500" /><path d="M5 20h14M7 17v-6M12 17v-6M17 17v-6" /></>,
  Science: <><path d="M9.500 4h5M10.500 4v6L5.300 18.600A1 1 0 0 0 6.200 20h11.600a1 1 0 0 0 .9-1.400L13.500 10V4" /><path d="M8.200 15h7.600" /></>,
  Actions: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4M8 14h3M13 14h3" /></>,
  Fate: <><circle cx="12" cy="14.800" r="6.200" /><path d="M8.600 5.600 10.300 3h3.400l1.700 2.600L12 8.600ZM8.600 5.600h6.800" /></>,
  "Love life": <path d="M12 20.300 4.600 12.800a4.600 4.600 0 0 1 6.500-6.500l.9.9.9-.9a4.600 4.600 0 0 1 6.500 6.500Z" />,
  Ships: <><path d="M12 3c3 4 4 8 4 12H8c0-4 1-8 4-12" /><path d="M8 12l-4 5h4M16 12l4 5h-4M11 18v3M13 18v3" /></>,
};
// `count`: how many are new, on its corner.
export function BarButton({ name, open, onPress, count = 0 }) {
  const canHover = useCanHover();
  return <button type="button" className="oh-bar-button" title={name} aria-label={count > 0 ? `${name}, ${count} new` : name} aria-pressed={Boolean(open)} data-oh-dock-launcher={name.toLowerCase()} data-hover={canHover ? "" : undefined} onClick={onPress}>
    <span className="oh-bar-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>{count > 0 && <i data-no-translate aria-hidden="true">{count > 9 ? "9+" : count}</i>}</span>
    <span className="oh-bar-name" aria-hidden="true">{name}</span>
  </button>;
}
