/*! Open Historia — from what he needs next to the Earth's map it is done on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `go` as runtime/space/age/forEarth.js has it.
import { MAP_SETTING_KEYS, setMapSettingValue } from "../../runtime/mapSettings.js";
import "../GameUI/window/openSpot.js";
import { goTo } from "../GameUI/window/trail.js";
import { placePort } from "../Map/placingPort.js";
import { flyFlat, goToNet, showOnMap } from "../PoliticalMap/store.js";
import { openSpace, shutSpace } from "./openSpace.js";

export const goOnEarth = ({ map = "", country = "", port = false, at = null, place = "", screen = "", tab = "" }) => {
  if (screen) goTo({ screen, tab });
  else if (place) openSpace({ place });
  else if (port) placePort();
  else if (map === "net") goToNet(country);
  else if (map === "atlas") { shutSpace(); setMapSettingValue(MAP_SETTING_KEYS.mapMode, "world"); if (at) flyFlat({ ...at, zoom: 6, open: true }); }
  else { setMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"); showOnMap({ country }); }
};
