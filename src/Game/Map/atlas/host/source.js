/*! Open Historia — where the Living Atlas's map comes from. AGPL-3.0-or-later. */
// OpenFreeMap: the whole world's streets, water and buildings, free, with no key and no limit on map views
// (openfreemap.org). Its address is asked for each time, as the tiles' own carries the week they were made.
export const STREETS_SOURCE = "atlas-streets";
export const STREETS_URL = "https://tiles.openfreemap.org/planet";
export const HEIGHTS_SOURCE = "atlas-heights";
export const FAR_SOURCE = "atlas-heights-far";

export const atlasAvailable = ({ builtInMap, fictional, background, globe, body, mode, builtin }) =>
  builtInMap === "fault-lines-2014-v1" && !fictional && !background && !globe &&
  body === "earth" && mode === "political" && builtin;
