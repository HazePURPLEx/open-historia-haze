/*! Open Historia — Settings and the way out, under the path © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "there should be a exit game button here easy and settings menu button" (the owner, 30 December 2026): right under "Space > Earth > United Kingdom" on the maps of the Earth (PoliticalMap.jsx) and
// of space (Space/SpaceMap.jsx). They are the menu's own two presses, which are told only on a computer in a game played as one person (offers.js): anywhere else nothing stands here.
import React from "react";
import { Icon } from "./icons.jsx";
import { useOffers } from "./offers.js";
import "./menu.css";

export function UnderPath() {
  const { settings, exit } = useOffers();
  if (!settings || !exit) return null;
  return <div className="oh-under-path" role="group" aria-label="Settings and Exit game">
    <button type="button" onClick={settings}><Icon name="cog" /><span>Settings</span></button>
    <button type="button" onClick={exit}><Icon name="exit" /><span>Exit game</span></button>
  </div>;
}
