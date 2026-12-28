/*! Open Historia — whether the card at the right of the map is folded away © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One answer for the card of every map (Political, the Atlas, the Net, Space), so that a map he has cleared stays clear when he goes to another one, and
// when he presses another country. It lasts as long as the page is open, and is in no save.
import { useSyncExternalStore } from "react";

let folded = false;
const heard = new Set();
export const isFolded = () => folded;
export const setFolded = (on) => { if (folded === Boolean(on)) return; folded = Boolean(on); for (const tell of heard) tell(); };
export const onFolded = (tell) => { heard.add(tell); return () => heard.delete(tell); };
export const useFolded = () => useSyncExternalStore(onFolded, isFolded, isFolded);
