/*! Open Historia — a press on the map that puts something there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Something of his waits for a place (unitsController.js, the interaction mode): a home or a car, a structure, a unit. The next press on the map puts
// it there, whichever map he has pressed: the world map's (Nations.jsx) and the flat one's (PoliticalMap/PoliticalMap.jsx) both ask here first.
import { logDebugEvent } from "../../runtime/debugLog.js";
import { SETTLE_NOT_SAVED, saveSettledStructure } from "../../runtime/structurePlacement.js";
import { savePortAt } from "./placingPort.js";
import { savePropertyAt } from "./placingProperty.js";
import { UNIT_NOT_SAVED, clearInteractionMode, deployUnit, getInteractionMode, placeUnitAdmin, setInteractionMode } from "./unitsController.js";

// True where the press was for that, and is not one that opens anything. `atSea()`: whether there is no land under it, asked only where it matters; so is `landAt()`,
// the province there, { id, country }, or null.
export const pressToPlace = ({ lng, lat, atSea = () => false, landAt = () => null }) => {
  const mode = getInteractionMode();
  // Move on an approximately placed structure's popup (Selection/Features.jsx):
  // it goes where the player clicks, sea included, and is settled. One the
  // host refused (a shared game: onto another's land) stays armed and says
  // why in the Forces banner, for another tap, as a deploy does.
  if (mode.kind === "structure-place") {
    clearInteractionMode();
    void saveSettledStructure(mode.markerId, { lng, lat })
      .catch((error) => {
        logDebugEvent("warn", "[map] Moving the structure failed.", error);
        if (getInteractionMode().kind === "idle") setInteractionMode({ ...mode, error: String(error?.message || "") || SETTLE_NOT_SAVED });
      });
    return true;
  }

  // His property, from the Properties tab (placingProperty.js): bought or moved to where he clicks, sea included.
  if (mode.kind === "property-buy" || mode.kind === "property-place") {
    clearInteractionMode();
    void savePropertyAt(mode, { lng, lat, atSea: atSea() })
      .catch((error) => {
        logDebugEvent("warn", "[map] Placing the property failed.", error);
        if (getInteractionMode().kind === "idle") setInteractionMode({ ...mode, error: String(error?.message || "") || SETTLE_NOT_SAVED });
      });
    return true;
  }

  // His port for goods from space (placingPort.js): on land, in whichever country he presses.
  if (mode.kind === "port-place") {
    clearInteractionMode();
    void savePortAt({ lng, lat, land: landAt() })
      .catch((error) => {
        logDebugEvent("warn", "[map] Placing the port failed.", error);
        if (getInteractionMode().kind === "idle") setInteractionMode({ ...mode, error: String(error?.message || "") || SETTLE_NOT_SAVED });
      });
    return true;
  }

  if (mode.kind === "admin-place") {
    clearInteractionMode();
    // The Force Manager's hand placement (forces.jsx): one that could not be
    // saved stays armed and says so, as a deploy does.
    void placeUnitAdmin(mode.unitId, lng, lat).then((unit) => {
      if (!unit && getInteractionMode().kind === "idle") setInteractionMode({ ...mode, error: UNIT_NOT_SAVED });
    });
    return true;
  }

  if (mode.kind === "deploy") {
    clearInteractionMode();
    // A deploy that could not be saved stays armed and says so in the
    // Forces banner, for another tap (unitsController.js deployUnit).
    void deployUnit({ ...mode.params, lng, lat }).then((result) => {
      if (!result?.ok && getInteractionMode().kind === "idle") setInteractionMode({ ...mode, error: result?.error });
    });
    return true;
  }
  return false;
};
