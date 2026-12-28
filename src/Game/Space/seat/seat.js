/*! Open Historia — where he sits: flying or on foot, with the map of space and his menus a key away © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whatever he plays with his own hands (his ship, fly/Flight.jsx; walking) takes the seat (useSeat.js), and there is one at a time:
//
//   kind    "ship" | "foot"
//   mode    "in"      he plays: its picture lies over everything, and it hears its keys
//           "menus"   its picture stands still behind the menus of the game and the card of space (Tab)
//           "map"     he looks at the map of space, and its picture is out of sight (M)
//
// Nothing of what he plays goes on but in "in". SpaceMap.jsx reads this to know whether to draw the map, and where his ship is on it. No React here, for the tests.
export const MODES = Object.freeze(["in", "menus", "map"]);
let seat = null; const heard = new Set(), tell = () => { for (const one of [...heard]) one(); };
export const seatNow = () => seat;
export const onSeat = (take) => { heard.add(take); return () => { heard.delete(take); }; };
// Takes the seat, playing; gives back how to leave it.
export const takeSeat = ({ kind }) => { const mine = Symbol(kind); seat = { kind, mode: "in", mine }; tell(); return () => { if (seat?.mine === mine) { seat = null; tell(); } }; };
export const setMode = (mode) => { if (!seat || seat.mode === mode || !MODES.includes(mode)) return; seat = { ...seat, mode }; tell(); };
// What a key does in a mode: the mode it goes to, or "" where it isn't one of these two.
export const keyTo = (code, mode) => (code === "Tab" ? { in: "menus", menus: "in" }[mode] || "" : code === "KeyM" ? { in: "map", menus: "map", map: "in" }[mode] || "" : "");

// Where he left his ship, for as long as the game is open: { place, at, turn } of flight.js, by the game.
const left = new Map();
export const shipLeft = (game) => left.get(game) || null;
export const leaveShip = (game, where) => { if (where) left.set(game, where); else left.delete(game); };
// The same as the maps have it: how far east and north of a world's middle, and how high over it (1: on the ground).
export const overWorld = ({ x, y, z }, r) => { const far = Math.hypot(x, y, z) || 1; return { lng: (Math.atan2(x, z) * 180) / Math.PI, lat: (Math.asin(y / far) * 180) / Math.PI, high: far / r }; };
