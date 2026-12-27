/*! Open Historia — opening the Architect's web from elsewhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It is on You, under the Architect, where nobody who had not begun a web would look for the House or Europe ("yes", HazePURPLEx, 2026-12-27):
// Power leads there too. { view: "web", "house" or "list", land: the country whose House it opens on }. It waits until the page takes it.
import { openCharacterTab } from "../characterTabs.js";
const EVENT = "oh:web-page";
let wanted = null;
export const takeWantedWeb = () => { const at = wanted; wanted = null; return at; };
export const openWeb = ({ view = "web", land = "" } = {}) => { wanted = { view, land }; openCharacterTab("shadow"); window.dispatchEvent(new Event(EVENT)); };
export const onWantedWeb = (take) => { window.addEventListener(EVENT, take); return () => window.removeEventListener(EVENT, take); };
