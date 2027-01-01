/*! Open Historia — the six tiles of the one main screen, and his own pages beside them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { Icon } from "../menu/icons.jsx";
import { OWN_PAGES, openOwnPage, openRestOf } from "../menu/ownPages.js";

const PAGES = [["you", "You", "you"], ["people", "People", "people"], ["business", "Business", "business"], ["power", "Power", "power"]];
const said = (count) => (count > 9 ? "9+" : count);
const Tile = ({ icon, name, count = 0, on = false, onPress }) => <button type="button" title={name} aria-label={count > 0 ? `${name}, ${count} new` : name} aria-current={on ? "page" : undefined} onClick={onPress}><Icon name={icon} /><span>{name}</span>{count > 0 && <i data-no-translate="" aria-hidden="true">{said(count)}</i>}</button>;

// `own`: the page of his own that is open (menu/ownPages.js). A tile pressed again shuts its page, and Map shuts whatever page lies over the map.
export function Tiles({ activePanel, own, onTogglePanel, onSettings, settingsOpen, phone = 0, onPressed }) {
  const first = (press) => () => { onPressed(); if (settingsOpen) onSettings(); press(); };
  return <nav className="oh-main-tiles oh-along" aria-label="Pages">
    <Tile icon="map" name="Map" on={!activePanel && !settingsOpen} onPress={first(() => { if (activePanel) onTogglePanel(activePanel); })} />
    {PAGES.map(([icon, name, panel]) => <Tile key={panel} icon={icon} name={name} on={activePanel === panel && own?.panel !== panel} onPress={first(() => { if (own?.panel === panel) openRestOf(panel); else onTogglePanel(panel); })} />)}
    <Tile icon="phone" name="Messages" count={phone} on={activePanel === "social"} onPress={first(() => onTogglePanel("social"))} />
    {OWN_PAGES.map((one) => <Tile key={one.key} icon={one.icon} name={one.name} on={own === one} onPress={first(() => { if (own === one) onTogglePanel(one.panel); else openOwnPage(one); })} />)}
  </nav>;
}
