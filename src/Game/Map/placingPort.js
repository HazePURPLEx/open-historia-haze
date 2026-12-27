/*! Open Historia — putting his port for goods from space on the map with a click © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From the Earth's card in Space, from what he needs next, or from the Atlas itself (PoliticalMap/ForSpace.jsx): the next press on land is where it stands
// (pressToPlace.js, runtime/space/age/portBuilt.js). Nothing is paid until he presses, and one that can't be stays waiting and says why.
import { mutateWorldState, readGameData } from "../../runtime/gameState.js";
import { MAP_SETTING_KEYS, setMapSettingValue } from "../../runtime/mapSettings.js";
import { nearestTown } from "../../runtime/placeProperty.js";
import { getWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { withPort } from "../../runtime/space/age/portBuilt.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { shutSpace } from "../Space/openSpace.js";
import { setInteractionMode } from "./unitsController.js";

export const placePort = () => { shutSpace(); setMapSettingValue(MAP_SETTING_KEYS.mapMode, "world"); setInteractionMode({ kind: "port-place" }); };

// `land`: { id, country }, the province under it, or null at sea.
export const savePortAt = async ({ lng, lat, land }) => {
  assertNoTurnRunning();
  const game = await readGameData(), player = game?.country || "", date = game?.gameDate || "", town = nearestTown(getWorldPlaceIndex().cities, { lng, lat });
  let problem = "";
  await mutateWorldState((world) => {
    const next = withPort(world, player, { lng, lat, name: town, country: land?.country || "", province: land?.id || "" }, { date });
    problem = next.problem || "";
    return next.world === world ? world : withRecordChange(world, next.world, { source: "You (Space)", date, round: Number(game?.round) || 0, player });
  });
  if (problem) throw new Error(problem);
};
