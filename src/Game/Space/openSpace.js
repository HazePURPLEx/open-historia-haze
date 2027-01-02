/*! Open Historia — opening the Space screen from anywhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map's Space button, a launch's caption, a satellite or a base pressed on a map: { place: a key of PLACES, "fleets" or "peoples" (`craft` then the one to show), craft: a craft's id, tree: true for the space tree
// (`craft` then the technology to show), others: true for the countries, factions: true for those who want something of their own (`craft` then the one to show) }; or a level of the map (SpaceMap.jsx, `at`) and a star: { level, star, form: the part of the star's card to open }. `sends`: one of his ships picked, and where it goes: { pick, level, star, on }, from the list of his ships (send/ShipsPanel.jsx). `breaks`: with the place of a world that was destroyed, to see it happen. `rise`: { lng, lat },
// what of the Earth he was looking at as he came up from its own map.
const EVENT = "oh:open-space";
let wanted = null;
// (Read while a page is first drawn, and taken once it stands: React may begin a drawing twice, and the second must find it too.)
export const wantedSpace = () => wanted;
export const takeWantedSpace = () => { const at = wanted; wanted = null; return at; };
export const openSpace = ({ place = "", craft = "", tree = false, others = false, factions = false, ...more } = {}) => { wanted = { place, craft, tree, others, factions, ...more }; globalThis.window?.dispatchEvent(new Event(EVENT)); };
export const onWantedSpace = (take) => { window.addEventListener(EVENT, take); return () => window.removeEventListener(EVENT, take); };
// One of the things he is asked up there, by its id (runtime/space/age/waits.js, owners/waits.js): all of them stand on the Earth's large page, and the one he pressed then comes first, open.
const CHOICE = "choices:";
export const askedOnEarth = (id) => ({ place: "orbit", form: `${CHOICE}${id}` });
export const choiceAsked = (form) => (String(form || "").startsWith(CHOICE) ? form.slice(CHOICE.length) : "");
// Whether it is open, for the map's buttons: with it open, Political and Atlas changed the map under it and seemed to do nothing (B-109, 2026-12-24).
const SHUT = "oh:shut-space", SHOWN = "oh:space-shown";
let shown = false;
export const isSpaceShown = () => shown;
export const setSpaceShown = (on) => { if (shown === on) return; shown = on; globalThis.window?.dispatchEvent(new Event(SHOWN)); };
export const onSpaceShown = (take) => { window.addEventListener(SHOWN, take); return () => window.removeEventListener(SHOWN, take); };
// Whether it hides the map under it by now: that stays on show till space has come up over it, and is there again as soon as it goes.
const OVER = "oh:space-over";
let over = false;
export const isSpaceOver = () => over;
export const setSpaceOver = (on) => { if (over === on) return; over = on; document.documentElement.classList.toggle("oh-space-over-map", on); window.dispatchEvent(new Event(OVER)); };
export const onSpaceOver = (take) => { window.addEventListener(OVER, take); return () => window.removeEventListener(OVER, take); };
export const shutSpace = () => { if (shown) globalThis.window?.dispatchEvent(new Event(SHUT)); };
export const onSpaceShut = (take) => { window.addEventListener(SHUT, take); return () => window.removeEventListener(SHUT, take); };
