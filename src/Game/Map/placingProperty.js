/*! Open Historia — putting his property on the map with a click © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From the Properties tab (GameUI/characterScreen.jsx): a property he buys, or has already, goes where he clicks the map
// next (Nations.jsx), land or sea (runtime/placeProperty.js). Nothing is bought until he clicks.
import { mutateWorldState, readGameData } from "../../runtime/gameState.js";
import { nearestTown, withBusinessAt, withPropertyAt, withPropertyBought, withWorkAt } from "../../runtime/placeProperty.js";
import { getWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { shutSpace } from "../Space/openSpace.js";
import { setInteractionMode } from "./unitsController.js";

// `buy` (placeProperty.js withPropertyBought) for one he buys there, or `id` for one of his.
export const placeProperty = ({ id = "", buy = null }) => {
  shutSpace();
  setInteractionMode(buy ? { kind: "property-buy", buy } : { kind: "property-place", id });
};

// A business of his moved there with a click (`id`, on his sheet or among his ventures).
export const placeBusiness = ({ id }) => {
  shutSpace();
  setInteractionMode({ kind: "property-place", id, business: true });
};

// Where he works, the same way (`id`, a job on his sheet).
export const placeWork = ({ id }) => {
  shutSpace();
  setInteractionMode({ kind: "property-place", id, work: true });
};

// `spot`: { lng, lat, atSea } where he clicked.
export const savePropertyAt = async (mode, { lng, lat, atSea }) => {
  assertNoTurnRunning();
  const game = await readGameData();
  const [player, date] = [game?.country || "", game?.gameDate || ""];
  const spot = { lng, lat, atSea, town: nearestTown(getWorldPlaceIndex().cities, { lng, lat }) };
  await mutateWorldState((world) => withRecordChange(world,
    mode.kind === "property-buy" ? withPropertyBought(world, mode.buy, spot, { player, date }) : (mode.business ? withBusinessAt : mode.work ? withWorkAt : withPropertyAt)(world, mode.id, spot),
    { source: "You (Your page)", date, round: Number(game?.round) || 0, player }));
};
