/*! Open Historia — opening the People screen from elsewhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// { tab: a key of PEOPLE_TABS, person: a name, part: a page of Private }. It waits until the screen takes it (as power/openPower.js).
export const PEOPLE_TABS = Object.freeze([["circle", "Your circle"], ["know", "People you know"], ["unmet", "Haven't met"], ["home", "Home and family"], ["followers", "Your followers"], ["memories", "Memories"], ["private", "Private"]]);
const EVENT = "oh:people-page";
let wanted = null;
export const takeWantedPeople = () => { const at = wanted; wanted = null; return at; };
export const openPeople = ({ tab = "", person = "", part = "" } = {}) => {
  wanted = { tab, person, part };
  window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "people" } }));
  window.dispatchEvent(new Event(EVENT));
};
export const onWantedPeople = (take) => { window.addEventListener(EVENT, take); return () => window.removeEventListener(EVENT, take); };
