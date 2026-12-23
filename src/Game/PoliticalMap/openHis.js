/*! Open Historia — opening what is his from the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A row on a province's card about something of his (runtime/regions/his/hisPlaces.js) opens the page that has it.
import { openCharacterTab } from "../GameUI/characterTabs.js";
import { openPower } from "../GameUI/power/openPower.js";
import { openPersonPage } from "../GameUI/personOpen.js";

const TABS = Object.freeze({ properties: "properties", possessions: "possessions", business: "corporation", study: "work", robots: "robots" });
export const openHis = ({ open, name }) => {
  if (TABS[open]) openCharacterTab(TABS[open]);
  else if (open === "power") openPower({ tab: "standing" });
  else if (open === "circle") openPersonPage(name);
  else if (open === "household") window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "household" } }));
};
