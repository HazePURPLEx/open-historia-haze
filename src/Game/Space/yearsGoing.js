/*! Open Historia — how far a skip of space has come, while it is worked out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// { from, to, day, says }: the days it is for, the day it has come to, and what has just happened up there; null while none runs. Whoever works the days out
// (Game/AI/spaceSkip.js) tells it here, and what shows it (YearsGoing.jsx) reads it here, so that nothing else on the page is drawn again for it.
import { bigFirst } from "../../runtime/space/age/whatHappened.js";

// What happened stands long enough to be read, however quickly the years go.
const READ_MS = 1500;
const listeners = new Set();
let now = null, read = 0, since = "";
const put = (next) => { now = next; for (const listener of [...listeners]) listener(); };
export const yearsNow = () => now;
export const onYears = (take) => { listeners.add(take); return () => listeners.delete(take); };
export const beginYears = ({ from, to }) => { read = 0; since = from; put({ from, to, day: from, says: "" }); };
// `world`: as it stands on `day`. (A skip that has to be worked out again to an earlier day never goes back.)
export const yearsAt = (day, world, at = Date.now()) => {
  if (!now || !(day > now.day)) return;
  let { says } = now;
  if (at - read >= READ_MS) { const [biggest] = bigFirst(world, { from: since, to: day }); if (biggest) { ({ says } = biggest); read = at; since = day; } }
  put({ ...now, day, says });
};
export const endYears = () => { if (now) put(null); };
