/*! Open Historia — what a place on Earth is worth to a rocket © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ground at the equator goes round at 465 metres a second and at the poles stands still, and a rocket is given that for nothing. So the nearer the
// equator he launches, the less each launch costs, wherever on the map that is. The sizes are dials.js EARTH_DIALS. Pure.
import { EARTH_DIALS } from "./age/dials.js";

const turns = (lat) => Math.cos((lat * Math.PI) / 180);
// The part of a launch's price a place saves, 0 to EARTH_DIALS.launchSaves, in whole hundredths. (`site`: anything with a `lat`; none saves nothing.)
export const launchSaves = (site) => {
  const lat = Number(site?.lat), least = turns(EARTH_DIALS.savesNothingFrom);
  if (!site || !Number.isFinite(lat)) return 0;
  return Math.round(EARTH_DIALS.launchSaves * Math.max(0, (turns(lat) - least) / (1 - least)) * 100) / 100;
};
// What is left to pay of a launch from there.
export const launchShare = (site) => 1 - launchSaves(site);
