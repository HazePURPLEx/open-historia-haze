/*! Open Historia — where he sits: flying or on foot, with the map of space and his menus a key away © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whatever he plays with his own hands (his ship, fly/Flight.jsx; walking) takes the seat (useSeat.js), and there is one at a time:
//
//   kind    "ship" | "foot"
//   mode    "in"      he plays: its picture lies over everything, and it hears its keys
//           "pause"   its picture stands still under the small menu of Escape (SeatPause.jsx)
//           "menus"   its picture stands still behind the menus of the game and the card of space (Tab)
//           "map"     he looks at the map of space, and its picture is out of sight (M)
//           "earth"   he looks at the maps of the Earth: space itself is out of sight as well (SpaceHost.jsx)
//   spot()  where in it he is just now, for whoever keeps that (kept.js)
//
// Nothing of what he plays goes on but in "in". SpaceMap.jsx reads this to know whether to draw the map, and where his ship is on it. No React here, for the tests.
export const MODES = Object.freeze(["in", "pause", "menus", "map", "earth"]);
let seat = null, coming = 0; const heard = new Set(), had = new WeakSet(), tell = () => { for (const one of [...heard]) one(); };
export const seatNow = () => seat;
export const onSeat = (take) => { heard.add(take); return () => { heard.delete(take); }; };
// Takes the seat, playing; gives back how to leave it.
export const takeSeat = ({ kind, spot = () => null, mine = { kind } }) => { had.add(mine); seat = { kind, spot, mode: "in", mine }; tell(); return () => { if (seat?.mine === mine) { seat = null; tell(); } }; };
export const setMode = (mode) => { if (!seat || seat.mode === mode || !MODES.includes(mode)) return; seat = { ...seat, mode }; tell(); };
/** Whether whoever holds `mine` had the seat and another has it now: its picture is still there for a moment, while the new one comes over it. */
export const overtaken = (mine) => Boolean(seat && seat.mine !== mine && had.has(mine));
// What he goes to next is made while he is still where he was: until it can be seen it has no seat, and what he comes from goes on (useSeat.js `waits`).
export const isComing = () => coming > 0;
export const comes = () => { let on = true; coming += 1; tell(); return () => { if (!on) return; on = false; coming -= 1; tell(); }; };
// Where a picture takes the computer long, what goes on meanwhile isn't drawn every time: two parts of the time are for what is made. On a quick one nothing is left out. Gives `skip(now)`, asked with each picture.
const LONG = 60;
export const givesWay = () => { let last = 0, free = 0, drew = false; return (now) => { const took = now - last; last = now; if (drew) free = took > LONG ? now + Math.min(took, 500) * 2 : 0; drew = !(coming > 0 && now < free); return !drew; }; };
// What a key does in a mode: the mode it goes to, or "" where it isn't one of these two.
export const keyTo = (code, mode) => (code === "Tab" ? { in: "menus", menus: "in" }[mode] || "" : code === "KeyM" ? { in: "map", menus: "map", map: "in" }[mode] || "" : "");

// The mouse, which walking keeps in its picture, given back by the game itself. Lost in any other way it was he who took it: the browser and Windows give it back on Escape by themselves, and
// the page never hears that press (useSeat.js).
let given = false;
export const freeMouse = (page = globalThis.document) => { if (!page.pointerLockElement) return; given = true; page.exitPointerLock(); };
/** Told whenever the mouse is lost and nobody gave it back; not where he has gone to another window. */
export const onMouseLost = (take, page = document) => {
  // (The page hears of it late and sometimes twice, and by then it may be otherwise again: what counts is that it was there and is gone.)
  let had = Boolean(page.pointerLockElement);
  const changed = () => { if (page.pointerLockElement) { had = true; return; } const lost = had && !given; had = given = false; if (lost && page.hasFocus()) take(); };
  page.addEventListener("pointerlockchange", changed); return () => page.removeEventListener("pointerlockchange", changed);
};

// A point round a world as the maps have it: how far east and north of a world's middle, and how high over it (1: on the ground).
export const overWorld = ({ x, y, z }, r) => { const far = Math.hypot(x, y, z) || 1; return { lng: (Math.atan2(x, z) * 180) / Math.PI, lat: (Math.asin(y / far) * 180) / Math.PI, high: far / r }; };
