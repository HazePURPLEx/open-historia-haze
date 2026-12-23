/*! Open Historia — the bottom bar's Power button © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { useCanHover } from "../../../runtime/mobileUi.js";

const PowerDockIcon = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.5 12 4l8 5.5" /><path d="M5 20h14M7 17v-6M12 17v-6M17 17v-6" /></svg>;

export function PowerLauncher({ isOpen, onToggle }) {
  const canHover = useCanHover();
  return <button type="button" title="Power" aria-label="Power" aria-pressed={isOpen} data-oh-dock-launcher="power" className="oh-power-launcher" data-hover={canHover ? "" : undefined} onClick={onToggle}><PowerDockIcon /></button>;
}
