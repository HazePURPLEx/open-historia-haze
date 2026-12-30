/*! Open Historia — a button of the bottom bar, for a screen on the one window © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { useCanHover } from "../../../runtime/mobileUi.js";
import "../power/power.css";

const ICONS = {
  You: <><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.7-4.200 3.500-6.400 7-6.400s6.300 2.200 7 6.400" /></>,
  People: <><circle cx="9" cy="8" r="3.2" /><path d="M3 19.5c.6-3.6 3-5.5 6-5.5s5.4 1.900 6 5.500" /><circle cx="17.3" cy="9" r="2.4" /><path d="M17.600 14.300c2 .2 3.200 1.500 3.600 3.700" /></>,
  Business: <><path d="M4 20V9.500L12 5l8 4.500V20" /><path d="M3 20h18M10 20v-4.500h4V20M8 12h.01M12 12h.01M16 12h.01" /></>,
  Plan: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4M8 14h3M13 14h3" /></>,
  Science: <><path d="M9 3h6M10 3v6.500L4.800 18.400A1.700 1.700 0 0 0 6.300 21h11.400a1.700 1.700 0 0 0 1.500-2.600L14 9.500V3" /><path d="M7.500 15h9" /></>,
  More: <><circle cx="5" cy="12" r="1.3" fill="currentColor" /><circle cx="12" cy="12" r="1.3" fill="currentColor" /><circle cx="19" cy="12" r="1.3" fill="currentColor" /></>,
  Power: <><path d="M4 9.500 12 4l8 5.500" /><path d="M5 20h14M7 17v-6M12 17v-6M17 17v-6" /></>,
};
export const DockIcon = ({ name }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>;
export function DockButton({ name, open, onPress }) {
  const canHover = useCanHover();
  return <button type="button" title={name} aria-label={name} aria-pressed={open} data-oh-dock-launcher={name.toLowerCase()} className="oh-power-launcher" data-hover={canHover ? "" : undefined} onClick={onPress}><DockIcon name={name} /></button>;
}
