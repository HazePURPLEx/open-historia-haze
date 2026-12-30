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
// At its top right: put back where it stands by itself (once he has moved it), fold away, and close. `onFold` is left out where there is nothing smaller.
export const Tools = ({ moved, onBack, onFold = null, onClose, name = "Close" }) => <div className="oh-card-tools">
  {moved && <button type="button" className="oh-near-tool" aria-label="Put it back" title="Put it back where it was, and as large" onClick={onBack}><Icon name="back" /></button>}
  {onFold && <button type="button" className="oh-near-tool" aria-label="Fold away" title="Fold away" onClick={onFold}><i aria-hidden="true" /></button>}
  <Close onClose={onClose} name={name} />
</div>;
// Its two corners, to take it by. (They stay at its foot while what is on it is rolled: near.css.)
export const Corners = () => <div className="oh-card-corners" aria-hidden="true"><i data-corner="-1" title="Drag to make it larger or smaller" /><i data-corner="1" title="Drag to make it larger or smaller" /></div>;
