/*! Open Historia — whether the map of space shows who has plenty and who lacks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The four bars under the names of his worlds and stars: food, metal, fuel and power. One button over the steps of the map (GameUI/main/Strip.jsx) takes them away and brings them back; with them
// away a world shows who else is on it (zoomView.js `owners`). Kept for the next time the game is opened.
const KEY = "oh_space_goods", heard = new Set();
const kept = () => { try { return globalThis.localStorage?.getItem(KEY) !== "off"; } catch { return true; } };
let shown = kept();
export const goodsShown = () => shown;
export const onGoods = (told) => { heard.add(told); return () => heard.delete(told); };
export const switchGoods = () => { shown = !shown; try { globalThis.localStorage?.setItem(KEY, shown ? "on" : "off"); } catch { /* not kept */ } for (const told of heard) told(); };
