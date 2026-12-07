/*! Open Historia — writing to anyone in the world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "i want to add a icon that lets me msg any one in the game" (a player, 2026-12-07).
//
// The Contacts list's Message anyone key opens this: a name, and if the player likes, a line of who they are. On
// Write to them the panel (chat.jsx) makes them a contact (runtime/contacts.js), unless the name is already someone
// the world knows, and opens a direct channel with them. In the diplomacy panel's own look (diplomacyInbox.css).

import React, { useState } from "react";
import { CONTACT_NAME_MOST, CONTACT_WHO_MOST } from "../../runtime/contacts.js";

const field = {
  background: "rgba(0,0,0,0.35)",
  border: "1px solid rgba(255,255,255,0.14)",
  borderRadius: "8px",
  boxSizing: "border-box",
  color: "white",
  fontFamily: "inherit",
  fontSize: "0.85rem",
  padding: "0.55rem 0.7rem",
  width: "100%",
};
const label = { color: "rgba(255,255,255,0.6)", display: "block", fontSize: "0.72rem", fontWeight: 600, margin: "0.7rem 0 0.3rem" };

// A pen over a page: the Message anyone key's mark.
export const MessageAnyoneIcon = () => (
  <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3z" />
    <path d="M14 7l3 3" />
  </svg>
);

//   busy             a contact is being made
//   onWrite({ name, who })   the player asked to write to them
//   onCancel()
export const MessageAnyoneModal = ({ busy = false, error = "", onWrite, onCancel }) => {
  const [name, setName] = useState("");
  const [who, setWho] = useState("");
  const ready = name.trim().length > 0 && !busy;
  const submit = (event) => {
    event.preventDefault();
    if (ready) onWrite({ name: name.trim(), who: who.trim() });
  };
  return (
    <div className="oh-diplomacy-picker" role="dialog" aria-modal="true" aria-label="Message anyone" data-diplomacy-message-anyone="">
      <header className="oh-diplomacy-picker-heading">
        <div className="oh-diplomacy-picker-heading-copy">
          <div className="oh-diplomacy-picker-kicker">Direct channel</div>
          <h2 className="oh-diplomacy-picker-title">Message anyone</h2>
          <p className="oh-diplomacy-picker-subtitle">Write to any person in the world, not only to governments.</p>
        </div>
        <button type="button" className="oh-diplomacy-picker-close oh-tap" aria-label="Close" onClick={onCancel}>✕</button>
      </header>
      <form onSubmit={submit} style={{ padding: "0 1.25rem 1.25rem" }}>
        <label style={label} htmlFor="oh-message-anyone-name">Who</label>
        <input id="oh-message-anyone-name" autoFocus type="text" maxLength={CONTACT_NAME_MOST} value={name} onChange={(event) => setName(event.target.value)} placeholder="Their name" style={field} />
        <label style={label} htmlFor="oh-message-anyone-who">Who they are (if you like)</label>
        <textarea id="oh-message-anyone-who" rows={3} maxLength={CONTACT_WHO_MOST} value={who} onChange={(event) => setWho(event.target.value)} placeholder="A singer in New Busan, the general who held the north gate, someone you met at the gala…" style={{ ...field, resize: "vertical" }} />
        <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.72rem", lineHeight: 1.4, marginTop: "0.45rem" }}>Someone the world already knows by that name is written to as they are.</div>
        {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginTop: "0.5rem" }}>{error}</div>}
        <button type="submit" className="oh-tap-row" disabled={!ready} style={{ background: ready ? "var(--oh-ui-active, rgba(96,165,250,0.22))" : "rgba(255,255,255,0.05)", border: "1px solid var(--oh-ui-line, rgba(255,255,255,0.14))", borderRadius: "10px", color: ready ? "white" : "rgba(255,255,255,0.4)", cursor: ready ? "pointer" : "default", fontFamily: "inherit", fontSize: "0.85rem", fontWeight: 700, marginTop: "0.9rem", padding: "0.65rem", width: "100%" }}>
          {busy ? <>Opening…</> : <>Write to them</>}
        </button>
      </form>
    </div>
  );
};
