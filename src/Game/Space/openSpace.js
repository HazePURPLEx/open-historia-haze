/*! Open Historia — opening the Space screen from anywhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map's Space button, a launch's caption, a satellite or a base pressed on a map: { place: a key of PLACES, craft: a craft's id }.
const EVENT = "oh:open-space";
let wanted = null;
export const takeWantedSpace = () => { const at = wanted; wanted = null; return at; };
export const openSpace = ({ place = "", craft = "" } = {}) => { wanted = { place, craft }; globalThis.window?.dispatchEvent(new Event(EVENT)); };
export const onWantedSpace = (take) => { window.addEventListener(EVENT, take); return () => window.removeEventListener(EVENT, take); };
