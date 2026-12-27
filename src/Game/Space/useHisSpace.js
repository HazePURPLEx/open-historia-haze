/*! Open Historia — what he has put up there himself, for the maps to draw © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The globe's sky (Map/SpaceLayer.jsx) and the ground of the Moon and Mars (Map/MoonLayer.jsx) draw the world's structures in space. His own, sent up from
// the Space screen, are kept apart from those (runtime/space/atWork.js), and are given to both as if they were.
import { useMemo } from "react";
import { spaceMarkers } from "../../runtime/space/program.js";
import { vaultOf } from "../../runtime/space/age/vault.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

const selectSpace = (world) => world?.hisSpace, selectDate = (game) => String(game?.gameDate ?? "").slice(0, 10), selectPlayer = (game) => String(game?.country ?? "");
export const HIS_SPACE = "his-space:";
export const useHisSpaceMarkers = () => {
  const hisSpace = useRuntimeState("world", selectSpace), date = useRuntimeState("game", selectDate) || "", player = useRuntimeState("game", selectPlayer) || "";
  return useMemo(() => spaceMarkers({ hisSpace }, player, date), [hisSpace, player, date]);
};
// The Vault, on the body the map shows, or null. (runtime/space/age/vault.js: his to see, so never among the structures above.)
export const useVaultOn = (body) => {
  const hisSpace = useRuntimeState("world", selectSpace);
  return useMemo(() => { const vault = vaultOf({ hisSpace }); return vault?.place === body ? vault : null; }, [hisSpace, body]);
};
