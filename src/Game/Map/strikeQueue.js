/*! Open Historia — when a strike or a launch is played: once, and when he can see it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "space launch is erratic we have animations that don't get used" (HazePURPLEx, 2026-12-24). All a skip had launched was played at the moment
// it landed: together, wherever the map happened to be, behind whatever was open, and lost for good where he was in another window while the
// skip ran; and each played again when he came to its event, if twelve seconds had gone by. Now each waits here for its turn:
//
//   an event's   until he has come to that event (runtime/unseenEvents.js), and the place is in sight. If he goes on and never looks there,
//                it is let go: its card plays it whenever he likes ("Watch it on the map").
//   his own      a launch he ordered from the Space screen, or booked: no event tells of it. The map goes there, and then it is played.
//
// Whatever covers the map (a panel, the phone, another window) holds them all. Pure but for the timer it is handed, and it outlives the map
// itself, which is made again whenever he goes to the Moon and back.
export const LOOK_MS = 400;
export const LET_GO_MS = 20000;
// The camera goes to an event as he comes to it (time.jsx): what it tells of begins once it is nearly there.
export const SETTLE_MS = 900;
// The next event's waits for this one's to be over, but never longer than this.
const BUSY_MOST_MS = 9000;
// One whose place is under a button is played all the same, once the map has had time to move.
const UNDER_MS = 3000;
const FLIGHT_MS = 1100;

const list = (value) => (Array.isArray(value) ? value : []);
// (`his`: what his own records set flying, ownShows.js.)
const isHis = (strike) => !strike.eventId || strike.his === true;

// `sees(strike)`: "yes", "off" (the map is there, and the place is off its edge), "under" (one of the map's own buttons is over it) or "covered". `goTo(strike)`: takes the map to it.
export const createStrikeQueue = ({ now = () => Date.now(), later = (then, ms) => setTimeout(then, ms), cancel = (timer) => clearTimeout(timer) } = {}) => {
  let known = null, map = null, timer = 0, unseen = new Set(), busy = 0;
  const waiting = new Map();
  const again = () => { if (map && waiting.size && !timer) timer = later(() => { timer = 0; look(); }, LOOK_MS); };
  const look = () => {
    if (!map) return;
    const batches = new Map();
    for (const [id, one] of waiting) {
      if (map.still()) { waiting.delete(id); continue; }
      if (one.strike.eventId && unseen.has(one.strike.eventId)) continue;
      one.due ??= now();
      const looks = map.sees(one.strike), seen = looks === "under" && now() >= (one.from ? one.from : one.due + UNDER_MS) ? "yes" : looks;
      // (One of his own: the map goes in close to it first, wherever he was looking.)
      if (seen !== "covered" && isHis(one.strike) && !one.from) { one.from = now() + FLIGHT_MS; map.goTo(one.strike); continue; }
      if (seen === "yes" && now() >= busy && now() >= (one.from || one.due + SETTLE_MS)) { const key = one.strike.eventId || id; batches.set(key, [...(batches.get(key) || []), one.strike]); }
      else if ((seen === "off" || seen === "under") && now() - one.due > LET_GO_MS) waiting.delete(id);
    }
    // (One event's at a time, all of it together: a shield and what breaks on it.)
    const [key] = [...batches.keys()];
    if (key !== undefined) { const strikes = [...waiting.values()].map(({ strike }) => strike).filter((strike) => (strike.eventId || strike.id) === key); for (const { id } of strikes) waiting.delete(id); busy = now() + Math.min(BUSY_MOST_MS, 1000 * Math.max(0, ...list(map.play(strikes)).map(({ lasts }) => Number(lasts) || 0))); }
    again();
  };
  return {
    // The world's strikes as they are now. What a game already held when it was opened isn't played, but for events he has still to read.
    // (Null while the game is still being read. Taken for none, every launch he ever made was new a moment later and played again, each time
    // he opened the game: "the animation keeps playing", HazePURPLEx, 2026-12-24.)
    has: (strikes) => {
      if (!Array.isArray(strikes)) return;
      const fresh = list(strikes).filter((strike) => (known ? !known.has(strike.id) : strike.eventId && unseen.has(strike.eventId)));
      known = new Set(list(strikes).map((strike) => strike.id));
      for (const id of [...waiting.keys()]) if (!known.has(id)) waiting.delete(id);
      for (const strike of fresh) waiting.set(strike.id, { strike });
      again();
    },
    unread: (ids) => { unseen = new Set(ids); again(); },
    // Played by him from its card: it is not owed any more.
    played: (ids) => { for (const id of list(ids)) waiting.delete(id); },
    attach: (what) => { map = what; again(); return () => { if (map === what) { map = null; cancel(timer); timer = 0; } }; },
    look, waits: () => [...waiting.keys()],
    forget: () => { known = null; busy = 0; waiting.clear(); cancel(timer); timer = 0; },
  };
};
export const strikeQueue = createStrikeQueue();
try { globalThis.window?.addEventListener?.("oh:active-game-changed", strikeQueue.forget); } catch { /* no window: tests */ }

// Whether a point of the window is the map's own: nothing else stands over it, or over most of what is round it.
const AROUND = [[0, 0], [-34, 0], [34, 0], [0, -46], [0, 26]];
export const inSight = (point, { width, height, at }) => {
  if (!point || point.x < 24 || point.y < 60 || point.x > width - 24 || point.y > height - 24) return at(width / 2, height / 2) || at(width / 3, height / 3) || at((width * 2) / 3, height / 3) ? "off" : "covered";
  if (AROUND.filter(([dx, dy]) => at(point.x + dx, point.y + dy)).length >= 3) return "yes";
  return [[0.5, 0.5], [0.33, 0.6], [0.67, 0.6], [0.5, 0.75]].filter(([x, y]) => at(width * x, height * y)).length >= 2 ? "under" : "covered";
};
export const mapAt = (x, y) => { const top = document.elementFromPoint(x, y); return Boolean(top && top.tagName === "CANVAS" && (top.closest(".oh-flat") || top.closest(".maplibregl-map"))); };
