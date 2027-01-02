/*! Open Historia — how each screen is opened where a link leads © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The doors of trail.js: each screen by the opener it has had. (A screen that comes onto the one window keeps its door here, so that nothing
// that leads to it has to change.)
import { openCharacterTab } from "../characterTabs.js";
import { openPeople, openPhoneAt } from "../personOpen.js";
import { openPlan } from "../plan/plan.js";
import { openPower } from "../power/openPower.js";
import { openScience } from "../science/openScience.js";
import { showEventOnTimeline } from "../turnReveal.js";
import { onTheMap, showOnMap } from "../../PoliticalMap/store.js";
import { setDoors } from "./trail.js";

const shut = () => window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "map" } }));
export const DOORS = Object.freeze({
  power: ({ place, tab, person, way }) => openPower({ place, tab, person, way }),
  you: ({ tab }) => openCharacterTab(tab),
  business: ({ tab, one }) => openCharacterTab(tab, one),
  people: ({ tab, name, who, find }) => openPeople({ tab, name, who, find }),
  plan: ({ tab }) => openPlan(tab),
  // His phone, on one of its apps, or on what he and somebody have said.
  phone: ({ app, who, at }) => openPhoneAt({ app, who, at }),
  science: ({ tab, find }) => openScience(tab, find),
  // (An event has another id once its turn is written, and is gone with a turn undone: the events are opened all the same.)
  events: ({ event }) => showEventOnTimeline(event, { open: true }),
  // The map is under every window: they are shut, and what was asked for is opened on it. Back there finds what he had open, on the map he had.
  map: (spot) => { shut(); showOnMap(spot); },
});
setDoors(DOORS, onTheMap);
