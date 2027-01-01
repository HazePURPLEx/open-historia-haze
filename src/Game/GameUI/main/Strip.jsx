/*! Open Historia — from his home to the stars: one strip for the Earth and for space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The mouse wheel goes through the same four (PoliticalMap.jsx `onOut`, SpaceMap.jsx). Under them stand the ways of looking at the world itself, and only on it.
import React, { useSyncExternalStore } from "react";
import { getRuntimeValue } from "../../../runtime/runtimeStore.js";
import { getLibraryState } from "../../../runtime/library.js";
import { getWhereHeIs, subscribeWhereHeIs } from "../../Map/whereHeIs.js";
import { flatSpot, flyFlat, offNet } from "../../PoliticalMap/store.js";
import { findHim } from "../../Space/findHim.js";
import { isSpaceShown, onSpaceShown, openSpace, shutSpace } from "../../Space/openSpace.js";
import { keptFor, onKept } from "../../Space/seat/kept.js";
import { Icon } from "../menu/icons.jsx";
import { useOffers } from "../menu/offers.js";

const WORLD = [[-168, -56], [190, 78]], HOME_ZOOM = 5, VIEWS = ["political", "globe", "world", "net"];
const gameNow = () => { try { return String(getLibraryState()?.activeGameId ?? ""); } catch { return ""; } };
const levelNow = () => keptFor(gameNow()).at?.level ?? 2, starNow = () => keptFor(gameNow()).at?.star || "sun";
const dayNow = () => String(getRuntimeValue("game")?.gameDate ?? "").slice(0, 10);

export function Strip({ activePanel, onTogglePanel, settingsOpen, onSettings }) {
  const { maps = [] } = useOffers(), up = useSyncExternalStore(onSpaceShown, isSpaceShown, isSpaceShown), level = useSyncExternalStore(onKept, levelNow, levelNow), star = useSyncExternalStore(onKept, starNow, starNow), him = useSyncExternalStore(subscribeWhereHeIs, getWhereHeIs, getWhereHeIs);
  const space = maps.find(({ key }) => key === "space"), views = maps.filter(({ key }) => VIEWS.includes(key)).sort((a, b) => VIEWS.indexOf(a.key) - VIEWS.indexOf(b.key)), on = up ? (level >= 3 || star !== "sun" ? "stars" : "sun") : "world";
  const first = (press) => () => { if (settingsOpen) onSettings(); if (activePanel) onTogglePanel(activePanel); press(); };
  const earth = (show) => { const was = up; shutSpace(); offNet(); if (was) setTimeout(show, 60); else show(); };
  const home = () => { const world = getRuntimeValue("world"), at = world?.hisSpace?.age?.him ? findHim(world, dayNow()) : null; if (at) openSpace({ place: at }); else if (him) earth(() => flyFlat({ lng: him.lng, lat: him.lat, zoom: HOME_ZOOM })); };
  const rise = (to) => { if (up) openSpace(to); else { openSpace({ rise: flatSpot() || {} }); setTimeout(() => openSpace(to), 700); } };
  const steps = [
    ...(space ? [["stars", "Stars", "star", () => rise({ level: 3, star: "sun" })], ["sun", "Solar System", "planet", () => rise({ level: 2, star: "sun" })]] : []),
    ["world", "World", "globe", () => earth(() => flyFlat({ bounds: WORLD }))], ...(him || space ? [["home", "Home", "home", home]] : []),
  ];
  return <nav className="oh-main-box oh-main-strip oh-along" aria-label="Map">
    {!up && views.length > 1 && <div role="group" aria-label="The world as">{views.map(({ key, label, icon, on: is, press }) => <button type="button" key={key} title={label} aria-label={label} aria-pressed={is} onClick={first(press)}><Icon name={icon} /></button>)}</div>}
    {steps.map(([key, label, icon, press]) => <button type="button" key={key} aria-current={on === key ? "true" : undefined} onClick={first(press)}><Icon name={icon} /><span>{label}</span>{key === "sun" && space?.count > 0 && <i data-no-translate="" aria-label={`${space.count} new`}>{space.count > 9 ? "9+" : space.count}</i>}</button>)}
  </nav>;
}
