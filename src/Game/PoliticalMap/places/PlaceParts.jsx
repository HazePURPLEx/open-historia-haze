/*! Open Historia — the lines on the cards of places and markers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { MARKER_COLOURS } from "../../../runtime/ownMarkers.js";
import { LOOKS, PIN } from "./looks.js";
import "./places.css";

const Picture = ({ paths, colour = "" }) => <i aria-hidden="true" style={colour ? { borderColor: colour } : undefined}><svg viewBox="0 0 24 24">{paths.map((path) => <path key={path} d={path} />)}</svg></i>;
/** One line: its picture (`kind`, or `paths`), what it says, what is under it, and on the right. With `press` it is a button. `own`: the name is one off the map or his, and not the game's. */
export function Line({ kind = "", paths = null, title, own = false, sub = null, right = null, press = null, open, busy = false }) {
  const Row = press ? "button" : "div";
  return <Row className="oh-spot-line" {...(press ? { type: "button", onClick: press, disabled: busy, "aria-expanded": open } : {})}>
    <Picture paths={paths || LOOKS[kind].paths} colour={kind ? LOOKS[kind].colour : ""} />
    <span><b data-no-translate={own ? "" : undefined}>{title}</b>{sub && <small>{sub}</small>}</span>
    {right && <em data-no-translate="">{right}</em>}
  </Row>;
}
export const Pin = ({ colour }) => <svg className="oh-spot-pin" viewBox="0 0 24 29" aria-hidden="true"><path d={PIN} fill={MARKER_COLOURS[colour]} /><circle cx="12" cy="10.8" r="3.6" /></svg>;
export const Close = ({ press, label }) => <button type="button" className="oh-flat-close" onClick={press} aria-label={label}>✕</button>;
