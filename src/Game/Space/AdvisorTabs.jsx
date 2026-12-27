/*! Open Historia — the Advisor's two chats © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Apart from the galaxy's chat itself (GalaxyAdvisor.jsx), which is fetched only in a game whose galaxy is open.
import React from "react";
import "./galaxyAdvisor.css";

// The two chats, side by side, at the head of the window.
export const AdvisorTabs = ({ galaxy, onPick }) => (
  <div className="oh-ga-tabs" role="tablist" aria-label="Advisor chats">
    {[[false, "Earth"], [true, "The galaxy"]].map(([one, name]) => <button key={name} type="button" role="tab" aria-selected={galaxy === one} onClick={() => onPick(one)}>{name}</button>)}
  </div>
);
