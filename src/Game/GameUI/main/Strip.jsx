/*! Open Historia — from his home to the stars: one strip for the Earth and for space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The mouse wheel goes through the same four (PoliticalMap.jsx `onOut`, SpaceMap.jsx). Under them stand the ways of looking at the world itself, and only on it.
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getRuntimeValue } from "../../../runtime/runtimeStore.js";
import { getLibraryState } from "../../../runtime/library.js";
import { getWhereHeIs, subscribeWhereHeIs } from "../../Map/whereHeIs.js";
import { flatSpot, flyFlat, offNet } from "../../PoliticalMap/store.js";
import { scaleOfZoom } from "../../PoliticalMap/geometry.js";
import { readLeft } from "../../PoliticalMap/whereLeft.js";
import { findHim } from "../../Space/findHim.js";
import { isSpaceShown, onSpaceShown, openSpace, shutSpace } from "../../Space/openSpace.js";
import { keptFor, onKept } from "../../Space/seat/kept.js";
import { goodsShown, onGoods, switchGoods } from "../../Space/zoom/goodsShown.js";
import { isLeant, onLean, switchLean } from "../../Space/zoom/lean.js";
import { Icon } from "../menu/icons.jsx";
import { useOffers } from "../menu/offers.js";
import { HOME_ZOOM } from "./useHomeFirst.js";

const WORLD = [[-168, -56], [190, 78]], VIEWS = ["political", "globe", "world", "net"];
const gameNow = () => { try { return String(getLibraryState()?.activeGameId ?? ""); } catch { return ""; } };
const levelNow = () => keptFor(gameNow()).at?.level ?? 2, starNow = () => keptFor(gameNow()).at?.star || "sun";
// Whether the map of the Earth shows the country round him, and not the world: as near as Home brings it, or nearly, with him still on it.
const BESIDE = { lng: 14, lat: 9 }, NEAR_K = 0.6 * scaleOfZoom(HOME_ZOOM), LOOK_MS = 500;
const atHome = (him) => { const at = him && flatSpot(), k = at && readLeft(gameNow()).view?.k; return Boolean(at && k >= NEAR_K && Math.abs(at.lng - him.lng) < BESIDE.lng && Math.abs(at.lat - him.lat) < BESIDE.lat); };
const hasWorlds = () => Boolean(getRuntimeValue("world")?.hisSpace?.age?.colonies?.length);
const dayNow = () => String(getRuntimeValue("game")?.gameDate ?? "").slice(0, 10);

export function Strip({ activePanel, onTogglePanel, settingsOpen, onSettings }) {
  const { maps = [] } = useOffers(), up = useSyncExternalStore(onSpaceShown, isSpaceShown, isSpaceShown), level = useSyncExternalStore(onKept, levelNow, levelNow), star = useSyncExternalStore(onKept, starNow, starNow), leant = useSyncExternalStore(onLean, isLeant, isLeant), goods = useSyncExternalStore(onGoods, goodsShown, goodsShown), him = useSyncExternalStore(subscribeWhereHeIs, getWhereHeIs, getWhereHeIs);
  const [near, setNear] = useState(false);
  useEffect(() => { if (up) return undefined; const look = () => setNear(atHome(him)), timer = setInterval(look, LOOK_MS); look(); return () => clearInterval(timer); }, [up, him]);
  // (The row of colours of the Political map, the Globe and the Atlas comes at a press: it stood over the map all the time.)
  const [colours, setColours] = useState(false); useEffect(() => { document.documentElement.classList.toggle("oh-colours", colours); return () => document.documentElement.classList.remove("oh-colours"); }, [colours]);
  const space = maps.find(({ key }) => key === "space"), views = maps.filter(({ key }) => VIEWS.includes(key)).sort((a, b) => VIEWS.indexOf(a.key) - VIEWS.indexOf(b.key)), on = up ? (level >= 3 || star !== "sun" ? "stars" : "sun") : near ? "home" : "world";
  // (What a press still has to come, `later`, goes with the next one: World pressed while space was still coming up had him back among the stars a moment after.)
  const waits = useRef(0), later = (act, ms) => { waits.current = setTimeout(act, ms); }; useEffect(() => () => clearTimeout(waits.current), []);
  const first = (press) => () => { clearTimeout(waits.current); if (settingsOpen) onSettings(); if (activePanel) onTogglePanel(activePanel); press(); };
  const earth = (show) => { const was = up; shutSpace(); offNet(); if (was) later(show, 60); else show(); };
  const home = () => { const world = getRuntimeValue("world"), at = world?.hisSpace?.age?.him ? findHim(world, dayNow()) : null; if (at) openSpace({ place: at }); else if (him) earth(() => flyFlat({ lng: him.lng, lat: him.lat, zoom: HOME_ZOOM })); };
  const rise = (to) => { if (up) openSpace(to); else { openSpace({ rise: flatSpot() || {} }); later(() => { if (isSpaceShown()) openSpace(to); }, 700); } };
  const steps = [
    ...(space ? [["stars", "Stars", "star", () => rise({ level: 3, star: "sun" })], ["sun", "Solar System", "planet", () => rise({ level: 2, star: "sun" })]] : []),
    ["world", "World", "globe", () => earth(() => flyFlat({ bounds: WORLD }))], ...(him || space ? [["home", "Home", "home", home]] : []),
  ];
  return <nav className="oh-main-box oh-main-strip oh-along" aria-label="Map">
    {!up && views.length > 1 && <div role="group" aria-label="The world as">{views.map(({ key, label, icon, on: is, press }) => <button type="button" key={key} title={label} aria-label={label} aria-pressed={is} onClick={first(press)}><Icon name={icon} /></button>)}</div>}
    {!up && !maps.find(({ key }) => key === "net")?.on && <button type="button" className="oh-main-colours" aria-pressed={colours} onClick={() => setColours(!colours)}><Icon name="shapes" /><span>Colours</span></button>}
    {up && level >= 2 && hasWorlds() && <button type="button" className="oh-main-colours" aria-pressed={goods} title="Food, metal, fuel and power under the names of your worlds: green is more than they need, red is too little" onClick={switchGoods}><Icon name="goods" /><span>Goods</span></button>}
    {up && level >= 2 && <button type="button" className="oh-main-colours" title="Or drag the map with the middle mouse button" onClick={switchLean}><Icon name={leant ? "flat" : "tilt"} /><span>{leant ? "Flat" : "Tilt"}</span></button>}
    {steps.map(([key, label, icon, press]) => <button type="button" key={key} aria-current={on === key ? "true" : undefined} onClick={first(press)}><Icon name={icon} /><span>{label}</span>{key === "sun" && space?.count > 0 && <i data-no-translate="" aria-label={`${space.count} new`}>{space.count > 9 ? "9+" : space.count}</i>}</button>)}
  </nav>;
}
