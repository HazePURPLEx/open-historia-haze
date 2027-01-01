/*! Open Historia — the one main screen: the frame round the map, the same on the Earth and among the stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His money, the date and the speed on top (MoneyLine.jsx on the date's own bar, time.jsx), what is his at the left, one card at the right (the map's own), what waits for him and the writing box below,
// the pages at the bottom left and the strip from his home to the stars at the bottom right. Every page opens inside it, between the line on top and the row below.
import React from "react";
import { Icon } from "../menu/icons.jsx";
import { Menu } from "../menu/Menu.jsx";
import { useOffers } from "../menu/offers.js";
import { Strip } from "./Strip.jsx";
import { useHomeFirst } from "./useHomeFirst.js";
import { Today } from "./Today.jsx";
import { WriteBox } from "./WriteBox.jsx";
import { Yours } from "./Yours.jsx";
import "./main.css";

export function MainScreen({ activePanel, onTogglePanel, advisorOpen, onToggleAdvisor, onAdvisor, advisorWaits, onSettings, settingsOpen = false, sign = null, begins = false }) {
  useHomeFirst(); const { exit } = useOffers(), out = activePanel === "social", page = Boolean(activePanel) && !out && activePanel !== "skip";
  const toPage = (panel) => () => { if (settingsOpen) onSettings(); onTogglePanel(panel); };
  // (Settings never opens over a page: that one shuts.)
  const settings = () => { if (!settingsOpen && activePanel) onTogglePanel(activePanel); onSettings(); };
  return <div className="oh-main" data-page={page ? "" : undefined}>
    {!page && !out && !settingsOpen && <Yours />}
    <div className="oh-main-box oh-main-corner oh-along" data-left="" role="group" aria-label="Settings and Exit game">
      <button type="button" aria-current={settingsOpen ? "page" : undefined} onClick={settings}><Icon name="cog" /><span>Settings</span></button>
      {exit && <button type="button" onClick={exit}><Icon name="exit" /><span>Exit game</span></button>}
    </div>
    <div className="oh-main-box oh-main-corner oh-along">
      <button type="button" aria-current={activePanel === "science" ? "page" : undefined} onClick={toPage("science")}><Icon name="science" /><span>Research</span></button>
    </div>
    <div className="oh-main-low">
      {!page && activePanel !== "skip" && <Today {...{ activePanel, onTogglePanel, advisorOpen, onToggleAdvisor }} form={begins} />}
      <div className="oh-main-row"><Menu {...{ activePanel, onTogglePanel, advisorOpen, onToggleAdvisor, advisorWaits, onSettings, settingsOpen, sign }} />
        <WriteBox {...{ activePanel, onTogglePanel, advisorOpen, onToggleAdvisor, onAdvisor, advisorWaits }} /></div>
    </div>
    <Strip {...{ activePanel, onTogglePanel, settingsOpen, onSettings }} />
  </div>;
}
