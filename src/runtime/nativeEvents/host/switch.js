/*! Open Historia — native events: the game's setting © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Event cards" in the game's setup (server/gameFeatures.js, under Personal screens), on unless the scenario or the
// game turns it off. Only a game whose player has a pack's powers (the Roboticist) is ever switched on by it.
import { getActiveFeatures, isActiveFeatureEnabled } from "../../gameFeatures.js";

export const nativeEventsSwitchOn = () => {
  try {
    return isActiveFeatureEnabled("personalScreens") && getActiveFeatures()?.personalScreens?.nativeEvents !== false;
  } catch {
    return false;
  }
};
