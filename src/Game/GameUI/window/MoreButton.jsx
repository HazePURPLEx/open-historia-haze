/*! Open Historia — the rest of a country game's windows, behind one button on a phone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A phone's bar has room for five buttons, a country's game up to eleven windows: those without a button of their own (hudDock.js `more`) are in a
// list over the bar, by their names.
import React, { useEffect, useRef, useState } from "react";
import { GovernmentDockIcon } from "../government.jsx";
import { LawsDockIcon } from "../laws.jsx";
import { EscapeCloses } from "../useEscape.js";
import { DockIcon } from "./DockButton.jsx";
import "./more.css";

const icon = (name) => <DockIcon name={name} />;
const WINDOWS = {
  laws: ["Laws", <LawsDockIcon />], government: ["Government", <GovernmentDockIcon />], you: ["You", icon("You")], people: ["People", icon("People")],
  business: ["Business", icon("Business")], plan: ["Plan", icon("Plan")], science: ["Science", icon("Science")],
};

export function MoreButton({ panels, activePanel, onTogglePanel }) {
  const [open, setOpen] = useState(false), all = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (event) => { if (!all.current?.contains(event.target)) setOpen(false); };
    window.addEventListener("pointerdown", away, true);
    return () => window.removeEventListener("pointerdown", away, true);
  }, [open]);
  return <span ref={all} style={{ display: "contents" }}>
    {open && <nav className="oh-more" id="oh-more" aria-label="More windows">
      <EscapeCloses onClose={() => setOpen(false)} />
      {/* (One that is open stays open: its own × shuts it.) */}
      {panels.map((panel) => <button type="button" key={panel} aria-current={activePanel === panel ? "page" : undefined} onClick={() => { setOpen(false); if (activePanel !== panel) onTogglePanel(panel); }}><i>{WINDOWS[panel][1]}</i><span>{WINDOWS[panel][0]}</span></button>)}
    </nav>}
    <button type="button" title="More" aria-label="More" aria-expanded={open} aria-controls="oh-more" aria-pressed={open || panels.includes(activePanel)} className="oh-power-launcher" onClick={() => setOpen(!open)}><DockIcon name="More" /></button>
  </span>;
}
