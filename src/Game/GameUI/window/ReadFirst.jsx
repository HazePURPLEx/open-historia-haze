/*! Open Historia — a page that waits until he has read the latest events © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a time skip did isn't given away on a page before its events are read. This says so, and takes him to them: `onClose` puts the
// window away first, so that the Events aren't behind it. Space has the same (Space/SpaceMap.jsx, Space/send/ShipsPanel.jsx).
import React from "react";
import { showEventOnTimeline } from "../turnReveal.js";
import { pill } from "./kit.js";

export const ReadFirst = ({ onClose = null, children = "Finish reading the latest events first. This page has what came of them." }) => (
  <div role="note" style={{ alignItems: "flex-start", display: "flex", flexDirection: "column", gap: "0.7rem" }}>
    <p style={{ margin: 0 }}>{children}</p>
    <button type="button" style={pill(true)} onClick={() => { onClose?.(); showEventOnTimeline("", { open: true }); }}>Read them</button>
  </div>
);
