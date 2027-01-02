/*! Open Historia — what the parts of the main screen read of the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { useDeferredValue } from "react";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";

const dateOf = (game) => String(game?.gameDate ?? "").slice(0, 10), countryOf = (game) => String(game?.country ?? ""), whole = (value) => value;
// (With time running the world is another one every day: the lists follow when there is time for it, and the map goes first.)
export const useLife = () => {
  const world = useRuntimeState("world", whole), date = useRuntimeState("game", dateOf) || "", player = useRuntimeState("game", countryOf) || "", later = useDeferredValue(world);
  return { world: later, date, player };
};
