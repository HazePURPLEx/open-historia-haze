/*! Open Historia — where the world map stands when a game opens © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Out in the Atlantic, off southern Africa, until something takes it to him (LifeLayers.jsx) or, in a game played as a country, to that country
// (GameUI/time.jsx): it stayed there whatever the country, France too (BUGS.md B-338).
export const OPENING_VIEW = { longitude: 0, latitude: 0, zoom: 3.5, bearing: 0, pitch: 0 };

// Whether the map is still as it opened: not once he has moved it, or it is on its way to him.
export const atOpening = (map) => {
  const at = map?.getCenter?.();
  return Boolean(at) && !map.isMoving?.() && Math.abs(at.lng) < 1e-6 && Math.abs(at.lat) < 1e-6 && Math.abs(map.getZoom() - OPENING_VIEW.zoom) < 1e-6;
};
