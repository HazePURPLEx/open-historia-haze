/*! Open Historia — a part of a country's card that opens under its row © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On a small screen a card with everything on it ran to a screen and a half: so each part is one row that says how it stands, and the rest is a press away.
import React, { useState } from "react";

export function Folded({ name, says, first = false, children }) {
  const [open, setOpen] = useState(first);
  return <section className="oh-flat-above" aria-label={name}>
    <dl><div><dt>{name}</dt><dd><button type="button" className="oh-flat-row" aria-expanded={open} onClick={() => setOpen(!open)}><span>{says}</span><span aria-hidden="true" className="oh-flat-fold">{open ? "\u00a0▴" : "\u00a0▾"}</span></button></dd></div></dl>
    {open && children}
  </section>;
}
