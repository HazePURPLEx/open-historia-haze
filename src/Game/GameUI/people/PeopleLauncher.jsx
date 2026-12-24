/*! Open Historia — the bottom bar's People button © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { useCanHover } from "../../../runtime/mobileUi.js";
import "../power/power.css";

const PeopleDockIcon = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2" /><path d="M3 19.5c.6-3.6 3-5.5 6-5.5s5.4 1.9 6 5.5" /><circle cx="17.3" cy="9" r="2.4" /><path d="M17.6 14.3c2 .2 3.2 1.5 3.6 3.700" /></svg>;

export function PeopleLauncher({ isOpen, onToggle }) {
  const canHover = useCanHover();
  return <button type="button" title="People" aria-label="People" aria-pressed={isOpen} data-oh-dock-launcher="people" className="oh-power-launcher" data-hover={canHover ? "" : undefined} onClick={onToggle}><PeopleDockIcon /></button>;
}
