/*! Open Historia — which world the map shows: the Earth or the Moon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "an option to switch the flat map to layers of moon and eventually mars"
// (HazePURPLEx, 2026-12-07). The map shows the Earth, as it always has, or the
// Moon or Mars: its own surface, and the bases on it (Map/MoonLayer.jsx).
// Picked with the Moon and Mars keys beside Political and Diplomatic
// (GameUI/MapModeSelector.jsx);
// for this sitting only, and back to the Earth whenever another game opens.

import { useSyncExternalStore } from "react";

export const MAP_BODIES = Object.freeze(["earth", "moon", "mars"]);

let body = "earth";
const listeners = new Set();
const tell = () => {
  for (const listener of [...listeners]) {
    try {
      listener();
    } catch { /* one listener's trouble is its own */ }
  }
};

export const getMapBody = () => body;
export const setMapBody = (next) => {
  const value = MAP_BODIES.includes(next) ? next : "earth";
  if (value === body) return body;
  body = value;
  tell();
  return body;
};
export const subscribeMapBody = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useMapBody = () => useSyncExternalStore(subscribeMapBody, getMapBody, getMapBody);

// Does `then` on the Earth: at once while the map shows it, else after taking
// the map back to it and giving it a moment to come back (the map remounts).
export const EARTH_RETURN_MS = 700;
export const onEarthThen = (then) => {
  if (body === "earth") return then();
  setMapBody("earth");
  globalThis.setTimeout?.(then, EARTH_RETURN_MS);
  return undefined;
};

// Another game opens on the Earth.
try {
  globalThis.window?.addEventListener?.("oh:active-game-changed", () => setMapBody("earth"));
} catch { /* no window: tests */ }
