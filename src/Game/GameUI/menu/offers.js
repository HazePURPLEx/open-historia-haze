/*! Open Historia — what the rest of the screen tells the menu © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The menu (Menu.jsx) holds the way to every page, and those belong to parts of the screen that stand wherever they did: the switch between the maps, the phone, Search, the way out. (Settings the menu tells itself, for the buttons under the path: UnderPath.jsx.)
// Each tells it here what it has: { maps: [{ key, label, icon, on, count, press }], phone: how many are new, search: a press, settings: a press, exit: a press }.
import { useEffect, useSyncExternalStore } from "react";

let all = Object.freeze({});
const heard = new Set(), same = (a, b) => a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((one, n) => Object.keys(b[n]).every((key) => typeof b[n][key] === "function" || one[key] === b[n][key])));
export const offersNow = () => all;
export const offer = (name, what) => { if (same(all[name], what)) return; all = Object.freeze({ ...all, [name]: what }); for (const tell of [...heard]) tell(); };
const onOffers = (tell) => { heard.add(tell); return () => heard.delete(tell); };
export const useOffers = () => useSyncExternalStore(onOffers, offersNow, offersNow);
// (Taken back as whoever offered it goes.)
export const useOffer = (name, what) => { useEffect(() => { offer(name, what); }); useEffect(() => () => offer(name, undefined), [name]); };
