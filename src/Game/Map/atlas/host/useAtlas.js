/*! Open Historia — opt-in 2D detail for a compatible Earth game. AGPL-3.0-or-later. */
import { useEffect } from "react";
import { useMap } from "react-map-gl/maplibre";
import { useLibraryState } from "../../../../runtime/library.js";
import { useRuntimeState } from "../../../../runtime/useRuntimeState.js";
import { isFictionalWorld } from "../../../../runtime/scenarioCanon.js";
import { MAP_SETTING_KEYS, reduceMotionEnabled, useMapSettingValue } from "../../../../runtime/mapSettings.js";
import { registerPmtilesArchive } from "../../../../runtime/assets.js";
import { ensurePmtilesProtocol } from "../../mapLibreSetup.js";
import { atlasAvailable, atlasStops } from "./coverage.js";
import { mountAtlas } from "./mount.js";
import { offerAtlas, reportAtlas, useAtlasSession } from "./session.js";
import london from "../../../../../scripts/demo/atlas/data/london.json";
import tokyo from "../../../../../scripts/demo/atlas/data/tokyo.json";
import rio from "../../../../../scripts/demo/atlas/data/rio.json";

const packs = [london, tokyo, rio];
const fallback = atlasStops([]);
const covered = atlasStops([{ id: "local", schema: london.schema }]);
const earthId = world => world && !isFictionalWorld(world) ? world.builtInMap : null;

export function useAtlasChoice(options) {
  const { activeGame } = useLibraryState();
  const gameId = activeGame?.id;
  const builtInMap = useRuntimeState("world", earthId);
  const mode = useMapSettingValue(MAP_SETTING_KEYS.mapMode, "political");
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
    ensurePmtilesProtocol();
    const previous = map.getPitch();
    const maxPitch = map.getMaxPitch();
    map.setPitch(0);
    map.setMaxPitch(0);
    const unmount = mountAtlas(map, { packs, register: registerPmtilesArchive,
      reducedMotion: reduceMotionEnabled(), report: state => reportAtlas(owner, state) });
    return () => {
      unmount();
      if (map.style) {
        map.setMaxPitch(maxPitch);
        if (previous) map.setPitch(previous);
      }
    };
  }, [map, owner]);
  return owner ? session?.state === "covered" ? covered : fallback : null;
}
