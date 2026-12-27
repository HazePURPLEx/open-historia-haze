/*! Open Historia — which of his lives he is tonight © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Warlord, the Architect or the Paragon: what a night's bonus goes to for the week after it (runtime/lust.js). Buttons alone, in whatever row and look
// they are put into. `value`: the one picked; `set(form)`.
import React from "react";
import { LIVES } from "../../../runtime/yourStats.js";

export const FormPick = ({ value = "", set, off = false, className = undefined }) => LIVES.map((life) => <button type="button" key={life.key} className={[className, className && value === life.key && "liked"].filter(Boolean).join(" ") || undefined} disabled={off} aria-pressed={value === life.key} onClick={() => set(life.key)}>{life.label}</button>);
