/*! Open Historia — the bottom bar's People button © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { useCanHover } from "../../../runtime/mobileUi.js";
import "../power/power.css";

const PeopleDockIcon = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2" /><path d="M3 19c.5-3.6 2.9-5.4 6-5.4s5.5 1.8 6 5.4" /><circle cx="17" cy="9" r="2.5" /><path d="M17.2 14c2.2.1 3.6 1.5 4 4" /></svg>;

export function PeopleLauncher({ isOpen, onToggle }) {
  const canHover = useCanHover();
  // i18n-ignore: the bar's own button, as Power's.
  return <button type="button" title="People" aria-label="People" aria-pressed={isOpen} data-oh-dock-launcher="people" className="oh-power-launcher" data-hover={canHover ? "" : undefined} onClick={onToggle}><PeopleDockIcon /></button>;
}
