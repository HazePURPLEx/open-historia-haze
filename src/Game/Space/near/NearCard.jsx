/*! Open Historia — the small card beside what he presses on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's pick of three, 28 December 2026: "A: Clear view". Its name, whose it is, what it brings him, the few things most done there, and More, which opens the whole card
// (SpaceMap.jsx) as a list of rows (window/rows.js). What it says is nearSaid.js's.
import React from "react";
import { Icon } from "../../GameUI/menu/icons.jsx";
import "./near.css";

export const Close = ({ onClose, name = "Close" }) => <button type="button" className="oh-near-close" aria-label={name} title={name} onClick={onClose}>×</button>;
export const Acts = ({ acts, busy = false, onAct, children = null }) => <div className="oh-near-acts">{children}{acts.map(({ key, icon, label, off = "", on }) => <button type="button" key={key} disabled={busy || Boolean(off)} title={off || undefined} aria-pressed={on} onClick={() => onAct(key)}><Icon name={icon} /><span>{label}</span></button>)}</div>;
// `waits`: how many things on the full card wait for his answer.
export const More = ({ open, waits = 0, onPress }) => <button type="button" className="oh-near-more" aria-expanded={open} onClick={onPress}><span>{open ? "Less" : "More"}</span>{!open && waits > 0 && <i>{waits === 1 ? "1 waits for you" : `${waits} wait for you`}</i>}</button>;
