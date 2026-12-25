/*! Open Historia — where he is on the map, for the Find me button © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// LifeLayers.jsx works out where he is today and publishes it here; the map switch's Find me button
// (GameUI/MapModeSelector.jsx) shows while there is somewhere to find, and asks the layer to fly there.

let where = null;
const watchers = new Set();
const flights = new Set();

export const publishWhereHeIs = (next) => {
  const value = next && Number.isFinite(next.lng) && Number.isFinite(next.lat) ? { lng: next.lng, lat: next.lat, label: String(next.label ?? "") } : null;
  if (value?.lng === where?.lng && value?.lat === where?.lat && value?.label === where?.label) return;
  where = value;
  for (const watcher of [...watchers]) watcher();
};
export const getWhereHeIs = () => where;
export const subscribeWhereHeIs = (watcher) => {
  watchers.add(watcher);
  return () => watchers.delete(watcher);
};

// Everybody and everything in his life that the map has found, as runtime/lifeOnMap.js gives them: for the flat Political map, which shows the same.
const NOBODY = Object.freeze([]);
let hisLife = NOBODY;
const lifeWatchers = new Set();
export const publishHisLife = (things) => {
  const next = things?.length ? things : NOBODY;
  if (next === hisLife) return;
  hisLife = next;
  for (const watcher of [...lifeWatchers]) watcher();
};
export const getHisLife = () => hisLife;
export const subscribeHisLife = (watcher) => {
  lifeWatchers.add(watcher);
  return () => lifeWatchers.delete(watcher);
};

// What finds a place by its name on this game's map, (name) => { lng, lat } or null: worked out once by the layer that has the cities,
// for whoever else needs it (the flat Political map: what is his in a province).
let finder = null;
const finderWatchers = new Set();
export const publishPlaceFinder = (next) => {
  if (next === finder) return;
  finder = next;
  for (const watcher of [...finderWatchers]) watcher();
};
export const getPlaceFinder = () => finder;
export const subscribePlaceFinder = (watcher) => {
  finderWatchers.add(watcher);
  return () => finderWatchers.delete(watcher);
};

// The Find me button's press: the layer that knows the map flies it there.
export const flyToHim = () => {
  for (const flight of [...flights]) flight();
};
export const onFlyToHim = (flight) => {
  flights.add(flight);
  return () => flights.delete(flight);
};
