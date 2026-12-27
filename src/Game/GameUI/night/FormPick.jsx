/*! Open Historia — which of his lives he is tonight © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Warlord, the Architect or the Paragon: what a night's bonus goes to for the week after it (runtime/lust.js). Buttons alone, in whatever row and look
// they are put into. `value`: the one picked; `set(form)`. `power`: the life Three Lives has him in, where
// that is on: it is that one, and nothing to pick.
import React from "react";
import { LIVES } from "../../../runtime/yourStats.js";

export const FormPick = ({ value = "", power = "", set, off = false, className = undefined }) => { const is = power || value; return <>{LIVES.map((life) => <button type="button" key={life.key} className={[className, className && is === life.key && "liked"].filter(Boolean).join(" ") || undefined} disabled={off || Boolean(power)} aria-pressed={is === life.key} onClick={() => set(life.key)}>{life.label}</button>)}{power ? <small style={{ alignSelf: "center", opacity: .8 }}>Set by your power, Three Lives</small> : null}</>; };
