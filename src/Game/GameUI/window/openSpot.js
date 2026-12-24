/*! Open Historia — how each screen is opened where a link leads © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The doors of trail.js: each screen by the opener it has had. (A screen that comes onto the one window keeps its door here, so that nothing
// that leads to it has to change.)
import { openCharacterTab } from "../characterTabs.js";
import { openPersonPage } from "../personOpen.js";
import { openPower } from "../power/openPower.js";
import { showEventOnTimeline } from "../turnReveal.js";
import { showOnFlat } from "../../PoliticalMap/store.js";
import { setDoors, standAt } from "./trail.js";

const shut = () => window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "map" } }));
export const DOORS = Object.freeze({
  power: ({ place, tab, person }) => openPower({ place, tab, person }),
  character: ({ tab }) => openCharacterTab(tab),
  circle: ({ name }) => openPersonPage(name),
  // (Everybody he knows: a part of What changed leads to them.)
  people: () => window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "circle" } })),
  // (The events are no window of the middle: what he came from is shut, and he is there at once, though it may have been open all along.)
  events: (spot) => { shut(); showEventOnTimeline(spot.event); standAt(spot); },
  // The map is under every window: they are shut, and what was asked for is opened on it.
  map: ({ province = "", country = "", lng, lat }) => { shut(); if (province || country || Number.isFinite(lng)) showOnFlat({ province, country, lng, lat }); },
});
setDoors(DOORS);
