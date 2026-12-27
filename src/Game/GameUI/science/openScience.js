/*! Open Historia — opening Science, on one of its pages © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he is working on and has found, his AIs, robots and workshop, his labs and rivals, and his projects
// (docs/integration/one-look/plan.md). What asks for a page waits until the screen takes it, as Power's does (power/openPower.js).
export const SCIENCE_TABS = Object.freeze([["working", "Working on"], ["found", "Found"], ["tree", "Everything there is"], ["earth", "New on Earth"], ["ais", "Your AIs"], ["robots", "Robots"], ["workshop", "Workshop"], ["labs", "Labs and rivals"], ["projects", "Projects"], ["settings", "Settings"]]);
const EVENT = "oh:science-page";
let wanted = "";
export const takeWantedScience = () => { const tab = wanted; wanted = ""; return tab; };
export const openScience = (tab = "") => {
  wanted = SCIENCE_TABS.some(([key]) => key === tab) ? tab : "";
  window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "science" } }));
  window.dispatchEvent(new Event(EVENT));
};
export const onWantedScience = (take) => { window.addEventListener(EVENT, take); return () => window.removeEventListener(EVENT, take); };
