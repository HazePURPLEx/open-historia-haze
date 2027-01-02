/*! Open Historia — made worlds: the time of day where there is no game round the city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In the game a city has the game's own clock (Live/clock.js). A page that shows a city alone has none: this is one, exactly as fast, DAY_MS.slow for a day (so an hour is a minute), and it stands still in the same cases, at a counter and over the map.
import { DAY_MS } from "../../../Live/liveClock.js";

/** `from`: what o'clock it begins at. `hour()`: now, 0 to 24; `stands(yes)`: it waits, or goes on. */
export const ownClock = (from = 12, now = () => performance.now()) => {
  let at = from, since = now(), still = false; const hour = () => (still ? at : (at + ((now() - since) / DAY_MS.slow) * 24) % 24);
  return { hour, stands(yes) { if (still === Boolean(yes)) return; at = hour(); since = now(); still = Boolean(yes); } };
};
