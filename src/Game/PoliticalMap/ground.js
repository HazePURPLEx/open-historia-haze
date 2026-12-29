/*! Open Historia — the ground under the flat map: the Atlas, as a layer of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One map (docs/integration/one-map/ground.md): flatMap.js holds the view, and this puts MapLibre's world under it, where it is and as near, in the
// same picture. MapLibre takes no drag and no press while it is the ground. Whether it is on is the Atlas button's own setting, kept where it was.
import { getMapSettingValue, MAP_SETTING_KEYS } from "../../runtime/mapSettings.js";
import { STREETS_SOURCE } from "../Map/atlas/host/source.js";
import { latOf, lngOf, scaleOfZoom } from "./geometry.js";

// The nearest a view goes, a street, with the ground or without it, in pixels to a kilometre.
export const NEAREST = scaleOfZoom(16);
export const groundOn = () => getMapSettingValue(MAP_SETTING_KEYS.mapMode, "political") === "world";
// Whether it is on a ball (onBall.js), and the nearest one goes there: the satellites' ground is 1.2 km a point, and from nearer it is a blur.
export const globeOn = () => getMapSettingValue(MAP_SETTING_KEYS.mapMode, "political") === "globe";
export const NEAREST_GLOBE = 1.4;
export const cameraOf = ({ x, y, k }) => ({ center: [lngOf(x), latOf(y)], zoom: Math.log2(k / scaleOfZoom(0)) });

let map = null, put = null;
const watchers = new Set();
// MapLibre's map gives itself as it comes up (Map/GroundUnder.jsx), again each time it is made anew.
export const giveGround = (its) => { map = its; put = null; for (const watcher of [...watchers]) watcher(); return () => { if (map === its) map = null; }; };
// (Drawn at once, and not in its own next picture: the two would slide apart. Not at all where the view is the one it has.)
export const putGround = ({ x, y, k, width, height }) => {
  if (!map || (put && put.x === x && put.y === y && put.k === k && put.width === width && put.height === height)) return;
  put = { x, y, k, width, height };
  map.jumpTo(cameraOf(put));
  map.redraw();
};
// Where the tiles of the streets it draws are fetched, the week's own address; "" while it has none (Map/atlas/host/mount.js).
export const streetTiles = () => map?.getSource?.(STREETS_SOURCE)?.tiles?.[0] || "";
// Told when the ground is put on or taken off, or is there to be drawn on.
export const watchGround = (watcher) => {
  const heard = (event) => { if (!event.detail?.key || event.detail.key === MAP_SETTING_KEYS.mapMode) watcher(); }, page = globalThis.window;
  watchers.add(watcher); page?.addEventListener?.("mapSettings:updated", heard);
  return () => { watchers.delete(watcher); page?.removeEventListener?.("mapSettings:updated", heard); };
};
