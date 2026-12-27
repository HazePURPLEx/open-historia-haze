/*! Open Historia — opt-in 2D detail for a compatible Earth game. AGPL-3.0-or-later. */
import { useEffect } from "react";
import { useMap } from "react-map-gl/maplibre";
import { TERRAIN_TILE_TEMPLATE } from "../../../../runtime/assets.js";
import { useLibraryState } from "../../../../runtime/library.js";
import { useRuntimeState } from "../../../../runtime/useRuntimeState.js";
import { isFictionalWorld } from "../../../../runtime/scenarioCanon.js";
import { MAP_SETTING_KEYS, reduceMotionEnabled, useMapSettingValue } from "../../../../runtime/mapSettings.js";
import { COUNTRY_STOPS } from "../style/buildAtlasStyle.js";
import { mountAtlas } from "./mount.js";
import { offerAtlas, reportAtlas, useAtlasSession } from "./session.js";
import { atlasAvailable } from "./source.js";

const earthId = world => world && !isFictionalWorld(world) ? world.builtInMap : null;

export function useAtlasChoice(options) {
  const { activeGame } = useLibraryState();
  const gameId = activeGame?.id;
  const builtInMap = useRuntimeState("world", earthId);
  // (On the flat Political map, and the Net, the streets wait on World, one press away: GameUI/MapModeSelector.jsx.)
  const kept = useMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"), mode = kept === "world" || kept === "net" || kept === "galaxy" ? "political" : kept;
  const allowed = gameId && atlasAvailable({ ...options, builtInMap, mode });
  const session = useAtlasSession();
  useEffect(() => allowed ? offerAtlas(gameId) : undefined, [allowed, gameId]);
  return allowed && session?.gameId === gameId && session.enabled ? session.owner : null;
}

export function useAtlasLayers(owner) {
  const { current } = useMap();
  const map = current?.getMap();
  const session = useAtlasSession();
  useEffect(() => {
    if (!owner || !map) return;
    const previous = map.getPitch();
    const maxPitch = map.getMaxPitch();
    map.setPitch(0);
    map.setMaxPitch(0);
    const unmount = mountAtlas(map, { heightTiles: TERRAIN_TILE_TEMPLATE,
      reducedMotion: reduceMotionEnabled(), report: state => reportAtlas(owner, state) });
    return () => {
      unmount();
      if (map.style) {
        map.setMaxPitch(maxPitch);
        if (previous) map.setPitch(previous);
      }
    };
  }, [map, owner]);
  if (!owner) return null;
  // Until the streets are there the countries keep their colours: a close view is never empty.
  return session?.state === "streets" || session?.state === "world" ? COUNTRY_STOPS.streets : COUNTRY_STOPS.world;
}
