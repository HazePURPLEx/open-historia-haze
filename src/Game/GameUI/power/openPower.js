/*! Open Historia — opening the Power screen from elsewhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A country's card on the map, a vote's card, anything that names somebody in power: each opens the screen where it should be.
// { place: a country, tab: a key of TABS, person: somebody's id, stand: a place to stand in, way: one of the ways to the top (ways.js) }. It waits until the screen takes it.
export const POWER_TABS = Object.freeze([["standing", "My standing"], ["politicians", "Politicians"], ["votes", "Votes and laws"], ["country", "The country"], ["wars", "Wars"], ["space", "In space"], ["underworld", "Underworld"]]);
const EVENT = "oh:power-page";
let wanted = null;
export const takeWantedPower = () => { const at = wanted; wanted = null; return at; };
export const openPower = ({ place = "", tab = "", person = "", stand = "", way = "" } = {}) => {
  wanted = { place, tab, person, stand, way };
  window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "power" } }));
  window.dispatchEvent(new Event(EVENT));
};
export const onWantedPower = (take) => { window.addEventListener(EVENT, take); return () => window.removeEventListener(EVENT, take); };
