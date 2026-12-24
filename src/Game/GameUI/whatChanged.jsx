/*! Open Historia — the "what changed" card of a time skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "One 'what changed' page. Three lines at most each … Nothing changed, nothing shown." (docs/integration/THE-PLAN.md; HazePURPLEx
// said yes to it, 2026-12-22.) Shown once every event of the skip has been read: under the last of them as he reads it, and first when he
// comes back to the turn (time.jsx). The lines are the turn's own (runtime/whatChanged.js), in the order they matter to him, and the name
// of each part leads to its page (docs/integration/one-look/plan.md: everything leads somewhere).
import React from "react";
import { usesPhoneForChats } from "./hudDock.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import "./window/openSpot.js";
import { goTo } from "./window/trail.js";

// Where each part of it is kept. (The Character screen sends what is on Power now there: characterTabs.js.)
const PAGES = Object.freeze({
  business: { screen: "character", tab: "ventures" },
  politics: { screen: "character", tab: "politics" },
  country: { screen: "character", tab: "country" },
  places: { screen: "character", tab: "politics" },
  wars: { screen: "character", tab: "wars" },
});
// (People is one screen once it is on the window; till then they are in the Inner Circle.)
const lead = (system) => (system === "people" ? goTo({ screen: "people" }) || goTo({ screen: "circle" }) : goTo(PAGES[system]));

const WhatChanged = ({ parts }) => {
  const personal = useRuntimeState("world", usesPhoneForChats);
  if (!parts.length) return null;
  return <section className="oh-events-changed" aria-label="What changed" data-oh-what-changed="">
    <h3>What changed for you</h3>
    <div>
      {parts.map(({ system, title, lines }) => <div key={system}>
        {personal && (PAGES[system] || system === "people") ? <button type="button" className="oh-win-quiet oh-tap-row" onClick={() => lead(system)}><span>{title}</span><span aria-hidden="true"> ›</span></button> : <small>{title}</small>}
        {lines.map((line) => <p key={line} data-no-translate>{line}</p>)}
      </div>)}
    </div>
  </section>;
};

export default WhatChanged;
